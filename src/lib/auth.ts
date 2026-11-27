import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/db";
import { createLoyaltyAccount } from "@/lib/loyalty/service";

export const auth = betterAuth({
  appName: "Farmacia UCEBOL",
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  // Orígenes extra permitidos, separados por comas (p. ej. la IP de la PC para probar en el celular)
  trustedOrigins: process.env.BETTER_AUTH_TRUSTED_ORIGINS?.split(",").map((o) => o.trim()).filter(Boolean),
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    autoSignIn: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 días
    updateAge: 60 * 60 * 24, // renueva una vez al día
  },
  user: {
    additionalFields: {
      // El rol nunca lo elige el usuario al registrarse (input: false).
      role: { type: "string", defaultValue: "CLIENTE", input: false },
      ci: { type: "string", required: false },
      phone: { type: "string", required: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          // Todo cliente nuevo recibe su tarjeta digital + bono de bienvenida.
          if ((user as { role?: string }).role === "CLIENTE" || !("role" in user)) {
            await createLoyaltyAccount(user.id);
          }
        },
      },
    },
  },
  plugins: [nextCookies()], // debe ir al final
});

export type Session = typeof auth.$Infer.Session;
