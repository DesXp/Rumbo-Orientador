"use client";

import React, { useEffect, useRef, useState } from "react";
import { ExternalLink, Info } from "lucide-react";
import { SALARY_REF_METADATA } from "@/lib/career-ui-meta";

interface SalaryRefHintProps {
  tone?: "light" | "dark";
  align?: "left" | "right";
}

export function SalaryRefHint({
  tone = "light",
  align = "left",
}: SalaryRefHintProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const iconBtnClass =
    tone === "dark"
      ? "text-white/75 hover:bg-white/15 hover:text-white focus-visible:outline-white"
      : "text-[#4E5563] hover:bg-[#E2DBD0]/70 hover:text-[#0E1117] focus-visible:outline-[#D94B1E]";

  return (
    <span ref={rootRef} className="relative inline-flex items-center align-middle">
      <button
        type="button"
        aria-label="Sobre este rango salarial referencial"
        aria-expanded={open}
        title={SALARY_REF_METADATA.notaCorta}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        className={`inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${iconBtnClass}`}
      >
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {open && (
        <span
          role="note"
          onClick={(e) => e.stopPropagation()}
          className={`absolute top-full z-40 mt-1.5 w-60 rounded-xl border border-[#E2DBD0] bg-[#FDFBF7] p-3 text-left text-xs font-normal normal-case tracking-normal leading-relaxed text-[#14181F] shadow-lg ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          <span className="block">
            Rango referencial, no garantizado. Varía según ciudad, experiencia y sector.
          </span>
          <a
            href={SALARY_REF_METADATA.urlContraste}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1.5 inline-flex items-center gap-1 font-bold text-[#0E1117] underline decoration-[#CBC2B3] underline-offset-2 hover:text-[#D94B1E]"
          >
            <span>Contrastar en {SALARY_REF_METADATA.contrasteOficial}</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </span>
      )}
    </span>
  );
}
