/**
 * Gráficos ligeros en HTML (sin librerías): un solo eje, marcas finas,
 * extremo redondeado de 4px, tooltip al pasar el mouse o con foco de teclado,
 * leyenda para 2 series y tabla equivalente siempre disponible.
 */

import type { CSSProperties } from "react";

type Serie = { key: string; label: string; color: string };
type Punto = Record<string, number | string>;

function niceMax(v: number) {
  if (v <= 0) return 1;
  const exp = 10 ** Math.floor(Math.log10(v));
  const n = v / exp;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * exp;
}

const fmt = (n: number) => n.toLocaleString("es-BO", { maximumFractionDigits: 0 });

export function Columnas({
  titulo,
  datos,
  series,
  etiqueta,
  formato = fmt,
  altura = 220,
}: {
  titulo: string;
  datos: Punto[];
  series: Serie[];
  etiqueta: string;
  formato?: (n: number) => string;
  altura?: number;
}) {
  const max = niceMax(Math.max(...datos.flatMap((d) => series.map((s) => Number(d[s.key])))));
  const ticks = [0, 0.5, 1].map((f) => max * f);
  const ultimo = datos.length - 1;

  return (
    <figure className="caja px-4 pt-4 pb-3 sm:px-5">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-3">
        <span className="envase text-[1.25rem] font-extrabold">{titulo}</span>
        {series.length > 1 && (
          <span className="flex flex-wrap gap-4 text-[0.92rem] text-tinta-suave">
            {series.map((s) => (
              <span key={s.key} className="inline-flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded-[2px]" style={{ background: s.color }} aria-hidden="true" />
                {s.label}
              </span>
            ))}
          </span>
        )}
      </figcaption>

      <div className="relative mt-8 grid grid-cols-[3rem_1fr] gap-2" aria-hidden="true">
        <div className="relative" style={{ height: altura }}>
          {ticks.map((t) => (
            <span
              key={t}
              className="cifra absolute right-0 -translate-y-1/2 text-[0.8rem] text-tinta-suave"
              style={{ bottom: `${(t / max) * 100}%` }}
            >
              {fmt(t)}
            </span>
          ))}
        </div>
        <div className="relative" style={{ height: altura }}>
          {ticks.map((t) => (
            <div key={t} className="absolute inset-x-0 border-t border-[#e3e9f1]" style={{ bottom: `${(t / max) * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-end justify-around gap-2 border-b border-filete">
            {datos.map((d, i) => (
              <div key={String(d.mes)} className="group relative flex h-full flex-1 items-end justify-center gap-[2px]">
                {series.map((s) => {
                  const v = Number(d[s.key]);
                  return (
                    <div key={s.key} className="relative flex h-full w-full max-w-6 items-end">
                      <div
                        className="crecer-columna w-full rounded-t-[4px] transition-opacity group-hover:opacity-85"
                        style={
                          {
                            height: `${(v / max) * 100}%`,
                            background: s.color,
                            minHeight: v > 0 ? 2 : 0,
                            "--i": i,
                          } as CSSProperties
                        }
                      />
                      {i === ultimo && v > 0 && (
                        <span
                          className="cifra absolute left-1/2 -translate-x-1/2 text-[0.78rem] font-bold whitespace-nowrap text-marino"
                          style={{ bottom: `calc(${(v / max) * 100}% + 4px)` }}
                        >
                          {formato(v)}
                        </span>
                      )}
                    </div>
                  );
                })}
                {/* Tooltip */}
                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 rounded-[3px] bg-marino px-3 py-2 text-[0.85rem] whitespace-nowrap text-white shadow-[var(--shadow-levantada)] group-hover:block group-focus-visible:block">
                  <p className="font-bold">{String(d.mesLargo ?? d.mes)}</p>
                  {series.map((s) => (
                    <p key={s.key} className="flex items-center gap-2">
                      <span className="inline-block h-2.5 w-2.5 rounded-[2px]" style={{ background: s.color }} />
                      {s.label}: <span className="cifra font-bold">{formato(Number(d[s.key]))}</span>
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div />
        <div className="flex justify-around gap-2">
          {datos.map((d) => (
            <span key={String(d.mes)} className="flex-1 text-center text-[0.85rem] text-tinta-suave capitalize">
              {String(d.mes)}
            </span>
          ))}
        </div>
      </div>

      <details className="mt-3 border-t border-filete pt-2 text-[0.92rem]">
        <summary className="cursor-pointer font-semibold text-ucebol">Ver tabla de datos</summary>
        <table className="mt-2 w-full text-left">
          <caption className="sr-only">{etiqueta}</caption>
          <thead>
            <tr className="border-b border-filete">
              <th scope="col" className="py-1.5 font-semibold">Mes</th>
              {series.map((s) => (
                <th key={s.key} scope="col" className="py-1.5 text-right font-semibold">
                  {s.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {datos.map((d) => (
              <tr key={String(d.mes)} className="border-b border-filete last:border-0">
                <th scope="row" className="py-1.5 font-normal capitalize">
                  {String(d.mesLargo ?? d.mes)}
                </th>
                {series.map((s) => (
                  <td key={s.key} className="cifra py-1.5 text-right">
                    {formato(Number(d[s.key]))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

/** Barras horizontales de una sola serie (categorías ordenadas en el eje). */
export function Barras({
  titulo,
  datos,
  color = "#0c5496",
  formato = fmt,
}: {
  titulo: string;
  datos: { label: string; value: number }[];
  color?: string;
  formato?: (n: number) => string;
}) {
  const max = Math.max(1, ...datos.map((d) => d.value));
  return (
    <figure className="caja px-4 py-4 sm:px-5">
      <figcaption className="envase text-[1.25rem] font-extrabold">{titulo}</figcaption>
      <ul className="mt-4 space-y-3">
        {datos.map((d, i) => (
          <li key={d.label} className="grid grid-cols-[5.5rem_1fr] items-center gap-3">
            <span className="text-[0.98rem] font-semibold">{d.label}</span>
            <span className="flex items-center gap-2" title={`${d.label}: ${formato(d.value)}`}>
              <span
                className="crecer-barra h-5 rounded-r-[4px]"
                style={
                  {
                    width: `${(d.value / max) * 85}%`,
                    background: color,
                    minWidth: d.value > 0 ? 3 : 0,
                    "--i": i,
                  } as CSSProperties
                }
                aria-hidden="true"
              />
              <span className="cifra text-[0.98rem] font-bold">{formato(d.value)}</span>
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
