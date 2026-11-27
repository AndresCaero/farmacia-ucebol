import Link from "next/link";
import { getSession } from "@/lib/dal";
import { BotonSalir } from "./boton-salir";

const NAV: Record<string, { href: string; label: string }[]> = {
  CLIENTE: [{ href: "/mi-club", label: "Mi club" }],
  CAJERO: [{ href: "/caja", label: "Caja" }],
  ADMIN: [
    { href: "/admin", label: "Panel" },
    { href: "/caja", label: "Caja" },
  ],
};

export async function BarraUsuario() {
  const session = await getSession();
  if (!session) {
    return (
      <Link href="/ingresar" className="boton boton-linea min-h-11 px-4 text-[0.95rem]">
        Ingresar
      </Link>
    );
  }
  const role = (session.user as { role?: string }).role ?? "CLIENTE";
  const primerNombre = session.user.name.split(" ")[0];

  return (
    <nav aria-label="Principal" className="flex items-center gap-1 sm:gap-2">
      {NAV[role]?.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="envase-estrecho rounded-[3px] px-3 py-2 text-[1rem] font-bold text-ucebol no-underline hover:bg-mostrador"
        >
          {item.label}
        </Link>
      ))}
      <span className="hidden px-2 text-[0.98rem] text-tinta-suave sm:inline">Hola, {primerNombre}</span>
      <BotonSalir />
    </nav>
  );
}
