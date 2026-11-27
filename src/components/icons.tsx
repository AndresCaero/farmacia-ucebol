import type { SVGProps } from "react";

/** Iconos de trazo propio (24×24, trazo 1.75) para todo el sistema. */
type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 22, children, ...rest }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const IconCapsula = (p: IconProps) => (
  <Base {...p}>
    <rect x="2.5" y="8" width="19" height="8" rx="4" transform="rotate(-35 12 12)" />
    <path d="M9.2 7.9l5.6 8.2" />
  </Base>
);
export const IconCalendario = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="5" width="17" height="15" rx="2" />
    <path d="M3.5 10h17M8 3v4M16 3v4M8.5 14.5l2 2 4-4" />
  </Base>
);
export const IconJeringa = (p: IconProps) => (
  <Base {...p}>
    <path d="M18 2.5l3.5 3.5M19.7 4.3l-3.4 3.4M15 5l4 4M16.5 7.5l-9 9-3 .5.5-3 9-9M9.5 11.5l1.5 1.5M12 9l1.5 1.5M4.5 19.5l-2 2" />
  </Base>
);
export const IconPulso = (p: IconProps) => (
  <Base {...p}>
    <path d="M3 12.5h4l2-5 3.5 10 2.5-6.5 1.5 1.5H21" />
  </Base>
);
export const IconReceta = (p: IconProps) => (
  <Base {...p}>
    <path d="M6 3h9l3 3v15H6z" />
    <path d="M9 8h3.5a2 2 0 010 4H9V8zm0 4v5m3-5l3.5 5" />
  </Base>
);
export const IconTrofeo = (p: IconProps) => (
  <Base {...p}>
    <path d="M8 4h8v5a4 4 0 01-8 0V4zM8 6H4.5v1.5A3.5 3.5 0 008 11M16 6h3.5v1.5A3.5 3.5 0 0116 11M12 13v4M8.5 21h7M9.5 17h5v4h-5z" />
  </Base>
);
export const IconReloj = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </Base>
);
export const IconQr = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1" />
    <rect x="14" y="3.5" width="6.5" height="6.5" rx="1" />
    <rect x="3.5" y="14" width="6.5" height="6.5" rx="1" />
    <path d="M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM14 18.5v2M18.5 14h2" />
  </Base>
);
export const IconRegalo = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="8.5" width="17" height="4" rx="1" />
    <path d="M5 12.5V20.5h14v-8M12 8.5v12M12 8.5c-1.5-3-5.5-4-5.5-1.5S10 8.5 12 8.5zm0 0c1.5-3 5.5-4 5.5-1.5S14 8.5 12 8.5z" />
  </Base>
);
export const IconCarrito = (p: IconProps) => (
  <Base {...p}>
    <path d="M2.5 4h2.5l2.2 11h11l2-8H6.2" />
    <circle cx="9" cy="19.5" r="1.4" />
    <circle cx="17" cy="19.5" r="1.4" />
  </Base>
);
export const IconBuscar = (p: IconProps) => (
  <Base {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5L21 21" />
  </Base>
);
export const IconMas = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 5v14M5 12h14" />
  </Base>
);
export const IconMenos = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 12h14" />
  </Base>
);
export const IconQuitar = (p: IconProps) => (
  <Base {...p}>
    <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5" />
  </Base>
);
export const IconSalir = (p: IconProps) => (
  <Base {...p}>
    <path d="M14 4.5h4.5v15H14M10 8l-4 4 4 4M6 12h10" />
  </Base>
);
export const IconCheck = (p: IconProps) => (
  <Base {...p}>
    <path d="M4.5 12.5l5 5L19.5 7" />
  </Base>
);
export const IconAlerta = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3.5l9.5 16.5h-19z" />
    <path d="M12 10v4.5M12 17.2v.3" />
  </Base>
);
export const IconCamara = (p: IconProps) => (
  <Base {...p}>
    <path d="M3.5 8h3l1.8-2.5h7.4L17.5 8h3v11.5h-17z" />
    <circle cx="12" cy="13.3" r="3.5" />
  </Base>
);
export const IconGrafico = (p: IconProps) => (
  <Base {...p}>
    <path d="M3.5 20.5h17M6.5 17v-5M11 17V7M15.5 17v-8M20 17v-3" />
  </Base>
);
export const IconPersona = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20.5c1-4 4-6 7.5-6s6.5 2 7.5 6" />
  </Base>
);
export const IconFlecha = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Base>
);
