"use server";

import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/dal";
import { HEALTH_ACTION_POINTS, fromCents } from "@/lib/loyalty/rules";
import {
  LoyaltyError,
  awardHealthAction,
  getProgramConfig,
  previewPurchase,
  registerPurchase,
} from "@/lib/loyalty/service";
import type { HealthActionType } from "@/generated/prisma/enums";

type Result<T> = { ok: true; data: T } | { ok: false; error: string };

async function guard<T>(fn: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    if (e instanceof LoyaltyError) return { ok: false, error: e.message };
    if (e instanceof z.ZodError) return { ok: false, error: e.issues[0]?.message ?? "Datos inválidos." };
    console.error(e);
    return { ok: false, error: "Ocurrió un error inesperado. Inténtalo de nuevo." };
  }
}

const cajero = () => requireRole("CAJERO", "ADMIN");

// ---------------------------------------------------------------------

export type ClienteCaja = {
  cardCode: string;
  name: string;
  ci: string | null;
  tier: string;
  pointsBalance: number;
  discountPercent: number;
};

/** Busca al cliente por código de tarjeta (QR) o por CI. */
export async function buscarCliente(query: string): Promise<Result<ClienteCaja>> {
  await cajero();
  return guard(async () => {
    const q = z.string().trim().min(3, "Escribe o escanea el código de la tarjeta.").parse(query);
    const account = await prisma.loyaltyAccount.findFirst({
      where: q.toUpperCase().startsWith("UCB-") ? { cardCode: q.toUpperCase() } : { user: { ci: q } },
      include: { user: { select: { name: true, ci: true } } },
    });
    if (!account) throw new LoyaltyError("No encontramos una tarjeta con ese código o CI.");
    const { tierRules } = await getProgramConfig();
    return {
      cardCode: account.cardCode,
      name: account.user.name,
      ci: account.user.ci,
      tier: account.tier,
      pointsBalance: account.pointsBalance,
      discountPercent: tierRules.find((t) => t.tier === account.tier)?.discountPercent ?? 0,
    };
  });
}

export type ProductoCaja = {
  id: string;
  sku: string;
  name: string;
  presentation: string | null;
  price: number;
  stock: number;
  requiresPrescription: boolean;
  pointsMultiplier: number;
};

const toProducto = (p: {
  id: string;
  sku: string;
  name: string;
  presentation: string | null;
  price: { toString(): string };
  stock: number;
  requiresPrescription: boolean;
  pointsMultiplier: { toString(): string };
}): ProductoCaja => ({
  id: p.id,
  sku: p.sku,
  name: p.name,
  presentation: p.presentation,
  price: Number(p.price.toString()),
  stock: p.stock,
  requiresPrescription: p.requiresPrescription,
  pointsMultiplier: Number(p.pointsMultiplier.toString()),
});

export async function buscarProductos(query: string): Promise<Result<ProductoCaja[]>> {
  await cajero();
  return guard(async () => {
    const q = z.string().trim().max(60).parse(query);
    if (q.length < 2) return [];
    const products = await prisma.product.findMany({
      where: {
        active: true,
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { sku: { contains: q, mode: "insensitive" } },
          { laboratory: { contains: q, mode: "insensitive" } },
        ],
      },
      orderBy: { name: "asc" },
      take: 8,
    });
    return products.map(toProducto);
  });
}

export type RecetaCaja = {
  code: string;
  patientName: string;
  doctorName: string;
  bonusPoints: number;
  items: { medication: string; dosage: string; pending: number; product: ProductoCaja | null }[];
};

export async function buscarReceta(code: string): Promise<Result<RecetaCaja>> {
  await cajero();
  return guard(async () => {
    const c = z.string().trim().min(3, "Escribe el código de la receta.").parse(code).toUpperCase();
    const rx = await prisma.prescription.findUnique({
      where: { code: c },
      include: { patient: { select: { name: true } }, items: { include: { product: true } } },
    });
    if (!rx) throw new LoyaltyError("Receta no encontrada.");
    if (rx.status === "ANULADA" || rx.status === "DISPENSADA") throw new LoyaltyError("La receta ya fue dispensada o está anulada.");
    if (rx.expiresAt < new Date()) throw new LoyaltyError("La receta está vencida.");
    return {
      code: rx.code,
      patientName: rx.patient.name,
      doctorName: rx.doctorName,
      bonusPoints: rx.bonusPoints,
      items: rx.items.map((i) => ({
        medication: i.medication,
        dosage: i.dosage,
        pending: Math.max(0, i.quantity - i.dispensedQty),
        product: i.product ? toProducto(i.product) : null,
      })),
    };
  });
}

// ---------------------------------------------------------------------

const ventaSchema = z.object({
  cardCode: z.string().trim().nullish(),
  prescriptionCode: z.string().trim().nullish(),
  pointsToRedeem: z.number().int().min(0).default(0),
  items: z
    .array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(999) }))
    .min(1, "Agrega al menos un producto."),
});
export type VentaInput = z.input<typeof ventaSchema>;

export type Cotizacion = {
  subtotal: number;
  tierDiscountPercent: number;
  tierDiscount: number;
  maxRedeemablePoints: number;
  pointsRedeemed: number;
  pointsDiscount: number;
  total: number;
  pointsEarned: number;
};

export async function cotizarVenta(input: VentaInput): Promise<Result<Cotizacion>> {
  await cajero();
  return guard(async () => {
    const v = ventaSchema.parse(input);
    const { quote } = await previewPurchase(v);
    return {
      subtotal: fromCents(quote.subtotalCents),
      tierDiscountPercent: quote.tierDiscountPercent,
      tierDiscount: fromCents(quote.tierDiscountCents),
      maxRedeemablePoints: quote.maxRedeemablePoints,
      pointsRedeemed: quote.pointsRedeemed,
      pointsDiscount: fromCents(quote.pointsDiscountCents),
      total: fromCents(quote.totalCents),
      pointsEarned: quote.pointsEarned,
    };
  });
}

export type Comprobante = {
  code: string;
  createdAt: string;
  clientName: string | null;
  total: number;
  pointsEarned: number;
  pointsRedeemed: number;
  items: { name: string; quantity: number; lineTotal: number }[];
};

export async function registrarVenta(input: VentaInput): Promise<Result<Comprobante>> {
  const user = await cajero();
  return guard(async () => {
    const v = ventaSchema.parse(input);
    const p = await registerPurchase({ ...v, cashierId: user.id });
    return {
      code: p.code,
      createdAt: p.createdAt.toISOString(),
      clientName: p.client?.name ?? null,
      total: Number(p.total),
      pointsEarned: p.pointsEarned,
      pointsRedeemed: p.pointsRedeemed,
      items: p.items.map((i) => ({ name: i.product.name, quantity: i.quantity, lineTotal: Number(i.lineTotal) })),
    };
  });
}

// ---------------------------------------------------------------------

const saludSchema = z.object({
  cardCode: z.string().trim().min(3, "Escanea la tarjeta del paciente."),
  type: z.enum(["CITA_ASISTIDA", "RECETA_CLINICA", "VACUNA", "TRATAMIENTO_COMPLETO", "CHEQUEO_PREVENTIVO"]),
  reference: z.string().trim().min(3, "Escribe la referencia de la clínica (número de cita, vacuna, etc.)."),
});

export async function registrarAccionSalud(input: z.input<typeof saludSchema>): Promise<Result<{ points: number; name: string }>> {
  const user = await cajero();
  return guard(async () => {
    const v = saludSchema.parse(input);
    const account = await prisma.loyaltyAccount.findUnique({
      where: { cardCode: v.cardCode.toUpperCase() },
      include: { user: { select: { name: true } } },
    });
    if (!account) throw new LoyaltyError("Tarjeta no encontrada.");
    await awardHealthAction({
      patientId: account.userId,
      type: v.type as HealthActionType,
      reference: v.reference.toUpperCase(),
      verifiedById: user.id,
    });
    return { points: HEALTH_ACTION_POINTS[v.type as HealthActionType], name: account.user.name };
  });
}
