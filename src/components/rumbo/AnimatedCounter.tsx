"use client";

import React, { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  delayMs?: number;
  className?: string;
}

/**
 * Contador numérico progresivo (0 -> valor) sin parpadeo:
 * usa un span sr-only con el valor real para accesibilidad/SSR y anima
 * el número visible una sola vez cuando entra en viewport.
 */
export function AnimatedCounter({
  value,
  prefix = "",
  suffix = "",
  durationMs = 900,
  delayMs = 0,
  className,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const isInView = useInView(ref, { once: true, amount: "some" });
  const hasAnimatedRef = useRef(false);
  const [display, setDisplay] = useState<number>(0);

  useEffect(() => {
    if (reduceMotion) {
      setDisplay(value);
      hasAnimatedRef.current = true;
      return;
    }
    if (!isInView || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    let frameId = 0;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const startAnimation = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(value * eased));
        if (progress < 1) {
          frameId = requestAnimationFrame(tick);
        } else {
          setDisplay(value);
        }
      };
      frameId = requestAnimationFrame(tick);
    };

    if (delayMs > 0) {
      timeoutId = setTimeout(startAnimation, delayMs);
    } else {
      startAnimation();
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [isInView, reduceMotion, value, durationMs, delayMs]);

  const shown = reduceMotion ? value : display;

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">
        {prefix}
        {value}
        {suffix}
      </span>
      <span aria-hidden="true" className="tabular-nums">
        {prefix}
        {shown}
        {suffix}
      </span>
    </span>
  );
}
