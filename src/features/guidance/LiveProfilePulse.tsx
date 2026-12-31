"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Compass, TrendingUp } from "lucide-react";
import type { LiveProfilePulseResult } from "@/lib/live-profile-pulse";

interface LiveProfilePulseProps {
  pulse: LiveProfilePulseResult;
  step: number;
}

/**
 * Pulso vivo del cuestionario: muestra en tiempo real cómo se perfilan
 * intereses, áreas y opciones reales en Perú tras cada elección del estudiante.
 */
export function LiveProfilePulse({ pulse, step }: LiveProfilePulseProps) {
  const reduceMotion = useReducedMotion();

  if (!pulse.hasSignals) {
    return (
      <div
        aria-live="polite"
        className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E2DBD0] bg-[#F6F3EC] px-4 py-2.5 text-xs text-[#4E5563]"
      >
        <span className="inline-flex items-center gap-2 font-bold text-[#0E1117]">
          <Compass className="h-4 w-4 shrink-0 text-[#D94B1E]" aria-hidden="true" />
          <span>{pulse.headline}</span>
        </span>
        <span className="font-semibold text-[#4E5563]">
          {step === 1 ? "Sin registro · ~2 min" : `${pulse.matchingCareersCount} carreras oficiales en Perú`}
        </span>
      </div>
    );
  }

  return (
    <div
      aria-live="polite"
      className="mt-5 rounded-2xl border border-[#157A4B]/30 bg-[#EAF7F0]/85 px-4 py-3 shadow-xs"
    >
      <div className="flex flex-col gap-2.5 md:flex-row md:items-start md:justify-between md:gap-4">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0F5936]">
            <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Va tomando forma</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={pulse.headline}
              initial={reduceMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.19, 1, 0.22, 1] }}
              className="text-sm font-extrabold leading-snug text-[#0E1117]"
            >
              {pulse.headline}
            </motion.p>
          </AnimatePresence>
          <p className="text-xs font-medium leading-snug text-[#14181F] tabular-nums">
            {pulse.subline}
          </p>
        </div>

        {pulse.topAreas.length > 0 && (
          <div
            aria-label="Áreas que están tomando fuerza"
            className="flex shrink-0 flex-wrap items-center gap-1.5 md:justify-end"
          >
            {pulse.topAreas.slice(0, 3).map((area) => (
              <span
                key={area}
                className="whitespace-nowrap rounded-full border border-[#157A4B]/25 bg-[#FDFBF7] px-2.5 py-1 text-xs font-bold text-[#0E1117]"
              >
                {area}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
