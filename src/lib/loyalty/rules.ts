/**
 * Reglas puras del programa de puntos (sin base de datos).
 * Todo el dinero se maneja en CENTAVOS (enteros) para evitar errores de redondeo.
 */
import type { HealthActionType, Tier } from "@/generated/prisma/enums";

export const TIER_ORDER: readonly Tier[] = ["BRONCE", "PLATA", "ORO", "PLATINO"] as const;

export interface TierRule {
  tier: Tier;
  minPoints: number;
  discountPercent: number;
  pointsMultiplier: number;
}

export interface LoyaltyRules {
  /** Bs que hay que gastar para ganar 1 punto. */
  bsPerPoint: number;
  /** Valor en Bs de 1 punto al canjear. */
  pointValueBs: number;
  /** % máximo del total (después del descuento de nivel) que se puede pagar con puntos. */
  maxRedeemPercent: number;
}

/** Puntos por defecto para cada acción de salud registrada por la clínica. */
export const HEALTH_ACTION_POINTS: Record<HealthActionType, number> = {
  CITA_ASISTIDA: 50,
  RECETA_CLINICA: 30,
  VACUNA: 100,
  TRATAMIENTO_COMPLETO: 200,
  CHEQUEO_PREVENTIVO: 80,
};

export const HEALTH_ACTION_LABELS: Record<HealthActionType, string> = {
  CITA_ASISTIDA: "Asistencia a cita médica",
  RECETA_CLINICA: "Receta de la Clínica UCEBOL",
  VACUNA: "Vacunación",
  TRATAMIENTO_COMPLETO: "Tratamiento completado",
  CHEQUEO_PREVENTIVO: "Chequeo preventivo",
};

export const toCents = (bs: number | string | { toString(): string }): number =>
  Math.round(Number(bs.toString()) * 100);

export const fromCents = (cents: number): number => cents / 100;

export function tierRank(tier: Tier): number {
  return TIER_ORDER.indexOf(tier);
}

/** Nivel alcanzado con los puntos ganados en la ventana de calificación. */
export function resolveTier(tierPoints: number, rules: TierRule[]): Tier {
  const sorted = [...rules].sort((a, b) => a.minPoints - b.minPoints);
  let current: Tier = sorted[0]?.tier ?? "BRONCE";
  for (const rule of sorted) {
    if (tierPoints >= rule.minPoints) current = rule.tier;
  }
  return current;
}

/** Siguiente nivel y cuántos puntos faltan; null si ya está en el máximo. */
export function nextTierProgress(
  tierPoints: number,
  rules: TierRule[],
): { tier: Tier; pointsNeeded: number; progress: number } | null {
  const sorted = [...rules].sort((a, b) => a.minPoints - b.minPoints);
  const current = resolveTier(tierPoints, sorted);
  const idx = sorted.findIndex((r) => r.tier === current);
  const next = sorted[idx + 1];
  if (!next) return null;
  const base = sorted[idx].minPoints;
  const span = next.minPoints - base;
  return {
    tier: next.tier,
    pointsNeeded: Math.max(0, next.minPoints - tierPoints),
    progress: span > 0 ? Math.min(1, Math.max(0, (tierPoints - base) / span)) : 1,
  };
}

export interface QuoteLine {
  productId: string;
  quantity: number;
  unitPriceCents: number;
  /** Multiplicador de puntos del producto (promociones). */
  pointsMultiplier: number;
}

export interface QuoteInput {
  lines: QuoteLine[];
  /** Regla del nivel del cliente; null = venta sin tarjeta. */
  tierRule: TierRule | null;
  rules: LoyaltyRules;
  pointsToRedeem: number;
  availablePoints: number;
}

export interface QuoteLineResult extends QuoteLine {
  lineTotalCents: number;
  pointsEarned: number;
}

export interface PurchaseQuote {
  subtotalCents: number;
  tierDiscountPercent: number;
  tierDiscountCents: number;
  /** Máximo de puntos que se podrían usar en esta compra. */
  maxRedeemablePoints: number;
  pointsRedeemed: number;
  pointsDiscountCents: number;
  totalCents: number;
  pointsEarned: number;
  lines: QuoteLineResult[];
}

/**
 * Calcula descuentos y puntos de una compra.
 * 1) Subtotal  2) descuento automático del nivel  3) pago parcial con puntos
 * 4) puntos ganados sobre lo que realmente se paga en dinero.
 */
export function quotePurchase(input: QuoteInput): PurchaseQuote {
  const { lines, tierRule, rules } = input;

  for (const l of lines) {
    if (!Number.isInteger(l.quantity) || l.quantity <= 0) {
      throw new Error("La cantidad de cada producto debe ser un entero mayor a 0.");
    }
    if (!Number.isInteger(l.unitPriceCents) || l.unitPriceCents < 0) {
      throw new Error("Precio inválido.");
    }
  }

  const withTotals = lines.map((l) => ({ ...l, lineTotalCents: l.unitPriceCents * l.quantity }));
  const subtotalCents = withTotals.reduce((s, l) => s + l.lineTotalCents, 0);

  const tierDiscountPercent = tierRule ? tierRule.discountPercent : 0;
  const tierDiscountCents = Math.round((subtotalCents * tierDiscountPercent) / 100);
  const afterTierCents = subtotalCents - tierDiscountCents;

  // Canje de puntos (solo clientes con tarjeta)
  const pointValueCents = Math.round(rules.pointValueBs * 100 * 10000) / 10000; // ej. 5 centavos
  const maxRedeemCents = Math.floor((afterTierCents * rules.maxRedeemPercent) / 100);
  const maxRedeemablePoints =
    tierRule && pointValueCents > 0
      ? Math.min(input.availablePoints, Math.floor(maxRedeemCents / pointValueCents))
      : 0;
  const requested = Math.max(0, Math.floor(input.pointsToRedeem || 0));
  const pointsRedeemed = Math.min(requested, maxRedeemablePoints);
  const pointsDiscountCents = Math.round(pointsRedeemed * pointValueCents);

  const totalCents = afterTierCents - pointsDiscountCents;

  // Puntos ganados: proporcionales a lo pagado en dinero en cada línea
  const paidRatio = subtotalCents > 0 ? totalCents / subtotalCents : 0;
  const tierMultiplier = tierRule ? tierRule.pointsMultiplier : 0;
  const centsPerPoint = rules.bsPerPoint * 100;

  const resultLines: QuoteLineResult[] = withTotals.map((l) => {
    const paidCents = l.lineTotalCents * paidRatio;
    const pts = tierRule
      ? Math.floor((paidCents / centsPerPoint) * l.pointsMultiplier * tierMultiplier)
      : 0;
    return { ...l, pointsEarned: pts };
  });
  const pointsEarned = resultLines.reduce((s, l) => s + l.pointsEarned, 0);

  return {
    subtotalCents,
    tierDiscountPercent,
    tierDiscountCents,
    maxRedeemablePoints,
    pointsRedeemed,
    pointsDiscountCents,
    totalCents,
    pointsEarned,
    lines: resultLines,
  };
}

/** Lote de puntos con saldo pendiente (para consumo FIFO: primero los que vencen antes). */
export interface PointLot {
  id: string;
  remaining: number;
  expiresAt: Date | null;
  createdAt: Date;
}

/** Decide de qué lotes se descuentan `points` puntos, empezando por los que vencen primero. */
export function allocateFifo(lots: PointLot[], points: number): { id: string; take: number }[] {
  const ordered = [...lots]
    .filter((l) => l.remaining > 0)
    .sort((a, b) => {
      const ea = a.expiresAt?.getTime() ?? Number.MAX_SAFE_INTEGER;
      const eb = b.expiresAt?.getTime() ?? Number.MAX_SAFE_INTEGER;
      return ea - eb || a.createdAt.getTime() - b.createdAt.getTime();
    });
  const total = ordered.reduce((s, l) => s + l.remaining, 0);
  if (points > total) throw new Error("Puntos insuficientes.");

  const result: { id: string; take: number }[] = [];
  let left = points;
  for (const lot of ordered) {
    if (left <= 0) break;
    const take = Math.min(lot.remaining, left);
    result.push({ id: lot.id, take });
    left -= take;
  }
  return result;
}

export function addMonths(date: Date, months: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86_400_000);
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O/1/I

/** Código aleatorio legible (para tarjetas, cupones y comprobantes). */
export function randomCode(length: number): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (const b of bytes) out += CODE_ALPHABET[b % CODE_ALPHABET.length];
  return out;
}
