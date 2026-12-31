"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Home,
  Share2,
  Wallet,
  Waypoints,
} from "lucide-react";

interface LandingScrollytellingProps {
  totalCareers: number;
  publicCareersCount: number;
}

const CHAPTERS = [
  {
    id: 0,
    num: "01",
    title: "Cuéntanos intereses y contexto",
    description:
      "Responde 2 escenas rápidas, elige tus temas y fortalezas, e indica tu ciudad y presupuesto mensual aproximado.",
    meta: "~2 min · sin cuenta",
  },
  {
    id: 1,
    num: "02",
    title: "Recibe 3 rutas comparadas",
    description:
      "Plan A (mayor afinidad), Plan B (técnica de 3 años para empezar antes) y Plan C (opción exploratoria reversible).",
    meta: "Técnica 3a + Univ. 5a",
  },
  {
    id: 2,
    num: "03",
    title: "Revisa costos reales en soles",
    description:
      "Compara opciones públicas sin pensión, gastos de mudanza regional y exporta la ficha por WhatsApp o PDF para conversar en casa.",
    meta: "Costos en S/ + PDF",
  },
] as const;

export function LandingScrollytelling({
  totalCareers,
  publicCareersCount,
}: LandingScrollytellingProps) {
  const [active, setActive] = useState<number>(0);
  const [miniChoice, setMiniChoice] = useState<"energy" | "delegate" | null>("energy");
  const reduceMotion = useReducedMotion();

  function goPrev() {
    setActive((prev) => (prev === 0 ? CHAPTERS.length - 1 : prev - 1));
  }

  function goNext() {
    setActive((prev) => (prev === CHAPTERS.length - 1 ? 0 : prev + 1));
  }

  return (
    <section
      id="como-funciona"
      aria-label="Cómo funciona Rumbo en 3 pasos"
      className="w-full scroll-mt-24 bg-[#F6F3EC] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#0E1117] sm:text-4xl">
            Cómo funciona en 3 pasos
          </h2>
          <p className="mt-2.5 text-base leading-relaxed text-[#4E5563]">
            Sin tests eternos ni resultados cerrados. Toca cada paso para verlo con calma y pasar de dudas generales a tres caminos claros en soles.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Columna izquierda: 3 pasos seleccionables por clic (sin hover ni scroll involuntario) */}
          <div
            role="tablist"
            aria-label="Pasos de funcionamiento de Rumbo"
            className="space-y-3 lg:col-span-6"
          >
            {CHAPTERS.map((ch, idx) => {
              const isActive = active === idx;
              return (
                <button
                  key={ch.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`como-funciona-panel-${ch.id}`}
                  onClick={() => setActive(idx)}
                  className={`group flex w-full cursor-pointer flex-col items-start rounded-2xl border p-5 text-left transition-all duration-200 sm:p-6 ${
                    isActive
                      ? "border-[#0E1117]/20 border-l-4 border-l-[#D94B1E] bg-[#FDFBF7] shadow-[0_12px_28px_-14px_rgba(14,17,23,0.18)]"
                      : "border-[#E2DBD0] bg-[#FDFBF7]/50 hover:border-[#CBC2B3] hover:bg-[#FDFBF7]"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-data inline-flex h-7 items-center rounded-full px-2.5 text-xs font-bold transition-colors ${
                          isActive
                            ? "bg-[#D94B1E] text-[#FDFBF7]"
                            : "bg-[#EFEAE0] text-[#4E5563] group-hover:bg-[#E2DBD0] group-hover:text-[#0E1117]"
                        }`}
                      >
                        Paso {ch.num}
                      </span>
                      {isActive && (
                        <span className="text-xs font-bold text-[#B83B12]">
                          Viendo ahora
                        </span>
                      )}
                    </div>
                    <span className="font-data text-xs font-semibold text-[#4E5563]">
                      {ch.meta}
                    </span>
                  </div>
                  <h3
                    className={`mt-2.5 font-display text-xl font-extrabold tracking-tight transition-colors sm:text-2xl ${
                      isActive ? "text-[#0E1117]" : "text-[#4E5563] group-hover:text-[#0E1117]"
                    }`}
                  >
                    {ch.title}
                  </h3>
                  <p
                    className={`mt-1.5 max-w-lg text-sm leading-relaxed sm:text-base ${
                      isActive ? "text-[#14181F]" : "text-[#4E5563]"
                    }`}
                  >
                    {ch.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Artefacto visual fijo a la derecha + controles centrados abajo (3 puntitos + flechas) */}
          <div className="lg:sticky lg:top-28 lg:col-span-6">
            <div
              id={`como-funciona-panel-${active}`}
              role="tabpanel"
              className="overflow-hidden rounded-[24px] border border-[#E2DBD0] bg-[#0E1117] text-[#FDFBF7] shadow-[0_18px_40px_-18px_rgba(14,17,23,0.28)]"
            >
              <AnimatePresence mode="wait">
                {active === 0 && (
                  <motion.div
                    key="stage-0"
                    initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                    className="relative h-[380px] sm:h-[420px]"
                  >
                    <img
                      src="/images/stitch/sjt-tech-lab.png"
                      alt="Estudiante en laboratorio técnico práctico en Perú"
                      className="h-full w-full object-cover object-center"
                    />
                    <div
                      aria-hidden="true"
                      className="progressive-blur-bottom absolute inset-x-0 bottom-0 h-56"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0E1117] via-[#0E1117]/65 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-6">
                      <p className="font-data text-xs font-bold uppercase tracking-wider text-[#F28C63]">
                        Vista previa · Paso 01
                      </p>
                      <p className="mt-1 font-display text-xl font-extrabold text-[#FDFBF7]">
                        Armar y probar el circuito en la feria escolar
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setMiniChoice("energy")}
                          className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                            miniChoice === "energy"
                              ? "bg-[#157A4B] text-[#FDFBF7]"
                              : "bg-white/12 text-[#FDFBF7] hover:bg-white/20"
                          }`}
                        >
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Me da energía
                        </button>
                        <button
                          type="button"
                          onClick={() => setMiniChoice("delegate")}
                          className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                            miniChoice === "delegate"
                              ? "bg-[#D94B1E] text-[#FDFBF7]"
                              : "bg-white/12 text-[#FDFBF7] hover:bg-white/20"
                          }`}
                        >
                          Preferiría delegar
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {active === 1 && (
                  <motion.div
                    key="stage-1"
                    initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                    className="flex h-[380px] flex-col justify-between p-6 sm:h-[420px] sm:p-8"
                  >
                    <div>
                      <p className="font-data text-xs font-bold uppercase tracking-wider text-[#8FE0B7]">
                        Ejemplo · Paso 02 · Ruta modular reversible
                      </p>
                      <h3 className="mt-1.5 font-display text-2xl font-extrabold text-[#FDFBF7]">
                        Empezar en 3 años sin cerrar la universidad
                      </h3>
                    </div>

                    <div className="space-y-4">
                      {[
                        {
                          tag: "Plan B · Año 1–3",
                          title: "Técnica en Desarrollo de Software",
                          cost: "Sin pensión (pública)",
                          bar: "w-[60%] bg-[#198754]",
                        },
                        {
                          tag: "Puente laboral",
                          title: "Ingresos + experiencia real",
                          cost: "Convalidable",
                          bar: "w-[78%] bg-[#F28C63]",
                        },
                        {
                          tag: "Plan A · Año 4–5",
                          title: "Ingeniería de Sistemas",
                          cost: "Grado univ.",
                          bar: "w-full bg-[#FDFBF7]",
                        },
                      ].map((row) => (
                        <div key={row.tag} className="space-y-1.5 border-t border-white/10 pt-3">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-data font-semibold text-[#D6D0C4]">
                              {row.tag}
                            </span>
                            <span className="font-data font-bold text-[#8FE0B7]">
                              {row.cost}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-[#FDFBF7]">{row.title}</p>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                            <div className={`h-full rounded-full ${row.bar}`} />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#D6D0C4]">
                      <Waypoints className="h-4 w-4 text-[#F28C63]" aria-hidden="true" />
                      <span>Comparación de {totalCareers} carreras reales en Perú.</span>
                    </div>
                  </motion.div>
                )}

                {active === 2 && (
                  <motion.div
                    key="stage-2"
                    initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                    className="flex h-[380px] flex-col justify-between p-6 sm:h-[420px] sm:p-8"
                  >
                    <div>
                      <p className="font-data text-xs font-bold uppercase tracking-wider text-[#F28C63]">
                        Transparencia económica · Paso 03
                      </p>
                      <h3 className="mt-1.5 font-display text-2xl font-extrabold text-[#FDFBF7]">
                        Presupuesto mensual estimado en soles
                      </h3>
                    </div>

                    <div className="divide-y divide-white/12 border-y border-white/12">
                      <div className="flex items-center justify-between py-4">
                        <span className="flex items-center gap-2 text-sm text-[#D6D0C4]">
                          <Clock className="h-4 w-4 text-[#8FE0B7]" aria-hidden="true" />
                          Opción pública sin pensión
                        </span>
                        <span className="font-data text-lg font-bold text-[#8FE0B7]">
                          {publicCareersCount}/{totalCareers} carreras
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-4">
                        <span className="flex items-center gap-2 text-sm text-[#D6D0C4]">
                          <Wallet className="h-4 w-4 text-[#FDFBF7]" aria-hidden="true" />
                          Pensión privada ref.
                        </span>
                        <span className="font-data text-lg font-bold text-[#FDFBF7]">
                          S/ 350–1,400/mes
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-4">
                        <span className="flex items-center gap-2 text-sm text-[#D6D0C4]">
                          <Home className="h-4 w-4 text-[#F6A583]" aria-hidden="true" />
                          Mudanza regional ref.
                        </span>
                        <span className="font-data text-lg font-bold text-[#F6A583]">
                          ~S/ 1,260/mes
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs text-[#D6D0C4]">
                      <span className="inline-flex items-center gap-1.5">
                        <Share2 className="h-4 w-4 text-[#8FE0B7]" aria-hidden="true" />
                        Exportable por WhatsApp o PDF A4
                      </span>
                      <ArrowRight className="h-4 w-4 text-[#F28C63]" aria-hidden="true" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Controles centrados abajo: flechas + 3 puntitos clicables para fijar el paso */}
              <div className="flex items-center justify-center gap-4 border-t border-white/12 bg-[#090C11] px-4 py-3">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Ver paso anterior"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/6 text-[#FDFBF7] transition-colors hover:border-white/35 hover:bg-white/15"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>

                <div
                  className="flex items-center gap-2"
                  role="group"
                  aria-label="Elegir paso de vista previa"
                >
                  {CHAPTERS.map((ch, idx) => {
                    const isCurrent = active === idx;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setActive(idx)}
                        aria-label={`Ver paso ${idx + 1}: ${ch.title}`}
                        aria-current={isCurrent ? "step" : undefined}
                        className="flex h-8 cursor-pointer items-center justify-center px-1"
                      >
                        <span
                          className={`block h-2.5 rounded-full transition-all duration-200 ${
                            isCurrent
                              ? "w-8 bg-[#D94B1E]"
                              : "w-2.5 bg-white/30 hover:bg-white/60"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Ver paso siguiente"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/6 text-[#FDFBF7] transition-colors hover:border-white/35 hover:bg-white/15"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <span className="font-data ml-1 text-xs font-bold text-[#D6D0C4]">
                  0{active + 1}/0{CHAPTERS.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
