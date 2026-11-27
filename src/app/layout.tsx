import type { Metadata, Viewport } from "next";
import { Archivo, Atkinson_Hyperlegible_Next } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
  display: "swap",
  // Next no tiene métricas de esta fuente para generar el respaldo ajustado.
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: {
    default: "Club Vital UCEBOL · Farmacia de la Clínica Universitaria UCEBOL",
    template: "%s · Club Vital UCEBOL",
  },
  description:
    "Gana puntos al comprar en la farmacia y al cuidar tu salud en la Clínica UCEBOL. Descuento automático que crece con tu nivel.",
  icons: { icon: "/marca/logo-clinica-ucebol.webp" },
};

export const viewport: Viewport = {
  themeColor: "#0c5496",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-BO" className={`${archivo.variable} ${atkinson.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
