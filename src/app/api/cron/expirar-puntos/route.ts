import { expirePoints } from "@/lib/loyalty/service";

/**
 * Tarea diaria: vence los puntos cuya fecha ya pasó.
 * Vercel Cron la llama con el encabezado Authorization: Bearer <CRON_SECRET>.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const result = await expirePoints();
  return Response.json({ ok: true, ...result });
}
