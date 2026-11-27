import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Probar desde el celular en la misma red Wi-Fi (solo afecta a `next dev`)
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
