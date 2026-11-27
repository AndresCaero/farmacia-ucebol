import "server-only";
import { prisma } from "@/lib/db";
import { addDays } from "./rules";

type MesRow = { mes: Date; emitidos: bigint | null; canjeados: bigint | null };
type VentaMesRow = { mes: Date; total: string | null; ventas: bigint };
type TopRow = { name: string; cantidad: bigint; monto: string };

/** Métricas del panel de administración. */
export async function getAdminMetrics() {
  const now = new Date();
  const hace30 = addDays(now, -30);
  const hace90 = addDays(now, -90);
  const inicioSerie = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    socios,
    sociosNuevos,
    ventas30,
    circulacion,
    settings,
    porNivel,
    puntosMes,
    ventasMes,
    top,
    recientes,
    salud,
  ] = await Promise.all([
    prisma.loyaltyAccount.count(),
    prisma.loyaltyAccount.count({ where: { createdAt: { gte: hace30 } } }),
    prisma.purchase.aggregate({
      where: { status: "COMPLETADA", createdAt: { gte: hace30 } },
      _sum: { total: true },
      _count: true,
    }),
    prisma.loyaltyAccount.aggregate({ _sum: { pointsBalance: true } }),
    prisma.loyaltySettings.findUnique({ where: { id: 1 } }),
    prisma.loyaltyAccount.groupBy({ by: ["tier"], _count: true }),
    prisma.$queryRaw<MesRow[]>`
      SELECT date_trunc('month', "createdAt") AS mes,
             SUM(CASE WHEN type IN ('COMPRA','SALUD','RETO','BONO') THEN points ELSE 0 END) AS emitidos,
             SUM(CASE WHEN type = 'CANJE' THEN -points ELSE 0 END) AS canjeados
      FROM "PointTransaction"
      WHERE "createdAt" >= ${inicioSerie}
      GROUP BY 1 ORDER BY 1`,
    prisma.$queryRaw<VentaMesRow[]>`
      SELECT date_trunc('month', "createdAt") AS mes, SUM(total)::text AS total, COUNT(*) AS ventas
      FROM "Purchase"
      WHERE status = 'COMPLETADA' AND "createdAt" >= ${inicioSerie}
      GROUP BY 1 ORDER BY 1`,
    prisma.$queryRaw<TopRow[]>`
      SELECT p.name, SUM(i.quantity) AS cantidad, SUM(i."lineTotal")::text AS monto
      FROM "PurchaseItem" i
      JOIN "Purchase" pu ON pu.id = i."purchaseId"
      JOIN "Product" p ON p.id = i."productId"
      WHERE pu.status = 'COMPLETADA' AND pu."createdAt" >= ${hace90}
      GROUP BY p.name ORDER BY SUM(i."lineTotal") DESC LIMIT 6`,
    prisma.purchase.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { client: { select: { name: true } }, cashier: { select: { name: true } } },
    }),
    prisma.healthAction.groupBy({ by: ["type"], where: { createdAt: { gte: hace90 } }, _count: true }),
  ]);

  // Serie mensual completa (6 meses, incluyendo meses sin datos)
  const meses = Array.from({ length: 6 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - 5 + i, 1));
  const key = (d: Date) => `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
  const keyLocal = (d: Date) => `${d.getFullYear()}-${d.getMonth()}`;
  const pMap = new Map(puntosMes.map((r) => [key(r.mes), r]));
  const vMap = new Map(ventasMes.map((r) => [key(r.mes), r]));

  const serie = meses.map((m) => {
    const p = pMap.get(keyLocal(m));
    const v = vMap.get(keyLocal(m));
    return {
      mes: m.toLocaleDateString("es-BO", { month: "short" }).replace(".", ""),
      mesLargo: m.toLocaleDateString("es-BO", { month: "long", year: "numeric" }),
      emitidos: Number(p?.emitidos ?? 0),
      canjeados: Number(p?.canjeados ?? 0),
      ventasBs: Number(v?.total ?? 0),
      ventas: Number(v?.ventas ?? 0),
    };
  });

  const pointValue = Number(settings?.pointValueBs ?? 0.05);
  const puntosCirculacion = circulacion._sum.pointsBalance ?? 0;

  return {
    socios,
    sociosNuevos,
    ventas30: { cantidad: ventas30._count, total: Number(ventas30._sum.total ?? 0) },
    puntosCirculacion,
    pasivoBs: puntosCirculacion * pointValue,
    porNivel: (["BRONCE", "PLATA", "ORO", "PLATINO"] as const).map((t) => ({
      tier: t,
      count: porNivel.find((x) => x.tier === t)?._count ?? 0,
    })),
    serie,
    top: top.map((t) => ({ name: t.name, cantidad: Number(t.cantidad), monto: Number(t.monto) })),
    recientes,
    salud,
  };
}
