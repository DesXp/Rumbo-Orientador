"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Briefcase, CheckSquare, GraduationCap, Square, Wrench } from "lucide-react";

interface ModularPathTimelineProps {
  currentName: string;
  isTechnical: boolean;
  relatedName: string;
  notaHonesta: string;
  checklist: string[];
}

export function ModularPathTimeline({
  currentName,
  isTechnical,
  relatedName,
  notaHonesta,
  checklist,
}: ModularPathTimelineProps) {
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  const techTitle = isTechnical ? currentName : relatedName;
  const uniTitle = isTechnical ? relatedName : currentName;

  const steps = [
    {
      step: "Años 1–3",
      title: "Base técnica práctica",
      subtitle: techTitle,
      badge: "Título técnico",
      icon: Wrench,
      accent: "bg-[#157A4B] text-white",
      ring: "border-[#157A4B]/30 bg-[#EAF7F0]",
    },
    {
      step: "Año 3+",
      title: "Primer empleo formal",
      subtitle: "Generas ingresos y experiencia real en el rubro",
      badge: "Menor riesgo S/",
      icon: Briefcase,
      accent: "bg-[#D94B1E] text-white",
      ring: "border-[#D94B1E]/30 bg-[#FFF1EB]",
    },
    {
      step: "Años 4–5",
      title: "Convalidación universitaria",
      subtitle: uniTitle,
      badge: "Ley 30512",
      icon: GraduationCap,
      accent: "bg-[#0E1117] text-white",
      ring: "border-[#0E1117]/20 bg-[#EFEAE0]",
    },
  ];

  return (
    <div className="rounded-2xl border border-[#CBC2B3] bg-gradient-to-br from-[#F6F3EC] to-[#EFEAE0]/60 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-extrabold text-[#0E1117]">
          Ruta modular escalonada (3 años → empleo → universidad)
        </h3>
        <span className="rounded-full bg-[#0E1117] px-2.5 py-0.5 text-xs font-bold text-white">
          Convalidación Ley 30512
        </span>
      </div>

      <p className="mt-1.5 text-sm leading-relaxed text-[#4E5563]">{notaHonesta}</p>

      {/* Línea de tiempo escalonada animada */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {steps.map((s, idx) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 24, delay: idx * 0.08 }}
              className={`relative rounded-xl border p-3.5 ${s.ring}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${s.accent}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-extrabold tabular-nums text-[#0E1117]">
                  {s.step}
                </span>
              </div>
              <p className="mt-2.5 text-sm font-extrabold text-[#14181F]">{s.title}</p>
              <p className="mt-0.5 text-xs leading-snug text-[#4E5563]">{s.subtitle}</p>
              {idx < 2 && (
                <ArrowRight
                  className="pointer-events-none absolute -right-2.5 top-1/2 hidden h-4 w-4 -translate-y-1/2 text-[#4E5563] sm:block"
                  aria-hidden="true"
                />
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Checklist interactivo honesto de verificación */}
      {checklist.length > 0 && (
        <div className="mt-4 space-y-2 border-t border-[#CBC2B3]/70 pt-3.5">
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#0E1117]">
            Checklist antes de matricularte (marca lo que ya verificaste)
          </p>
          {checklist.map((item, idx) => {
            const done = Boolean(checkedItems[idx]);
            return (
              <button
                key={item}
                type="button"
                aria-pressed={done}
                onClick={() =>
                  setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }))
                }
                className={`flex w-full cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-all ${
                  done
                    ? "border-[#157A4B]/40 bg-[#EAF7F0] text-[#0F5936]"
                    : "border-[#E2DBD0] bg-[#FDFBF7] text-[#14181F] hover:border-[#0E1117]"
                }`}
              >
                {done ? (
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#157A4B]" aria-hidden="true" />
                ) : (
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#7C756A]" aria-hidden="true" />
                )}
                <span>{item}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
