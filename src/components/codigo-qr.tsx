import QRCode from "qrcode";

/** QR en SVG generado en el servidor (sin JavaScript en el cliente). */
export async function CodigoQR({ value, size = 168, label }: { value: string; size?: number; label: string }) {
  const svg = await QRCode.toString(value, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 1,
    color: { dark: "#0d2e6eff", light: "#ffffffff" },
  });
  return (
    <div
      role="img"
      aria-label={label}
      style={{ width: size, height: size }}
      className="[&>svg]:h-full [&>svg]:w-full"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
