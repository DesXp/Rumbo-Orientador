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
import { RumboAtmosphere } from "@/components/rumbo/RumboAtmosphere";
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
      className="w-full scroll-mt-24 overflow-x-hidden bg-[#F6F3EC] py-10 sm:py-14"
    >
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-8">
        {/* Cabecera Obsidian Editorial */}
        <header className="relative overflow-hidden rounded-[24px] bg-[#0E1117] p-6 text-[#FDFBF7] sm:p-9">
          <RumboAtmosphere variant="obsidian" />
          <div className="relative z-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="font-data text-xs font-bold uppercase tracking-wider text-[#8FE0B7]">
                Para madres, padres y tutores · Perú
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold leading-[1.08] sm:text-4xl">
                Qué puedes gestionar y revisar desde hoy para acompañar su elección
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#D6D0C4] sm:text-base">
                Hay trámites, becas y alternativas educativas que conviene conocer antes de terminar secundaria. Aquí tienes lo esencial en un solo lugar.
              </p>
            </div>
            <div className="grid grid-cols-1 divide-y divide-white/12 border-t border-white/12 pt-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-4 lg:grid-cols-1 lg:divide-x-0 lg:divide-y lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
              <div className="py-2.5 sm:px-3 lg:px-0 lg:first:pt-0">
                <p className="font-data text-lg font-bold text-[#8FE0B7]">
                  {publicCareersCount} de {totalCareers}
                </p>
                <p className="text-xs text-[#D6D0C4]">Con opción pública sin pensión</p>
              </div>
              <div className="py-2.5 sm:px-3 lg:px-0">
                <p className="font-display text-base font-extrabold text-[#FDFBF7]">4 caminos</p>
                <p className="text-xs text-[#D6D0C4]">Universidad, IEST, EESP y oficios</p>
              </div>
              <div className="py-2.5 sm:px-3 lg:px-0">
                <p className="font-data text-base font-bold text-[#F6A583]">SISFOH · Beca 18</p>
                <p className="text-xs text-[#D6D0C4]">Trámites que conviene adelantar</p>
              </div>
            </div>
          </div>
        </header>

        {/* BLOQUE 1: Checklist previo por grado (hairlines sin cajas anidadas) */}
        <section className="rounded-[22px] border border-[#E2DBD0] bg-[#FDFBF7] p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#157A4B]">
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                <span>Acciones previas según el grado</span>
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0E1117]">
                Trámites y pasos que conviene adelantar
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Grado escolar"
              className="flex flex-wrap gap-1 rounded-full border border-[#E2DBD0] bg-[#EFEAE0]/90 p-1"
            >
              {GRADES.map((g) => (
                <button
                  key={g}
                  type="button"
                  role="tab"
                  aria-selected={grade === g}
                  onClick={() => setGrade(g)}
                  className={`min-h-10 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                    grade === g
                      ? "bg-[#0E1117] text-[#FDFBF7]"
                      : "text-[#4E5563] hover:text-[#0E1117]"
                  }`}
                >
                  {PARENT_GRADE_CHECKLISTS[g].label}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-2 text-sm text-[#4E5563]">{activeChecklist.summary}</p>

          <div className="mt-5 grid grid-cols-1 gap-5 divide-y divide-[#E2DBD0] border-t border-[#E2DBD0] pt-5 md:grid-cols-3 md:divide-x md:divide-y-0">
            {activeChecklist.items.map((item) => (
              <div
                key={item.title}
                className="flex flex-col justify-between pt-4 md:px-4 md:pt-0 md:first:pl-0"
              >
                <div>
                  <p className="flex items-start gap-2 text-sm font-extrabold text-[#0E1117]">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#157A4B]"
                      aria-hidden="true"
                    />
                    <span>{item.title}</span>
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#4E5563]">
                    {item.detail}
                  </p>
                </div>
                {item.linkHref && item.linkLabel && (
                  <a
                    href={item.linkHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-[#B83B12] hover:underline"
                  >
                    <span>{item.linkLabel}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* BLOQUE 2: Mapa de 4 caminos reales */}
        <section className="rounded-[22px] border border-[#E2DBD0] bg-[#FDFBF7] p-5 sm:p-7">
          <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            <span>Rutas formativas en Perú</span>
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0E1117]">
            Más allá de una sola opción: 4 caminos válidos
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-x-8 gap-y-5 border-t border-[#E2DBD0] pt-5 md:grid-cols-2">
            {PERU_EDUCATION_PATHS.map((path) => (
              <div
                key={path.id}
                className="flex flex-col justify-between border-b border-[#E2DBD0] pb-4"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-extrabold text-[#0E1117]">
                      {path.title}
                    </h3>
                    <span className="font-data rounded-full bg-[#EFEAE0] px-2.5 py-0.5 text-xs font-bold text-[#0E1117]">
                      {path.duration}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-[#157A4B]">
                    {path.degree}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#4E5563]">
                    {path.detail}
                  </p>
                </div>
                <a
                  href={path.verifyHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-[#0E1117] hover:text-[#B83B12]"
                >
                  <span>Verificar en {path.verifyLabel}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* BLOQUE 3: Calculadora de costos + Becas */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-[22px] border border-[#E2DBD0] bg-[#FDFBF7] p-5 sm:p-7 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-data text-xs font-bold uppercase tracking-wider text-[#4E5563]">
                  Referencia ilustrativa en soles
                </p>
                <h2 className="mt-0.5 font-display text-xl font-extrabold text-[#0E1117]">
                  Estimar gasto mensual y total
                </h2>
              </div>
              <Calculator className="h-5 w-5 text-[#D94B1E]" aria-hidden="true" />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <p className="mb-1.5 text-xs font-bold text-[#4E5563]">Modalidad</p>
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
                          ? "border-[#0E1117] bg-[#0E1117] text-[#FDFBF7]"
                          : "border-[#CBC2B3] bg-[#F6F3EC] text-[#14181F]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-bold text-[#4E5563]">Duración</p>
                <div className="flex gap-1.5">
                  {([3, 5] as const).map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setYears(yr)}
                      className={`font-data min-h-9 flex-1 cursor-pointer rounded-lg border px-2 text-xs font-bold transition-colors ${
                        years === yr
                          ? "border-[#157A4B] bg-[#157A4B] text-[#FDFBF7]"
                          : "border-[#CBC2B3] bg-[#F6F3EC] text-[#14181F]"
                      }`}
                    >
                      {yr} años
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-bold text-[#4E5563]">Ciudad</p>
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
                          ? "border-[#D94B1E] bg-[#D94B1E] text-[#FDFBF7]"
                          : "border-[#CBC2B3] bg-[#F6F3EC] text-[#14181F]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-3 border-y border-[#E2DBD0] bg-[#F6F3EC] p-4 rounded-xl">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#4E5563]">
                    Estimado mensual en ciclo de estudio
                  </span>
                  <span className="font-data text-3xl font-bold text-[#0E1117]">
                    S/ {calc.totalMonthly.toLocaleString("es-PE")}
                  </span>
                  <span className="text-sm text-[#4E5563]"> / mes</span>
                </div>
                <div className="text-left sm:text-right">
                  <span className="block text-xs font-semibold text-[#4E5563]">
                    Total referencial ({years} años)
                  </span>
                  <span className="font-data text-lg font-bold text-[#0E1117]">
                    S/ {calc.totalCareerEstimate.toLocaleString("es-PE")}
                  </span>
                </div>
              </div>

              <div className="font-data space-y-1 border-t border-[#E2DBD0] pt-2.5 text-xs text-[#4E5563]">
                <div className="flex items-center justify-between gap-2">
                  <span>
                    {modality === "publica"
                      ? "Pensión mensual (pública sin pensión):"
                      : `Pensión privada (S/ ${calc.monthlyTuition.toLocaleString("es-PE")} × 10 meses × ${years}a):`}
                  </span>
                  <strong className="text-[#0E1117]">
                    S/ {tuitionTotal.toLocaleString("es-PE")}
                  </strong>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>
                    {relocation
                      ? `Manutención mudanza (S/ ${calc.monthlyLiving.toLocaleString("es-PE")} × 12 meses × ${years}a):`
                      : `Pasajes y materiales (S/ ${calc.monthlyLiving.toLocaleString("es-PE")} × 10 meses × ${years}a):`}
                  </span>
                  <strong className="text-[#0E1117]">
                    S/ {livingTotal.toLocaleString("es-PE")}
                  </strong>
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#4E5563]">
              Referencia basada en 10 meses académicos por año (y 12 meses/año cuando hay mudanza). Los costos exactos varían por institución y sede; en públicas considera postulación, matrícula y materiales.
            </p>
          </section>

          <section className="flex flex-col justify-between rounded-[22px] border border-[#E2DBD0] bg-[#FDFBF7] p-5 sm:p-7 lg:col-span-5">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#157A4B]">
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>Becas y financiamiento público</span>
              </p>
              <h2 className="mt-1 font-display text-xl font-extrabold text-[#0E1117]">
                Portales clave de apoyo
              </h2>
              <div className="mt-4 divide-y divide-[#E2DBD0] border-t border-[#E2DBD0]">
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
                    className="group block py-3.5 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#0E1117] group-hover:text-[#B83B12]">
                        {link.title}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#4E5563]" aria-hidden="true" />
                    </div>
                    <p className="mt-0.5 text-xs text-[#4E5563]">{link.desc}</p>
                  </a>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* BLOQUE 4: Compartir por WhatsApp */}
        <section className="rounded-[22px] border border-[#E2DBD0] bg-[#FDFBF7] p-5 sm:p-7">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#157A4B]">
            Acción rápida hoy
          </p>
          <h2 className="mt-1 font-display text-xl font-extrabold text-[#0E1117]">
            ¿Qué tema le llama la atención a tu hijo/a? Envíale una idea gratis
          </h2>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {CURIOSITY_TOPICS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTopicId(t.id)}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                  topicId === t.id
                    ? "border-[#0E1117] bg-[#0E1117] text-[#FDFBF7]"
                    : "border-[#CBC2B3] bg-[#F6F3EC] text-[#14181F] hover:border-[#0E1117]"
                }`}
              >
                {t.title}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-col justify-between gap-4 border-t border-[#E2DBD0] pt-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="font-display text-base font-extrabold text-[#0E1117]">
                {activeTopic.title}
              </p>
              <p className="text-sm leading-relaxed text-[#4E5563]">
                {activeTopic.ideaGratuita}
              </p>
              {activeTopic.ecosistemaPeru[0] && (
                <p className="text-xs font-bold text-[#157A4B]">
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
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#157A4B] px-4 py-2 text-sm font-extrabold text-[#FDFBF7] transition-colors hover:bg-[#0F5936]"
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
