"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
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
      "Responde escenarios reales de colegio y barrio, elige fortalezas e indica tu ciudad y presupuesto mensual aproximado.",
    meta: "4–5 min · sin cuenta",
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
  const chapterRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    if (typeof window !== "undefined" && window.innerWidth < 1024) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.chapter);
            if (!Number.isNaN(idx)) setActive(idx);
          }
        }
      },
      { rootMargin: "-32% 0px -42% 0px", threshold: 0.1 }
    );

    for (const el of chapterRefs.current) {
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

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
            Sin tests eternos ni resultados cerrados. Pasas de dudas generales a tres caminos claros en soles.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Columna editorial izquierda (3 capítulos con hairlines, cero cajas anidadas) */}
          <div className="divide-y divide-[#E2DBD0] border-y border-[#E2DBD0] lg:col-span-6">
            {CHAPTERS.map((ch, idx) => {
              const isActive = active === idx;
              return (
                <button
                  key={ch.id}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  data-chapter={idx}
                  type="button"
                  onClick={() => setActive(idx)}
                  onMouseEnter={() => setActive(idx)}
                  onFocus={() => setActive(idx)}
                  className={`group flex w-full cursor-pointer flex-col items-start py-7 text-left transition-colors duration-200 ${
                    isActive ? "opacity-100" : "opacity-65 hover:opacity-95"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-4">
                    <span
                      className={`font-data text-sm font-bold ${
                        isActive ? "text-[#D94B1E]" : "text-[#4E5563]"
                      }`}
                    >
                      {ch.num}
                    </span>
                    <span className="font-data text-xs font-semibold text-[#4E5563]">
                      {ch.meta}
                    </span>
                  </div>
                  <h3
                    className={`mt-2 font-display text-xl font-extrabold tracking-tight transition-colors sm:text-2xl ${
                      isActive ? "text-[#0E1117]" : "text-[#4E5563]"
                    }`}
                  >
                    {ch.title}
                  </h3>
                  <p className="mt-2 max-w-lg text-base leading-relaxed text-[#4E5563]">
                    {ch.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Artefacto visual vivo sticky a la derecha */}
          <div className="lg:sticky lg:top-28 lg:col-span-6">
            <div className="overflow-hidden rounded-[24px] border border-[#E2DBD0] bg-[#0E1117] text-[#FDFBF7] shadow-[0_18px_40px_-18px_rgba(14,17,23,0.28)]">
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
                        Vista previa · Escenario práctico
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
                        Ejemplo de ruta modular reversible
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
                          cost: "Pública S/ 0",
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
                        Transparencia económica en casa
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
                          S/ 350–1,400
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
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
