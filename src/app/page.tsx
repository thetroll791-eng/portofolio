"use client";

import { MotionConfig } from "framer-motion";
import { Navbar } from "@/components/portfolio/navbar";
import { Hero } from "@/components/portfolio/hero";
import { Marquee } from "@/components/portfolio/marquee";
import { About } from "@/components/portfolio/about";
import { Skills } from "@/components/portfolio/skills";
import { Projects } from "@/components/portfolio/projects";
import { Experience } from "@/components/portfolio/experience";
import { MusicSection } from "@/components/portfolio/music";
import { Contact } from "@/components/portfolio/contact";
import { Footer } from "@/components/portfolio/footer";
import { MatrixRain } from "@/components/portfolio/matrix-rain";
import { CustomCursor } from "@/components/portfolio/custom-cursor";
import { useMotionPref } from "@/hooks/use-motion-pref";

export default function Home() {
  // pref dibaca di render pertama (lazy init) — MotionConfig tidak menghasilkan
  // DOM, jadi aman terhadap hydration mismatch. Seluruh halaman dirender SSR
  // (tanpa gerbang hydrated) supaya konten terlihat sejak HTML pertama.
  const { pref } = useMotionPref();

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      {/* Skip link — keyboard user lompat langsung ke konten */}
      <a
        href="#beranda"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-md focus:border focus:border-primary focus:bg-background focus:px-4 focus:py-3 focus:font-mono focus:text-sm focus:text-primary-text"
      >
        Lompat ke konten utama
      </a>

      <MotionConfig reducedMotion={pref === "reduced" ? "always" : "never"}>
        {/* Global ambience */}
        <MatrixRain />
        <CustomCursor />
        <div
          aria-hidden
          className="scanlines pointer-events-none fixed inset-0 z-[90] opacity-25"
        />

        <Navbar />

        <main className="grow" id="konten-utama">
          <Hero />
          <Marquee />
          <About />
          <Skills />
          <Projects />
          <Experience />
          <MusicSection />
          <Contact />
        </main>

        <Footer />
      </MotionConfig>
    </div>
  );
}
