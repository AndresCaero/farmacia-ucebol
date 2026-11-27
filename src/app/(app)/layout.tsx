import { Suspense } from "react";
import { MarcaClub } from "@/components/marca";
import { BarraUsuario } from "./barra-usuario";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="bg-carton border-b border-filete">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <MarcaClub compact />
          <Suspense fallback={<div className="h-11 w-48 animate-pulse rounded-[3px] bg-mostrador" />}>
            <BarraUsuario />
          </Suspense>
        </div>
      </header>
      <div className="h-1.5 bg-ucebol" aria-hidden="true" />
      <main className="flex-1">{children}</main>
    </div>
  );
}
