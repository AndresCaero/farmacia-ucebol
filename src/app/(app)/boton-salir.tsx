"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "@/lib/auth-client";
import { IconSalir } from "@/components/icons";

export function BotonSalir() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await signOut();
          router.push("/");
          router.refresh();
        })
      }
      className="inline-flex min-h-11 items-center gap-2 rounded-[3px] px-3 text-[0.98rem] font-semibold text-tinta-suave hover:bg-mostrador hover:text-marino disabled:opacity-60"
    >
      <IconSalir size={20} />
      <span className="hidden sm:inline">{pending ? "Saliendo…" : "Salir"}</span>
      <span className="sr-only sm:hidden">Salir</span>
    </button>
  );
}
