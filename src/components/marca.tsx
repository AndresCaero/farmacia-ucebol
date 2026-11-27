import Image from "next/image";
import Link from "next/link";
import type { Tier } from "@/generated/prisma/enums";

/** Logo oficial de la Clínica Universitaria UCEBOL (proporcionado por la clínica). */
export function LogoUcebol({ size = 56, className = "" }: { size?: number; className?: string }) {
  return (
    <Image
      src="/marca/logo-clinica-ucebol.webp"
      alt="Clínica Universitaria UCEBOL"
      width={size}
      height={size}
      className={`rounded-full ${className}`}
      priority
    />
  );
}

/** Cabecera de marca reutilizable: logo + nombre del club, enlaza al inicio. */
export function MarcaClub({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3 no-underline text-marino">
      <LogoUcebol size={compact ? 40 : 52} />
      <span className="leading-none">
        <span className="envase block text-[1.35rem] font-extrabold">Club Vital</span>
        <span className="envase-estrecho block text-[0.8rem] font-semibold text-tinta-suave mt-1">
          <span className="hidden sm:inline">Farmacia · </span>Clínica UCEBOL
        </span>
      </span>
    </Link>
  );
}

export const TIER_LABEL: Record<Tier, string> = {
  BRONCE: "Bronce",
  PLATA: "Plata",
  ORO: "Oro",
  PLATINO: "Platino",
};

/** Colores de franja por nivel (texto blanco con contraste AA en todos). */
export const TIER_BG: Record<Tier, string> = {
  BRONCE: "bg-bronce",
  PLATA: "bg-plata",
  ORO: "bg-oro",
  PLATINO: "bg-platino",
};

export const bs = (n: number | string | { toString(): string }) =>
  `Bs ${Number(n.toString()).toLocaleString("es-BO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const pts = (n: number) => n.toLocaleString("es-BO");
