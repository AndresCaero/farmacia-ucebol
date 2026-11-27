import "server-only";
import { prisma } from "@/lib/db";
import { addDays, addMonths, nextTierProgress, tierRank } from "./rules";
import { getProgramConfig } from "./service";

/** Todo lo que ve el cliente en "Mi club". Solo se llama con el id de la sesión. */
export async function getClientDashboard(userId: string) {
  const account = await prisma.loyaltyAccount.findUnique({ where: { userId } });
  if (!account) return null;

  const now = new Date();
  const { tierRules, tiers, settings } = await getProgramConfig();
  const tierConfig = tiers.find((t) => t.tier === account.tier)!;

  const [movimientos, porVencer, retos, progreso, recompensas, cupones, recordatorios, recetas] = await Promise.all([
    prisma.pointTransaction.findMany({
      where: { accountId: account.id },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
    prisma.pointTransaction.aggregate({
      where: { accountId: account.id, remaining: { gt: 0 }, expiresAt: { gt: now, lte: addDays(now, 60) } },
      _sum: { remaining: true },
      _min: { expiresAt: true },
    }),
    prisma.challenge.findMany({
      where: { active: true, startsAt: { lte: now }, endsAt: { gte: now } },
      orderBy: { rewardPoints: "desc" },
    }),
    prisma.challengeProgress.findMany({ where: { userId } }),
    prisma.reward.findMany({ where: { active: true }, orderBy: { pointsCost: "asc" } }),
    prisma.redemption.findMany({
      where: { accountId: account.id, status: "PENDIENTE", expiresAt: { gt: now } },
      include: { reward: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.refillReminder.findMany({
      where: { userId, active: true },
      include: { product: { select: { name: true, presentation: true } } },
      orderBy: { nextDate: "asc" },
    }),
    prisma.prescription.findMany({
      where: { patientId: userId, status: { in: ["EMITIDA", "DISPENSADA_PARCIAL"] }, expiresAt: { gt: now } },
      include: { items: true },
      orderBy: { issuedAt: "desc" },
    }),
  ]);

  const progresoPorReto = new Map(progreso.map((p) => [p.challengeId, p]));

  return {
    account,
    discountPercent: Number(tierConfig.discountPercent),
    multiplier: Number(tierConfig.pointsMultiplier),
    benefits: tierConfig.benefits,
    next: nextTierProgress(account.tierPoints, tierRules),
    pointValueBs: Number(settings.pointValueBs),
    tierWindowStart: addMonths(now, -settings.tierWindowMonths),
    porVencer: { puntos: porVencer._sum.remaining ?? 0, desde: porVencer._min.expiresAt },
    movimientos,
    retos: retos.map((r) => {
      const p = progresoPorReto.get(r.id);
      return { ...r, progress: Math.min(p?.progress ?? 0, r.target), completedAt: p?.completedAt ?? null };
    }),
    recompensas: recompensas.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      type: r.type,
      pointsCost: r.pointsCost,
      minTier: r.minTier,
      agotada: r.stock !== null && r.stock <= 0,
      nivelOk: tierRank(account.tier) >= tierRank(r.minTier),
      alcanza: account.pointsBalance >= r.pointsCost,
    })),
    cupones,
    recordatorios: recordatorios.map((r) => ({
      ...r,
      diasRestantes: Math.ceil((r.nextDate.getTime() - now.getTime()) / 86_400_000),
    })),
    recetas,
  };
}
