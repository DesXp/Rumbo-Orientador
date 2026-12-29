"use client";

import React, { useState } from "react";
import { BookOpenCheck, CheckCircle2, ChevronDown, ShieldCheck } from "lucide-react";

export interface TraceStep {
  label: string;
  detail: string;
  status: "done" | "shield";
}

interface TraceProps {
  steps: TraceStep[];
  sources: string[];
}

export function TraceDetails({
  steps,
  sources,
  className = "",
}: TraceProps & { className?: string }) {
  if (steps.length === 0 && sources.length === 0) return null;

  return (
    <div className={`space-y-2 ${className}`.trim()}>
      {steps.length > 0 && (
        <ol className="space-y-1.5">
          {steps.map((step, i) => (
            <li key={`${step.label}-${i}`} className="flex items-start gap-2">
              {step.status === "shield" ? (
                <ShieldCheck
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#157A4B]"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E1117]"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <span className="font-bold text-[#0E1117]">{step.label}: </span>
                <span className="text-[#4E5563]">{step.detail}</span>
              </div>
            </li>
          ))}
        </ol>
      )}

      {sources.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-[#E2DBD0] pt-2">
          <BookOpenCheck className="h-3.5 w-3.5 text-[#0E1117]" aria-hidden="true" />
          {sources.map((src) => (
            <span
              key={src}
              className="rounded-md bg-[#FDFBF7] px-2 py-0.5 text-xs font-semibold text-[#14181F] ring-1 ring-[#E2DBD0]"
            >
              {src}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Patrón shadcn/ui Trace: muestra de forma colapsable los pasos de razonamiento,
 * guardrails Zero-PII y fuentes verificadas que sustentan la respuesta del agente.
 */
export function Trace({ steps, sources }: TraceProps) {
  const [open, setOpen] = useState(false);

  if (steps.length === 0 && sources.length === 0) return null;

  return (
    <div className="mt-2 rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] text-xs">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-1.5 text-left font-bold text-[#4E5563] transition-colors hover:text-[#0E1117]"
      >
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[#157A4B]" aria-hidden="true" />
          <span>Ver fuentes y verificación ({sources.length})</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <TraceDetails
          steps={steps}
          sources={sources}
          className="border-t border-[#E2DBD0] px-3 py-2.5"
        />
      )}
    </div>
  );
}
