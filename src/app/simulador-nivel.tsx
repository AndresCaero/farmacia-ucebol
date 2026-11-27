"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { TIER_BG } from "@/components/marca";
import { Contador } from "@/components/movimiento";
import type { Tier } from "@/generated/prisma/enums";

type NivelPublico = {
  tier: Tier;
  name: string;
  minPoints: number;
  discountPercent: number;
  benefits: string[];
};

type HabitoSalud = { id: string; label: string; puntos: number };

const pts = (n: number) => n.toLocaleString("es-BO");

/**
 * Calculadora de nivel: la persona mueve la regla de su compra mensual
 * y marca sus cuidados; el marcador recorre las franjas de nivel y la
 * franja que le corresponde se levanta de la pila.
 */
export function SimuladorNivel({
  niveles,
  habitos,
  bsPorPunto,
}: {
  niveles: NivelPublico[];
  habitos: HabitoSalud[];
  bsPorPunto: number;
}) {
  const idRango = useId();
  const rango = useRef<HTMLInputElement>(null);
  const [mensual, setMensual] = useState(250);
  const [marcados, setMarcados] = useState<Record<string, boolean>>({});

  const puntosSalud = habitos.reduce((s, h) => s + (marcados[h.id] ? h.puntos : 0), 0);
  const puntosCompra = Math.floor((mensual * 12) / Math.max(bsPorPunto, 0.01));
  const puntosAnio = puntosCompra + puntosSalud;

  const actual = [...niveles].reverse().find((n) => puntosAnio >= n.minPoints) ?? niveles[0];
  const iActual = niveles.indexOf(actual);

  // La franja que deja de ser "tu nivel" queda encima mientras su sombra se apaga
  const [previo, setPrevio] = useState(actual.tier);
  const [saliendo, setSaliendo] = useState<Tier | null>(null);
  if (previo !== actual.tier) {
    setSaliendo(previo);
    setPrevio(actual.tier);
  }
  useEffect(() => {
    if (!saliendo) return;
    const t = setTimeout(() => setSaliendo(null), 320);
    return () => clearTimeout(t);
  }, [saliendo]);
  const siguiente = niveles[iActual + 1];
  const ahorro = Math.round((mensual * 12 * actual.discountPercent) / 100);

  // Escala de la regla: hasta un 25% más allá del último nivel
  const tope = Math.max(1, Math.round((niveles[niveles.length - 1]?.minPoints ?? 8000) * 1.25));
  const pos = Math.min(1, puntosAnio / tope);

  /** Compra mensual mínima para llegar a un nivel, con los cuidados ya marcados. */
  const mensualPara = (minPoints: number) =>
    Math.min(1200, Math.max(0, Math.ceil(((minPoints - puntosSalud) * bsPorPunto) / 12 / 10) * 10));

  return (
    <div>
      {/* Mostrador de cálculo */}
      <div className="caja mb-6 grid gap-6 px-5 py-5 sm:px-7 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
        <div>
          <label htmlFor={idRango} className="envase-estrecho block text-[1rem] font-bold">
            ¿Cuánto compras al mes en la farmacia?
          </label>
          <p className="cifra mt-1 text-[2.4rem] leading-none font-black text-ucebol">
            Bs {pts(mensual)}
          </p>
          <input
            id={idRango}
            ref={rango}
            type="range"
            min={0}
            max={1200}
            step={10}
            value={mensual}
            onChange={(e) => setMensual(Number(e.target.value))}
            aria-valuetext={`Bs ${pts(mensual)} al mes`}
            className="regla-rango mt-4 w-full"
            style={{ "--lleno": `${(mensual / 1200) * 100}%` } as CSSProperties}
          />
          <div className="cifra mt-1 flex justify-between text-[0.85rem] text-tinta-suave" aria-hidden="true">
            <span>Bs 0</span>
            <span>Bs 600</span>
            <span>Bs 1.200</span>
          </div>

          <fieldset className="mt-5">
            <legend className="envase-estrecho text-[1rem] font-bold">Y además, en la clínica…</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {habitos.map((h) => (
                <label key={h.id} className="ficha-habito">
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={!!marcados[h.id]}
                    onChange={(e) => setMarcados((m) => ({ ...m, [h.id]: e.target.checked }))}
                  />
                  <span className="ficha-caja" aria-hidden="true">
                    <svg viewBox="0 0 16 16" width="14" height="14">
                      <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" />
                    </svg>
                  </span>
                  <span>{h.label}</span>
                  <span className="cifra font-black text-vida">+{pts(h.puntos)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        {/* Resultado */}
        <div className="flex flex-col justify-between gap-4 border-t border-filete pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
          <dl className="prospecto" aria-live="polite">
            <div className="flex items-baseline justify-between gap-4 pb-3">
              <dt>Puntos en un año</dt>
              <dd className="cifra text-[1.6rem] font-black">
                <Contador valor={puntosAnio} duracion={300} />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt>Tu nivel sería</dt>
              <dd
                key={actual.tier}
                className={`${TIER_BG[actual.tier]} sello-nivel envase rounded-[2px] px-3 py-1.5 text-[1.25rem] font-extrabold text-white`}
              >
                {actual.name}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt>Ahorras con tu descuento de {actual.discountPercent}%</dt>
              <dd className="cifra text-[1.6rem] font-black whitespace-nowrap text-vida">
                Bs <Contador valor={ahorro} duracion={300} />
                <span className="text-[0.95rem] font-semibold text-tinta-suave"> /año</span>
              </dd>
            </div>
          </dl>
          <p className="text-[0.98rem] text-tinta-suave">
            {siguiente ? (
              <>
                Te faltarían{" "}
                <strong className="cifra text-marino">{pts(siguiente.minPoints - puntosAnio)} puntos</strong> para{" "}
                {siguiente.name}.
              </>
            ) : (
              <>Llegas al nivel más alto del club.</>
            )}{" "}
            Cálculo aproximado, sin contar los puntos extra de cada nivel.
          </p>
        </div>
      </div>

      <div id="regla-nivel" className="regla-y-pila scroll-mt-4">
      {/* Regla graduada: el marcador recorre los niveles */}
      <div className="regla relative mb-3 h-12" aria-hidden="true">
        <div className="absolute inset-x-0 bottom-0 h-3 overflow-hidden rounded-[2px] bg-mostrador">
          {niveles.map((n, i) => {
            const desde = n.minPoints / tope;
            const hasta = (niveles[i + 1]?.minPoints ?? tope) / tope;
            return (
              <span
                key={n.tier}
                className={`${TIER_BG[n.tier]} regla-tramo absolute inset-y-0 transition-opacity duration-300`}
                style={{ left: `${desde * 100}%`, width: `${(hasta - desde) * 100}%`, opacity: i <= iActual ? 1 : 0.22 }}
              />
            );
          })}
        </div>
        {niveles.map((n) => (
          <span
            key={n.tier}
            className="envase-estrecho absolute bottom-4 text-[0.82rem] font-bold text-tinta-suave"
            style={{ left: `${(n.minPoints / tope) * 100}%` }}
          >
            {n.name}
          </span>
        ))}
        <div className="regla-carril absolute inset-x-0 bottom-0 h-full" style={{ "--pos": pos } as CSSProperties}>
          <span className="regla-marcador absolute bottom-[-0.35rem] left-0 flex -translate-x-1/2 flex-col items-center">
            <span className="h-7 w-[3px] bg-marino" />
            <span className="h-2.5 w-2.5 rotate-45 bg-marino" />
          </span>
        </div>
      </div>

      {/* Franjas de nivel apiladas */}
      <ol className="pila-niveles">
        {niveles.map((t, i) => {
          const activa = t.tier === actual.tier;
          return (
            <li
              key={t.tier}
              data-activa={activa || undefined}
              data-saliendo={saliendo === t.tier || undefined}
              className={`franja-nivel ${TIER_BG[t.tier]} relative grid items-center gap-x-6 gap-y-2 px-5 py-5 text-white sm:grid-cols-[10rem_1fr_auto] sm:px-7 ${
                i === 0 ? "rounded-t-[3px]" : ""
              } ${i === niveles.length - 1 ? "rounded-b-[3px]" : ""}`}
            >
              <div>
                <p className="envase flex flex-wrap items-center gap-2 text-[1.75rem] font-extrabold">
                  {t.name}
                  {/* El hueco de la etiqueta existe en todas las franjas: la pila no cambia de alto */}
                  <span
                    aria-hidden={!activa || undefined}
                    className={`envase-estrecho rounded-[2px] bg-white px-2 py-0.5 transition-none text-[0.8rem] font-bold text-marino ${
                      activa ? "etiqueta-tu-nivel" : "invisible"
                    }`}
                  >
                    Tu nivel
                  </span>
                </p>
                <p className="envase-estrecho text-[0.95rem] font-semibold text-white/95">
                  {t.minPoints === 0 ? "Al unirte" : `Desde ${pts(t.minPoints)} pts`}
                </p>
                {t.minPoints > 0 && (
                  // Siempre ocupa su lugar (invisible en la franja activa) para que la pila no salte
                  <button
                    type="button"
                    onClick={() => {
                      setMensual(mensualPara(t.minPoints));
                      // El botón se oculta en la franja activa: el foco pasa a la regla, sin mover la página
                      rango.current?.focus({ preventScroll: true });
                    }}
                    tabIndex={activa ? -1 : undefined}
                    aria-hidden={activa || undefined}
                    className={`mt-1 -ml-1 inline-flex min-h-11 transition-none [&_*]:transition-none items-center px-1 text-left text-[0.95rem] font-semibold text-white underline decoration-white/60 underline-offset-4 hover:decoration-white ${
                      activa ? "invisible" : ""
                    }`}
                  >
                    ¿Cuánto necesito?<span className="sr-only"> para {t.name}</span>
                  </button>
                )}
              </div>
              <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[1rem] text-white/95">
                {t.benefits.slice(1).map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <p className="cifra text-right text-[clamp(2.4rem,7vw,3.5rem)] leading-none font-black">
                {t.discountPercent}%
                <span className="envase-estrecho block text-[0.85rem] font-semibold text-white/95">de descuento</span>
              </p>
            </li>
          );
        })}
      </ol>
      </div>
    </div>
  );
}
