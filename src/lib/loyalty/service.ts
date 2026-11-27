/**
 * Servicios del programa de puntos (con base de datos).
 * Todas las operaciones que mueven puntos corren dentro de una transacción
 * y el saldo se recalcula siempre desde el libro mayor (PointTransaction).
 */
import { prisma, type Tx } from "@/lib/db";
import type { HealthActionType, PointTxType, Tier } from "@/generated/prisma/enums";
import {
  HEALTH_ACTION_LABELS,
  HEALTH_ACTION_POINTS,
  addDays,
  addMonths,
  allocateFifo,
  fromCents,
  quotePurchase,
  randomCode,
  resolveTier,
  tierRank,
  toCents,
  type LoyaltyRules,
  type TierRule,
} from "./rules";

/** Tipos de movimiento que cuentan para subir de nivel. */
const EARNING_TYPES: PointTxType[] = ["COMPRA", "SALUD", "RETO", "BONO"];

export class LoyaltyError extends Error {}

// ---------------------------------------------------------------------
//  Configuración
// ---------------------------------------------------------------------

export async function getProgramConfig(db: Tx | typeof prisma = prisma) {
  const [settings, tiers] = await Promise.all([
    db.loyaltySettings.findUnique({ where: { id: 1 } }),
    db.tierConfig.findMany({ orderBy: { minPoints: "asc" } }),
  ]);
  if (!settings || tiers.length === 0) {
    throw new LoyaltyError("El programa de puntos no está configurado. Ejecuta `pnpm db:seed`.");
  }
  const rules: LoyaltyRules = {
    bsPerPoint: Number(settings.bsPerPoint),
    pointValueBs: Number(settings.pointValueBs),
    maxRedeemPercent: settings.maxRedeemPercent,
  };
  const tierRules: TierRule[] = tiers.map((t) => ({
    tier: t.tier,
    minPoints: t.minPoints,
    discountPercent: Number(t.discountPercent),
    pointsMultiplier: Number(t.pointsMultiplier),
  }));
  return { settings, rules, tiers, tierRules };
}

// ---------------------------------------------------------------------
//  Cuenta de fidelidad
// ---------------------------------------------------------------------

async function uniqueCardCode(tx: Tx): Promise<string> {
  for (let i = 0; i < 5; i++) {
    const code = `UCB-${randomCode(8)}`;
    const exists = await tx.loyaltyAccount.findUnique({ where: { cardCode: code } });
    if (!exists) return code;
  }
  throw new LoyaltyError("No se pudo generar un código de tarjeta único.");
}

/** Crea la tarjeta de fidelidad con el bono de bienvenida (idempotente). */
export async function createLoyaltyAccount(userId: string) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.loyaltyAccount.findUnique({ where: { userId } });
    if (existing) return existing;

    const { settings } = await getProgramConfig(tx);
    const account = await tx.loyaltyAccount.create({
      data: { userId, cardCode: await uniqueCardCode(tx) },
    });
    if (settings.welcomeBonusPoints > 0) {
      await addPoints(tx, account.id, {
        type: "BONO",
        points: settings.welcomeBonusPoints,
        description: "Bono de bienvenida al Club UCEBOL",
        expiryMonths: settings.pointsExpiryMonths,
      });
    }
    return recalculateAccount(tx, account.id);
  });
}

/** Recalcula saldo, puntos de nivel y nivel desde el libro mayor. */
export async function recalculateAccount(tx: Tx, accountId: string) {
  const { settings, tierRules } = await getProgramConfig(tx);
  const windowStart = addMonths(new Date(), -settings.tierWindowMonths);

  const [balance, lifetime, windowed, account] = await Promise.all([
    tx.pointTransaction.aggregate({ where: { accountId }, _sum: { points: true } }),
    tx.pointTransaction.aggregate({
      where: { accountId, type: { in: EARNING_TYPES } },
      _sum: { points: true },
    }),
    tx.pointTransaction.aggregate({
      where: { accountId, type: { in: EARNING_TYPES }, createdAt: { gte: windowStart } },
      _sum: { points: true },
    }),
    tx.loyaltyAccount.findUniqueOrThrow({ where: { id: accountId } }),
  ]);

  const tierPoints = windowed._sum.points ?? 0;
  const tier = resolveTier(tierPoints, tierRules);

  return tx.loyaltyAccount.update({
    where: { id: accountId },
    data: {
      pointsBalance: balance._sum.points ?? 0,
      lifetimePoints: lifetime._sum.points ?? 0,
      tierPoints,
      tier,
      ...(tier !== account.tier ? { tierUpdatedAt: new Date() } : {}),
    },
  });
}

interface AddPointsInput {
  type: PointTxType;
  points: number;
  description: string;
  expiryMonths: number;
  purchaseId?: string;
  healthActionId?: string;
  challengeId?: string;
  createdById?: string;
}

/** Registra un movimiento POSITIVO (lote con vencimiento). */
async function addPoints(tx: Tx, accountId: string, input: AddPointsInput) {
  if (input.points <= 0) return null;
  const current = await tx.pointTransaction.aggregate({
    where: { accountId },
    _sum: { points: true },
  });
  const balanceAfter = (current._sum.points ?? 0) + input.points;
  return tx.pointTransaction.create({
    data: {
      accountId,
      type: input.type,
      points: input.points,
      remaining: input.points,
      balanceAfter,
      description: input.description,
      expiresAt: addMonths(new Date(), input.expiryMonths),
      purchaseId: input.purchaseId,
      healthActionId: input.healthActionId,
      challengeId: input.challengeId,
      createdById: input.createdById,
    },
  });
}

/** Registra un movimiento NEGATIVO consumiendo lotes FIFO (primero los que vencen antes). */
async function spendPoints(
  tx: Tx,
  accountId: string,
  input: {
    type: Extract<PointTxType, "CANJE" | "AJUSTE">;
    points: number;
    description: string;
    purchaseId?: string;
    redemptionId?: string;
    createdById?: string;
  },
) {
  if (input.points <= 0) return null;
  const now = new Date();
  const lots = await tx.pointTransaction.findMany({
    where: {
      accountId,
      remaining: { gt: 0 },
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    select: { id: true, remaining: true, expiresAt: true, createdAt: true },
  });

  let allocation;
  try {
    allocation = allocateFifo(lots, input.points);
  } catch {
    throw new LoyaltyError("El cliente no tiene puntos suficientes.");
  }
  for (const { id, take } of allocation) {
    await tx.pointTransaction.update({ where: { id }, data: { remaining: { decrement: take } } });
  }

  const current = await tx.pointTransaction.aggregate({
    where: { accountId },
    _sum: { points: true },
  });
  return tx.pointTransaction.create({
    data: {
      accountId,
      type: input.type,
      points: -input.points,
      balanceAfter: (current._sum.points ?? 0) - input.points,
      description: input.description,
      purchaseId: input.purchaseId,
      redemptionId: input.redemptionId,
      createdById: input.createdById,
    },
  });
}

// ---------------------------------------------------------------------
//  Compras (punto de venta)
// ---------------------------------------------------------------------

export interface RegisterPurchaseInput {
  cashierId: string;
  /** Código de la tarjeta QR del cliente (opcional). */
  cardCode?: string | null;
  items: { productId: string; quantity: number }[];
  pointsToRedeem?: number;
  /** Código de receta de la Clínica UCEBOL (opcional). */
  prescriptionCode?: string | null;
}

/** Cotiza sin guardar nada (para mostrar el resumen en caja antes de cobrar). */
export async function previewPurchase(input: Omit<RegisterPurchaseInput, "cashierId">) {
  return prisma.$transaction((tx) => buildPurchase(tx, input));
}

async function buildPurchase(tx: Tx, input: Omit<RegisterPurchaseInput, "cashierId">) {
  if (input.items.length === 0) throw new LoyaltyError("La venta no tiene productos.");

  const { rules, tierRules } = await getProgramConfig(tx);
  const ids = [...new Set(input.items.map((i) => i.productId))];
  const products = await tx.product.findMany({ where: { id: { in: ids }, active: true } });
  if (products.length !== ids.length) throw new LoyaltyError("Hay productos inexistentes o inactivos.");
  const byId = new Map(products.map((p) => [p.id, p]));

  const account = input.cardCode
    ? await tx.loyaltyAccount.findUnique({
        where: { cardCode: input.cardCode.trim().toUpperCase() },
        include: { user: { select: { id: true, name: true } } },
      })
    : null;
  if (input.cardCode && !account) throw new LoyaltyError("Tarjeta de cliente no encontrada.");

  const prescription = input.prescriptionCode
    ? await tx.prescription.findUnique({
        where: { code: input.prescriptionCode.trim().toUpperCase() },
        include: { items: true },
      })
    : null;
  if (input.prescriptionCode && !prescription) throw new LoyaltyError("Receta no encontrada.");
  if (prescription) {
    if (prescription.status === "ANULADA" || prescription.status === "DISPENSADA") {
      throw new LoyaltyError("La receta ya fue dispensada o está anulada.");
    }
    if (prescription.expiresAt < new Date()) throw new LoyaltyError("La receta está vencida.");
    if (account && prescription.patientId !== account.userId) {
      throw new LoyaltyError("La receta pertenece a otro paciente.");
    }
  }

  // Medicamentos con receta obligatoria deben estar en la receta presentada
  for (const item of input.items) {
    const p = byId.get(item.productId)!;
    if (p.requiresPrescription) {
      const covered = prescription?.items.some((pi) => pi.productId === p.id);
      if (!covered) throw new LoyaltyError(`"${p.name}" requiere receta médica.`);
    }
  }

  const tierRule = account ? (tierRules.find((t) => t.tier === account.tier) ?? null) : null;
  const quote = quotePurchase({
    lines: input.items.map((i) => {
      const p = byId.get(i.productId)!;
      return {
        productId: p.id,
        quantity: i.quantity,
        unitPriceCents: toCents(p.price),
        pointsMultiplier: Number(p.pointsMultiplier),
      };
    }),
    tierRule,
    rules,
    pointsToRedeem: input.pointsToRedeem ?? 0,
    availablePoints: account?.pointsBalance ?? 0,
  });

  return { quote, account, prescription, products: byId };
}

/** Registra la venta, descuenta stock, canjea y otorga puntos, todo en una transacción. */
export async function registerPurchase(input: RegisterPurchaseInput) {
  return prisma.$transaction(
    async (tx) => {
      const { quote, account, prescription, products } = await buildPurchase(tx, input);
      const { settings } = await getProgramConfig(tx);

      // Stock (actualización condicional para evitar ventas sin existencias)
      for (const line of quote.lines) {
        const res = await tx.product.updateMany({
          where: { id: line.productId, stock: { gte: line.quantity } },
          data: { stock: { decrement: line.quantity } },
        });
        if (res.count === 0) {
          throw new LoyaltyError(`Stock insuficiente de "${products.get(line.productId)!.name}".`);
        }
      }

      const purchase = await tx.purchase.create({
        data: {
          code: `V-${Date.now().toString(36).toUpperCase()}-${randomCode(3)}`,
          clientId: account?.userId ?? null,
          cashierId: input.cashierId,
          prescriptionId: prescription?.id ?? null,
          tierAtPurchase: account?.tier ?? null,
          subtotal: fromCents(quote.subtotalCents),
          tierDiscountPercent: quote.tierDiscountPercent,
          tierDiscount: fromCents(quote.tierDiscountCents),
          pointsRedeemed: quote.pointsRedeemed,
          pointsDiscount: fromCents(quote.pointsDiscountCents),
          total: fromCents(quote.totalCents),
          pointsEarned: quote.pointsEarned,
          items: {
            create: quote.lines.map((l) => ({
              productId: l.productId,
              quantity: l.quantity,
              unitPrice: fromCents(l.unitPriceCents),
              lineTotal: fromCents(l.lineTotalCents),
              pointsEarned: l.pointsEarned,
            })),
          },
        },
      });

      if (prescription) {
        await dispensePrescription(tx, prescription.id, quote.lines);
      }

      if (account) {
        if (quote.pointsRedeemed > 0) {
          await spendPoints(tx, account.id, {
            type: "CANJE",
            points: quote.pointsRedeemed,
            description: `Pago con puntos en compra ${purchase.code}`,
            purchaseId: purchase.id,
            createdById: input.cashierId,
          });
        }
        await addPoints(tx, account.id, {
          type: "COMPRA",
          points: quote.pointsEarned,
          description: `Compra ${purchase.code}`,
          expiryMonths: settings.pointsExpiryMonths,
          purchaseId: purchase.id,
        });
        if (prescription && prescription.bonusPoints > 0) {
          await addPoints(tx, account.id, {
            type: "SALUD",
            points: prescription.bonusPoints,
            description: `Receta de la Clínica UCEBOL ${prescription.code}`,
            expiryMonths: settings.pointsExpiryMonths,
            purchaseId: purchase.id,
          });
        }

        await upsertRefillReminders(tx, account.userId, quote.lines, products);
        const paidRatio = quote.subtotalCents > 0 ? quote.totalCents / quote.subtotalCents : 0;
        await updateChallenges(tx, account.userId, account.id, {
          kind: "purchase",
          lines: quote.lines.map((l) => ({
            categoryId: products.get(l.productId)!.categoryId,
            paidCents: Math.round(l.lineTotalCents * paidRatio),
          })),
        });
        await recalculateAccount(tx, account.id);
      }

      return tx.purchase.findUniqueOrThrow({
        where: { id: purchase.id },
        include: { items: { include: { product: true } }, client: true },
      });
    },
    { timeout: 20_000 },
  );
}

async function dispensePrescription(
  tx: Tx,
  prescriptionId: string,
  lines: { productId: string; quantity: number }[],
) {
  const items = await tx.prescriptionItem.findMany({ where: { prescriptionId } });
  for (const item of items) {
    const line = lines.find((l) => l.productId === item.productId);
    if (!line) continue;
    await tx.prescriptionItem.update({
      where: { id: item.id },
      data: { dispensedQty: Math.min(item.quantity, item.dispensedQty + line.quantity) },
    });
  }
  const updated = await tx.prescriptionItem.findMany({ where: { prescriptionId } });
  const complete = updated.every((i) => i.dispensedQty >= i.quantity);
  await tx.prescription.update({
    where: { id: prescriptionId },
    data: { status: complete ? "DISPENSADA" : "DISPENSADA_PARCIAL" },
  });
}

async function upsertRefillReminders(
  tx: Tx,
  userId: string,
  lines: { productId: string; quantity: number }[],
  products: Map<string, { id: string; isChronic: boolean; refillDays: number | null }>,
) {
  const now = new Date();
  for (const line of lines) {
    const p = products.get(line.productId)!;
    if (!p.isChronic || !p.refillDays) continue;
    const intervalDays = p.refillDays * line.quantity;
    await tx.refillReminder.upsert({
      where: { userId_productId: { userId, productId: p.id } },
      create: {
        userId,
        productId: p.id,
        intervalDays,
        lastPurchaseAt: now,
        nextDate: addDays(now, intervalDays),
      },
      update: { intervalDays, lastPurchaseAt: now, nextDate: addDays(now, intervalDays), active: true },
    });
  }
}

// ---------------------------------------------------------------------
//  Retos
// ---------------------------------------------------------------------

type ChallengeEvent =
  | { kind: "purchase"; lines: { categoryId: string; paidCents: number }[] }
  | { kind: "health"; type: HealthActionType };

async function updateChallenges(tx: Tx, userId: string, accountId: string, event: ChallengeEvent) {
  const now = new Date();
  const challenges = await tx.challenge.findMany({
    where: { active: true, startsAt: { lte: now }, endsAt: { gte: now } },
  });
  const { settings } = await getProgramConfig(tx);

  for (const ch of challenges) {
    let increment = 0;
    let absolute: number | null = null;

    if (event.kind === "purchase") {
      const matching = event.lines.filter((l) => !ch.categoryId || l.categoryId === ch.categoryId);
      if (matching.length === 0) continue;
      if (ch.type === "CANTIDAD_COMPRAS") increment = 1;
      else if (ch.type === "MONTO_GASTADO") {
        increment = Math.floor(matching.reduce((s, l) => s + l.paidCents, 0) / 100);
      }
      else if (ch.type === "MESES_CONSECUTIVOS") {
        absolute = await consecutiveMonthsWithPurchases(tx, userId, ch.categoryId, ch.startsAt);
      } else continue;
    } else {
      if (ch.type !== "ACCION_SALUD") continue;
      if (ch.healthActionType && ch.healthActionType !== event.type) continue;
      increment = 1;
    }

    const prev = await tx.challengeProgress.findUnique({
      where: { userId_challengeId: { userId, challengeId: ch.id } },
    });
    if (prev?.completedAt) continue;

    const progress = absolute ?? (prev?.progress ?? 0) + increment;
    const completed = progress >= ch.target;
    await tx.challengeProgress.upsert({
      where: { userId_challengeId: { userId, challengeId: ch.id } },
      create: { userId, challengeId: ch.id, progress, completedAt: completed ? now : null },
      update: { progress, completedAt: completed ? now : null },
    });

    if (completed) {
      await addPoints(tx, accountId, {
        type: "RETO",
        points: ch.rewardPoints,
        description: `Reto completado: ${ch.title}`,
        expiryMonths: settings.pointsExpiryMonths,
        challengeId: ch.id,
      });
    }
  }
}

/** Meses calendario consecutivos (hasta el actual) con al menos una compra. */
async function consecutiveMonthsWithPurchases(
  tx: Tx,
  userId: string,
  categoryId: string | null,
  since: Date,
) {
  const purchases = await tx.purchase.findMany({
    where: {
      clientId: userId,
      status: "COMPLETADA",
      createdAt: { gte: since },
      ...(categoryId ? { items: { some: { product: { categoryId } } } } : {}),
    },
    select: { createdAt: true },
  });
  const months = new Set(purchases.map((p) => p.createdAt.getFullYear() * 12 + p.createdAt.getMonth()));
  const now = new Date();
  let cursor = now.getFullYear() * 12 + now.getMonth();
  let streak = 0;
  while (months.has(cursor)) {
    streak++;
    cursor--;
  }
  return streak;
}

// ---------------------------------------------------------------------
//  Salud (Clínica UCEBOL)
// ---------------------------------------------------------------------

export async function awardHealthAction(input: {
  patientId: string;
  type: HealthActionType;
  reference: string;
  occurredAt?: Date;
  verifiedById?: string;
  notes?: string;
}) {
  return prisma.$transaction(async (tx) => {
    const account = await tx.loyaltyAccount.findUnique({ where: { userId: input.patientId } });
    if (!account) throw new LoyaltyError("El paciente no tiene tarjeta de fidelidad.");

    const dup = await tx.healthAction.findUnique({
      where: { type_reference: { type: input.type, reference: input.reference } },
    });
    if (dup) throw new LoyaltyError("Esta acción de salud ya fue registrada.");

    const { settings } = await getProgramConfig(tx);
    const points = HEALTH_ACTION_POINTS[input.type];
    const action = await tx.healthAction.create({
      data: {
        type: input.type,
        patientId: input.patientId,
        reference: input.reference,
        notes: input.notes,
        points,
        verifiedById: input.verifiedById,
        occurredAt: input.occurredAt ?? new Date(),
      },
    });
    await addPoints(tx, account.id, {
      type: "SALUD",
      points,
      description: HEALTH_ACTION_LABELS[input.type],
      expiryMonths: settings.pointsExpiryMonths,
      healthActionId: action.id,
      createdById: input.verifiedById,
    });
    await updateChallenges(tx, input.patientId, account.id, { kind: "health", type: input.type });
    await recalculateAccount(tx, account.id);
    return action;
  });
}

// ---------------------------------------------------------------------
//  Canje de recompensas
// ---------------------------------------------------------------------

export async function redeemReward(userId: string, rewardId: string) {
  return prisma.$transaction(async (tx) => {
    const account = await tx.loyaltyAccount.findUnique({ where: { userId } });
    if (!account) throw new LoyaltyError("No tienes tarjeta de fidelidad.");
    const reward = await tx.reward.findUnique({ where: { id: rewardId } });
    if (!reward || !reward.active) throw new LoyaltyError("Recompensa no disponible.");
    if (tierRank(account.tier) < tierRank(reward.minTier as Tier)) {
      throw new LoyaltyError(`Esta recompensa es para nivel ${reward.minTier} o superior.`);
    }
    if (account.pointsBalance < reward.pointsCost) throw new LoyaltyError("Puntos insuficientes.");
    if (reward.stock !== null) {
      const res = await tx.reward.updateMany({
        where: { id: reward.id, stock: { gt: 0 } },
        data: { stock: { decrement: 1 } },
      });
      if (res.count === 0) throw new LoyaltyError("Recompensa agotada.");
    }

    const redemption = await tx.redemption.create({
      data: {
        code: `CUP-${randomCode(8)}`,
        accountId: account.id,
        rewardId: reward.id,
        pointsSpent: reward.pointsCost,
        expiresAt: addDays(new Date(), 30),
      },
    });
    await spendPoints(tx, account.id, {
      type: "CANJE",
      points: reward.pointsCost,
      description: `Canje: ${reward.name}`,
      redemptionId: redemption.id,
    });
    await recalculateAccount(tx, account.id);
    return redemption;
  });
}

// ---------------------------------------------------------------------
//  Vencimiento de puntos (tarea programada diaria)
// ---------------------------------------------------------------------

export async function expirePoints(now = new Date()) {
  const lots = await prisma.pointTransaction.findMany({
    where: { remaining: { gt: 0 }, expiresAt: { lte: now } },
    select: { id: true, accountId: true, remaining: true },
  });
  const byAccount = new Map<string, typeof lots>();
  for (const lot of lots) byAccount.set(lot.accountId, [...(byAccount.get(lot.accountId) ?? []), lot]);

  let expiredPoints = 0;
  for (const [accountId, accountLots] of byAccount) {
    await prisma.$transaction(async (tx) => {
      const total = accountLots.reduce((s, l) => s + l.remaining, 0);
      for (const lot of accountLots) {
        await tx.pointTransaction.update({ where: { id: lot.id }, data: { remaining: 0 } });
      }
      const current = await tx.pointTransaction.aggregate({ where: { accountId }, _sum: { points: true } });
      await tx.pointTransaction.create({
        data: {
          accountId,
          type: "VENCIMIENTO",
          points: -total,
          balanceAfter: (current._sum.points ?? 0) - total,
          description: "Puntos vencidos",
        },
      });
      await recalculateAccount(tx, accountId);
      expiredPoints += total;
    });
  }
  return { accounts: byAccount.size, expiredPoints };
}
