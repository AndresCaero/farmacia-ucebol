"use client";

import { useRef, type CSSProperties } from "react";
import { useEnVista } from "@/components/movimiento";

/**
 * Blíster plano: un alvéolo troquelado por unidad. Al aparecer en pantalla,
 * cada alvéolo cumplido recibe su "pastilla", uno tras otro.
 */
export function Blister({
  total,
  filled,
  done = false,
  label,
}: {
  total: number;
  filled: number;
  done?: boolean;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const vista = useEnVista(ref);
  const cells = Math.max(1, Math.min(total, 12));
  const llenas = Math.min(cells, Math.round((filled / Math.max(total, 1)) * cells));
  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      data-vista={vista}
      className={`blister ${cells < 3 ? "inline-grid" : "grid"} gap-1 rounded-[3px] border border-filete bg-mostrador p-1`}
      style={{
        // Pocas celdas: alvéolos cuadrados, nunca una barra de ancho completo
        gridTemplateColumns: cells < 3 ? `repeat(${cells}, 1.75rem)` : `repeat(${cells}, minmax(0, 1fr))`,
      }}
    >
      {Array.from({ length: cells }, (_, i) => (
        <span key={i} className="relative h-5 min-w-0 overflow-hidden rounded-[2px] border border-filete bg-carton">
          {i < llenas && (
            <span
              className={`pastilla absolute -inset-px rounded-[2px] ${done ? "bg-vida" : "bg-ucebol"}`}
              style={{ "--i": i } as CSSProperties}
            />
          )}
        </span>
      ))}
    </div>
  );
}
