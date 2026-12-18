"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useMotionPref } from "@/hooks/use-motion-pref";

const RING_BASE = 34;
const RING_HOVER = 52;

/** Trailing red ring + dot cursor for fine-pointer devices (system cursor stays) */
export function CustomCursor() {
  const { pref, ready } = useMotionPref();
  const reduced = ready && pref === "reduced";
  const [fine, setFine] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 260, damping: 24, mass: 0.6 });
  const ringY = useSpring(y, { stiffness: 260, damping: 24, mass: 0.6 });
  // Status hover disimpan di motion value (bukan state React): pointermove
  // tidak memicu re-render. Ring memakai scale/opacity — bukan width/height.
  const hover = useMotionValue(0);
  const hoverSpring = useSpring(hover, { stiffness: 260, damping: 24, mass: 0.6 });
  const ringScale = useTransform(hoverSpring, [0, 1], [1, RING_HOVER / RING_BASE]);
  const ringOpacity = useTransform(hoverSpring, [0, 1], [0.55, 0.95]);
  const ringBg = useTransform(hoverSpring, (v) => `rgba(230,36,41,${(0.08 * v).toFixed(3)})`);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;
    // enable asynchronously (rAF) to avoid a sync setState in the effect body
    const id = requestAnimationFrame(() => setFine(true));

    // Mode tenang: kursor kustom tidak dirender (listener pun dilepas).
    if (reduced) {
      return () => cancelAnimationFrame(id);
    }
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const target = e.target as HTMLElement | null;
      hover.set(
        target?.closest("a, button, [role='button'], input, textarea, [data-cursor]") ? 1 : 0
      );
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("pointermove", move);
    };
  }, [x, y, hover, reduced]);

  if (!fine || reduced) return null;

  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[100] h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary"
        style={{ x, y }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[100] -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/70"
        style={{
          x: ringX,
          y: ringY,
          width: RING_BASE,
          height: RING_BASE,
          scale: ringScale,
          opacity: ringOpacity,
          backgroundColor: ringBg,
        }}
      />
    </>
  );
}
