"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode, type RefObject } from "react";

/* =====================================================================
   Piezas de movimiento del sistema "Caja de medicamento".
   Regla: el contenido es visible por defecto (sin JS o con movimiento
   reducido); el movimiento solo se agrega encima.
   ===================================================================== */

const CONSULTA_REDUCIDO = "(prefers-reduced-motion: reduce)";

function suscribirReducido(cb: () => void) {
  const mq = window.matchMedia(CONSULTA_REDUCIDO);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** true cuando la persona pidió menos movimiento en su sistema. */
export function useMenosMovimiento() {
  return useSyncExternalStore(
    suscribirReducido,
    () => window.matchMedia(CONSULTA_REDUCIDO).matches,
    () => false,
  );
}

export type EstadoVista = "inicial" | "fuera" | "dentro";

/**
 * Observa si el elemento está en pantalla.
 * "inicial" = aún sin medir (se muestra tal cual), "fuera" = esperando, "dentro" = visible.
 * Con `unaVez` el estado queda en "dentro" para siempre.
 */
export function useEnVista<T extends Element>(
  ref: RefObject<T | null>,
  { unaVez = true, margen = "0px 0px -12% 0px" }: { unaVez?: boolean; margen?: string } = {},
): EstadoVista {
  const [estado, setEstado] = useState<EstadoVista>("inicial");
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setEstado("dentro");
          if (unaVez) io.disconnect();
        } else {
          setEstado((prev) => (unaVez && prev === "dentro" ? prev : "fuera"));
        }
      },
      { rootMargin: margen },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, unaVez, margen]);
  return estado;
}

const fmtNumero = (n: number, decimales: number) =>
  n.toLocaleString("es-BO", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });

/**
 * Cifra que cuenta hasta su valor la primera vez que se ve,
 * y luego se desliza entre valores cuando cambia.
 */
export function Contador({
  valor,
  decimales = 0,
  prefijo = "",
  sufijo = "",
  duracion = 900,
  className = "",
}: {
  valor: number;
  decimales?: number;
  prefijo?: string;
  sufijo?: string;
  duracion?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const vista = useEnVista(ref);
  const menos = useMenosMovimiento();
  const [mostrado, setMostrado] = useState(valor);
  const actual = useRef(valor);
  const arrancado = useRef(false);

  useEffect(() => {
    if (vista !== "dentro") return;
    if (menos) {
      const id = requestAnimationFrame(() => {
        actual.current = valor;
        setMostrado(valor);
      });
      return () => cancelAnimationFrame(id);
    }
    // Primera vez: cuenta desde cero. Después: desde el valor que se ve.
    const desde = arrancado.current ? actual.current : 0;
    const dur = arrancado.current ? Math.min(duracion, 450) : duracion;
    arrancado.current = true;
    if (desde === valor) return;
    const inicio = performance.now();
    let id = 0;
    const paso = (t: number) => {
      const p = Math.max(0, Math.min(1, (t - inicio) / dur));
      const e = 1 - Math.pow(1 - p, 4); // salida exponencial
      const v = desde + (valor - desde) * e;
      actual.current = v;
      setMostrado(v);
      if (p < 1) id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [valor, vista, menos, duracion]);

  const factor = 10 ** decimales;
  const texto = `${prefijo}${fmtNumero(Math.round(mostrado * factor) / factor, decimales)}${sufijo}`;
  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true">{texto}</span>
      <span className="sr-only">{`${prefijo}${fmtNumero(valor, decimales)}${sufijo}`}</span>
    </span>
  );
}

/**
 * La caja en la mano: se inclina siguiendo el mouse (no en pantallas táctiles
 * ni con movimiento reducido) y despliega su solapa al aparecer en pantalla.
 */
export function Inclinable({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const vista = useEnVista(ref);
  const menos = useMenosMovimiento();
  const cuadro = useRef(0);

  const mover = (e: PointerEvent<HTMLDivElement>) => {
    if (menos || e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    cancelAnimationFrame(cuadro.current);
    cuadro.current = requestAnimationFrame(() => {
      el.dataset.mano = "si";
      el.style.setProperty("--ry", `${(x * 14).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
      el.style.setProperty("--sx", `${(-x * 10).toFixed(1)}px`);
    });
  };
  const soltar = () => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(cuadro.current);
    delete el.dataset.mano;
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--sx", "0px");
  };

  return (
    <div ref={ref} data-vista={vista} onPointerMove={mover} onPointerLeave={soltar} className={`inclinable ${className}`}>
      {children}
    </div>
  );
}
