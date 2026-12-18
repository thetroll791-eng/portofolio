import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Output "standalone" hanya untuk self-host / sandbox.
  // Di Vercel (env VERCEL terisi otomatis) dimatikan karena Vercel punya
  // pipeline deploy sendiri — jadi build di Vercel tidak butuh setting tambahan.
  ...(process.env.VERCEL ? {} : { output: "standalone" as const }),
  reactStrictMode: false,
};

export default nextConfig;
