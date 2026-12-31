"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface UseMouseDragScrollOptions {
  onScrollSync?: () => void;
  enableRubberBand?: boolean;
  enableMomentum?: boolean;
  reducedMotion?: boolean;
}

/**
 * Habilita desplazamiento horizontal con mouse (drag-to-scroll) con:
 * - Detección automática de desborde (desactiva agarre si todo cabe en pantalla)
 * - Inercia suave al soltar (momentum scrolling)
 * - Resistencia elástica asintótica en bordes (rubber-band) aplicada por GPU
 * - Supresión de clic accidental tras arrastre (> 5 px)
 */
export function useMouseDragScroll(
  ref: React.RefObject<HTMLDivElement | null>,
  options: UseMouseDragScrollOptions = {}
) {
  const {
    onScrollSync,
    enableRubberBand = true,
    enableMomentum = true,
    reducedMotion = false,
  } = options;

  const dragRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
  });
  const suppressClickRef = useRef(false);
  const momentumRafRef = useRef<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [overscrollX, setOverscrollX] = useState(0);
  const [hasOverflow, setHasOverflow] = useState(true);

  const stopMomentum = useCallback(() => {
    if (momentumRafRef.current !== null) {
      window.cancelAnimationFrame(momentumRafRef.current);
      momentumRafRef.current = null;
    }
  }, []);

  const measureOverflow = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setHasOverflow(el.scrollWidth - el.clientWidth > 4);
  }, [ref]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    measureOverflow();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measureOverflow);
      observer.observe(el);
      if (el.firstElementChild) {
        observer.observe(el.firstElementChild);
      }
    }
    window.addEventListener("resize", measureOverflow, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measureOverflow);
    };
  }, [measureOverflow, ref]);

  useEffect(() => {
    return () => stopMomentum();
  }, [stopMomentum]);

  useEffect(() => {
    if (!isDragging) return;

    function applyDampedOverscroll(rawOverflow: number) {
      if (!enableRubberBand || reducedMotion) {
        setOverscrollX(0);
        return;
      }
      const sign = rawOverflow < 0 ? -1 : 1;
      const abs = Math.abs(rawOverflow);
      // Curva asintótica suave: tope cercano a ~42px con resistencia progresiva
      const damped = (abs * 44) / (abs + 115);
      setOverscrollX(Math.round(sign * damped * 10) / 10);
    }

    function runMomentum(initialVelocity: number) {
      if (!enableMomentum || reducedMotion) return;
      let velocity = Math.max(-2.6, Math.min(2.6, initialVelocity));
      if (Math.abs(velocity) < 0.12) return;

      let lastTs = performance.now();

      const step = (now: number) => {
        const el = ref.current;
        if (!el) return;
        const dt = Math.min(32, Math.max(8, now - lastTs));
        lastTs = now;

        const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
        const nextLeft = el.scrollLeft - velocity * dt;

        if (nextLeft <= 0) {
          el.scrollLeft = 0;
          onScrollSync?.();
          stopMomentum();
          return;
        }
        if (nextLeft >= maxScroll) {
          el.scrollLeft = maxScroll;
          onScrollSync?.();
          stopMomentum();
          return;
        }

        el.scrollLeft = nextLeft;
        onScrollSync?.();
        velocity *= Math.pow(0.92, dt / 16);

        if (Math.abs(velocity) > 0.04) {
          momentumRafRef.current = window.requestAnimationFrame(step);
        } else {
          stopMomentum();
        }
      };

      momentumRafRef.current = window.requestAnimationFrame(step);
    }

    function handlePointerMove(ev: PointerEvent) {
      if (!dragRef.current.active) return;
      const el = ref.current;
      if (!el) return;

      const now = performance.now();
      const dxTotal = ev.clientX - dragRef.current.startX;
      if (Math.abs(dxTotal) > 5) {
        suppressClickRef.current = true;
      }

      const dt = Math.max(1, now - dragRef.current.lastTime);
      const instantVelocity = (ev.clientX - dragRef.current.lastX) / dt;
      dragRef.current.velocity =
        dragRef.current.velocity * 0.6 + instantVelocity * 0.4;
      dragRef.current.lastX = ev.clientX;
      dragRef.current.lastTime = now;

      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      const targetLeft = dragRef.current.startScrollLeft - dxTotal;

      if (targetLeft < 0) {
        el.scrollLeft = 0;
        applyDampedOverscroll(-targetLeft);
      } else if (targetLeft > maxScroll) {
        el.scrollLeft = maxScroll;
        applyDampedOverscroll(maxScroll - targetLeft);
      } else {
        el.scrollLeft = targetLeft;
        setOverscrollX(0);
      }
      onScrollSync?.();
    }

    function stopDragging() {
      if (!dragRef.current.active) return;
      const releaseVelocity = dragRef.current.velocity;
      const el = ref.current;
      const maxScroll = el ? Math.max(0, el.scrollWidth - el.clientWidth) : 0;
      const atEdge = el
        ? el.scrollLeft <= 1 || el.scrollLeft >= maxScroll - 1
        : true;

      dragRef.current.active = false;
      setIsDragging(false);
      setOverscrollX(0);

      if (!atEdge) {
        runMomentum(releaseVelocity);
      }

      if (suppressClickRef.current) {
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
    }

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", stopDragging);
    window.addEventListener("pointercancel", stopDragging);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopDragging);
      window.removeEventListener("pointercancel", stopDragging);
    };
  }, [
    enableMomentum,
    enableRubberBand,
    isDragging,
    onScrollSync,
    reducedMotion,
    ref,
    stopMomentum,
  ]);

  const onPointerDown = useCallback(
    (ev: React.PointerEvent<HTMLDivElement>) => {
      if (ev.pointerType !== "mouse" || ev.button !== 0) return;
      const el = ref.current;
      if (!el || el.scrollWidth - el.clientWidth <= 4) return;
      stopMomentum();
      const now = performance.now();
      dragRef.current = {
        active: true,
        startX: ev.clientX,
        startScrollLeft: el.scrollLeft,
        lastX: ev.clientX,
        lastTime: now,
        velocity: 0,
      };
      suppressClickRef.current = false;
      setIsDragging(true);
    },
    [ref, stopMomentum]
  );

  const onClickCapture = useCallback(
    (ev: React.MouseEvent<HTMLDivElement>) => {
      if (!suppressClickRef.current) return;
      ev.preventDefault();
      ev.stopPropagation();
    },
    []
  );

  const onDragStart = useCallback((ev: React.DragEvent<HTMLDivElement>) => {
    ev.preventDefault();
  }, []);

  return {
    isDragging,
    overscrollX,
    hasOverflow,
    measureOverflow,
    handlers: {
      onPointerDown,
      onClickCapture,
      onDragStart,
    },
  };
}
