import { CodigoQR } from "@/components/codigo-qr";
import { TIER_BG, TIER_LABEL, pts } from "@/components/marca";
import type { Tier } from "@/generated/prisma/enums";

/**
 * La tarjeta del socio como la solapa troquelada de la caja:
 * pestaña con hombros, franja de nivel, línea de pliegue y cuerpo de cartón.
 */
export function TarjetaSolapa({
  tier,
  cardCode,
  points,
  discountPercent,
  pointsSub,
  qrSize = 184,
  qrLabel,
}: {
  tier: Tier;
  cardCode: string;
  points: number;
  discountPercent: number;
  pointsSub?: string;
  qrSize?: number;
  qrLabel: string;
}) {
  return (
    <div className="drop-shadow-[0_14px_22px_rgb(13_46_110/0.22)]">
      {/* Pestaña de la solapa (4 vértices: hombros en diagonal) */}
      <div
        className={`${TIER_BG[tier]} mx-auto flex h-7 w-[62%] items-center justify-center text-white [clip-path:polygon(9%_0,91%_0,100%_100%,0_100%)]`}
        aria-hidden="true"
      >
        <span className="envase-estrecho text-[0.78rem] font-bold">Club Vital UCEBOL</span>
      </div>
      {/* Línea de pliegue: donde la pestaña se dobla sobre la caja */}
      <div className="border-t-2 border-dashed border-marino" aria-hidden="true" />
      <div className="overflow-hidden rounded-b-[3px] bg-carton">
        <div className={`${TIER_BG[tier]} flex items-center justify-between px-5 py-3 text-white`}>
          <span className="envase text-[1.15rem] font-extrabold">Tarjeta de socio</span>
          <span className="envase-estrecho text-[1rem] font-bold">Nivel {TIER_LABEL[tier]}</span>
        </div>
        <div className="flex flex-col items-center px-5 pt-4 pb-5">
          <CodigoQR value={cardCode} size={qrSize} label={qrLabel} />
          <p className="cifra mt-3 text-[1.3rem] font-bold tracking-[0.08em]">{cardCode}</p>
          <div className="mt-4 grid w-full grid-cols-2 border-t border-filete pt-4 text-center">
            <div>
              <p className="cifra text-[1.9rem] leading-none font-black text-ucebol">{pts(points)}</p>
              <p className="mt-1 text-[0.95rem] text-tinta-suave">{pointsSub ?? "puntos"}</p>
            </div>
            <div className="border-l border-filete">
              <p className="cifra text-[1.9rem] leading-none font-black text-vida">{discountPercent}%</p>
              <p className="mt-1 text-[0.95rem] text-tinta-suave">descuento en cada compra</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Blíster plano: una celda troquelada por unidad; las celdas usadas se "llenan". */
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
  const cells = Math.max(1, Math.min(total, 12));
  const llenas = Math.min(cells, Math.round((filled / Math.max(total, 1)) * cells));
  return (
    <div
      role="img"
      aria-label={label}
      className={`${cells < 3 ? "inline-grid" : "grid"} gap-1 rounded-[3px] border border-filete bg-mostrador p-1`}
      style={{
        // Pocas celdas: alvéolos cuadrados, nunca una barra de ancho completo
        gridTemplateColumns: cells < 3 ? `repeat(${cells}, 1.75rem)` : `repeat(${cells}, minmax(0, 1fr))`,
      }}
    >
      {Array.from({ length: cells }, (_, i) => (
        <span
          key={i}
          className={`h-5 min-w-0 rounded-[2px] border ${
            i < llenas ? (done ? "border-vida bg-vida" : "border-ucebol bg-ucebol") : "border-filete bg-carton"
          }`}
        />
      ))}
    </div>
  );
}
