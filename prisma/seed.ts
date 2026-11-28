/**
 * Datos de prueba para desarrollo local (rama Neon "dev").
 * Es idempotente: se puede ejecutar varias veces sin duplicar datos.
 *   pnpm db:seed
 *
 * Usuarios de prueba (contraseña para todos: la de SEED_PASSWORD en el .env):
 *   admin@ucebol.test   → ADMIN
 *   cajero@ucebol.test  → CAJERO
 *   maria@ucebol.test   → CLIENTE (nivel Oro con historial)
 *   carlos@ucebol.test  → CLIENTE (paciente crónico con receta de la clínica, Bronce)
 *   lucia@ucebol.test   → CLIENTE (nueva, Bronce)
 */
import "dotenv/config";
import { hashPassword } from "better-auth/crypto";
import { prisma } from "../src/lib/db";
import {
  awardHealthAction,
  createLoyaltyAccount,
  registerPurchase,
} from "../src/lib/loyalty/service";
import { addDays, addMonths, randomCode } from "../src/lib/loyalty/rules";
import type { Role } from "../src/generated/prisma/enums";

function leerPasswordSeed(): string {
  const valor = process.env.SEED_PASSWORD;
  if (!valor || valor.length < 8) {
    throw new Error("Define SEED_PASSWORD (mínimo 8 caracteres) en el .env antes de ejecutar el seed.");
  }
  return valor;
}
const PASSWORD = leerPasswordSeed();

async function seedProgram() {
  await prisma.loyaltySettings.upsert({
    where: { id: 1 },
    create: { id: 1 },
    update: {},
  });

  const tiers = [
    {
      tier: "BRONCE" as const,
      name: "Bronce",
      minPoints: 0,
      discountPercent: 3,
      pointsMultiplier: 1,
      color: "#B0723F",
      benefits: ["3% de descuento en cada compra", "1 punto por cada Bs 1", "Bono de cumpleaños"],
    },
    {
      tier: "PLATA" as const,
      name: "Plata",
      minPoints: 1500,
      discountPercent: 5,
      pointsMultiplier: 1.25,
      color: "#8E9AA6",
      benefits: ["5% de descuento en cada compra", "Puntos x1.25", "Recordatorios de recompra"],
    },
    {
      tier: "ORO" as const,
      name: "Oro",
      minPoints: 4000,
      discountPercent: 8,
      pointsMultiplier: 1.5,
      color: "#C9A227",
      benefits: ["8% de descuento en cada compra", "Puntos x1.5", "Chequeo preventivo anual gratis"],
    },
    {
      tier: "PLATINO" as const,
      name: "Platino",
      minPoints: 8000,
      discountPercent: 12,
      pointsMultiplier: 2,
      color: "#3F4A5A",
      benefits: [
        "12% de descuento en cada compra",
        "Puntos x2",
        "Atención prioritaria en farmacia y clínica",
        "Entrega a domicilio sin costo",
      ],
    },
  ];
  for (const t of tiers) {
    await prisma.tierConfig.upsert({ where: { tier: t.tier }, create: t, update: t });
  }
}

const CATEGORIES = [
  { name: "Medicamentos", slug: "medicamentos" },
  { name: "Enfermedades crónicas", slug: "cronicos" },
  { name: "Vitaminas y suplementos", slug: "vitaminas" },
  { name: "Cuidado personal", slug: "cuidado-personal" },
  { name: "Bebés y maternidad", slug: "bebes" },
  { name: "Dermocosmética", slug: "dermocosmetica" },
  { name: "Primeros auxilios", slug: "primeros-auxilios" },
];

type SeedProduct = {
  sku: string;
  name: string;
  category: string;
  price: number;
  laboratory?: string;
  presentation?: string;
  requiresPrescription?: boolean;
  isChronic?: boolean;
  refillDays?: number;
  pointsMultiplier?: number;
  stock?: number;
};

const PRODUCTS: SeedProduct[] = [
  { sku: "MED-001", name: "Paracetamol 500 mg", category: "medicamentos", price: 12, laboratory: "Inti", presentation: "Caja x 20 tabletas" },
  { sku: "MED-002", name: "Ibuprofeno 400 mg", category: "medicamentos", price: 18.5, laboratory: "Bagó", presentation: "Caja x 20 tabletas" },
  { sku: "MED-003", name: "Amoxicilina 500 mg", category: "medicamentos", price: 35, laboratory: "Inti", presentation: "Caja x 21 cápsulas", requiresPrescription: true },
  { sku: "MED-004", name: "Loratadina 10 mg", category: "medicamentos", price: 15, laboratory: "Vita", presentation: "Caja x 10 tabletas" },
  { sku: "MED-005", name: "Omeprazol 20 mg", category: "medicamentos", price: 22, laboratory: "Sigma", presentation: "Caja x 14 cápsulas" },
  { sku: "MED-006", name: "Azitromicina 500 mg", category: "medicamentos", price: 48, laboratory: "Bagó", presentation: "Caja x 3 tabletas", requiresPrescription: true },
  { sku: "CRO-001", name: "Losartán 50 mg", category: "cronicos", price: 42, laboratory: "Inti", presentation: "Caja x 30 tabletas", isChronic: true, refillDays: 30, requiresPrescription: true },
  { sku: "CRO-002", name: "Metformina 850 mg", category: "cronicos", price: 38, laboratory: "Sigma", presentation: "Caja x 30 tabletas", isChronic: true, refillDays: 30, requiresPrescription: true },
  { sku: "CRO-003", name: "Atorvastatina 20 mg", category: "cronicos", price: 65, laboratory: "Bagó", presentation: "Caja x 30 tabletas", isChronic: true, refillDays: 30, requiresPrescription: true },
  { sku: "CRO-004", name: "Levotiroxina 100 mcg", category: "cronicos", price: 55, laboratory: "Merck", presentation: "Caja x 50 tabletas", isChronic: true, refillDays: 50, requiresPrescription: true },
  { sku: "CRO-005", name: "Tiras reactivas de glucosa", category: "cronicos", price: 120, laboratory: "Accu-Chek", presentation: "Caja x 50 tiras", isChronic: true, refillDays: 30, pointsMultiplier: 2 },
  { sku: "VIT-001", name: "Vitamina C 1 g efervescente", category: "vitaminas", price: 28, laboratory: "Bayer", presentation: "Tubo x 10" },
  { sku: "VIT-002", name: "Complejo B", category: "vitaminas", price: 32, laboratory: "Inti", presentation: "Frasco x 30 tabletas" },
  { sku: "VIT-003", name: "Omega 3 1000 mg", category: "vitaminas", price: 95, laboratory: "Nature's Bounty", presentation: "Frasco x 60 cápsulas", pointsMultiplier: 2 },
  { sku: "VIT-004", name: "Calcio + Vitamina D3", category: "vitaminas", price: 58, laboratory: "Vita", presentation: "Frasco x 60 tabletas" },
  { sku: "CUI-001", name: "Protector solar FPS 50", category: "cuidado-personal", price: 110, laboratory: "La Roche-Posay", presentation: "Tubo 50 ml" },
  { sku: "CUI-002", name: "Alcohol en gel 500 ml", category: "cuidado-personal", price: 25 },
  { sku: "CUI-003", name: "Cepillo dental suave", category: "cuidado-personal", price: 14 },
  { sku: "BEB-001", name: "Pañales talla M", category: "bebes", price: 89, presentation: "Paquete x 40" },
  { sku: "BEB-002", name: "Toallitas húmedas", category: "bebes", price: 22, presentation: "Paquete x 80" },
  { sku: "BEB-003", name: "Ácido fólico 5 mg", category: "bebes", price: 18, presentation: "Caja x 30 tabletas" },
  { sku: "DER-001", name: "Crema hidratante facial", category: "dermocosmetica", price: 135, laboratory: "Cetaphil", presentation: "Frasco 88 ml" },
  { sku: "DER-002", name: "Gel limpiador piel grasa", category: "dermocosmetica", price: 98, laboratory: "Avène", presentation: "Tubo 200 ml" },
  { sku: "PRI-001", name: "Gasas estériles", category: "primeros-auxilios", price: 9, presentation: "Sobre x 10" },
  { sku: "PRI-002", name: "Termómetro digital", category: "primeros-auxilios", price: 45 },
  { sku: "PRI-003", name: "Tensiómetro digital de brazo", category: "primeros-auxilios", price: 380, laboratory: "Omron", pointsMultiplier: 1.5 },
];

async function seedCatalog() {
  const catIds = new Map<string, string>();
  for (const c of CATEGORIES) {
    const cat = await prisma.category.upsert({ where: { slug: c.slug }, create: c, update: { name: c.name } });
    catIds.set(c.slug, cat.id);
  }
  for (const p of PRODUCTS) {
    const { category, ...rest } = p;
    const data = { ...rest, stock: p.stock ?? 200, categoryId: catIds.get(category)! };
    await prisma.product.upsert({ where: { sku: p.sku }, create: data, update: data });
  }
  return catIds;
}

async function seedUser(email: string, name: string, role: Role, extra: { ci?: string; phone?: string } = {}) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return existing;

  const id = crypto.randomUUID();
  const user = await prisma.user.create({
    data: { id, email, name, role, emailVerified: true, ...extra },
  });
  await prisma.account.create({
    data: {
      id: crypto.randomUUID(),
      accountId: id,
      providerId: "credential",
      userId: id,
      password: await hashPassword(PASSWORD),
    },
  });
  if (role === "CLIENTE") await createLoyaltyAccount(id);
  return user;
}

async function seedRewards() {
  if ((await prisma.reward.count()) > 0) return;
  const omega = await prisma.product.findUnique({ where: { sku: "VIT-003" } });
  const vitC = await prisma.product.findUnique({ where: { sku: "VIT-001" } });
  await prisma.reward.createMany({
    data: [
      { name: "Cupón de Bs 10", description: "Descuento en tu próxima compra", type: "DESCUENTO_FIJO", pointsCost: 200, valueBs: 10 },
      { name: "Cupón de Bs 30", description: "Descuento en tu próxima compra", type: "DESCUENTO_FIJO", pointsCost: 550, valueBs: 30 },
      { name: "Vitamina C gratis", type: "PRODUCTO_GRATIS", pointsCost: 500, productId: vitC?.id, stock: 50 },
      { name: "Omega 3 gratis", type: "PRODUCTO_GRATIS", pointsCost: 1600, productId: omega?.id, minTier: "PLATA", stock: 20 },
      { name: "Control de presión y glucosa", description: "En la Clínica UCEBOL", type: "SERVICIO_CLINICA", pointsCost: 300 },
      { name: "Consulta de medicina general", description: "En la Clínica UCEBOL", type: "SERVICIO_CLINICA", pointsCost: 1200, minTier: "ORO" },
    ],
  });
}

async function seedChallenges(catIds: Map<string, string>) {
  if ((await prisma.challenge.count()) > 0) return;
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - 2, 1);
  const end = addMonths(start, 12);
  await prisma.challenge.createMany({
    data: [
      { title: "Tratamiento al día", description: "Compra tu medicamento crónico 3 meses seguidos", type: "MESES_CONSECUTIVOS", target: 3, rewardPoints: 500, categoryId: catIds.get("cronicos"), icon: "pill", startsAt: start, endsAt: end },
      { title: "Cliente frecuente", description: "Haz 5 compras en la farmacia", type: "CANTIDAD_COMPRAS", target: 5, rewardPoints: 250, icon: "bag", startsAt: start, endsAt: end },
      { title: "Escudo protector", description: "Vacúnate en la Clínica UCEBOL", type: "ACCION_SALUD", target: 1, rewardPoints: 150, healthActionType: "VACUNA", icon: "shield", startsAt: start, endsAt: end },
      { title: "Bienestar total", description: "Gasta Bs 500 en vitaminas y suplementos", type: "MONTO_GASTADO", target: 500, rewardPoints: 300, categoryId: catIds.get("vitaminas"), icon: "sparkles", startsAt: start, endsAt: end },
    ],
  });
}

async function seedActivity(cashierId: string, maria: string, carlos: string) {
  if ((await prisma.purchase.count()) > 0) return;
  const sku = async (s: string) => (await prisma.product.findUniqueOrThrow({ where: { sku: s } })).id;
  const card = async (userId: string) =>
    (await prisma.loyaltyAccount.findUniqueOrThrow({ where: { userId } })).cardCode;

  // Receta de la clínica para Carlos (paciente hipertenso y diabético)
  const rx = await prisma.prescription.create({
    data: {
      code: `RX-${randomCode(6)}`,
      patientId: carlos,
      doctorName: "Dra. Ana Rojas",
      specialty: "Medicina interna",
      diagnosis: "Hipertensión arterial y diabetes tipo 2",
      expiresAt: addDays(new Date(), 90),
      items: {
        create: [
          { productId: await sku("CRO-001"), medication: "Losartán 50 mg", dosage: "1 tableta cada 24 horas", quantity: 3 },
          { productId: await sku("CRO-002"), medication: "Metformina 850 mg", dosage: "1 tableta con almuerzo y cena", quantity: 6 },
        ],
      },
    },
  });

  await registerPurchase({
    cashierId,
    cardCode: await card(carlos),
    prescriptionCode: rx.code,
    items: [
      { productId: await sku("CRO-001"), quantity: 1 },
      { productId: await sku("CRO-002"), quantity: 2 },
      { productId: await sku("CRO-005"), quantity: 1 },
    ],
  });
  await awardHealthAction({ patientId: carlos, type: "CITA_ASISTIDA", reference: "CITA-DEMO-1001", verifiedById: cashierId });
  await awardHealthAction({ patientId: carlos, type: "CHEQUEO_PREVENTIVO", reference: "CHQ-DEMO-2001", verifiedById: cashierId });

  // María: cliente frecuente con compras grandes
  for (const items of [
    [{ s: "PRI-003", q: 1 }, { s: "VIT-003", q: 2 }],
    [{ s: "DER-001", q: 2 }, { s: "CUI-001", q: 2 }],
    [{ s: "VIT-003", q: 3 }, { s: "VIT-004", q: 2 }, { s: "BEB-001", q: 4 }],
    [{ s: "PRI-003", q: 2 }, { s: "DER-002", q: 3 }, { s: "VIT-003", q: 4 }],
    [{ s: "CUI-001", q: 3 }, { s: "DER-001", q: 3 }, { s: "VIT-003", q: 3 }],
  ]) {
    await registerPurchase({
      cashierId,
      cardCode: await card(maria),
      items: await Promise.all(items.map(async (i) => ({ productId: await sku(i.s), quantity: i.q }))),
    });
  }
  await awardHealthAction({ patientId: maria, type: "VACUNA", reference: "VAC-DEMO-3001", verifiedById: cashierId });

  // Venta sin tarjeta
  await registerPurchase({ cashierId, items: [{ productId: await sku("MED-001"), quantity: 2 }] });
}

async function main() {
  console.log("🌱 Cargando datos de prueba…");
  await seedProgram();
  const catIds = await seedCatalog();

  await seedUser("admin@ucebol.test", "Administración UCEBOL", "ADMIN");
  const cajero = await seedUser("cajero@ucebol.test", "Cajero Farmacia", "CAJERO");
  const maria = await seedUser("maria@ucebol.test", "María Fernández", "CLIENTE", { ci: "7845123", phone: "70012345" });
  const carlos = await seedUser("carlos@ucebol.test", "Carlos Gutiérrez", "CLIENTE", { ci: "5123987", phone: "71198765" });
  await seedUser("lucia@ucebol.test", "Lucía Mamani", "CLIENTE", { ci: "9988776", phone: "72255443" });

  await seedRewards();
  await seedChallenges(catIds);
  await seedActivity(cajero.id, maria.id, carlos.id);

  const accounts = await prisma.loyaltyAccount.findMany({ include: { user: { select: { email: true } } } });
  console.table(
    accounts.map((a) => ({ email: a.user.email, tarjeta: a.cardCode, nivel: a.tier, saldo: a.pointsBalance, puntosNivel: a.tierPoints })),
  );
  console.log("✅ Listo.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
