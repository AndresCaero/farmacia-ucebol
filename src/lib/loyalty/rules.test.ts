import { describe, expect, it } from "vitest";
import {
  allocateFifo,
  nextTierProgress,
  quotePurchase,
  resolveTier,
  type LoyaltyRules,
  type TierRule,
} from "./rules";

const TIERS: TierRule[] = [
  { tier: "BRONCE", minPoints: 0, discountPercent: 3, pointsMultiplier: 1 },
  { tier: "PLATA", minPoints: 1500, discountPercent: 5, pointsMultiplier: 1.25 },
  { tier: "ORO", minPoints: 4000, discountPercent: 8, pointsMultiplier: 1.5 },
  { tier: "PLATINO", minPoints: 8000, discountPercent: 12, pointsMultiplier: 2 },
];
const RULES: LoyaltyRules = { bsPerPoint: 1, pointValueBs: 0.05, maxRedeemPercent: 50 };

describe("niveles", () => {
  it("asigna el nivel según los puntos", () => {
    expect(resolveTier(0, TIERS)).toBe("BRONCE");
    expect(resolveTier(1499, TIERS)).toBe("BRONCE");
    expect(resolveTier(1500, TIERS)).toBe("PLATA");
    expect(resolveTier(9000, TIERS)).toBe("PLATINO");
  });

  it("calcula lo que falta para el siguiente nivel", () => {
    expect(nextTierProgress(750, TIERS)).toEqual({ tier: "PLATA", pointsNeeded: 750, progress: 0.5 });
    expect(nextTierProgress(8000, TIERS)).toBeNull();
  });
});

describe("cotización de compra", () => {
  const line = { productId: "p1", quantity: 2, unitPriceCents: 5000, pointsMultiplier: 1 }; // Bs 100

  it("venta sin tarjeta: sin descuento ni puntos", () => {
    const q = quotePurchase({ lines: [line], tierRule: null, rules: RULES, pointsToRedeem: 100, availablePoints: 0 });
    expect(q.totalCents).toBe(10000);
    expect(q.pointsEarned).toBe(0);
    expect(q.pointsRedeemed).toBe(0);
  });

  it("aplica el descuento del nivel y otorga puntos con multiplicador", () => {
    const q = quotePurchase({ lines: [line], tierRule: TIERS[2], rules: RULES, pointsToRedeem: 0, availablePoints: 0 });
    expect(q.tierDiscountCents).toBe(800); // 8% de Bs 100
    expect(q.totalCents).toBe(9200);
    expect(q.pointsEarned).toBe(138); // floor(92 * 1.5)
  });

  it("limita el canje al % máximo y al saldo disponible", () => {
    const q = quotePurchase({ lines: [line], tierRule: TIERS[0], rules: RULES, pointsToRedeem: 5000, availablePoints: 5000 });
    // tras 3%: Bs 97 → máx 50% = Bs 48.50 → 970 puntos
    expect(q.maxRedeemablePoints).toBe(970);
    expect(q.pointsRedeemed).toBe(970);
    expect(q.pointsDiscountCents).toBe(4850);
    expect(q.totalCents).toBe(4850);
  });

  it("no gana puntos sobre la parte pagada con puntos", () => {
    const q = quotePurchase({ lines: [line], tierRule: TIERS[0], rules: RULES, pointsToRedeem: 970, availablePoints: 970 });
    expect(q.pointsEarned).toBe(48); // floor(48.50)
  });

  it("rechaza cantidades inválidas", () => {
    expect(() =>
      quotePurchase({ lines: [{ ...line, quantity: 0 }], tierRule: null, rules: RULES, pointsToRedeem: 0, availablePoints: 0 }),
    ).toThrow();
  });
});

describe("consumo FIFO de puntos", () => {
  const d = (s: string) => new Date(s);
  const lots = [
    { id: "b", remaining: 100, expiresAt: d("2027-06-01"), createdAt: d("2026-06-01") },
    { id: "a", remaining: 50, expiresAt: d("2027-01-01"), createdAt: d("2026-01-01") },
  ];

  it("usa primero los puntos que vencen antes", () => {
    expect(allocateFifo(lots, 80)).toEqual([
      { id: "a", take: 50 },
      { id: "b", take: 30 },
    ]);
  });

  it("falla si no alcanzan los puntos", () => {
    expect(() => allocateFifo(lots, 151)).toThrow("Puntos insuficientes.");
  });
});
