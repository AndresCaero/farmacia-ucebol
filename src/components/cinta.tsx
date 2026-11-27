"use client";

import { useRef, useState } from "react";
import { useEnVista } from "@/components/movimiento";

function Cruz() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="shrink-0">
      <path d="M5 0h4v5h5v4H9v5H5V9H0V5h5z" fill="currentColor" />
    </svg>
  );
}

/**
 * Cinta de precinto: la letra del envase corre de lado a lado.
 * Se detiene fuera de pantalla, al pasar el mouse o al enfocarla, y tiene botón de pausa (WCAG 2.2.2).
 */
export function Cinta({ items }: { items: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const vista = useEnVista(ref, { unaVez: false, margen: "0px" });
  const [pausada, setPausada] = useState(false);

  const fila = (oculta: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={oculta || undefined}>
      {items.map((t) => (
        <li key={t} className="flex items-center gap-4 pr-4 whitespace-nowrap">
          <span>{t}</span>
          <span className="text-ambar">
            <Cruz />
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <div
      ref={ref}
      data-vista={vista}
      data-pausada={pausada || undefined}
      className="cinta relative flex items-stretch overflow-hidden bg-marino text-white"
    >
      <div className="min-w-0 flex-1 overflow-hidden py-3">
        <div className="cinta-pista envase-estrecho flex w-max text-[1.05rem] font-bold">
          {fila(false)}
          {fila(true)}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPausada((p) => !p)}
        aria-pressed={pausada}
        className="cinta-boton relative z-10 flex w-12 shrink-0 items-center justify-center border-l border-white/25 bg-marino text-white hover:bg-marino-900"
      >
        <span className="sr-only">{pausada ? "Reanudar la cinta" : "Pausar la cinta"}</span>
        {pausada ? (
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" fill="currentColor" />
          </svg>
        )}
      </button>
    </div>
  );
}
