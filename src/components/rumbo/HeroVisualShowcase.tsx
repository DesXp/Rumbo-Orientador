"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Compass,
  Layers,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import type { AudienceMode } from "@/components/LandingHero";

interface HeroVisualShowcaseProps {
  audience: AudienceMode;
  isAgentOpen?: boolean;
  totalCareers: number;
}

const STUDENT_HIGHLIGHTS = [
  {
    icon: Layers,
    label: "Modalidades reales",
    value: "Técnica 3 años · Univ. 5 años",
  },
  {
    icon: Wallet,
    label: "Costos claros",
    value: "Estatal y privada en S/",
  },
  {
    icon: Compass,
    label: "Sin presión",
    value: "Compara antes de decidir",
  },
] as const;

const FAMILY_HIGHLIGHTS = [
  {
    icon: Wallet,
    label: "Presupuesto real",
    value: "Pensiones y gastos en S/",
  },
  {
    icon: Layers,
    label: "Más de un camino",
    value: "Universidad e institutos (3 años)",
  },
  {
    icon: ShieldCheck,
    label: "Fuentes oficiales",
    value: "SUNEDU · MINEDU · PRONABEC",
  },
] as const;

export function HeroVisualShowcase({
  audience,
  isAgentOpen = false,
  totalCareers,
}: HeroVisualShowcaseProps) {
  const isStudent = audience === "estudiante";
  const reduceMotion = useReducedMotion();
  const highlights = isStudent ? STUDENT_HIGHLIGHTS : FAMILY_HIGHLIGHTS;

  return (
    <div
      className={`relative flex justify-center ${
        isAgentOpen ? "min-[1400px]:col-span-5" : "lg:col-span-5"
      }`}
    >
      <div className="relative h-[450px] w-full max-w-[460px] overflow-hidden rounded-[24px] border border-white/15 bg-[#0E1117] shadow-[0_28px_64px_-20px_rgba(0,0,0,0.65)] sm:h-[500px]">
        <motion.img
          src="/images/stitch/hero-student-portrait.png"
          alt="Estudiante explorando opciones técnicas y universitarias en Perú"
          aria-hidden={!isStudent}
          animate={{
            opacity: isStudent ? 1 : 0,
            scale: reduceMotion ? 1 : isStudent ? 1 : 1.04,
          }}
          transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <motion.img
          src="/images/stitch/family-table.png"
          alt="Familia peruana revisando opciones de estudio y costos"
          aria-hidden={isStudent}
          animate={{
            opacity: isStudent ? 0 : 1,
            scale: reduceMotion ? 1 : isStudent ? 1.04 : 1,
          }}
          transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          className="absolute inset-0 h-full w-full object-cover object-top"
        />

        {/* Progressive blur y scrim limpio solo en la franja inferior */}
        <div
          aria-hidden="true"
          className="progressive-blur-bottom absolute inset-x-0 bottom-0 h-[52%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0E1117] via-[#0E1117]/55 to-transparent"
        />

        {/* Etiqueta superior sobria */}
        <div className="absolute top-4 right-4 flex items-center gap-2 rounded-full border border-white/20 bg-[#0E1117]/78 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
          <span
            className={`h-2 w-2 rounded-full ${
              isStudent ? "bg-[#F28C63]" : "bg-[#8FE0B7]"
            }`}
          />
          <span>
            {isStudent
              ? `${totalCareers} carreras · 8 sectores`
              : "Guía familiar · Perú"}
          </span>
        </div>

        {/* Información estratégica concisa (3 puntos limpios, sin ejemplos confusos) */}
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={audience}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="divide-y divide-white/12 rounded-2xl border border-white/12 bg-[#0E1117]/65 px-4 py-1 backdrop-blur-md"
            >
              {highlights.map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#D4D4D8]">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isStudent ? "text-[#F28C63]" : "text-[#8FE0B7]"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </span>
                  <span className="text-right text-xs font-bold text-white">
                    {value}
                  </span>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
