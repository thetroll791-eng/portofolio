"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type PointerEvent } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionStyle,
} from "framer-motion";
import { cn } from "@/lib/utils";
import { useMotionPref } from "@/hooks/use-motion-pref";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
}

/** Interactive 3D tilt card with pointer-tracked glare highlight.
 *  Mobile-first: efek 3D + glare hanya aktif untuk pointer halus (mouse);
 *  di layar sentuh kartu tetap statis supaya scroll nggak berat & nggak
 *  ada "tiba-tiba miring" saat jari lewat. Mode tenang (sistem atau
 *  sakelar manual) juga mematikan efek ini. */
export function TiltCard({
  children,
  className,
  maxTilt = 10,
  glare = true,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  // getBoundingClientRect() tidak dipanggil di setiap pointermove: hasilnya
  // di-cache saat pointer masuk, dan di-invalidate saat scroll/resize.
  const rectRef = useRef<DOMRect | null>(null);
  const [fine, setFine] = useState(false);
  const { pref, ready } = useMotionPref();
  const reduced = ready && pref === "reduced";
  const interactive = fine && !reduced;

  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;
    // deferred (async) on purpose — avoid sync setState in effect body
    const id = requestAnimationFrame(() => setFine(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!interactive) return;
    const invalidate = () => {
      rectRef.current = null;
    };
    window.addEventListener("scroll", invalidate, { passive: true });
    window.addEventListener("resize", invalidate);
    return () => {
      window.removeEventListener("scroll", invalidate);
      window.removeEventListener("resize", invalidate);
    };
  }, [interactive]);

  const rotateX = useSpring(useTransform(y, [0, 1], [maxTilt, -maxTilt]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(x, [0, 1], [-maxTilt, maxTilt]), {
    stiffness: 180,
    damping: 22,
  });

  const glareX = useTransform(x, (v) => `${v * 100}%`);
  const glareY = useTransform(y, (v) => `${v * 100}%`);
  const glareOpacity = useTransform(
    [x, y],
    ([lx, ly]: number[]) =>
      Math.abs(lx - 0.5) < 0.06 && Math.abs(ly - 0.5) < 0.06 ? 0 : 1
  );

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!interactive) return;
    if (!rectRef.current) rectRef.current = ref.current?.getBoundingClientRect() ?? null;
    const rect = rectRef.current;
    if (!rect) return;
    x.set((e.clientX - rect.left) / rect.width);
    y.set((e.clientY - rect.top) / rect.height);
  };

  const handleEnter = useCallback(() => {
    rectRef.current = ref.current?.getBoundingClientRect() ?? null;
  }, []);

  const handleLeave = () => {
    x.set(0.5);
    y.set(0.5);
  };

  const glareStyle = {
    opacity: glareOpacity,
    "--glare-x": glareX,
    "--glare-y": glareY,
  } as unknown as MotionStyle;

  return (
    <div className="perspective-1200">
      <motion.div
        ref={ref}
        onPointerEnter={handleEnter}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={{
          rotateX: interactive ? rotateX : 0,
          rotateY: interactive ? rotateY : 0,
          transformStyle: "preserve-3d",
        }}
        whileHover={interactive ? { scale: 1.02 } : undefined}
        transition={{ scale: { duration: 0.25 } }}
        className={cn("relative will-change-transform", className)}
      >
        {children}
        {glare && interactive && (
          <motion.div
            aria-hidden
            className="tilt-glare pointer-events-none absolute inset-0 rounded-[inherit]"
            style={glareStyle}
          />
        )}
      </motion.div>
    </div>
  );
}
