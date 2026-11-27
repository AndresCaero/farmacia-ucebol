"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/dal";
import { LoyaltyError, redeemReward } from "@/lib/loyalty/service";

export type CanjeState = { ok: boolean; message: string; code?: string } | null;

const schema = z.object({ rewardId: z.string().min(1) });

export async function canjearRecompensa(_prev: CanjeState, formData: FormData): Promise<CanjeState> {
  const user = await requireRole("CLIENTE");
  const parsed = schema.safeParse({ rewardId: formData.get("rewardId") });
  if (!parsed.success) return { ok: false, message: "Recompensa inválida." };

  try {
    const redemption = await redeemReward(user.id, parsed.data.rewardId);
    refresh();
    return { ok: true, message: "¡Listo! Muestra este cupón en caja.", code: redemption.code };
  } catch (e) {
    if (e instanceof LoyaltyError) return { ok: false, message: e.message };
    console.error(e);
    return { ok: false, message: "No pudimos completar el canje. Inténtalo de nuevo." };
  }
}
