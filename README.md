# Farmacia UCEBOL · Club de puntos

Sistema de puntos y fidelización para la farmacia de la Clínica UCEBOL. Los clientes ganan puntos al comprar y al cuidar su salud en la clínica, suben de nivel y obtienen descuentos automáticos en cada compra.

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components) + React 19 + TypeScript |
| Estilos | Tailwind CSS v4 |
| Base de datos | PostgreSQL en Neon (ramas `dev` y `production`) |
| ORM | Prisma 7 con el adaptador `@prisma/adapter-neon` |
| Autenticación | Better Auth (correo y contraseña; roles CLIENTE, CAJERO y ADMIN) |
| Pruebas | Vitest |
| Despliegue | Vercel, con una tarea diaria (cron) que vence puntos |

## Cómo funciona el programa

| Nivel | Puntos en 12 meses | Descuento automático | Multiplicador de puntos |
|---|---|---|---|
| Bronce | 0 | 3% | x1 |
| Plata | 1500 | 5% | x1.25 |
| Oro | 4000 | 8% | x1.5 |
| Platino | 8000 | 12% | x2 |

- **Ganar puntos:** 1 punto por cada Bs 1 pagado en dinero, multiplicado por el nivel y por las promociones del producto.
- **Puntos por salud:** cita asistida 50, receta de la clínica 30, vacuna 100, chequeo preventivo 80 y tratamiento completo 200.
- **Retos:** misiones con puntos extra, por ejemplo "Tratamiento al día": comprar el medicamento crónico 3 meses seguidos.
- **Canje:** 1 punto vale Bs 0,05. Con puntos se puede pagar hasta el 50% de una compra, o se pueden cambiar por recompensas del catálogo.
- **Vencimiento:** los puntos vencen a los 12 meses. Al canjear se usan primero los que vencen antes (FIFO).
- **Tarjeta digital:** cada cliente tiene un código `UCB-XXXXXXXX` que el cajero escanea en formato QR.
- **Recordatorios de recompra** de los medicamentos crónicos.

Todos los valores se pueden cambiar en las tablas `LoyaltySettings` y `TierConfig`.

## Puesta en marcha (local)

```bash
pnpm install
cp .env.example .env      # completa las cadenas de Neon (rama dev) y los secretos
pnpm db:migrate           # crea las tablas
pnpm db:seed              # carga los datos de prueba
pnpm dev                  # http://localhost:3000
```

### Usuarios de prueba (solo en la rama `dev`)

La contraseña de todos es la que pongas en la variable `SEED_PASSWORD` del `.env` antes de ejecutar el seed (mínimo 8 caracteres).

| Correo | Rol |
|---|---|
| admin@ucebol.test | ADMIN |
| cajero@ucebol.test | CAJERO |
| maria@ucebol.test | CLIENTE (nivel Oro, con historial) |
| carlos@ucebol.test | CLIENTE (paciente crónico con receta de la clínica) |
| lucia@ucebol.test | CLIENTE (nueva) |

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Compilación de producción |
| `pnpm test` | Pruebas unitarias de las reglas de puntos |
| `pnpm typecheck` / `pnpm lint` | Revisión de tipos y de estilo |
| `pnpm db:migrate` | Crea o aplica migraciones (rama dev) |
| `pnpm db:deploy` | Aplica las migraciones en producción |
| `pnpm db:seed` | Carga los datos de prueba (se puede repetir sin duplicar) |
| `pnpm db:studio` | Panel visual de la base de datos |

## Estructura

```
prisma/
  schema.prisma          # modelo de datos (usuarios, puntos, ventas, clínica, retos)
  migrations/            # historial de migraciones
  seed.ts                # datos de prueba
src/
  app/api/auth/          # endpoints de Better Auth
  app/api/cron/          # tarea diaria de vencimiento de puntos
  lib/db.ts              # cliente de Prisma conectado a Neon
  lib/auth.ts            # configuración de Better Auth (roles y tarjeta automática)
  lib/dal.ts             # lectura de sesión y control de roles en el servidor
  lib/loyalty/rules.ts   # reglas de cálculo (niveles, descuentos, canje y FIFO)
  lib/loyalty/service.ts # operaciones: compras, salud, canjes, retos y vencimientos
```

## Despliegue en Vercel

1. Importa el repositorio en Vercel.
2. Configura las variables de entorno con la rama **production** de Neon: `DATABASE_URL`, `DIRECT_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL` y `CRON_SECRET`.
3. Ejecuta `pnpm db:deploy` contra la rama production y luego despliega.
