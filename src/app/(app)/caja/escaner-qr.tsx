"use client";

import { useEffect, useRef, useState } from "react";
import { IconCamara } from "@/components/icons";

type Detector = { detect: (src: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
type DetectorCtor = new (opts: { formats: string[] }) => Detector;

const getDetector = () => (globalThis as unknown as { BarcodeDetector?: DetectorCtor }).BarcodeDetector;

/**
 * Escanea el QR de la tarjeta con la cámara (API BarcodeDetector).
 * Los lectores USB funcionan sin esto: escriben el código en el campo como un teclado.
 */
export function EscanerQR({ onCode }: { onCode: (code: string) => void }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const Ctor = getDetector();
    if (!open || !Ctor) return;
    let stream: MediaStream | null = null;
    let raf = 0;
    let stopped = false;
    const detector = new Ctor({ formats: ["qr_code"] });

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        const video = videoRef.current;
        if (!video || stopped) return;
        video.srcObject = stream;
        await video.play();
        const tick = async () => {
          if (stopped) return;
          try {
            const found = await detector.detect(video);
            if (found[0]?.rawValue) {
              onCode(found[0].rawValue);
              setOpen(false);
              return;
            }
          } catch {
            /* fotograma no listo */
          }
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        setError("No se pudo abrir la cámara. Revisa los permisos del navegador.");
      }
    })();

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [open, onCode]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(
            getDetector() ? null : "Este navegador no puede leer QR con la cámara. Usa el lector o escribe el código.",
          );
          setOpen(true);
        }}
        className="boton boton-linea min-h-12 px-3"
        aria-label="Escanear QR con la cámara"
      >
        <IconCamara size={22} />
      </button>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Escanear tarjeta"
          className="fixed inset-0 z-50 flex items-center justify-center bg-marino-900/70 p-4"
        >
          <div className="caja w-full max-w-sm p-4">
            {error ? (
              <p role="alert" className="text-alerta">
                {error}
              </p>
            ) : (
              <video ref={videoRef} className="aspect-square w-full rounded-[3px] bg-marino object-cover" muted playsInline />
            )}
            <button type="button" onClick={() => setOpen(false)} className="boton boton-linea mt-4 w-full">
              Cerrar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
