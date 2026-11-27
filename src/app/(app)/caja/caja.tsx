"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import {
  buscarCliente,
  buscarProductos,
  buscarReceta,
  cotizarVenta,
  registrarAccionSalud,
  registrarVenta,
  type ClienteCaja,
  type Comprobante,
  type Cotizacion,
  type ProductoCaja,
  type RecetaCaja,
} from "./actions";
import { EscanerQR } from "./escaner-qr";
import { TIER_BG, TIER_LABEL, bs, pts } from "@/components/marca";
import {
  IconAlerta,
  IconBuscar,
  IconCheck,
  IconMas,
  IconMenos,
  IconPulso,
  IconQuitar,
  IconReceta,
} from "@/components/icons";
import type { Tier } from "@/generated/prisma/enums";

type Linea = { product: ProductoCaja; quantity: number };

const ACCIONES = [
  { value: "CITA_ASISTIDA", label: "Cita asistida", pts: 50 },
  { value: "VACUNA", label: "Vacuna", pts: 100 },
  { value: "CHEQUEO_PREVENTIVO", label: "Chequeo preventivo", pts: 80 },
  { value: "TRATAMIENTO_COMPLETO", label: "Tratamiento completado", pts: 200 },
  { value: "RECETA_CLINICA", label: "Receta de la clínica", pts: 30 },
] as const;

export function Caja() {
  const [modo, setModo] = useState<"venta" | "salud">("venta");
  return (
    <div>
      <div role="tablist" aria-label="Modo de caja" className="mb-6 inline-flex rounded-[3px] border border-filete bg-carton p-1">
        {(
          [
            ["venta", "Venta"],
            ["salud", "Acción de salud"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={modo === id}
            onClick={() => setModo(id)}
            className={`envase-estrecho min-h-11 rounded-[2px] px-5 text-[1.05rem] font-bold ${
              modo === id ? "bg-marino text-white" : "text-ucebol hover:bg-mostrador"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {modo === "venta" ? <Venta /> : <AccionSalud />}
    </div>
  );
}

// ---------------------------------------------------------------------
//  Venta
// ---------------------------------------------------------------------

function Venta() {
  const [cliente, setCliente] = useState<ClienteCaja | null>(null);
  const [receta, setReceta] = useState<RecetaCaja | null>(null);
  const [lineas, setLineas] = useState<Linea[]>([]);
  const [puntos, setPuntos] = useState(0);
  const [cotizacion, setCotizacion] = useState<Cotizacion | null>(null);
  const [errorCot, setErrorCot] = useState<string | null>(null);
  const [comprobante, setComprobante] = useState<Comprobante | null>(null);
  const [cobrando, startCobro] = useTransition();
  const [errorCobro, setErrorCobro] = useState<string | null>(null);

  const agregar = useCallback((product: ProductoCaja, quantity = 1) => {
    setLineas((prev) => {
      const i = prev.findIndex((l) => l.product.id === product.id);
      if (i >= 0) {
        const copy = [...prev];
        copy[i] = { ...copy[i], quantity: Math.min(copy[i].quantity + quantity, product.stock) };
        return copy;
      }
      return [...prev, { product, quantity: Math.min(quantity, Math.max(product.stock, 1)) }];
    });
  }, []);

  // Cotización en vivo (servidor) cada vez que cambia la venta
  useEffect(() => {
    let cancel = false;
    const t = setTimeout(async () => {
      if (lineas.length === 0) {
        setCotizacion(null);
        setErrorCot(null);
        return;
      }
      const res = await cotizarVenta({
        cardCode: cliente?.cardCode ?? null,
        prescriptionCode: receta?.code ?? null,
        pointsToRedeem: puntos,
        items: lineas.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
      });
      if (cancel) return;
      if (res.ok) {
        setCotizacion(res.data);
        setErrorCot(null);
      } else {
        setCotizacion(null);
        setErrorCot(res.error);
      }
    }, 220);
    return () => {
      cancel = true;
      clearTimeout(t);
    };
  }, [lineas, cliente, receta, puntos]);

  function reiniciar() {
    setCliente(null);
    setReceta(null);
    setLineas([]);
    setPuntos(0);
    setCotizacion(null);
    setErrorCot(null);
    setComprobante(null);
    setErrorCobro(null);
  }

  function cobrar() {
    setErrorCobro(null);
    startCobro(async () => {
      const res = await registrarVenta({
        cardCode: cliente?.cardCode ?? null,
        prescriptionCode: receta?.code ?? null,
        pointsToRedeem: cotizacion?.pointsRedeemed ?? 0,
        items: lineas.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
      });
      if (res.ok) setComprobante(res.data);
      else setErrorCobro(res.error);
    });
  }

  if (comprobante) return <ComprobanteVista c={comprobante} onNueva={reiniciar} />;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_23rem]">
      <div className="space-y-6">
        <BuscadorCliente cliente={cliente} onCliente={setCliente} />
        <BuscadorReceta receta={receta} onReceta={setReceta} onAgregar={agregar} />
        <BuscadorProductos onAgregar={agregar} />

        <section aria-labelledby="carrito" className="caja">
          <h2 id="carrito" className="envase border-b-2 border-marino px-4 py-3 text-[1.35rem] font-extrabold">
            Productos de la venta
          </h2>
          {lineas.length === 0 ? (
            <p className="px-4 py-8 text-center text-tinta-suave">
              Busca un producto o carga una receta para empezar.
            </p>
          ) : (
            <ul className="prospecto">
              {lineas.map((l) => (
                <li key={l.product.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold leading-snug">
                      {l.product.name}
                      {l.product.requiresPrescription && (
                        <span className="envase-estrecho ml-2 rounded-[2px] bg-ambar-claro px-1.5 py-0.5 text-[0.78rem] font-bold text-marino">
                          Con receta
                        </span>
                      )}
                    </p>
                    <p className="text-[0.92rem] text-tinta-suave">
                      {l.product.presentation ?? l.product.sku} · {bs(l.product.price)} c/u
                    </p>
                  </div>
                  <div className="flex items-center gap-1" role="group" aria-label={`Cantidad de ${l.product.name}`}>
                    <button
                      type="button"
                      aria-label="Quitar uno"
                      onClick={() =>
                        setLineas((p) =>
                          p.map((x) => (x.product.id === l.product.id ? { ...x, quantity: Math.max(1, x.quantity - 1) } : x)),
                        )
                      }
                      className="flex h-11 w-11 items-center justify-center rounded-[3px] border border-filete hover:bg-mostrador"
                    >
                      <IconMenos size={18} />
                    </button>
                    <span className="cifra w-10 text-center text-[1.15rem] font-bold" aria-live="polite">
                      {l.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Agregar uno"
                      disabled={l.quantity >= l.product.stock}
                      onClick={() => agregar(l.product)}
                      className="flex h-11 w-11 items-center justify-center rounded-[3px] border border-filete hover:bg-mostrador disabled:opacity-40"
                    >
                      <IconMas size={18} />
                    </button>
                  </div>
                  <p className="cifra w-24 text-right text-[1.1rem] font-bold">{bs(l.product.price * l.quantity)}</p>
                  <button
                    type="button"
                    aria-label={`Quitar ${l.product.name}`}
                    onClick={() => setLineas((p) => p.filter((x) => x.product.id !== l.product.id))}
                    className="flex h-11 w-11 items-center justify-center rounded-[3px] text-tinta-suave hover:bg-red-50 hover:text-alerta"
                  >
                    <IconQuitar size={20} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Ticket */}
      <aside aria-labelledby="ticket" className="lg:sticky lg:top-6 lg:self-start">
        <div className="caja overflow-hidden">
          <h2 id="ticket" className="envase bg-marino px-5 py-3 text-[1.35rem] font-extrabold text-white">
            Resumen
          </h2>
          <dl className="prospecto px-5 text-[1.02rem]">
            <Fila label="Subtotal" value={cotizacion ? bs(cotizacion.subtotal) : "—"} />
            <Fila
              label={`Descuento de nivel${cotizacion?.tierDiscountPercent ? ` (${cotizacion.tierDiscountPercent}%)` : ""}`}
              value={cotizacion ? `− ${bs(cotizacion.tierDiscount)}` : "—"}
              hint={!cliente ? "Escanea la tarjeta para aplicar descuento" : undefined}
            />
            {cliente && (
              <div className="py-3">
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="puntos" className="font-semibold">
                    Pagar con puntos
                  </label>
                  <button
                    type="button"
                    className="text-[0.95rem] font-semibold text-ucebol underline disabled:opacity-50"
                    disabled={!cotizacion?.maxRedeemablePoints}
                    onClick={() => setPuntos(cotizacion?.maxRedeemablePoints ?? 0)}
                  >
                    Usar máximo
                  </button>
                </div>
                <input
                  id="puntos"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={cotizacion?.maxRedeemablePoints ?? 0}
                  value={puntos || ""}
                  placeholder="0"
                  onChange={(e) => setPuntos(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
                  className="campo cifra mt-2"
                />
                <p className="mt-1 text-[0.9rem] text-tinta-suave">
                  Disponibles {pts(cliente.pointsBalance)} · máximo en esta venta {pts(cotizacion?.maxRedeemablePoints ?? 0)}
                </p>
                {cotizacion && puntos > cotizacion.pointsRedeemed && (
                  <p className="mt-1 text-[0.9rem] font-semibold text-marino">
                    Se usarán {pts(cotizacion.pointsRedeemed)} puntos (el máximo permitido).
                  </p>
                )}
              </div>
            )}
            {cotizacion && cotizacion.pointsRedeemed > 0 && (
              <Fila label={`Puntos usados (${pts(cotizacion.pointsRedeemed)})`} value={`− ${bs(cotizacion.pointsDiscount)}`} />
            )}
          </dl>
          <div className="border-t-2 border-marino px-5 py-4">
            <p className="flex items-baseline justify-between">
              <span className="envase text-[1.3rem] font-extrabold">Total</span>
              <span className="cifra text-[2.3rem] leading-none font-black">{cotizacion ? bs(cotizacion.total) : "Bs 0,00"}</span>
            </p>
            {cliente && cotizacion && (
              <p className="mt-2 text-right text-[0.98rem] font-semibold text-vida">
                Gana {pts(cotizacion.pointsEarned)} puntos
                {receta ? ` + ${receta.bonusPoints} por receta` : ""}
              </p>
            )}
            {(errorCot || errorCobro) && (
              <p role="alert" className="mt-3 flex items-start gap-2 rounded-[3px] bg-red-50 px-3 py-2 text-[0.95rem] text-alerta">
                <IconAlerta size={18} className="mt-0.5 shrink-0" />
                {errorCobro ?? errorCot}
              </p>
            )}
            <button
              type="button"
              onClick={cobrar}
              disabled={!cotizacion || cobrando || !!errorCot}
              className="boton boton-ambar mt-4 w-full text-[1.15rem]"
            >
              {cobrando ? "Registrando…" : cotizacion ? `Cobrar ${bs(cotizacion.total)}` : "Cobrar"}
            </button>
            {lineas.length > 0 && (
              <button type="button" onClick={reiniciar} className="mt-2 w-full py-2 text-[0.95rem] font-semibold text-tinta-suave underline">
                Cancelar venta
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

function Fila({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="py-3">
      <div className="flex items-baseline justify-between gap-3">
        <dt>{label}</dt>
        <dd className="cifra font-bold">{value}</dd>
      </div>
      {hint && <p className="mt-0.5 text-[0.88rem] text-tinta-suave">{hint}</p>}
    </div>
  );
}

function BuscadorCliente({ cliente, onCliente }: { cliente: ClienteCaja | null; onCliente: (c: ClienteCaja | null) => void }) {
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!cliente) inputRef.current?.focus();
  }, [cliente]);

  const buscar = (value: string) =>
    start(async () => {
      setError(null);
      const res = await buscarCliente(value);
      if (res.ok) {
        onCliente(res.data);
        setQ("");
      } else setError(res.error);
    });

  if (cliente) {
    return (
      <section aria-label="Cliente" className="caja overflow-hidden">
        <div className={`${TIER_BG[cliente.tier as Tier]} flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-white`}>
          <div>
            <p className="text-[1.2rem] font-bold">{cliente.name}</p>
            <p className="cifra text-[0.95rem] text-white/95">
              {cliente.cardCode}
              {cliente.ci ? ` · CI ${cliente.ci}` : ""}
            </p>
          </div>
          <div className="text-right">
            <p className="envase-estrecho text-[1.05rem] font-bold">
              Nivel {TIER_LABEL[cliente.tier as Tier]} · {cliente.discountPercent}%
            </p>
            <p className="cifra text-[0.95rem] text-white/95">{pts(cliente.pointsBalance)} puntos</p>
          </div>
        </div>
        <button type="button" onClick={() => onCliente(null)} className="w-full px-4 py-2 text-left text-[0.95rem] font-semibold text-ucebol underline">
          Cambiar cliente
        </button>
      </section>
    );
  }

  return (
    <section aria-labelledby="cliente-titulo">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          buscar(q);
        }}
      >
        <label id="cliente-titulo" htmlFor="cliente" className="envase-estrecho mb-1.5 block text-[0.95rem] font-bold">
          Tarjeta del cliente (QR o CI) — opcional
        </label>
        <div className="flex gap-2">
          <input
            ref={inputRef}
            id="cliente"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Escanea el QR o escribe UCB-… / CI"
            autoComplete="off"
            className="campo cifra"
            aria-invalid={!!error}
          />
          <EscanerQR
            onCode={(code) => {
              setQ(code);
              buscar(code);
            }}
          />
          <button type="submit" disabled={pending} className="boton boton-azul min-h-12 px-4">
            {pending ? "…" : "Buscar"}
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-2 text-[0.95rem] text-alerta">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}

function BuscadorReceta({
  receta,
  onReceta,
  onAgregar,
}: {
  receta: RecetaCaja | null;
  onReceta: (r: RecetaCaja | null) => void;
  onAgregar: (p: ProductoCaja, q?: number) => void;
}) {
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (receta) {
    return (
      <section aria-label="Receta de la clínica" className="caja">
        <div className="flex items-center justify-between gap-3 border-b border-filete px-4 py-3">
          <p className="flex items-center gap-2 font-bold">
            <IconReceta size={22} className="text-vida" />
            Receta {receta.code} · {receta.patientName}
          </p>
          <button type="button" onClick={() => onReceta(null)} className="text-[0.95rem] font-semibold text-ucebol underline">
            Quitar
          </button>
        </div>
        <ul className="prospecto px-4">
          {receta.items.map((i) => (
            <li key={i.medication} className="flex items-center justify-between gap-3 py-2.5">
              <div>
                <p className="font-semibold">{i.medication}</p>
                <p className="text-[0.9rem] text-tinta-suave">
                  {i.dosage} · pendientes {i.pending}
                </p>
              </div>
              {i.product && i.pending > 0 && (
                <button type="button" onClick={() => onAgregar(i.product!, i.pending)} className="boton boton-linea min-h-10 px-3 text-[0.9rem]">
                  Agregar {i.pending}
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          setError(null);
          const res = await buscarReceta(q);
          if (res.ok) {
            onReceta(res.data);
            setQ("");
          } else setError(res.error);
        });
      }}
    >
      <label htmlFor="receta" className="envase-estrecho mb-1.5 block text-[0.95rem] font-bold">
        Receta de la Clínica UCEBOL — opcional
      </label>
      <div className="flex gap-2">
        <input
          id="receta"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Código RX-…"
          autoComplete="off"
          className="campo cifra"
          aria-invalid={!!error}
        />
        <button type="submit" disabled={pending} className="boton boton-linea min-h-12 px-4">
          {pending ? "…" : "Cargar"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-[0.95rem] text-alerta">
          {error}
        </p>
      )}
    </form>
  );
}

function BuscadorProductos({ onAgregar }: { onAgregar: (p: ProductoCaja) => void }) {
  const [q, setQ] = useState("");
  const [resultados, setResultados] = useState<ProductoCaja[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Con menos de 2 letras no se busca (la lista ni se muestra).
    if (q.trim().length < 2) return;
    let cancel = false;
    const t = setTimeout(async () => {
      const res = await buscarProductos(q);
      if (cancel) return;
      if (res.ok) {
        setResultados(res.data);
        setError(null);
      } else setError(res.error);
    }, 200);
    return () => {
      cancel = true;
      clearTimeout(t);
    };
  }, [q]);

  return (
    <section aria-labelledby="buscar-producto">
      <label id="buscar-producto" htmlFor="producto" className="envase-estrecho mb-1.5 block text-[0.95rem] font-bold">
        Agregar producto
      </label>
      <div className="relative">
        <IconBuscar size={20} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-tinta-suave" />
        <input
          id="producto"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && resultados[0] && resultados[0].stock > 0) {
              e.preventDefault();
              onAgregar(resultados[0]);
              setQ("");
            }
          }}
          placeholder="Nombre, código o laboratorio"
          autoComplete="off"
          className="campo pl-10"
        />
      </div>
      {error && <p className="mt-2 text-alerta">{error}</p>}
      {q.trim().length >= 2 && (
        <ul className="caja prospecto mt-2" aria-label="Resultados">
          {resultados.length === 0 ? (
            <li className="px-4 py-3 text-tinta-suave">Sin resultados para “{q}”.</li>
          ) : (
            resultados.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-4 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold leading-snug">
                    {p.name}
                    {p.pointsMultiplier > 1 && (
                      <span className="envase-estrecho ml-2 rounded-[2px] bg-vida px-1.5 py-0.5 text-[0.78rem] font-bold text-white">
                        x{p.pointsMultiplier} pts
                      </span>
                    )}
                  </p>
                  <p className="text-[0.9rem] text-tinta-suave">
                    {p.presentation ?? p.sku} · stock {p.stock}
                    {p.requiresPrescription ? " · requiere receta" : ""}
                  </p>
                </div>
                <span className="cifra font-bold">{bs(p.price)}</span>
                <button
                  type="button"
                  disabled={p.stock <= 0}
                  onClick={() => {
                    onAgregar(p);
                    setQ("");
                  }}
                  className="boton boton-linea min-h-10 px-3 text-[0.9rem]"
                >
                  {p.stock <= 0 ? "Sin stock" : "Agregar"}
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </section>
  );
}

function ComprobanteVista({ c, onNueva }: { c: Comprobante; onNueva: () => void }) {
  return (
    <section aria-labelledby="venta-ok" className="mx-auto max-w-lg">
      <div className="caja imprimir-recibo overflow-hidden">
        <div className="flex items-center gap-3 bg-vida px-5 py-4 text-white">
          <IconCheck size={28} />
          <h2 id="venta-ok" className="envase text-[1.6rem] font-extrabold">
            Venta registrada
          </h2>
        </div>
        <div className="px-5 py-4">
          <p className="cifra text-[1.05rem] font-bold">{c.code}</p>
          <p className="text-tinta-suave">
            {new Date(c.createdAt).toLocaleString("es-BO")}
            {c.clientName ? ` · ${c.clientName}` : " · Sin tarjeta"}
          </p>
          <ul className="prospecto mt-3 border-y border-filete">
            {c.items.map((i) => (
              <li key={i.name} className="flex justify-between gap-3 py-2">
                <span>
                  {i.quantity} × {i.name}
                </span>
                <span className="cifra">{bs(i.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-baseline justify-between">
            <span className="envase text-[1.2rem] font-extrabold">Total cobrado</span>
            <span className="cifra text-[2rem] font-black">{bs(c.total)}</span>
          </p>
          {c.clientName && (
            <p className="mt-2 font-semibold text-vida">
              +{pts(c.pointsEarned)} puntos ganados
              {c.pointsRedeemed > 0 ? ` · ${pts(c.pointsRedeemed)} puntos usados` : ""}
            </p>
          )}
        </div>
      </div>
      <button type="button" onClick={onNueva} className="boton boton-azul mt-5 w-full" autoFocus>
        Nueva venta
      </button>
    </section>
  );
}

// ---------------------------------------------------------------------
//  Acción de salud
// ---------------------------------------------------------------------

function AccionSalud() {
  const [cardCode, setCardCode] = useState("");
  const [type, setType] = useState<(typeof ACCIONES)[number]["value"]>("CITA_ASISTIDA");
  const [reference, setReference] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  return (
    <section aria-labelledby="salud-titulo" className="caja max-w-2xl">
      <div className="border-b-2 border-marino px-5 py-4">
        <h2 id="salud-titulo" className="envase flex items-center gap-2 text-[1.5rem] font-extrabold">
          <IconPulso size={24} className="text-vida" />
          Registrar acción de salud
        </h2>
        <p className="mt-1 text-tinta-suave">
          Suma puntos al paciente por cuidarse en la clínica. Cada referencia se registra una sola vez.
        </p>
      </div>
      <form
        className="space-y-4 px-5 py-5"
        onSubmit={(e) => {
          e.preventDefault();
          setMsg(null);
          start(async () => {
            const res = await registrarAccionSalud({ cardCode, type, reference });
            if (res.ok) {
              setMsg({ ok: true, text: `+${res.data.points} puntos para ${res.data.name}.` });
              setReference("");
            } else setMsg({ ok: false, text: res.error });
          });
        }}
      >
        <label className="block">
          <span className="envase-estrecho mb-1.5 block text-[0.95rem] font-bold">Tarjeta del paciente</span>
          <div className="flex gap-2">
            <input
              value={cardCode}
              onChange={(e) => setCardCode(e.target.value)}
              placeholder="UCB-…"
              className="campo cifra"
              autoComplete="off"
              required
            />
            <EscanerQR onCode={setCardCode} />
          </div>
        </label>
        <fieldset>
          <legend className="envase-estrecho mb-2 block text-[0.95rem] font-bold">Acción</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {ACCIONES.map((a) => (
              <label
                key={a.value}
                className={`flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-[3px] border px-3 py-2 ${
                  type === a.value ? "border-ucebol bg-[#e8f0f8]" : "border-filete hover:bg-mostrador"
                }`}
              >
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="tipo"
                    value={a.value}
                    checked={type === a.value}
                    onChange={() => setType(a.value)}
                    className="h-4 w-4 accent-[var(--color-ucebol)]"
                  />
                  {a.label}
                </span>
                <span className="cifra font-bold text-vida">+{a.pts}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block">
          <span className="envase-estrecho mb-1.5 block text-[0.95rem] font-bold">Referencia de la clínica</span>
          <input
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="N.º de cita, de vacuna o de historia"
            className="campo cifra"
            autoComplete="off"
            required
          />
        </label>
        {msg && (
          <p
            role={msg.ok ? "status" : "alert"}
            className={`flex items-center gap-2 rounded-[3px] px-3 py-2 ${msg.ok ? "bg-[#eaf4ea] text-vida" : "bg-red-50 text-alerta"}`}
          >
            {msg.ok ? <IconCheck size={20} /> : <IconAlerta size={20} />}
            {msg.text}
          </p>
        )}
        <button type="submit" disabled={pending} className="boton boton-azul w-full sm:w-auto">
          {pending ? "Registrando…" : "Registrar y sumar puntos"}
        </button>
      </form>
    </section>
  );
}
