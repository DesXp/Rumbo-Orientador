"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  LayoutGrid,
  MessageCircle,
  MessageSquareHeart,
  Search,
  Share2,
  ShieldCheck,
  Users,
  Waypoints,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedCounter } from "@/components/rumbo/AnimatedCounter";
import { HeroVisualShowcase } from "@/components/rumbo/HeroVisualShowcase";
import { LandingSectionNav } from "@/components/rumbo/LandingSectionNav";
import { LandingFaqCompact } from "@/components/rumbo/LandingFaqCompact";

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

const HOW_IT_WORKS_STEPS = [
  {
    step: "1",
    title: "1. Cuéntanos intereses y contexto",
    description:
      "Responde escenarios reales, elige fortalezas e indica tu ciudad y presupuesto mensual aproximado.",
    badge: "4–5 minutos",
    badgeIcon: Clock,
    icon: Compass,
    iconBox: "bg-[#EEF2F8] text-[#0B1B3A]",
    badgeBox: "bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]",
  },
  {
    step: "2",
    title: "2. Recibe 3 rutas comparadas",
    description:
      "Plan A (mayor afinidad), Plan B (técnica de 3 años para empezar antes) y Plan C (opción exploratoria).",
    badge: "Comparables entre sí",
    badgeIcon: Waypoints,
    icon: Waypoints,
    iconBox: "bg-[#F0FDF4] text-[#15803D]",
    badgeBox: "bg-[#F0FDF4] text-[#15803D] border-[#16A34A]/20",
  },
  {
    step: "3",
    title: "3. Revísalo en casa con montos en soles",
    description:
      "Simulador de presupuesto familiar, costos de traslado y fichas exportables por WhatsApp o PDF.",
    badge: "Listo para compartir",
    badgeIcon: Share2,
    icon: MessageSquareHeart,
    iconBox: "bg-[#FFF4EE] text-[#B83B0B]",
    badgeBox: "bg-[#FFF4EE] text-[#B83B0B] border-[#F25C1F]/20",
  },
];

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
    <div className="no-print">
      <LandingSectionNav />

      {/* BANDA 1: HERO PRINCIPAL */}
      <section
        id="inicio"
        aria-label="Presentación principal de Rumbo Vocacional"
        className="relative scroll-mt-24 overflow-hidden bg-gradient-to-br from-[#060E20] via-[#0B1B3A] to-[#142952] text-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -left-40 h-[480px] w-[480px] rounded-full bg-[#F25C1F]/15 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-1/4 bottom-0 h-[520px] w-[520px] rounded-full bg-[#16A34A]/10 blur-[130px]"
        />

        <div
          className={`relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 pt-12 pb-20 sm:px-8 sm:pt-16 sm:pb-24 ${
            isAgentOpen
              ? "min-[1400px]:grid-cols-12 min-[1400px]:gap-14"
              : "lg:grid-cols-12 lg:gap-14"
          }`}
        >
          <div className={isAgentOpen ? "min-[1400px]:col-span-7" : "lg:col-span-7"}>
            <div
              role="tablist"
              aria-label="Elige tu vista"
              className="inline-flex rounded-full border border-white/15 bg-white/10 p-1 backdrop-blur-md"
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
                      active ? "text-[#0B1B3A]" : "text-[#E2E8F0] hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hero-audience-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-white shadow-md"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="min-h-[290px] sm:min-h-[250px] lg:min-h-[270px]">
              <motion.div
                key={audience}
                initial={reduceMotion ? false : { opacity: 0.45, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, ease: [0.19, 1, 0.22, 1] }}
              >
                <h1 className="mt-6 max-w-2xl text-[36px] font-extrabold leading-[1.08] tracking-tight text-white sm:text-[48px] lg:text-[54px]">
                  {audience === "estudiante"
                    ? "Explora 3 caminos reales para empezar, con información clara."
                    : "Acompaña la decisión vocacional con costos y opciones claras en Perú."}
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#E2E8F0] sm:text-lg">
                  {audience === "estudiante"
                    ? "Explora intereses y fortalezas en 4–5 min, sin registro. Compara opciones universitarias y técnicas de 3 años con costos referenciales en soles."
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
                    ? "Empezar gratis (4–5 min)"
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

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/15 pt-5 text-sm font-medium text-[#CBD5E1]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                Sin registro
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                {totalCareers} carreras en Perú
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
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

      {/* MÉTRICAS COMPACTAS */}
      <section
        aria-label="Cifras principales de Rumbo"
        className="relative z-20 mx-auto -mt-8 max-w-5xl px-5 sm:px-8"
      >
        <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-[0_14px_32px_-10px_rgba(11,27,58,0.12)] sm:p-6">
          <div className="grid grid-cols-1 gap-6 divide-y divide-[#E2E8F0] md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="flex flex-col items-center px-4 text-center">
              <AnimatedCounter
                value={totalCareers}
                durationMs={1200}
                delayMs={80}
                className="text-3xl font-extrabold tabular-nums text-[#0B1B3A] sm:text-4xl"
              />
              <p className="mt-1 text-sm font-bold text-[#475569]">
                Carreras técnicas y universitarias
              </p>
            </div>

            <div className="flex flex-col items-center px-4 pt-5 text-center md:pt-0">
              <p className="text-3xl font-extrabold tabular-nums text-[#16A34A] sm:text-4xl">
                <AnimatedCounter value={publicCareersCount} durationMs={1300} delayMs={160} /> de {totalCareers}
              </p>
              <p className="mt-1 text-sm font-bold text-[#475569]">
                Con opción pública sin pensión mensual
              </p>
            </div>

            <div className="flex flex-col items-center px-4 pt-5 text-center md:pt-0">
              <AnimatedCounter
                value={5}
                prefix="4–"
                suffix=" min"
                durationMs={1100}
                delayMs={240}
                className="text-3xl font-extrabold tabular-nums text-[#F25C1F] sm:text-4xl"
              />
              <p className="mt-1 text-sm font-bold text-[#475569]">
                Para obtener 3 rutas comparadas
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BANDA 2: CÓMO FUNCIONA EN 3 PASOS */}
      <section
        id="como-funciona"
        aria-label="Cómo funciona Rumbo en 3 pasos"
        className="w-full scroll-mt-24 py-12 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#0B1B3A] sm:text-3xl">
              Cómo funciona en 3 pasos
            </h2>
            <p className="mt-2 text-base text-[#475569]">
              Sin tests de 100 preguntas. Directo a opciones concretas.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              const BadgeIcon = item.badgeIcon;
              return (
                <div
                  key={item.step}
                  className="flex flex-col justify-between rounded-[20px] border border-[#E2E8F0] bg-white p-6 shadow-xs"
                >
                  <div>
                    <div
                      className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${item.iconBox}`}
                    >
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="mb-2 text-lg font-extrabold text-[#0B1B3A]">
                      {item.title}
                    </h3>
                    <p className="mb-5 text-sm leading-relaxed text-[#475569]">
                      {item.description}
                    </p>
                  </div>
                  <div
                    className={`inline-flex w-fit items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-bold ${item.badgeBox}`}
                  >
                    <BadgeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{item.badge}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BANDA 3: ACCESOS DIRECTOS POR SECCIÓN (SIN DUPLICAR CONTENIDO EN LA LANDING) */}
      <section
        aria-label="Explorar herramientas de Rumbo"
        className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-12 sm:py-14"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0B1B3A] sm:text-3xl">
            Explora según lo que necesitas ahora
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <button
              type="button"
              onClick={onOpenExplorer}
              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#0B1B3A] hover:shadow-md"
            >
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF2F8] text-[#0B1B3A]">
                  <LayoutGrid className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-lg font-extrabold text-[#0B1B3A]">
                  Catálogo de {totalCareers} carreras
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                  Filtra por área, modalidad o pensión, revisa fichas con mapa visual y compara hasta 3 opciones.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0B1B3A] group-hover:text-[#F25C1F]">
                <span>Abrir catálogo</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenFamilies}
              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#0B1B3A] hover:shadow-md"
            >
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#15803D]">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-lg font-extrabold text-[#0B1B3A]">
                  Guía para familias y costos
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                  Ejemplos de presupuesto en soles, gastos de mudanza, becas PRONABEC y licenciamiento oficial.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0B1B3A] group-hover:text-[#F25C1F]">
                <span>Ver guía familiar</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenChat}
              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#0F766E] hover:shadow-md"
            >
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF8F5] text-[#0F766E]">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-lg font-extrabold text-[#0B1B3A]">
                  Conversar con Rumbo
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                  Resuelve dudas puntuales sobre carreras, duración o costos mientras se arma tu pizarra en vivo.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0F766E] group-hover:text-[#0B1B3A]">
                <span>Ir a conversar</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* BANDA 4: FAQ COMPACTO + CTA FINAL */}
      <LandingFaqCompact />

      <section
        aria-label="Comenzar exploración vocacional"
        className="w-full border-t border-[#E2E8F0] bg-[#F8FAFC] py-12 text-center"
      >
        <div className="mx-auto flex max-w-2xl flex-col items-center px-5 sm:px-8">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0B1B3A] sm:text-3xl">
            Empieza tu recorrido en 4–5 minutos
          </h2>
          <div className="mt-5 w-full sm:w-auto">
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
