import type { Metadata } from "next";
import { Suspense } from "react";
import { requireRole } from "@/lib/dal";
import { getClientDashboard } from "@/lib/loyalty/queries";
import { Blister, TarjetaSolapa } from "@/components/tarjeta-solapa";
import { TIER_BG, TIER_LABEL, bs, pts } from "@/components/marca";
import { IconAlerta, IconCapsula, IconCheck, IconReceta, IconRegalo, IconTrofeo } from "@/components/icons";
import { BotonCanje } from "./boton-canje";

export const metadata: Metadata = { title: "Mi club" };

const fecha = (d: Date) => d.toLocaleDateString("es-BO", { day: "numeric", month: "short", year: "numeric" });

const TIPO_MOV: Record<string, { label: string; cls: string }> = {
  COMPRA: { label: "Compra", cls: "text-ucebol" },
  SALUD: { label: "Salud", cls: "text-vida" },
  RETO: { label: "Reto", cls: "text-vida" },
  BONO: { label: "Bono", cls: "text-vida" },
  CANJE: { label: "Canje", cls: "text-marino" },
  VENCIMIENTO: { label: "Vencidos", cls: "text-alerta" },
  AJUSTE: { label: "Ajuste", cls: "text-tinta-suave" },
};

export default function MiClubPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<CargandoClub />}>
      <MiClub searchParams={props.searchParams} />
    </Suspense>
  );
}

async function MiClub({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireRole("CLIENTE");
  const data = await getClientDashboard(user.id);
  const { bienvenida } = await searchParams;

  if (!data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="envase text-[2rem] font-black">Tu tarjeta se está preparando</h1>
        <p className="mt-3 text-tinta-suave">Vuelve a cargar la página en unos segundos.</p>
      </div>
    );
  }

  const { account, next } = data;
  const retosCompletos = data.retos.filter((r) => r.completedAt).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {bienvenida && (
        <p role="status" className="mb-6 flex items-center gap-3 rounded-[3px] bg-vida px-4 py-3 text-white">
          <IconCheck size={22} />
          <span>
            ¡Bienvenido al Club Vital, {user.name.split(" ")[0]}! Ya tienes tu tarjeta y tus puntos de regalo.
          </span>
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[22rem_1fr]">
        {/* Solapa: la tarjeta digital */}
        <section aria-labelledby="tarjeta" className="lg:sticky lg:top-6 lg:self-start">
          <h1 id="tarjeta" className="sr-only">
            Mi tarjeta Club Vital
          </h1>
          <TarjetaSolapa
            tier={account.tier}
            cardCode={account.cardCode}
            points={account.pointsBalance}
            pointsSub={`puntos · ${bs(account.pointsBalance * data.pointValueBs)}`}
            discountPercent={data.discountPercent}
            qrSize={200}
            qrLabel={`Código QR de tu tarjeta ${account.cardCode}. Muéstralo en caja al pagar.`}
          />
          <p className="mt-2 text-center text-[0.95rem] text-tinta-suave">Muestra el código en caja al pagar</p>

          {/* Concentración hacia el siguiente nivel */}
          <div className="caja mt-5 px-5 py-4">
            {next ? (
              <>
                <p className="flex items-baseline justify-between gap-3">
                  <span className="font-bold">Hacia nivel {TIER_LABEL[next.tier]}</span>
                  <span className="cifra text-[0.98rem] text-tinta-suave">
                    {pts(account.tierPoints)} / {pts(account.tierPoints + next.pointsNeeded)}
                  </span>
                </p>
                <div
                  className="mt-3 h-4 overflow-hidden rounded-[2px] bg-mostrador"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(next.progress * 100)}
                  aria-label={`Progreso hacia nivel ${TIER_LABEL[next.tier]}`}
                >
                  <div className={`${TIER_BG[next.tier]} llenar-progreso h-full`} style={{ width: `${next.progress * 100}%` }} />
                </div>
                <p className="mt-2 text-[0.98rem] text-tinta-suave">
                  Te faltan <strong className="text-marino">{pts(next.pointsNeeded)} puntos</strong> ganados en los
                  últimos 12 meses.
                </p>
              </>
            ) : (
              <p className="font-bold">Estás en el nivel más alto. ¡Gracias por cuidarte con nosotros!</p>
            )}
            <p className="mt-3 border-t border-filete pt-3 text-[0.95rem] text-tinta-suave">
              Tus puntos ganan x{data.multiplier.toLocaleString("es-BO")} en este nivel.
            </p>
          </div>

          {data.porVencer.puntos > 0 && data.porVencer.desde && (
            <p className="mt-4 flex items-start gap-2 rounded-[3px] border border-ambar bg-ambar-claro px-4 py-3 text-[0.98rem]">
              <IconAlerta size={20} className="mt-0.5 shrink-0 text-marino" />
              <span>
                <strong>{pts(data.porVencer.puntos)} puntos</strong> vencen desde el {fecha(data.porVencer.desde)}.
                Úsalos en tu próxima compra.
              </span>
            </p>
          )}
        </section>

        <div className="space-y-10">
          {/* Cupones listos */}
          {data.cupones.length > 0 && (
            <section aria-labelledby="cupones">
              <h2 id="cupones" className="envase text-[1.75rem] font-extrabold">
                Cupones listos para usar
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {data.cupones.map((c) => (
                  <li key={c.id} className="caja flex items-center justify-between gap-4 border-dashed px-4 py-3">
                    <div>
                      <p className="font-bold">{c.reward.name}</p>
                      <p className="text-[0.92rem] text-tinta-suave">Válido hasta el {fecha(c.expiresAt)}</p>
                    </div>
                    <p className="cifra shrink-0 text-[1.15rem] font-bold tracking-[0.06em] whitespace-nowrap text-ucebol">{c.code}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Blíster de retos */}
          <section aria-labelledby="retos">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="retos" className="envase text-[1.75rem] font-extrabold">
                Retos
              </h2>
              <p className="text-[0.98rem] text-tinta-suave">
                {retosCompletos} de {data.retos.length} completados
              </p>
            </div>
            {data.retos.length === 0 ? (
              <p className="mt-3 text-tinta-suave">No hay retos activos por ahora.</p>
            ) : (
              <ul className="prospecto caja mt-4 px-4 sm:px-5">
                {data.retos.map((r) => {
                  const hecho = !!r.completedAt;
                  return (
                    <li key={r.id} className="flex gap-4 py-4">
                      <span
                        className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-[3px] ${
                          hecho ? "bg-vida text-white" : "bg-mostrador text-ucebol"
                        }`}
                      >
                        {hecho ? <IconCheck size={22} /> : <IconTrofeo size={22} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <p className="font-bold leading-snug">{r.title}</p>
                          <p className="cifra text-[0.95rem] font-bold">
                            {r.type === "MONTO_GASTADO" ? `Bs ${r.progress} / ${r.target}` : `${r.progress} / ${r.target}`}
                          </p>
                        </div>
                        <p className="mb-2 text-[0.95rem] leading-snug text-tinta-suave">{r.description}</p>
                        <Blister
                          total={r.target}
                          filled={r.progress}
                          done={hecho}
                          label={`${r.title}: ${r.progress} de ${r.target}`}
                        />
                        <p className={`mt-1.5 text-[0.92rem] font-semibold ${hecho ? "text-vida" : "text-ucebol"}`}>
                          {hecho ? `Ganaste ${r.rewardPoints} puntos` : `+${r.rewardPoints} puntos al completarlo`}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Recetas y recompra */}
          {(data.recetas.length > 0 || data.recordatorios.length > 0) && (
            <section aria-labelledby="tratamiento">
              <h2 id="tratamiento" className="envase text-[1.75rem] font-extrabold">
                Tu tratamiento
              </h2>
              <ul className="prospecto caja mt-4 px-4">
                {data.recetas.map((rx) => (
                  <li key={rx.id} className="flex items-start gap-3 py-3">
                    <IconReceta size={22} className="mt-0.5 shrink-0 text-vida" />
                    <div className="flex-1">
                      <p className="font-bold">
                        Receta {rx.code} · {rx.doctorName}
                      </p>
                      <p className="text-[0.95rem] text-tinta-suave">
                        {rx.items.map((i) => `${i.medication} (${i.dispensedQty}/${i.quantity})`).join(" · ")}
                      </p>
                      <p className="text-[0.92rem] text-vida">
                        Cómprala aquí y gana +{rx.bonusPoints} puntos · vence el {fecha(rx.expiresAt)}
                      </p>
                    </div>
                  </li>
                ))}
                {data.recordatorios.map((r) => {
                  const dias = r.diasRestantes;
                  return (
                    <li key={r.id} className="flex items-start gap-3 py-3">
                      <IconCapsula size={22} className="mt-0.5 shrink-0 text-ucebol" />
                      <div className="flex-1">
                        <p className="font-bold">{r.product.name}</p>
                        <p className={`text-[0.95rem] ${dias <= 5 ? "font-semibold text-alerta" : "text-tinta-suave"}`}>
                          {dias <= 0
                            ? "Ya te toca reponerlo"
                            : `Repón en ${dias} ${dias === 1 ? "día" : "días"} (${fecha(r.nextDate)})`}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* Recompensas */}
          <section aria-labelledby="recompensas">
            <h2 id="recompensas" className="envase text-[1.75rem] font-extrabold">
              Canjea tus puntos
            </h2>
            <p className="mt-1 text-tinta-suave">
              También puedes pagar hasta la mitad de una compra con puntos, directamente en caja.
            </p>
            <ul className="prospecto caja mt-4 px-4">
              {data.recompensas.map((r) => {
                const motivo = r.agotada
                  ? "Agotada"
                  : !r.nivelOk
                    ? `Desde nivel ${TIER_LABEL[r.minTier]}`
                    : !r.alcanza
                      ? `Te faltan ${pts(r.pointsCost - account.pointsBalance)} pts`
                      : undefined;
                return (
                  <li key={r.id} className="flex items-center gap-4 py-3.5">
                    <IconRegalo size={24} className="shrink-0 text-oro" />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold leading-snug">{r.name}</p>
                      {r.description && <p className="text-[0.95rem] text-tinta-suave">{r.description}</p>}
                      <p className="cifra text-[1.05rem] font-bold text-ucebol">{pts(r.pointsCost)} pts</p>
                    </div>
                    <BotonCanje rewardId={r.id} disabled={!!motivo} motivo={motivo} />
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Movimientos: el prospecto de tus puntos */}
          <section aria-labelledby="movimientos">
            <h2 id="movimientos" className="envase text-[1.75rem] font-extrabold">
              Movimientos
            </h2>
            <div className="caja mt-4 overflow-x-auto">
              <table className="w-full min-w-[32rem] text-left text-[0.98rem]">
                <thead>
                  <tr className="border-b-2 border-marino">
                    <th scope="col" className="envase-estrecho px-4 py-2.5 font-bold">Fecha</th>
                    <th scope="col" className="envase-estrecho px-4 py-2.5 font-bold">Detalle</th>
                    <th scope="col" className="envase-estrecho px-4 py-2.5 text-right font-bold">Puntos</th>
                    <th scope="col" className="envase-estrecho px-4 py-2.5 text-right font-bold">Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  {data.movimientos.map((m) => (
                    <tr key={m.id} className="border-b border-filete last:border-0">
                      <td className="cifra px-4 py-2.5 whitespace-nowrap text-tinta-suave">{fecha(m.createdAt)}</td>
                      <td className="px-4 py-2.5">
                        <span className={`envase-estrecho mr-2 text-[0.85rem] font-bold ${TIPO_MOV[m.type].cls}`}>
                          {TIPO_MOV[m.type].label}
                        </span>
                        {m.description}
                      </td>
                      <td
                        className={`cifra px-4 py-2.5 text-right font-bold ${m.points >= 0 ? "text-vida" : "text-marino"}`}
                      >
                        {m.points >= 0 ? "+" : "−"}
                        {pts(Math.abs(m.points))}
                      </td>
                      <td className="cifra px-4 py-2.5 text-right">{pts(m.balanceAfter)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function CargandoClub() {
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[22rem_1fr]" aria-busy="true">
      <div className="h-[26rem] animate-pulse rounded-[3px] bg-carton" />
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-[3px] bg-carton" />
        <div className="h-40 animate-pulse rounded-[3px] bg-carton" />
        <div className="h-40 animate-pulse rounded-[3px] bg-carton" />
      </div>
      <span className="sr-only">Cargando tu club…</span>
    </div>
  );
}
