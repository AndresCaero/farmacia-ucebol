import type { Metadata } from "next";
import Link from "next/link";
import { MarcaClub } from "@/components/marca";
import { FormularioIngreso } from "./formulario-ingreso";

export const metadata: Metadata = { title: "Ingresar" };

export default function IngresarPage() {
  return (
    <main className="flex min-h-full flex-1 flex-col">
      <div className="bg-carton border-b border-filete">
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
          <MarcaClub />
        </div>
      </div>
      <div className="franja-impresa h-3 bg-ucebol" aria-hidden="true" />
      <div className="flex flex-1 items-start justify-center px-4 py-12 sm:py-16">
        <section aria-labelledby="ingresar" className="caja w-full max-w-md">
          <div className="border-b-2 border-marino px-6 pt-6 pb-4">
            <h1 id="ingresar" className="envase text-[2.25rem] font-black">
              Ingresar
            </h1>
            <p className="mt-2 text-tinta-suave">Socios, cajeros y administración de la farmacia.</p>
          </div>
          <div className="px-6 py-6">
            <FormularioIngreso />
          </div>
          <p className="border-t border-filete px-6 py-4 text-[0.98rem] text-tinta-suave">
            ¿Todavía no tienes tu tarjeta?{" "}
            <Link href="/#unirme" className="font-semibold text-ucebol underline">
              Únete gratis
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
