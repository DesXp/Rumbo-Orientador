"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Award,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  GraduationCap,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { calculateCareerFamilyBudget } from "@/lib/family-budget";
import {
  PARENT_GRADE_CHECKLISTS,
  PERU_EDUCATION_PATHS,
  type SchoolGradeId,
} from "@/lib/family-guide-data";
import {
  buildParentTopicWhatsappUrl,
  CURIOSITY_TOPICS,
  getEntityScopeLabel,
} from "@/lib/curiosity-topics";

interface LandingFamilySectionProps {
  publicCareersCount: number;
  totalCareers: number;
  onStartExploration: () => void;
}

const GRADES: SchoolGradeId[] = ["3ro", "4to", "5to"];

export function LandingFamilySection({
  publicCareersCount,
  totalCareers,
  onStartExploration,
}: LandingFamilySectionProps) {
  const [grade, setGrade] = useState<SchoolGradeId>("4to");
  const [modality, setModality] = useState<"publica" | "privada">("publica");
  const [years, setYears] = useState<3 | 5>(5);
  const [relocation, setRelocation] = useState(false);
  const [topicId, setTopicId] = useState(CURIOSITY_TOPICS[0].id);

  const activeChecklist = PARENT_GRADE_CHECKLISTS[grade];
  const activeTopic =
    CURIOSITY_TOPICS.find((t) => t.id === topicId) ?? CURIOSITY_TOPICS[0];

  const calc = calculateCareerFamilyBudget(
    {
      pension_mensual_min_soles_ref: modality === "publica" ? 0 : 650,
      pension_mensual_max_soles_ref: modality === "publica" ? 1200 : 1400,
      duracion_anios: years,
    },
    {
      monthlyBudget: 1200,
      usePublicOrBeca: modality === "publica",
      hasBeca18: false,
      requiresRelocation: relocation,
    }
  );
  const tuitionTotal = calc.monthlyTuition * 10 * years;
  const livingMonthsPerYear = relocation ? 12 : 10;
  const livingTotal = calc.monthlyLiving * livingMonthsPerYear * years;

  return (
    <section
      id="para-familias"
      aria-label="Guía práctica para madres, padres y tutores"
      className="w-full scroll-mt-24 overflow-x-hidden bg-[#F8FAFC] py-10 sm:py-14"
    >
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-8">
        {/* Encabezado balanceado para acción inmediata del adulto */}
        <header className="grid grid-cols-1 items-center gap-6 rounded-[22px] bg-[#0B1B3A] p-6 text-white sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#86EFAC]">
              Para madres, padres y tutores · Perú
            </p>
            <h1 className="mt-2 text-2xl font-extrabold leading-tight sm:text-4xl">
              Qué puedes gestionar y revisar desde hoy para acompañar su elección
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
              Hay trámites, becas y alternativas educativas que conviene conocer antes de terminar secundaria. Aquí tienes lo esencial en un solo lugar.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1">
            <div className="rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5">
              <p className="text-base font-extrabold tabular-nums text-[#86EFAC]">
                {publicCareersCount} de {totalCareers}
              </p>
              <p className="text-xs text-[#CBD5E1]">Con opción pública sin pensión</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5">
              <p className="text-base font-extrabold text-white">4 caminos</p>
              <p className="text-xs text-[#CBD5E1]">Universidad, IEST, EESP y oficios</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5">
              <p className="text-base font-extrabold text-[#FDBA74]">SISFOH · Beca 18</p>
              <p className="text-xs text-[#CBD5E1]">Trámites que conviene adelantar</p>
            </div>
          </div>
        </header>

        {/* BLOQUE 1: Checklist previo por grado (trámites que hace el adulto) */}
        <section className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0F766E]">
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                <span>Acciones previas según el grado</span>
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-[#0B1B3A] sm:text-2xl">
                Trámites y pasos que conviene adelantar
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Grado escolar"
              className="flex flex-wrap gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1"
            >
              {GRADES.map((g) => (
                <button
                  key={g}
                  type="button"
                  role="tab"
                  aria-selected={grade === g}
                  onClick={() => setGrade(g)}
                  className={`min-h-10 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                    grade === g
                      ? "bg-[#0B1B3A] text-white"
                      : "text-[#475569] hover:text-[#0B1B3A]"
                  }`}
                >
                  {PARENT_GRADE_CHECKLISTS[g].label}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-2 text-sm text-[#475569]">{activeChecklist.summary}</p>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            {activeChecklist.items.map((item) => (
              <div
                key={item.title}
                className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
              >
                <div>
                  <p className="flex items-start gap-2 text-sm font-extrabold text-[#0B1B3A]">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                      aria-hidden="true"
                    />
                    <span>{item.title}</span>
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                    {item.detail}
                  </p>
                </div>
                {item.linkHref && item.linkLabel && (
                  <a
                    href={item.linkHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-[#0F766E] hover:underline"
                  >
                    <span>{item.linkLabel}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* BLOQUE 2: Mapa de 4 caminos reales en Perú (incluye EESP y técnico) */}
        <section className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 sm:p-6">
          <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            <span>Rutas formativas en Perú</span>
          </p>
          <h2 className="mt-1 text-xl font-extrabold text-[#0B1B3A] sm:text-2xl">
            Más allá de una sola opción: 4 caminos válidos
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {PERU_EDUCATION_PATHS.map((path) => (
              <div
                key={path.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-[#0B1B3A]">
                      {path.title}
                    </h3>
                    <span className="rounded-full bg-[#EEF2F8] px-2.5 py-0.5 text-xs font-bold text-[#0B1B3A]">
                      {path.duration}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-[#0F766E]">
                    {path.degree}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {path.detail}
                  </p>
                </div>
                <a
                  href={path.verifyHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-[#0B1B3A] hover:text-[#F25C1F]"
                >
                  <span>Verificar en {path.verifyLabel}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* BLOQUE 3: Referencia rápida de costos + Becas */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 sm:p-6 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                  Referencia ilustrativa en soles
                </p>
                <h2 className="mt-0.5 text-xl font-extrabold text-[#0B1B3A]">
                  Estimar gasto mensual y total
                </h2>
              </div>
              <Calculator className="h-5 w-5 text-[#F25C1F]" aria-hidden="true" />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <p className="mb-1.5 text-xs font-bold text-[#475569]">Modalidad</p>
                <div className="flex gap-1.5">
                  {(
                    [
                      ["publica", "Pública"],
                      ["privada", "Privada"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setModality(id)}
                      className={`min-h-9 flex-1 cursor-pointer rounded-lg border px-2 text-xs font-bold transition-colors ${
                        modality === id
                          ? "border-[#0B1B3A] bg-[#0B1B3A] text-white"
                          : "border-[#CBD5E1] bg-white text-[#334155]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-bold text-[#475569]">Duración</p>
                <div className="flex gap-1.5">
                  {([3, 5] as const).map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setYears(yr)}
                      className={`min-h-9 flex-1 cursor-pointer rounded-lg border px-2 text-xs font-bold transition-colors ${
                        years === yr
                          ? "border-[#15803D] bg-[#15803D] text-white"
                          : "border-[#CBD5E1] bg-white text-[#334155]"
                      }`}
                    >
                      {yr} años
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-bold text-[#475569]">Ciudad</p>
                <div className="flex gap-1.5">
                  {(
                    [
                      [false, "En casa"],
                      [true, "Mudanza"],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setRelocation(val)}
                      className={`min-h-9 flex-1 cursor-pointer rounded-lg border px-2 text-xs font-bold transition-colors ${
                        relocation === val
                          ? "border-[#0F766E] bg-[#0F766E] text-white"
                          : "border-[#CBD5E1] bg-white text-[#334155]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-3 rounded-xl border border-[#E2E8F0] bg-[#EEF2F8] p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#475569]">
                    Estimado mensual en ciclo de estudio
                  </span>
                  <span className="text-2xl font-extrabold tabular-nums text-[#0B1B3A]">
                    S/ {calc.totalMonthly.toLocaleString("es-PE")}
                  </span>
                  <span className="text-sm text-[#475569]"> / mes</span>
                </div>
                <div className="text-left sm:text-right">
                  <span className="block text-xs font-semibold text-[#475569]">
                    Total referencial ({years} años)
                  </span>
                  <span className="text-base font-extrabold tabular-nums text-[#0B1B3A]">
                    S/ {calc.totalCareerEstimate.toLocaleString("es-PE")}
                  </span>
                </div>
              </div>

              {/* Desglose transparente 10 meses académicos vs 12 meses de manutención */}
              <div className="space-y-1 border-t border-[#CBD5E1] pt-2.5 text-xs tabular-nums text-[#334155]">
                <div className="flex items-center justify-between gap-2">
                  <span>
                    {modality === "publica"
                      ? "Pensión mensual (pública sin pensión):"
                      : `Pensión privada (S/ ${calc.monthlyTuition.toLocaleString("es-PE")} × 10 meses/año × ${years} años):`}
                  </span>
                  <strong className="text-[#0B1B3A]">
                    S/ {tuitionTotal.toLocaleString("es-PE")}
                  </strong>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>
                    {relocation
                      ? `Manutención mudanza (S/ ${calc.monthlyLiving.toLocaleString("es-PE")} × 12 meses/año × ${years} años):`
                      : `Pasajes y materiales (S/ ${calc.monthlyLiving.toLocaleString("es-PE")} × 10 meses/año × ${years} años):`}
                  </span>
                  <strong className="text-[#0B1B3A]">
                    S/ {livingTotal.toLocaleString("es-PE")}
                  </strong>
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#475569]">
              Referencia basada en 10 meses académicos por año (y 12 meses/año cuando hay mudanza). Los costos exactos varían por institución y sede; en públicas considera postulación, matrícula y materiales.
            </p>
          </section>

          <section className="flex flex-col justify-between rounded-[20px] border border-[#E2E8F0] bg-white p-5 sm:p-6 lg:col-span-5">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>Becas y financiamiento público</span>
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-[#0B1B3A]">
                Portales clave de apoyo
              </h2>
              <div className="mt-3 space-y-2.5">
                {[
                  {
                    title: "Beca 18 (PRONABEC)",
                    desc: "Cubre estudios y manutención en universidades e institutos elegibles.",
                    href: "https://www.pronabec.gob.pe/beca-18/",
                  },
                  {
                    title: "Consulta Mi Hogar (SISFOH)",
                    desc: "Revisa si tu hogar ya tiene Clasificación Socioeconómica vigente.",
                    href: "https://focalizacion.sisfoh.gob.pe/",
                  },
                  {
                    title: "Beca Permanencia y Crédito Talento",
                    desc: "Opciones de respaldo económico para universitarios y financiamiento educativo.",
                    href: "https://www.pronabec.gob.pe/",
                  },
                ].map((link) => (
                  <a
                    key={link.title}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 transition-colors hover:border-[#0B1B3A] hover:bg-white"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#0B1B3A] group-hover:text-[#F25C1F]">
                        {link.title}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
                    </div>
                    <p className="mt-0.5 text-xs text-[#475569]">{link.desc}</p>
                  </a>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* BLOQUE 4: Compartir una chispa de curiosidad hoy mismo por WhatsApp */}
        <section className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F766E]">
                Acción rápida hoy
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-[#0B1B3A]">
                ¿Qué tema le llama la atención a tu hijo/a? Envíale una idea gratis
              </h2>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {CURIOSITY_TOPICS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTopicId(t.id)}
                className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                  topicId === t.id
                    ? "border-[#0B1B3A] bg-[#0B1B3A] text-white"
                    : "border-[#CBD5E1] bg-[#F8FAFC] text-[#334155] hover:border-[#0B1B3A]"
                }`}
              >
                {t.title}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="text-sm font-extrabold text-[#0B1B3A]">
                {activeTopic.title}
              </p>
              <p className="text-xs leading-relaxed text-[#334155]">
                {activeTopic.ideaGratuita}
              </p>
              {activeTopic.ecosistemaPeru[0] && (
                <p className="text-xs font-semibold text-[#0F766E]">
                  {getEntityScopeLabel(activeTopic.ecosistemaPeru[0].href)}:{" "}
                  {activeTopic.ecosistemaPeru[0].name}
                </p>
              )}
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <a
                href={buildParentTopicWhatsappUrl(activeTopic)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#15803D] px-4 py-2 text-sm font-extrabold text-white transition-colors hover:bg-[#16A34A]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Enviar por WhatsApp</span>
              </a>
              <Button variant="outline" onClick={onStartExploration}>
                <span>Ir al orientador</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}
