import type { Metadata } from "next";
import { Orbitron, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-terminal",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "AD4M — Cybersecurity Developer",
  description:
    "Portofolio AD4M — 1+ tahun belajar web dev, Python, dan cybersecurity. Pembuat LinkSayang, live di Netlify.",
  keywords: [
    "AD4M",
    "cybersecurity",
    "web developer",
    "python",
    "linksayang",
    "portofolio",
  ],
  authors: [{ name: "AD4M" }],
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AD4M",
  },
  twitter: {
    card: "summary_large_image",
    title: "AD4M — Cybersecurity Developer",
    description:
      "1+ tahun belajar & bikin — web dev, Python, dan cybersecurity. Proyek live: LinkSayang.",
    images: ["/ad4m-spidey.jpg"],
  },
  openGraph: {
    title: "AD4M — Cybersecurity Developer",
    description:
      "1+ tahun belajar & bikin — web dev, Python, dan cybersecurity. Proyek live: LinkSayang.",
    type: "website",
    images: ["/ad4m-spidey.jpg"],
  },
};

export const viewport = {
  themeColor: "#07070b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * Dipasang sebelum cat pertama supaya "Mode tenang" tidak berkedip:
 * <html data-motion="reduced"> langsung ada saat halaman digambar, sehingga
 * animasi CSS (marquee, glitch, float, scanlines) mati dari frame pertama.
 * Format penyimpanan sama dengan src/hooks/use-motion-pref.ts ("on"/"off").
 */
const motionInitScript = `(function(){try{var m=localStorage.getItem("ad4m:motion");var r=m?m==="off":window.matchMedia("(prefers-reduced-motion: reduce)").matches;document.documentElement.setAttribute("data-motion",r?"reduced":"full")}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark" suppressHydrationWarning>
      <body
        className={`${orbitron.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} antialiased bg-background text-foreground`}
      >
        {/* Skrip inline di awal body: parser-blocking, jadi data-motion sudah
            terpasang sebelum konten digambar. */}
        <script dangerouslySetInnerHTML={{ __html: motionInitScript }} />
        {/* Tanpa JS, elemen reveal (opacity:0 dari framer-motion) tetap terlihat */}
        <noscript>
          <style
            dangerouslySetInnerHTML={{
              __html: `[style*="opacity:0"]{opacity:1!important;transform:none!important}[style*="clip-path"]{clip-path:none!important}`,
            }}
          />
        </noscript>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
