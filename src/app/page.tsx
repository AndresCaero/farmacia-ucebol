import type { CSSProperties } from "react";
import Link from "next/link";
import { MarcaClub } from "@/components/marca";
import { FormularioRegistro } from "@/components/formulario-registro";
import { Blister, TarjetaSolapa } from "@/components/tarjeta-solapa";
import { Cinta } from "@/components/cinta";
import { SimuladorNivel } from "./simulador-nivel";
import {
  IconCalendario,
  IconCapsula,
  IconJeringa,
  IconPulso,
  IconReceta,
  IconReloj,
  IconTrofeo,
} from "@/components/icons";
import { getPublicProgram } from "@/lib/public-data";
import { HEALTH_ACTION_LABELS, HEALTH_ACTION_POINTS } from "@/lib/loyalty/rules";
import type { HealthActionType } from "@/generated/prisma/enums";

const SALUD: { type: HealthActionType; icon: typeof IconCalendario; detalle: string }[] = [
  { type: "CITA_ASISTIDA", icon: IconCalendario, detalle: "Cuando llegas a tu consulta" },
  { type: "VACUNA", icon: IconJeringa, detalle: "Cada dosis aplicada en la clínica" },
  { type: "CHEQUEO_PREVENTIVO", icon: IconPulso, detalle: "Controles de presión, glucosa y más" },
  { type: "RECETA_CLINICA", icon: IconReceta, detalle: "Al comprar aquí tu receta UCEBOL" },
  { type: "TRATAMIENTO_COMPLETO", icon: IconCapsula, detalle: "Cuando terminas tu tratamiento" },
];

export default async function InicioPage() {
  const { settings, tiers } = await getPublicProgram();
  const bienvenida = settings?.welcomeBonusPoints ?? 100;
  const valorPunto = settings?.pointValueBs ?? 0.05;
  const maxCanje = settings?.maxRedeemPercent ?? 50;
  const vence = settings?.pointsExpiryMonths ?? 12;
  const minDescuento = tiers[0]?.discountPercent ?? 3;

  return (
    <div className="flex min-h-full flex-col">
      {/* Cabecera: la tapa de la caja */}
      <header className="bg-carton border-b border-filete">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <MarcaClub />
          <div className="flex items-center gap-3 sm:gap-6">
            <p className="hidden items-center gap-2 text-[0.95rem] font-semibold text-vida sm:flex">
              <IconReloj size={20} />
              Farmacia abierta 24 h, los 365 días
            </p>
            <Link href="/ingresar" className="boton boton-linea min-h-11 px-4 text-[0.95rem]">
              Ingresar
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Cara frontal del envase */}
        <section className="bg-carton">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-6 pb-8 sm:px-6 sm:pt-10 sm:pb-12 lg:grid-cols-[1.25fr_1fr] lg:gap-14 lg:pt-14">
            <div>
              <h1 className="envase text-[clamp(3.2rem,13vw,6rem)] font-black text-marino">
                Club
                <br />
                Vital
              </h1>
              {/* Pulso impreso bajo el nombre: se traza una vez */}
              <svg
                viewBox="0 0 320 40"
                className="mt-1 h-5 w-[min(100%,15rem)] text-vida sm:mt-2 sm:h-9 sm:w-[24rem]"
                aria-hidden="true"
              >
                <path
                  className="pulso-trazo"
                  pathLength={1}
                  d="M0 26 H104 L114 26 L122 16 L130 26 L146 26 L156 3 L168 37 L178 26 L194 26 L202 20 L210 26 H300"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                  strokeLinecap="square"
                />
                <rect className="pulso-punto" x="301" y="20" width="12" height="12" rx="2" fill="currentColor" />
              </svg>
              <p className="mt-1 text-[clamp(1.3rem,3.4vw,1.75rem)] sm:mt-2 font-semibold leading-snug text-ucebol">
                Puntos por comprar.
                <br />
                Puntos por cuidarte.
              </p>
              <p className="mt-3 hidden max-w-[34rem] text-[1.125rem] text-tinta-suave sm:block">
                El club de la farmacia de la Clínica Universitaria UCEBOL. Cada compra y cada cuidado de tu
                salud suma puntos, y tu descuento crece contigo.
              </p>
              {/* Etiqueta de contenido del envase */}
              <ul className="envase-estrecho mt-5 grid max-w-[30rem] grid-cols-2 border-y border-marino text-[0.95rem] font-semibold text-marino">
                <li className="py-2 pr-2">1 tarjeta digital</li>
                <li className="border-l border-filete py-2 pl-3">{bienvenida} puntos de regalo</li>
                <li className="border-t border-filete py-2 pr-2">
                  Descuento desde {minDescuento}%
                </li>
                <li className="flex items-center gap-1.5 border-t border-l border-filete py-2 pl-3 text-vida">
                  <IconReloj size={16} className="shrink-0" />
                  Farmacia 24 h
                </li>
              </ul>
            </div>

            {/* Prospecto: la composición del club (en celular va debajo de la franja) */}
            <Composicion id="composicion" valorPunto={valorPunto} className="hidden lg:block" />
          </div>
        </section>

        {/* Franja de concentración: el registro vive aquí */}
        <section id="unirme" aria-labelledby="unirme-titulo" className="franja-impresa bg-ucebol text-white">
          <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-11">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-2 sm:mb-6 sm:gap-3">
              <h2 id="unirme-titulo" className="envase text-[clamp(1.9rem,5vw,2.75rem)] font-extrabold">
                Únete gratis
              </h2>
              <p className="hidden text-[1.05rem] text-white/90 sm:block">
                Tu tarjeta llega al instante con <strong className="text-ambar-claro">{bienvenida} puntos</strong> de regalo.
              </p>
            </div>
            <FormularioRegistro />
            <p className="mt-4 text-[0.98rem] text-white/95">
              ¿Ya eres socio?{" "}
              <Link href="/ingresar" className="font-semibold text-white underline">
                Ingresa a tu club
              </Link>
            </p>
          </div>
        </section>

        <Cinta
          items={[
            "Farmacia abierta 24 h, los 365 días",
            "1 punto por cada Bs 1",
            `+${HEALTH_ACTION_POINTS.VACUNA} puntos por vacunarte`,
            `+${HEALTH_ACTION_POINTS.CITA_ASISTIDA} puntos por asistir a tu cita`,
            `Descuento desde ${minDescuento}% en cada compra`,
            `Paga hasta el ${maxCanje}% con tus puntos`,
            `${bienvenida} puntos de regalo al unirte`,
          ]}
        />

        <section aria-label="Composición del club" className="bg-carton px-4 pt-10 sm:px-6 lg:hidden">
          <p className="mx-auto mb-6 max-w-2xl text-[1.05rem] text-tinta-suave">
            El club de la farmacia de la Clínica Universitaria UCEBOL. Cada compra y cada cuidado de tu salud suma
            puntos, y tu descuento crece contigo.
          </p>
          <Composicion id="composicion-movil" valorPunto={valorPunto} className="mx-auto max-w-2xl" />
        </section>

        {/* Niveles: franjas de concentración apiladas */}
        <section aria-labelledby="niveles" className="bg-carton">
          <div className="mx-auto max-w-6xl px-4 pt-14 pb-6 sm:px-6">
            <h2 id="niveles" className="envase text-[clamp(1.9rem,5vw,2.75rem)] font-extrabold">
              Tu descuento crece con tu nivel
            </h2>
            <p className="mt-3 max-w-[40rem] text-[1.1rem] text-tinta-suave">
              Tu nivel depende de los puntos que ganas en los últimos 12 meses. El descuento se aplica solo, en
              cada compra, sin cupones.
            </p>
          </div>
          <div className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
            <SimuladorNivel
              niveles={tiers.map(({ tier, name, minPoints, discountPercent, benefits }) => ({
                tier,
                name,
                minPoints,
                discountPercent,
                benefits,
              }))}
              bsPorPunto={settings?.bsPerPoint ?? 1}
              habitos={[
                { id: "citas", label: "Voy a 4 citas al año", puntos: HEALTH_ACTION_POINTS.CITA_ASISTIDA * 4 },
                { id: "vacuna", label: "Me vacuno", puntos: HEALTH_ACTION_POINTS.VACUNA },
                { id: "chequeo", label: "Hago mi chequeo anual", puntos: HEALTH_ACTION_POINTS.CHEQUEO_PREVENTIVO },
              ]}
            />
          </div>
          <p className="mx-auto -mt-10 max-w-6xl px-4 pb-14 text-[0.95rem] text-tinta-suave sm:px-6">
            Porcentajes y beneficios sujetos a confirmación de la Clínica UCEBOL.
          </p>
        </section>

        {/* Cuidarte también suma: prospecto de salud + blíster de retos */}
        <section aria-labelledby="salud" className="bg-mostrador">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.15fr]">
            <div>
              <h2 id="salud" className="envase text-[clamp(1.9rem,5vw,2.75rem)] font-extrabold">
                Cuidarte también suma
              </h2>
              <p className="mt-3 text-[1.1rem] text-tinta-suave">
                Estamos dentro de tu clínica. Por eso premiamos tus citas, vacunas y chequeos, no solo lo que
                compras. El personal de la clínica registra cada acción y los puntos llegan a tu tarjeta.
              </p>
              <ul className="prospecto caja mt-6 px-4" aria-label="Puntos por acciones de salud">
                {SALUD.map(({ type, icon: Icon, detalle }) => (
                  <li key={type} className="flex items-center gap-3 py-3">
                    <Icon size={24} className="shrink-0 text-ucebol" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-snug">{HEALTH_ACTION_LABELS[type]}</span>
                      <span className="block text-[0.95rem] leading-snug text-tinta-suave">{detalle}</span>
                    </span>
                    <span className="cifra text-[1.35rem] font-black text-vida">+{HEALTH_ACTION_POINTS[type]}</span>
                  </li>
                ))}
              </ul>
            </div>

            <figure className="self-center">
              <div className="caja overflow-hidden">
                <div className="flex items-center gap-3 border-b-2 border-marino px-5 py-4">
                  <IconTrofeo size={26} className="shrink-0 text-oro" />
                  <p className="envase text-[1.4rem] font-extrabold">Retos con puntos extra</p>
                </div>
                <div className="prospecto px-5">
                  {[
                    { titulo: "Tratamiento al día", texto: "Compra tu medicamento crónico 3 meses seguidos", total: 3, hechos: 2, puntos: 500 },
                    { titulo: "Cliente frecuente", texto: "Haz 5 compras en la farmacia", total: 5, hechos: 3, puntos: 250 },
                    { titulo: "Escudo protector", texto: "Vacúnate en la Clínica UCEBOL", total: 1, hechos: 1, puntos: 150 },
                  ].map((r) => (
                    <div key={r.titulo} className="py-4">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="font-bold">{r.titulo}</p>
                        <p className="cifra font-black text-vida">+{r.puntos}</p>
                      </div>
                      <p className="mb-2 text-[0.95rem] text-tinta-suave">{r.texto}</p>
                      <Blister
                        total={r.total}
                        filled={r.hechos}
                        done={r.hechos >= r.total}
                        label={`${r.titulo}: ${r.hechos} de ${r.total}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <figcaption className="mt-3 text-center text-[0.9rem] text-tinta-suave">
                Ejemplo de avance. Cada celda del blíster se llena al cumplir un paso.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* La solapa: tarjeta digital */}
        <section aria-labelledby="tarjeta" className="bg-carton">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1fr] lg:items-center">
            <figure id="tarjeta-ejemplo" className="mx-auto w-full max-w-[22rem] scroll-mt-6">
              <TarjetaSolapa
                tier="ORO"
                cardCode="UCB-EJEMPLO1"
                points={2450}
                discountPercent={8}
                qrSize={176}
                qrLabel="Código QR de ejemplo de la tarjeta Club Vital"
              />
              <figcaption className="mt-4 text-center text-[0.9rem] text-tinta-suave">
                Tarjeta de ejemplo. La tuya tendrá tu propio código.
              </figcaption>
            </figure>

            <div>
              <h2 id="tarjeta" className="envase text-[clamp(1.9rem,5vw,2.75rem)] font-extrabold">
                Tu tarjeta va en el celular
              </h2>
              <ol className="mt-6 space-y-5">
                {[
                  ["Muestra tu código QR en caja", "El cajero lo escanea y tu compra queda registrada a tu nombre."],
                  ["El descuento se aplica solo", "Según tu nivel, sin cupones ni papeles."],
                  [
                    "Paga con tus puntos cuando quieras",
                    `Cubre hasta el ${maxCanje}% de una compra o cámbialos por productos y servicios de la clínica.`,
                  ],
                ].map(([titulo, texto], i) => (
                  <li key={titulo} className="grid grid-cols-[2.75rem_1fr] gap-4">
                    <span className="cifra flex h-11 w-11 items-center justify-center rounded-[3px] bg-marino text-[1.3rem] font-black text-white">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-[1.15rem] font-bold">{titulo}</p>
                      <p className="text-[1.05rem] text-tinta-suave">{texto}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Link href="#unirme" className="boton boton-azul mt-8">
                Quiero mi tarjeta
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Lote y vencimiento: la letra chica, legible */}
      <footer className="bg-marino text-white/90">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-[0.98rem] sm:px-6 md:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="envase text-[1.25rem] font-extrabold text-white">Farmacia Clínica UCEBOL</p>
            <p className="mt-2">Clínica Universitaria UCEBOL · Santa Cruz de la Sierra, Bolivia.</p>
            <p className="mt-1 flex items-center gap-2 font-semibold text-ambar-claro">
              <IconReloj size={18} /> Atención las 24 horas, los 365 días del año.
            </p>
          </div>
          <div>
            <p className="envase-estrecho font-bold text-white">Condiciones del club</p>
            <p className="mt-2 leading-relaxed">
              Los puntos vencen a los {vence} meses y se usan primero los más antiguos. 1 punto equivale a Bs{" "}
              {valorPunto.toLocaleString("es-BO", { minimumFractionDigits: 2 })} al canjear, hasta el {maxCanje}% de
              cada compra. Los medicamentos con receta se venden solo con receta válida.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Composicion({ id, valorPunto, className = "" }: { id: string; valorPunto: number; className?: string }) {
  return (
    <aside aria-labelledby={id} className={`caja self-start ${className}`}>
      <div className="flex items-baseline justify-between border-b-2 border-marino px-5 pt-4 pb-3">
        <h2 id={id} className="envase text-[1.5rem] font-extrabold">
          Composición
        </h2>
        <span className="envase-estrecho text-sm font-semibold text-tinta-suave">por socio</span>
      </div>
      <dl className="prospecto prospecto-entrada px-5 text-[1.02rem]">
        <div className="flex items-baseline justify-between gap-4 py-3" style={{ "--i": 0 } as CSSProperties}>
          <dt>Cada Bs 1 en compras</dt>
          <dd className="cifra text-[1.35rem] font-bold text-ucebol">1 punto</dd>
        </div>
        {SALUD.map((s, i) => (
          <div
            key={s.type}
            className="flex items-baseline justify-between gap-4 py-3"
            style={{ "--i": i + 1 } as CSSProperties}
          >
            <dt>{HEALTH_ACTION_LABELS[s.type]}</dt>
            <dd className="cifra text-[1.35rem] font-bold text-vida">+{HEALTH_ACTION_POINTS[s.type]}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 py-3" style={{ "--i": SALUD.length + 1 } as CSSProperties}>
          <dt>Valor de 1 punto al canjear</dt>
          <dd className="cifra text-[1.35rem] font-bold">
            Bs {valorPunto.toLocaleString("es-BO", { minimumFractionDigits: 2 })}
          </dd>
        </div>
      </dl>
    </aside>
  );
}
