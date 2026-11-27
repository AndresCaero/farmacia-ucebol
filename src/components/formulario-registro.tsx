"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { signUp } from "@/lib/auth-client";
import { IconAlerta, IconFlecha } from "@/components/icons";

/** Formulario de registro del club. Variante "franja": va sobre la banda azul. */
export function FormularioRegistro({ variante = "franja" }: { variante?: "franja" | "caja" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const enFranja = variante === "franja";

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim().toLowerCase();
    const password = String(data.get("password") ?? "");
    setError(null);

    if (name.length < 3) return setError("Escribe tu nombre completo.");
    if (password.length < 8) return setError("La contraseña debe tener al menos 8 caracteres.");

    startTransition(async () => {
      const res = await signUp.email({ name, email, password });
      if (res.error) {
        setError(
          res.error.code?.startsWith("USER_ALREADY_EXISTS") || res.error.status === 422
            ? "Ya existe una cuenta con ese correo. Ingresa con tu contraseña."
            : (res.error.message ?? "No pudimos crear tu cuenta. Inténtalo de nuevo."),
        );
        return;
      }
      router.push("/mi-club?bienvenida=1");
      router.refresh();
    });
  }

  const label = enFranja ? "text-white/90" : "text-tinta-suave";

  return (
    <form onSubmit={onSubmit} noValidate className="w-full" aria-describedby={error ? "registro-error" : undefined}>
      <div className="grid gap-3 md:grid-cols-[1.1fr_1.2fr_1fr_auto] md:items-end">
        <label className="block">
          <span className={`envase-estrecho block text-sm font-semibold mb-1.5 ${label}`}>Nombre completo</span>
          <input name="name" autoComplete="name" required minLength={3} className="campo" placeholder="María Fernández" />
        </label>
        <label className="block">
          <span className={`envase-estrecho block text-sm font-semibold mb-1.5 ${label}`}>Correo electrónico</span>
          <input name="email" type="email" autoComplete="email" required className="campo" placeholder="tu@correo.com" />
        </label>
        <label className="block">
          <span className={`envase-estrecho block text-sm font-semibold mb-1.5 ${label}`}>Contraseña</span>
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            className="campo"
            placeholder="Mínimo 8 caracteres"
          />
        </label>
        <button type="submit" disabled={pending} className="boton boton-ambar w-full md:w-auto whitespace-nowrap">
          {pending ? "Creando tu tarjeta…" : "Unirme gratis"}
          {!pending && <IconFlecha size={20} />}
        </button>
      </div>
      {error && (
        <p
          id="registro-error"
          role="alert"
          className={`mt-3 flex items-start gap-2 rounded-[3px] px-3 py-2 text-[0.98rem] ${
            enFranja ? "bg-white text-alerta" : "bg-red-50 text-alerta"
          }`}
        >
          <IconAlerta size={20} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}
    </form>
  );
}
