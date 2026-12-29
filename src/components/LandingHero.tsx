"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  LayoutGrid,
  MessageCircle,
  Search,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedCounter } from "@/components/rumbo/AnimatedCounter";
import { HeroVisualShowcase } from "@/components/rumbo/HeroVisualShowcase";
import { LandingSectionNav } from "@/components/rumbo/LandingSectionNav";
import { LandingScrollytelling } from "@/components/rumbo/LandingScrollytelling";
import { LandingFaqCompact } from "@/components/rumbo/LandingFaqCompact";
import { RumboAtmosphere } from "@/components/rumbo/RumboAtmosphere";

export type AudienceMode = "estudiante" | "familia";

interface LandingHeroProps {
  audience: AudienceMode;
  isAgentOpen?: boolean;
  onAudienceChange: (mode: AudienceMode) => void;
  totalCareers: number;
  publicCareersCount: number;
  onStartExploration: () => void;
  onOpenExplorer: () => void;
  onOpenFamilies: () => void;
  onOpenChat: () => void;
}

export function LandingHero({
  audience,
  isAgentOpen = false,
  onAudienceChange,
  totalCareers,
  publicCareersCount,
  onStartExploration,
  onOpenExplorer,
  onOpenFamilies,
  onOpenChat,
}: LandingHeroProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="no-print bg-[#F6F3EC]">
      <LandingSectionNav />

      {/* BANDA 1: HERO OBSIDIAN INK + TOPOGRAFÍA CARTOGRÁFICA */}
      <section
        id="inicio"
        aria-label="Presentación principal de Rumbo Vocacional"
        className="relative scroll-mt-24 overflow-hidden bg-[#0E1117] text-[#FDFBF7]"
      >
        <RumboAtmosphere variant="obsidian" />

        <div
          className={`relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 pt-12 pb-16 sm:px-8 sm:pt-16 sm:pb-20 ${
            isAgentOpen
              ? "min-[1400px]:grid-cols-12 min-[1400px]:gap-14"
              : "lg:grid-cols-12 lg:gap-14"
          }`}
        >
          <div className={isAgentOpen ? "min-[1400px]:col-span-7" : "lg:col-span-7"}>
            <div
              role="tablist"
              aria-label="Elige tu vista"
              className="inline-flex rounded-full border border-white/15 bg-white/8 p-1 backdrop-blur-md"
            >
              {(
                [
                  { id: "estudiante" as const, label: "Soy estudiante (15–17)", Icon: GraduationCap },
                  { id: "familia" as const, label: "Padre, madre o tutor", Icon: Users },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = audience === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onAudienceChange(id)}
                    className={`relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                      active ? "text-[#0E1117]" : "text-[#D6D0C4] hover:text-[#FDFBF7]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hero-audience-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#FDFBF7] shadow-md"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="min-h-[260px] sm:min-h-[245px] lg:min-h-[260px]">
              <motion.div
                key={audience}
                initial={reduceMotion ? false : { opacity: 0.45, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              >
                <h1 className="mt-7 max-w-2xl font-display text-[38px] font-extrabold leading-[1.04] tracking-[-0.03em] text-[#FDFBF7] sm:text-[52px] lg:text-[58px]">
                  {audience === "estudiante"
                    ? "Explora 3 caminos reales para empezar, con información clara."
                    : "Acompaña la decisión vocacional con costos y opciones claras en Perú."}
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#D6D0C4] sm:text-lg">
                  {audience === "estudiante"
                    ? "Descubre qué carreras van contigo en ~2 minutos, sin registro. Compara opciones universitarias y técnicas de 3 años con costos referenciales en soles."
                    : `Compara ${totalCareers} carreras técnicas y universitarias en soles (${publicCareersCount} con modalidad pública sin pensión mensual) y simula el presupuesto familiar.`}
                </p>
              </motion.div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                variant="primary"
                size="lg"
                onClick={onStartExploration}
                className="w-full sm:w-auto"
              >
                <span>
                  {audience === "estudiante"
                    ? "Empezar gratis (2 min)"
                    : "Hacer el recorrido en familia"}
                </span>
                <Zap className="h-5 w-5" aria-hidden="true" />
              </Button>

              <Button
                variant="outlineDark"
                size="lg"
                onClick={onOpenExplorer}
                className="w-full sm:w-auto"
              >
                <Search className="h-5 w-5" aria-hidden="true" />
                <span>Explorar {totalCareers} carreras</span>
              </Button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/12 pt-5 text-sm font-medium text-[#D6D0C4]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#8FE0B7]" aria-hidden="true" />
                Sin registro
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#8FE0B7]" aria-hidden="true" />
                {totalCareers} carreras en Perú
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#8FE0B7]" aria-hidden="true" />
                Costos en Soles (S/)
              </span>
            </div>
          </div>

          <HeroVisualShowcase
            audience={audience}
            isAgentOpen={isAgentOpen}
            publicCareersCount={publicCareersCount}
            totalCareers={totalCareers}
          />
        </div>
      </section>

      {/* TRANSICIÓN EDITORIAL: BANDA DE CIFRAS CON CONTEO PROGRESIVO */}
      <section
        aria-label="Cifras principales de Rumbo"
        className="border-b border-[#E2DBD0] bg-[#FDFBF7]"
      >
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
          <div className="grid grid-cols-1 gap-6 divide-y divide-[#E2DBD0] md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="flex flex-col items-start md:px-6 md:first:pl-0">
              <p className="font-data text-3xl font-bold text-[#0E1117] sm:text-4xl">
                <AnimatedCounter value={totalCareers} durationMs={850} />
              </p>
              <p className="mt-1 text-sm font-semibold text-[#4E5563]">
                Carreras técnicas y universitarias en Perú
              </p>
            </div>

            <div className="flex flex-col items-start pt-5 md:px-6 md:pt-0">
              <p className="font-data text-3xl font-bold text-[#157A4B] sm:text-4xl">
                <AnimatedCounter
                  value={publicCareersCount}
                  durationMs={950}
                  delayMs={100}
                />{" "}
                de {totalCareers}
              </p>
              <p className="mt-1 text-sm font-semibold text-[#4E5563]">
                Con opción pública sin pensión mensual
              </p>
            </div>

            <div className="flex flex-col items-start pt-5 md:px-6 md:pt-0">
              <p className="font-data text-3xl font-bold text-[#D94B1E] sm:text-4xl">
                ~2 min
              </p>
              <p className="mt-1 text-sm font-semibold text-[#4E5563]">
                Para ver 3 opciones comparadas
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BANDA 2: SPLIT-STICKY SCROLLYTELLING */}
      <LandingScrollytelling
        totalCareers={totalCareers}
        publicCareersCount={publicCareersCount}
      />

      {/* BANDA 3: SPREAD EDITORIAL ASIMÉTRICO (sin 3 tarjetas idénticas) */}
      <section
        aria-label="Explorar herramientas de Rumbo"
        className="border-t border-[#E2DBD0] bg-[#FDFBF7] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#0E1117] sm:text-4xl">
            Explora según lo que necesitas ahora
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Destacado Catálogo 7/12 con fotografía editorial */}
            <button
              type="button"
              onClick={onOpenExplorer}
              className="group grid cursor-pointer grid-cols-1 overflow-hidden rounded-[22px] border border-[#E2DBD0] bg-[#F6F3EC] text-left transition-colors duration-200 hover:border-[#0E1117] sm:grid-cols-12 lg:col-span-7"
            >
              <div className="flex flex-col justify-between p-6 sm:col-span-7 sm:p-8">
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0E1117] text-[#FDFBF7]">
                    <LayoutGrid className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-extrabold text-[#0E1117]">
                    Catálogo de {totalCareers} carreras
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4E5563]">
                    Filtra por área, modalidad o pensión en soles, alterna entre galería y tabla rápida, y compara hasta 3 opciones.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2DBD0] pt-4">
                  <span className="font-data text-xs font-bold text-[#157A4B]">
                    {publicCareersCount} públicas sin pensión
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0E1117] group-hover:text-[#B83B12]">
                    <span>Abrir catálogo</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
              <div className="relative h-48 sm:col-span-5 sm:h-auto">
                <img
                  src="/images/stitch/modality-workshop.png"
                  alt="Estudiantes explorando carreras técnicas y talleres prácticos"
                  className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
            </button>

            {/* 2 filas editoriales apiladas 5/12 */}
            <div className="flex flex-col divide-y divide-[#E2DBD0] rounded-[22px] border border-[#E2DBD0] bg-[#F6F3EC] lg:col-span-5">
              <button
                type="button"
                onClick={onOpenFamilies}
                className="group flex flex-1 cursor-pointer flex-col justify-between p-6 text-left transition-colors duration-200 hover:bg-[#EFEAE0]/70 sm:p-7"
              >
                <div>
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-[#157A4B]">
                    <Users className="h-4 w-4" aria-hidden="true" />
                    Familias y tutores
                  </span>
                  <h3 className="mt-2 font-display text-xl font-extrabold text-[#0E1117]">
                    Guía para familias y costos
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4E5563]">
                    Presupuesto en soles, gastos de mudanza, becas PRONABEC y licenciamiento oficial.
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0E1117] group-hover:text-[#157A4B]">
                  <span>Ver guía familiar</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenChat}
                className="group flex flex-1 cursor-pointer flex-col justify-between p-6 text-left transition-colors duration-200 hover:bg-[#EFEAE0]/70 sm:p-7"
              >
                <div>
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-[#B83B12]">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Conversación + pizarra
                  </span>
                  <h3 className="mt-2 font-display text-xl font-extrabold text-[#0E1117]">
                    Conversar con Rumbo
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4E5563]">
                    Resuelve dudas puntuales sobre carreras, duración o costos mientras se arma tu pizarra en vivo.
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0E1117] group-hover:text-[#B83B12]">
                  <span>Ir a conversar</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BANDA 4: FAQ EDITORIAL + CTA FINAL OBSIDIAN */}
      <LandingFaqCompact />

      <section
        aria-label="Comenzar exploración vocacional"
        className="relative overflow-hidden bg-[#0E1117] py-16 text-center text-[#FDFBF7]"
      >
        <RumboAtmosphere variant="obsidian" />
        <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-5 sm:px-8">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#FDFBF7] sm:text-4xl">
            Empieza tu recorrido en ~2 minutos
          </h2>
          <p className="mt-3 max-w-md text-base text-[#D6D0C4]">
            Gratis, sin registro y con datos claros en soles para decidir con calma.
          </p>
          <div className="mt-6 w-full sm:w-auto">
            <Button
              variant="primary"
              size="lg"
              onClick={onStartExploration}
              className="w-full sm:w-auto"
            >
              <span>Comenzar orientación</span>
              <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
