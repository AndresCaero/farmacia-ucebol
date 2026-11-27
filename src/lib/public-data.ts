import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db";

/** Datos públicos del programa (niveles y reglas). Se cachean: cambian muy poco. */
export async function getPublicProgram() {
  "use cache";
  cacheLife("hours");
  cacheTag("programa");

  const [settings, tiers] = await Promise.all([
    prisma.loyaltySettings.findUnique({ where: { id: 1 } }),
    prisma.tierConfig.findMany({ orderBy: { minPoints: "asc" } }),
  ]);

  return {
    settings: settings
      ? {
          bsPerPoint: Number(settings.bsPerPoint),
          pointValueBs: Number(settings.pointValueBs),
          maxRedeemPercent: settings.maxRedeemPercent,
          pointsExpiryMonths: settings.pointsExpiryMonths,
          welcomeBonusPoints: settings.welcomeBonusPoints,
        }
      : null,
    tiers: tiers.map((t) => ({
      tier: t.tier,
      name: t.name,
      minPoints: t.minPoints,
      discountPercent: Number(t.discountPercent),
      pointsMultiplier: Number(t.pointsMultiplier),
      benefits: t.benefits,
    })),
  };
}
