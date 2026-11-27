import type { Metadata } from "next";
import { Suspense } from "react";
import { requireRole } from "@/lib/dal";
import { getAdminMetrics } from "@/lib/loyalty/admin-queries";
import { HEALTH_ACTION_LABELS } from "@/lib/loyalty/rules";
import { Barras, Columnas } from "@/components/graficos";
import { TIER_LABEL, bs, pts } from "@/components/marca";

export const metadata: Metadata = { title: "Panel de administración" };

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="envase text-[2rem] font-black">Panel del club</h1>
      <Suspense fallback={<div className="mt-6 h-[32rem] animate-pulse rounded-[3px] bg-carton" aria-busy="true" />}>
        <Panel />
      </Suspense>
    </div>
  );
}

async function Panel() {
  await requireRole("ADMIN");
  const m = await getAdminMetrics();
  const mesActual = m.serie[m.serie.length - 1];
  const tasaCanje = mesActual.emitidos > 0 ? Math.round((mesActual.canjeados / mesActual.emitidos) * 100) : 0;

  return (
    <div className="mt-6 space-y-8">
      {/* Etiqueta de resumen: cuatro cifras en una sola franja */}
      <dl className="caja grid grid-cols-2 divide-filete overflow-hidden md:grid-cols-4 md:divide-x">
        {[
          { label: "Socios del club", value: pts(m.socios), sub: `+${pts(m.sociosNuevos)} en 30 días` },
          { label: "Ventas (30 días)", value: bs(m.ventas30.total), sub: `${pts(m.ventas30.cantidad)} ventas` },
          { label: "Puntos en circulación", value: pts(m.puntosCirculacion), sub: `${bs(m.pasivoBs)} de compromiso` },
          { label: "Canje este mes", value: `${tasaCanje}%`, sub: "de los puntos emitidos" },
        ].map((k, i) => (
          <div key={k.label} className={`px-5 py-4 ${i < 2 ? "border-b border-filete md:border-b-0" : ""} ${i % 2 === 1 ? "border-l border-filete md:border-l-0" : ""}`}>
            <dt className="envase-estrecho text-[0.92rem] font-bold text-tinta-suave">{k.label}</dt>
            <dd className="cifra mt-1 text-[1.75rem] leading-tight font-black">{k.value}</dd>
            <dd className="text-[0.92rem] text-tinta-suave">{k.sub}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <Columnas
          titulo="Puntos emitidos y canjeados"
          etiqueta="Puntos emitidos y canjeados por mes"
          datos={m.serie}
          series={[
            { key: "emitidos", label: "Emitidos", color: "#0c5496" },
            { key: "canjeados", label: "Canjeados", color: "#e0a040" },
          ]}
        />
        <Columnas
          titulo="Ventas por mes (Bs)"
          etiqueta="Monto vendido por mes en bolivianos"
          datos={m.serie}
          series={[{ key: "ventasBs", label: "Ventas", color: "#0c5496" }]}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <Barras
          titulo="Socios por nivel"
          datos={m.porNivel.map((n) => ({ label: TIER_LABEL[n.tier], value: n.count }))}
        />
        <section aria-labelledby="top" className="caja">
          <h2 id="top" className="envase border-b-2 border-marino px-5 py-3 text-[1.25rem] font-extrabold">
            Productos más vendidos (90 días)
          </h2>
          <table className="w-full text-left text-[0.98rem]">
            <thead>
              <tr className="border-b border-filete">
                <th scope="col" className="envase-estrecho px-5 py-2 font-bold">Producto</th>
                <th scope="col" className="envase-estrecho px-5 py-2 text-right font-bold">Unid.</th>
                <th scope="col" className="envase-estrecho px-5 py-2 text-right font-bold">Monto</th>
              </tr>
            </thead>
            <tbody>
              {m.top.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-5 py-6 text-center text-tinta-suave">
                    Aún no hay ventas en este periodo.
                  </td>
                </tr>
              )}
              {m.top.map((t) => (
                <tr key={t.name} className="border-b border-filete last:border-0">
                  <td className="px-5 py-2">{t.name}</td>
                  <td className="cifra px-5 py-2 text-right">{pts(t.cantidad)}</td>
                  <td className="cifra px-5 py-2 text-right font-bold">{bs(t.monto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section aria-labelledby="recientes" className="caja overflow-x-auto">
          <h2 id="recientes" className="envase border-b-2 border-marino px-5 py-3 text-[1.25rem] font-extrabold">
            Últimas ventas
          </h2>
          <table className="w-full min-w-[34rem] text-left text-[0.95rem]">
            <thead>
              <tr className="border-b border-filete">
                <th scope="col" className="envase-estrecho px-5 py-2 font-bold">Comprobante</th>
                <th scope="col" className="envase-estrecho px-5 py-2 font-bold">Cliente</th>
                <th scope="col" className="envase-estrecho px-5 py-2 text-right font-bold">Total</th>
                <th scope="col" className="envase-estrecho px-5 py-2 text-right font-bold">Puntos</th>
              </tr>
            </thead>
            <tbody>
              {m.recientes.map((p) => (
                <tr key={p.id} className="border-b border-filete last:border-0">
                  <td className="px-5 py-2">
                    <span className="cifra block font-semibold">{p.code}</span>
                    <span className="text-[0.85rem] text-tinta-suave">
                      {p.createdAt.toLocaleString("es-BO", { dateStyle: "short", timeStyle: "short" })}
                    </span>
                  </td>
                  <td className="px-5 py-2">{p.client?.name ?? <span className="text-tinta-suave">Sin tarjeta</span>}</td>
                  <td className="cifra px-5 py-2 text-right font-bold">{bs(p.total)}</td>
                  <td className="cifra px-5 py-2 text-right text-vida">
                    {p.pointsEarned > 0 ? `+${pts(p.pointsEarned)}` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section aria-labelledby="salud-admin" className="caja">
          <h2 id="salud-admin" className="envase border-b-2 border-marino px-5 py-3 text-[1.25rem] font-extrabold">
            Acciones de salud (90 días)
          </h2>
          <ul className="prospecto px-5">
            {m.salud.length === 0 && <li className="py-6 text-center text-tinta-suave">Sin registros todavía.</li>}
            {m.salud.map((s) => (
              <li key={s.type} className="flex items-baseline justify-between gap-3 py-2.5">
                <span>{HEALTH_ACTION_LABELS[s.type]}</span>
                <span className="cifra font-bold text-vida">{pts(s._count)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
