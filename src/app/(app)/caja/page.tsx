import type { Metadata } from "next";
import { Suspense } from "react";
import { requireRole } from "@/lib/dal";
import { Caja } from "./caja";

export const metadata: Metadata = { title: "Caja" };

export default function CajaPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="envase mb-6 text-[2rem] font-black">Caja de farmacia</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-[3px] bg-carton" aria-busy="true" />}>
        <CajaProtegida />
      </Suspense>
    </div>
  );
}

async function CajaProtegida() {
  await requireRole("CAJERO", "ADMIN");
  return <Caja />;
}
