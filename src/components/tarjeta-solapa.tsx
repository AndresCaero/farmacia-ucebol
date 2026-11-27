import { CodigoQR } from "@/components/codigo-qr";
import { TIER_BG, TIER_LABEL } from "@/components/marca";
import type { Tier } from "@/generated/prisma/enums";
import { Contador, Inclinable } from "@/components/movimiento";

export { Blister } from "@/components/blister";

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
    <Inclinable>
      <div className="solapa-sombra">
        {/* Pestaña de la solapa (4 vértices: hombros en diagonal) */}
        <div
          className={`${TIER_BG[tier]} pestana-pliegue mx-auto flex h-7 w-[62%] items-center justify-center text-white [clip-path:polygon(9%_0,91%_0,100%_100%,0_100%)]`}
          aria-hidden="true"
        >
          <span className="envase-estrecho text-[0.78rem] font-bold">
            Club Vital UCEBOL
          </span>
        </div>
        {/* Línea de pliegue: donde la pestaña se dobla sobre la caja */}
        <div
          className="border-t-2 border-dashed border-marino"
          aria-hidden="true"
        />
        <div className="overflow-hidden rounded-b-[3px] bg-carton">
          <div
            className={`${TIER_BG[tier]} flex items-center justify-between px-5 py-3 text-white`}
          >
            <span className="envase text-[1.15rem] font-extrabold">
              Tarjeta de socio
            </span>
            <span className="envase-estrecho text-[1rem] font-bold">
              Nivel {TIER_LABEL[tier]}
            </span>
          </div>
          <div className="flex flex-col items-center px-5 pt-4 pb-5">
            <CodigoQR value={cardCode} size={qrSize} label={qrLabel} />
            <p className="cifra mt-3 text-[1.3rem] font-bold tracking-[0.08em]">
              {cardCode}
            </p>
            <div className="mt-4 grid w-full grid-cols-2 border-t border-filete pt-4 text-center">
              <div>
                <p className="cifra text-[1.9rem] leading-none font-black text-ucebol">
                  <Contador valor={points} />
                </p>
                <p className="mt-1 text-[0.95rem] text-tinta-suave">
                  {pointsSub ?? "puntos"}
                </p>
              </div>
              <div className="border-l border-filete">
                <p className="cifra text-[1.9rem] leading-none font-black text-vida">
                  {discountPercent}%
                </p>
                <p className="mt-1 text-[0.95rem] text-tinta-suave">
                  descuento en cada compra
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Inclinable>
  );
}
