"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useInView, useMotionValue, animate } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Github,
  Mail,
  Bug,
  Fingerprint,
  Terminal,
} from "lucide-react";
import { TiltCard } from "./tilt-card";
import { useMotionPref } from "@/hooks/use-motion-pref";

const Scene3D = dynamic(() => import("./scene3d"), { ssr: false });

const ROLES = [
  "Cybersecurity Developer",
  "Web Developer",
  "Python Learner",
  "Security Enthusiast",
];

const SOCIALS = [
  { icon: Github, href: "https://github.com/thetroll791-eng", label: "GitHub AD4M: thetroll791-eng" },
  { icon: Mail, href: "mailto:thetroll791@gmail.com", label: "Email AD4M: thetroll791@gmail.com" },
];

/* ---------- typewriter (komponen sendiri: re-render tiap ketikan tidak
   menyentuh Hero lainnya; berhenti saat tak terlihat / tab tersembunyi /
   mode tenang) ---------- */
function Typewriter({
  words,
  typeMs = 75,
  deleteMs = 38,
  pauseMs = 1700,
}: {
  words: string[];
  typeMs?: number;
  deleteMs?: number;
  pauseMs?: number;
}) {
  const { pref, ready } = useMotionPref();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const [tabVisible, setTabVisible] = useState(true);
  const [text, setText] = useState("");
  const [wordIndex, setWordIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  const reduced = ready && pref === "reduced";
  const paused = !ready || reduced || !inView || !tabVisible;

  useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Mode tenang: tampilkan role pertama secara statis.
  // DOM harus sama dengan SSR → teks baru diubah di effect, bukan di render.
  useEffect(() => {
    if (!reduced) return;
    const id = requestAnimationFrame(() => {
      setText(words[0]);
      setWordIndex(0);
      setDeleting(false);
    });
    return () => cancelAnimationFrame(id);
  }, [reduced, words]);

  useEffect(() => {
    if (paused) return;
    const word = words[wordIndex % words.length];
    let timer: number;

    if (!deleting && text === word) {
      timer = window.setTimeout(() => setDeleting(true), pauseMs);
    } else if (deleting && text === "") {
      timer = window.setTimeout(() => {
        setDeleting(false);
        setWordIndex((i) => (i + 1) % words.length);
      }, 60);
    } else {
      timer = window.setTimeout(
        () => setText(word.slice(0, text.length + (deleting ? -1 : 1))),
        deleting ? deleteMs : typeMs
      );
    }
    return () => window.clearTimeout(timer);
  }, [text, deleting, wordIndex, words, typeMs, deleteMs, pauseMs, paused]);

  return (
    <span ref={ref} aria-hidden className="inline-block">
      {text}
      <span className="animate-caret ml-0.5 inline-block h-5 w-[2px] translate-y-1 bg-primary" />
    </span>
  );
}

/* ---------- animated counter ---------- */
function Counter({
  value,
  suffix = "",
  label,
}: {
  value: number;
  suffix?: string;
  label: string;
}) {
  const { pref, ready } = useMotionPref();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -80px 0px" });
  const mv = useMotionValue(0);
  const [display, setDisplay] = useState(0);
  const reduced = ready && pref === "reduced";

  useEffect(() => {
    const unsub = mv.on("change", (v) => setDisplay(Math.round(v)));
    return unsub;
  }, [mv]);

  useEffect(() => {
    if (!ready || !inView) return;
    if (reduced) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, { duration: 1.8, ease: "easeOut" });
    return () => controls.stop();
  }, [inView, mv, value, reduced, ready]);

  return (
    <div ref={ref} className="flex flex-col items-center gap-1 sm:items-start">
      <span className="font-display text-3xl font-bold text-foreground sm:text-4xl">
        {display}
        <span className="text-primary-text">{suffix}</span>
      </span>
      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground sm:text-xs">
        {label}
      </span>
    </div>
  );
}

export function Hero() {
  return (
    <section
      id="beranda"
      className="section-anchor relative flex min-h-svh flex-col justify-center overflow-hidden pt-[calc(4rem+env(safe-area-inset-top,0px))]"
    >
      {/* 3D background */}
      <Scene3D />
      {/* grid + vignette overlays */}
      <div aria-hidden className="pointer-events-none absolute inset-0 cyber-grid opacity-70" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 [background:radial-gradient(ellipse_at_center,transparent_35%,#07070b_88%)]"
      />

      {/* Entrance memakai keyframes CSS (.animate-rise/.animate-pop) sehingga
          jalan di frame pertama dari HTML SSR, bukan menunggu hydrasi. */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:px-8">
        {/* ===== Left: identity ===== */}
        <div className="order-2 flex flex-col items-center text-center lg:order-1 lg:items-start lg:text-left">
          <p
            className="animate-rise mb-5 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 font-mono text-xs tracking-[0.2em] text-primary-text"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping-soft rounded-full bg-primary" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            {"//"} HELLO_WORLD — SYSTEM ONLINE
          </p>

          <h1 className="animate-rise font-display text-6xl font-black uppercase leading-none tracking-wider sm:text-7xl xl:text-8xl [animation-delay:0.1s]">
            <span className="glitch" data-text="AD4M">
              AD<span className="text-primary-text text-glow-red">4</span>M
            </span>
          </h1>

          <div
            className="animate-rise mt-5 flex h-9 items-center font-mono text-lg text-muted-foreground sm:text-xl [animation-delay:0.22s]"
            aria-label={`Peran: ${ROLES.join(", ")}`}
          >
            <span className="mr-2 text-terminal">&gt;</span>
            <span className="text-foreground">
              <Typewriter words={ROLES} />
            </span>
          </div>

          <p className="animate-rise mt-6 max-w-xl text-base leading-relaxed text-muted-foreground [animation-delay:0.34s] md:text-lg">
            Setahun lebih aku nyemplung di dunia code: bangun web dari nol
            sampai live, ngulik Python tiap hari, dan pelan-pelan mendalami
            cybersecurity. Masih baru? Banget. Tapi jalannya nggak pernah
            berhenti.
          </p>

          <div className="animate-rise mt-9 flex flex-wrap items-center justify-center gap-4 [animation-delay:0.46s] sm:justify-start">
            <a
              href="#proyek"
              className="glow-cta group inline-flex h-12 items-center gap-2 rounded-md bg-primary px-7 font-semibold text-white shadow-[0_0_28px_rgba(230,36,41,0.45)] transition-ui hover:scale-[1.03] active:scale-[0.98]"
            >
              Lihat Proyek
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </a>
            <a
              href="#kontak"
              className="inline-flex h-12 items-center gap-2 rounded-md border border-border bg-card/60 px-7 font-semibold text-foreground backdrop-blur transition-ui hover:border-primary/60 hover:text-primary-text"
            >
              <Terminal className="h-4 w-4" />
              Hubungi Aku
            </a>
          </div>

          <div className="animate-fade mt-9 flex items-center gap-3 [animation-delay:0.6s]">
            {SOCIALS.map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                aria-label={label}
                className="glow-cta glow-soft flex h-11 w-11 items-center justify-center rounded-md border border-border text-muted-foreground transition-ui hover:-translate-y-1 hover:border-primary/60 hover:text-primary-text"
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>

        {/* ===== Right: Spider-Man photo in 3D comic card ===== */}
        <div
          className="animate-pop order-1 flex justify-center [animation-delay:0.3s] lg:order-2"
        >
          <div className="perspective-1200 relative">
            {/* rotating dashed rings */}
            <div
              aria-hidden
              className="absolute -inset-10 animate-spin-slow rounded-full border-2 border-dashed border-primary/25 sm:-inset-14"
            />
            <div
              aria-hidden
              className="absolute -inset-5 animate-spin-slower rounded-full border border-primary/15 sm:-inset-8"
            />
            {/* glow blob */}
            <div
              aria-hidden
              className="absolute inset-8 rounded-full bg-primary/25 blur-[70px]"
            />

            <TiltCard maxTilt={14} className="w-[270px] sm:w-[330px]">
              {/* comic-style offset frame */}
              <div className="relative rounded-xl border-[3px] border-primary bg-[#0d0d14] p-2.5 shadow-[10px_10px_0_rgba(230,36,41,0.85)]">
                <div className="halftone absolute inset-2.5 rounded-lg opacity-40" />
                <div className="relative overflow-hidden rounded-lg">
                  <Image
                    src="/ad4m-spidey.jpg"
                    alt="Potret AD4M — Spider-Man, developer keamanan siber"
                    width={1200}
                    height={1200}
                    priority
                    className="h-auto w-full object-cover"
                    sizes="(max-width: 640px) 270px, 330px"
                  />
                  {/* bottom info bar */}
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/90 to-transparent px-4 pb-3 pt-8">
                    <div>
                      <p className="font-display text-sm font-bold tracking-widest text-white">
                        AD4M
                      </p>
                      <p className="font-mono text-[10px] tracking-wider text-terminal">
                        sec_dev // leveling_up
                      </p>
                    </div>
                    <Bug className="h-5 w-5 text-primary-text" aria-hidden />
                  </div>
                </div>
              </div>
            </TiltCard>

            {/* floating badges — keyframes CSS (compositor), bukan loop framer */}
            <div className="animate-float absolute -left-6 top-8 flex items-center gap-2 rounded-lg border border-border bg-card/90 px-3.5 py-2 shadow-xl backdrop-blur sm:-left-12">
              <Fingerprint className="h-4 w-4 text-primary-text" aria-hidden />
              <span className="font-mono text-xs font-medium text-foreground">
                Sec Enthusiast
              </span>
            </div>
            <div className="animate-float-slow absolute -right-4 bottom-16 flex items-center gap-2 rounded-lg border border-border bg-card/90 px-3.5 py-2 shadow-xl backdrop-blur [animation-delay:-3s] sm:-right-10">
              <span className="relative flex h-2 w-2">
                <span className="absolute h-full w-full animate-ping-soft rounded-full bg-terminal" />
                <span className="relative h-2 w-2 rounded-full bg-terminal" />
              </span>
              <span className="font-mono text-xs font-medium text-foreground">
                Open to Work
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ===== Stats bar ===== */}
      <div className="animate-rise relative z-10 mx-auto mb-10 w-full max-w-7xl px-4 [animation-delay:0.75s] sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-6 rounded-xl border border-border bg-card/70 px-6 py-6 sm:grid-cols-4 sm:gap-4">
          <Counter value={1} suffix="+" label="Tahun Belajar" />
          <Counter value={10} label="Tema di LinkSayang" />
          <Counter value={2} label="Bahasa (ID/EN)" />
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <span className="font-display text-3xl font-bold text-foreground sm:text-4xl">
              <span className="text-primary-text">∞</span>
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground sm:text-xs">
              Rasa Penasaran
            </span>
          </div>
        </div>
      </div>

      {/* scroll hint */}
      <a
        href="#tentang"
        aria-label="Gulir ke bagian tentang"
        className="animate-fade absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-1 text-muted-foreground transition-colors hover:text-primary-text [animation-delay:1.4s] md:flex"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.3em]">scroll</span>
        <ChevronDown className="h-5 w-5 animate-scroll-hint" />
      </a>
    </section>
  );
}
