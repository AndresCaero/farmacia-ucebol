"use client";

import { useActionState } from "react";
import { canjearRecompensa, type CanjeState } from "./actions";

export function BotonCanje({ rewardId, disabled, motivo }: { rewardId: string; disabled: boolean; motivo?: string }) {
  const [state, action, pending] = useActionState<CanjeState, FormData>(canjearRecompensa, null);

  return (
    <form action={action} className="flex flex-col items-end gap-1.5">
      <input type="hidden" name="rewardId" value={rewardId} />
      <button
        type="submit"
        disabled={disabled || pending}
        className="boton boton-azul min-h-11 px-4 text-[0.95rem]"
        title={disabled ? motivo : undefined}
      >
        {pending ? "Canjeando…" : "Canjear"}
      </button>
      {disabled && motivo && <span className="text-right text-[0.88rem] text-tinta-suave">{motivo}</span>}
      {state && (
        <p role="status" className={`text-right text-[0.92rem] font-semibold ${state.ok ? "text-vida" : "text-alerta"}`}>
          {state.message}
          {state.code && <span className="cifra block text-[1.05rem]">{state.code}</span>}
        </p>
      )}
    </form>
  );
}
