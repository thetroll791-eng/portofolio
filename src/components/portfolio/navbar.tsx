"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, AnimatePresence } from "framer-motion";
import { Shield, Menu, X, Zap, ZapOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMotionPref } from "@/hooks/use-motion-pref";

const LINKS = [
  { href: "#beranda", label: "Beranda" },
  { href: "#tentang", label: "Tentang" },
  { href: "#keahlian", label: "Keahlian" },
  { href: "#proyek", label: "Proyek" },
  { href: "#pengalaman", label: "Pengalaman" },
  { href: "#musik", label: "Musik" },
  { href: "#kontak", label: "Kontak" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("beranda");
  const { pref, ready, update } = useMotionPref();
  // Ikon & label toggle harus sama dengan HTML SSR saat hydrasi → tunggu ready.
  const reduced = ready && pref === "reduced";

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll-spy
  useEffect(() => {
    const ids = LINKS.map((l) => l.href.slice(1));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // Menu mobile terbuka: kunci scroll, fokus ke tombol close,
  // Escape untuk menutup, fokus kembali ke toggle saat ditutup.
  useEffect(() => {
    if (!open) return;
    const { overflow, paddingRight } = window.getComputedStyle(document.body);
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    if (overflow !== "hidden" && scrollbar > 0) {
      document.body.style.paddingRight = `${scrollbar}px`;
    }
    document.body.style.overflow = "hidden";

    const previouslyFocused = document.activeElement as HTMLElement | null;
    requestAnimationFrame(() => closeRef.current?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      } else if (e.key === "Tab") {
        // Focus trap sederhana: toggle ↔ close
        const els = [closeRef.current, ...document.querySelectorAll<HTMLAnchorElement>(
          "#mobile-menu a[href]"
        )].filter(Boolean) as HTMLElement[];
        if (els.length === 0) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      previouslyFocused?.focus?.();
    };
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top,0px)] transition-colors duration-300",
        scrolled
          ? "border-b border-border bg-background/80 backdrop-blur-xl"
          : "bg-transparent"
      )}
    >
      {/* Scroll progress */}
      <motion.div
        className="absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-primary via-[#ff5a5f] to-primary"
        style={{ scaleX: progress }}
      />

      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <a href="#beranda" className="group flex items-center gap-2.5">
          <span className="relative flex h-11 w-11 items-center justify-center rounded-lg border border-primary/40 bg-primary/10 text-primary-text transition-ui group-hover:bg-primary group-hover:text-white">
            <Shield className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <span className="font-display text-xl font-bold tracking-wider">
            AD<span className="text-primary-text">4</span>M
          </span>
        </a>

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className={cn(
                  "relative rounded-md px-3.5 py-2.5 text-sm font-medium tracking-wide transition-colors hover:text-primary-text",
                  active === link.href.slice(1)
                    ? "text-primary-text"
                    : "text-muted-foreground"
                )}
              >
                {link.label}
                {active === link.href.slice(1) && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute inset-x-3 -bottom-0.5 h-0.5 bg-primary"
                  />
                )}
              </a>
            </li>
          ))}
          <li className="ml-3">
            <a
              href="#kontak"
              className="inline-flex h-11 items-center rounded-md bg-primary px-6 text-sm font-semibold text-white glow-cta shadow-[0_0_22px_rgba(230,36,41,0.4)] [--glow:0_0_34px_rgba(230,36,41,0.6)] transition-ui"
            >
              Hire Me
            </a>
          </li>
        </ul>

        {/* Desktop: toggle animasi + mobile: toggle menu */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={reduced}
            aria-label={
              reduced
                ? "Animasi sedang dimatikan — nyalakan animasi"
                : "Matikan animasi (mode tenang)"
            }
            title={reduced ? "Nyalakan animasi" : "Mode tenang (matikan animasi)"}
            onClick={() => update(reduced ? "full" : "reduced")}
            className={cn(
              "hidden h-11 w-11 items-center justify-center rounded-md border transition-ui lg:flex",
              reduced
                ? "border-primary/60 bg-primary/10 text-primary-text"
                : "border-border text-muted-foreground hover:border-primary/60 hover:text-primary-text"
            )}
          >
            {reduced ? (
              <ZapOff className="h-5 w-5" />
            ) : (
              <Zap className="h-5 w-5" />
            )}
          </button>

          <button
            ref={toggleRef}
            type="button"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-md border border-border text-foreground transition-colors hover:border-primary/60 hover:text-primary-text lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu — sheet layar penuh, target 48px+ */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 top-16 z-[60] flex flex-col bg-background/98 pb-[env(safe-area-inset-bottom,0px)] lg:hidden"
          >
            <nav
              aria-label="Navigasi mobile"
              className="flex flex-col gap-1.5 overflow-y-auto px-4 py-6"
            >
              {LINKS.map((link, i) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: reduced ? 0 : 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: reduced ? 0 : i * 0.05 }}
                  className={cn(
                    "flex min-h-[52px] items-center rounded-lg border px-5 text-base font-medium transition-colors",
                    active === link.href.slice(1)
                      ? "border-primary/50 bg-primary/10 text-primary-text"
                      : "border-border text-muted-foreground hover:border-primary/40 hover:bg-accent hover:text-foreground"
                  )}
                >
                  <span className="mr-4 font-mono text-xs text-primary-text">
                    {link.href.slice(1).padStart(2, "0")}
                  </span>
                  {link.label}
                  {active === link.href.slice(1) && (
                    <span
                      aria-hidden
                      className="ml-auto h-1.5 w-1.5 rounded-full bg-primary"
                    />
                  )}
                </motion.a>
              ))}

              <motion.a
                href="#kontak"
                onClick={() => setOpen(false)}
                initial={{ opacity: 0, y: reduced ? 0 : 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: reduced ? 0 : LINKS.length * 0.05 }}
                className="mt-3 flex min-h-[52px] items-center justify-center rounded-lg bg-primary px-5 text-base font-semibold text-white shadow-[0_0_26px_rgba(230,36,41,0.4)]"
              >
                Hire Me
              </motion.a>

              {/* Toggle animasi — versi mobile */}
              <motion.button
                type="button"
                aria-pressed={reduced}
                initial={{ opacity: 0, y: reduced ? 0 : 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: reduced ? 0 : 0.45 }}
                onClick={() => update(reduced ? "full" : "reduced")}
                className="mt-2 flex min-h-[52px] items-center justify-center gap-3 rounded-lg border border-border px-5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              >
                {reduced ? (
                  <ZapOff className="h-5 w-5 text-primary-text" aria-hidden />
                ) : (
                  <Zap className="h-5 w-5 text-primary-text" aria-hidden />
                )}
                {reduced
                  ? "Animasi dimatikan — nyalakan"
                  : "Mode tenang — matikan animasi"}
              </motion.button>

              <button
                ref={closeRef}
                type="button"
                aria-label="Tutup menu"
                onClick={() => setOpen(false)}
                className="sr-only"
              />
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
