"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Preferensi motion gabungan: sistem (prefers-reduced-motion) ATAU pilihan
 * manual pengguna (localStorage "ad4m:motion": "on"/"off"). Pilihan manual
 * selalu menang atas sistem. Semua instance hook ini sinkron via custom
 * event, dan nilai terakhir dipantulkan ke <html data-motion="..."> supaya
 * animasi CSS murni (marquee, glitch, float) ikut mati.
 *
 * - pref  : nilai prefrensi. Di client dibaca di render pertama (lazy init),
 *           jadi MotionConfig & komponen yang mengecek pref di effect tidak
 *           perlu menunggu hydrasi. Tidak boleh mengubah DOM di render pertama.
 * - ready : true setelah mount. Dipakai UI yang DOM-nya harus sama dengan SSR
 *           (ikon sakelar di navbar) supaya tidak terjadi hydration mismatch.
 */
export type MotionPref = "full" | "reduced";

const STORAGE_KEY = "ad4m:motion";
const EVENT_NAME = "ad4d-motion-pref-change" as const;

function readInitial(): MotionPref {
  if (typeof window === "undefined") return "full";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "off") return "reduced";
    if (stored === "on") return "full";
  } catch {
    /* localStorage bisa diblokir (private mode) — fallback ke sistem */
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "reduced"
    : "full";
}

export function useMotionPref() {
  const [pref, setPref] = useState<MotionPref>(readInitial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // skrip inline di <head> sudah memasang data-motion sebelum cat pertama;
    // di sini hanya memastikan ulang (mis. skrip diblokir).
    document.documentElement.dataset.motion = pref;
    // deferred (rAF) on purpose — avoid sync setState in the effect body
    const id = requestAnimationFrame(() => setReady(true));

    const sync = (e: Event) => {
      const next = (e as CustomEvent<MotionPref>).detail;
      setPref(next);
      document.documentElement.dataset.motion = next;
    };
    window.addEventListener(EVENT_NAME, sync);

    // Kalau user belum pernah memilih manual, ikuti perubahan setting OS.
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onSystemChange = () => {
      try {
        if (window.localStorage.getItem(STORAGE_KEY)) return;
      } catch {
        /* treat sebagai belum memilih */
      }
      const next: MotionPref = mq.matches ? "reduced" : "full";
      setPref(next);
      document.documentElement.dataset.motion = next;
    };
    mq.addEventListener("change", onSystemChange);

    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener(EVENT_NAME, sync);
      mq.removeEventListener("change", onSystemChange);
    };
  }, [pref]);

  const update = useCallback((next: MotionPref) => {
    setPref(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next === "reduced" ? "off" : "on");
    } catch {
      /* private mode: preferensi tidak persist, tapi tetap berlaku sesi ini */
    }
    window.dispatchEvent(new CustomEvent<MotionPref>(EVENT_NAME, { detail: next }));
    document.documentElement.dataset.motion = next;
  }, []);

  return { pref, ready, update };
}
