"use client";

import React, { useEffect, useRef, useState } from "react";
import { HelpCircle } from "lucide-react";

interface SankeyLegendHelpProps {
  totalCareers: number;
}

export function SankeyLegendHelp({ totalCareers }: SankeyLegendHelpProps) {
  const [hoverOpen, setHoverOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const open = hoverOpen || pinnedOpen;

  useEffect(() => {
    if (!open) return;
    function handleOutside(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setPinnedOpen(false);
        setHoverOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPinnedOpen(false);
        setHoverOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div
      ref={wrapperRef}
      className="relative hidden items-center gap-3 text-xs text-[#4E5563] md:flex"
    >
      <span className="inline-flex items-center gap-1.5">
        <span
          className="h-2.5 w-4 rounded-[3px] bg-[#52525B]/60"
          aria-hidden="true"
        />
        <span>Principal ({totalCareers})</span>
      </span>

      <span className="inline-flex items-center gap-1.5">
        <span
          className="h-0 w-4 border-t-2 border-dashed border-[#3F3F46]"
          aria-hidden="true"
        />
        <span>Ruta afín</span>
        <button
          type="button"
          aria-label="¿Qué es una ruta afín?"
          aria-expanded={open}
          onMouseEnter={() => setHoverOpen(true)}
          onMouseLeave={() => setHoverOpen(false)}
          onFocus={() => setHoverOpen(true)}
          onBlur={() => setHoverOpen(false)}
          onClick={() => setPinnedOpen((prev) => !prev)}
          className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#0E1117] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1117]/25"
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </span>

      {open && (
        <div
          role="tooltip"
          className="absolute top-full right-0 z-20 mt-2 w-72 rounded-xl border border-[#D4D4D8] bg-white p-3 text-xs leading-relaxed text-[#3F3F46] shadow-[0_12px_28px_-12px_rgba(14,17,23,0.22)]"
        >
          <p className="font-bold text-[#0E1117]">¿Qué es una ruta afín?</p>
          <p className="mt-1">
            Muestra conexiones secundarias: carreras que, aunque tienen otra
            actividad principal, también comparten tareas de ese sector. Aparece
            al pasar el cursor o tocar un bloque.
          </p>
          <p className="mt-1.5 text-[#52525B]">
            Referencia: competencias ocupacionales abiertas (ESCO).
          </p>
        </div>
      )}
    </div>
  );
}
