"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  GraduationCap,
  LayoutGrid,
  ListChecks,
  MessageCircle,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FamilyCostEstimatorCard } from "@/features/family/FamilyCostEstimatorCard";
import type { CatalogExplorerItem } from "@/types/catalog";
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

export type FamilyCatalogPreset =
  | { type: "universitaria" | "tecnica" | "publica" }
  | { area: string; type?: "todas" | "universitaria" | "tecnica" }
  | { careerId: string }
  | { tab: "curiosidad" };

interface LandingFamilySectionProps {
  publicCareersCount: number;
  totalCareers: number;
  catalogItems?: CatalogExplorerItem[];
  hasResult?: boolean;
  initialBudgetCareerId?: string | null;
  onStartExploration: () => void;
  onOpenFamilyChat?: () => void;
  onOpenCatalogPreset?: (preset: FamilyCatalogPreset) => void;
  onOpenResultsFamily?: () => void;
}

const GRADES: SchoolGradeId[] = ["3ro", "4to", "5to"];

const PATH_TO_CATALOG_ACTION: Record<
  string,
  { label: string; preset: FamilyCatalogPreset }
> = {
  universitaria: {
    label: "Ver carreras universitarias en el catálogo",
    preset: { type: "universitaria" },
  },
  tecnica: {
    label: "Ver técnicas de 3 años en el catálogo",
    preset: { type: "tecnica" },
  },
  pedagogica: {
    label: "Ver Educación en el catálogo",
    preset: { careerId: "C23" },
  },
  "artes-emprendimiento": {
    label: "Explorar por curiosidad en Rumbo",
    preset: { tab: "curiosidad" },
  },
};

export function LandingFamilySection({
  publicCareersCount,
  totalCareers,
  catalogItems = [],
  hasResult = false,
  initialBudgetCareerId = null,
  onStartExploration,
  onOpenFamilyChat,
  onOpenCatalogPreset,
  onOpenResultsFamily,
}: LandingFamilySectionProps) {
  const [grade, setGrade] = useState<SchoolGradeId>("4to");
  const [topicId, setTopicId] = useState(CURIOSITY_TOPICS[0].id);

  useEffect(() => {
    const target = window.location.hash.slice(1) || (initialBudgetCareerId ? "presupuesto-familiar" : "");
    if (!target) return;
    const frame = window.requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({ block: "start" }));
    return () => window.cancelAnimationFrame(frame);
  }, [initialBudgetCareerId]);

  const activeChecklist = PARENT_GRADE_CHECKLISTS[grade];
  const activeTopic =
    CURIOSITY_TOPICS.find((t) => t.id === topicId) ?? CURIOSITY_TOPICS[0];

  return (
    <section
      id="para-familias"
      aria-label="Guía práctica para madres, padres y tutores"
      className="rumbo-editorial-canvas w-full scroll-mt-24 overflow-x-clip py-6 sm:py-10"
    >
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-10">
        {hasResult && onOpenResultsFamily && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#157A4B]/30 bg-[#EAF7F0] px-5 py-3.5 text-sm text-[#0F5936]">
            <div className="flex items-center gap-2.5 font-bold">
              <ListChecks className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Ya tienes 3 rutas vocacionales listas en esta sesión.</span>
            </div>
            <button
              type="button"
              onClick={onOpenResultsFamily}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#157A4B] px-3.5 py-1.5 text-xs font-extrabold text-[#FDFBF7] transition-colors hover:bg-[#0F5936]"
            >
              <span>Ir a mi Modo Familia personalizado</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        <header className="grid overflow-hidden rounded-[24px] border border-[#DED7C9] bg-[#FFFDF8] lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rumbo-topography flex flex-col justify-center p-6 sm:p-9">
            <p className="text-sm font-bold text-[#216747]">Para madres, padres y tutores</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight text-[#17201D] sm:text-4xl">Acompañar su elección, paso a paso</h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-[#4E5563]">Exploren {totalCareers} carreras y sus caminos educativos, calculen gastos referenciales y revisen los apoyos disponibles en Perú.</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <a href="#presupuesto-familiar" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#B83B12] px-4 font-bold text-white hover:bg-[#8F2A09]">Estimar presupuesto <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
              <button type="button" onClick={onStartExploration} className="min-h-11 rounded-xl border border-[#CBC2B3] bg-[#FFFDF8] px-4 font-bold text-[#17201D]">Explorar juntos</button>
              {onOpenCatalogPreset && <button type="button" onClick={() => onOpenCatalogPreset({ type: "publica" })} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#CBC2B3] bg-[#FFFDF8] px-4 font-bold text-[#17201D]"><LayoutGrid className="h-4 w-4" aria-hidden="true" /> Ver {publicCareersCount} con opción pública</button>}
              {onOpenFamilyChat && <button type="button" onClick={onOpenFamilyChat} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#CBC2B3] bg-[#FFFDF8] px-4 font-bold text-[#17201D]"><MessageCircle className="h-4 w-4" aria-hidden="true" /> Consultar a Rumbo</button>}
            </div>
          </div>
          <div className="relative min-h-48 overflow-hidden lg:min-h-72">
            <Image src="/images/stitch/family-table.png" alt="Ilustración de una familia conversando sobre estudios" fill sizes="(max-width: 1023px) 100vw, 45vw" className="object-cover" />
          </div>
        </header>
        <nav aria-label="Accesos de la guía familiar" className="flex flex-wrap gap-2">
          {([ ["#pasos-familiares", "Pasos por grado"], ["#rutas-educativas", "Rutas educativas"], ["#presupuesto-familiar", "Presupuesto"], ["#apoyo-familiar", "Becas y apoyo"] ] as const).map(([href, label]) => (
            <a key={href} href={href} className="inline-flex min-h-11 items-center rounded-xl border border-[#DED7C9] bg-[#FFFDF8] px-4 text-sm font-bold text-[#315B48] hover:border-[#315B48]">{label}</a>
          ))}
        </nav>

        {/* BLOQUE 1: Checklist previo por grado */}
        <section id="pasos-familiares" className="scroll-mt-24 rounded-[22px] border border-[#E2DBD0] bg-[#FFFDF8] p-5 sm:p-7">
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

        {/* BLOQUE 2: Mapa de 4 caminos reales conectados al Catálogo */}
        <section id="rutas-educativas" className="scroll-mt-24 rounded-[22px] border border-[#E2DBD0] bg-[#FFFDF8] p-5 sm:p-7">
          <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            <span>Rutas formativas en Perú</span>
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0E1117]">
            Más allá de una sola opción: 4 caminos válidos
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-x-8 gap-y-5 border-t border-[#E2DBD0] pt-5 md:grid-cols-2">
            {PERU_EDUCATION_PATHS.map((path) => {
              const catalogAction = PATH_TO_CATALOG_ACTION[path.id];
              return (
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
                    {path.id !== "artes-emprendimiento" && (
                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#E6DFD1]" aria-hidden="true">
                        <div className="h-full rounded-full bg-[#216747]" style={{ width: `${(path.id === "universitaria" ? 7 : path.id === "tecnica" ? 4 : 5) / 7 * 100}%` }} />
                      </div>
                    )}
                    <p className="mt-2 text-sm leading-relaxed text-[#4E5563]">
                      {path.detail}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                    {catalogAction && onOpenCatalogPreset && (
                      <button
                        type="button"
                        onClick={() => onOpenCatalogPreset(catalogAction.preset)}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-extrabold text-[#157A4B] hover:text-[#0F5936] hover:underline"
                      >
                        <span>{catalogAction.label}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                    <a
                      href={path.verifyHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#4E5563] hover:text-[#B83B12]"
                    >
                      <span>Verificar en {path.verifyLabel}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* BLOQUE 3: Simulador conectado a las 40 carreras reales + Becas */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <FamilyCostEstimatorCard catalogItems={catalogItems} initialCareerId={initialBudgetCareerId} />

          <section id="apoyo-familiar" className="flex flex-col justify-between scroll-mt-24 rounded-[22px] border border-[#E2DBD0] bg-[#FFFDF8] p-5 sm:p-7 lg:col-span-5">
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

            {onOpenFamilyChat && (
              <div className="mt-5 rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] p-4">
                <p className="text-xs font-extrabold text-[#0E1117]">
                  ¿Tienes una duda específica sobre tu hijo o hija?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#4E5563]">
                  Usa la pizarra familiar de Conversar para contrastar becas, mudanza o carreras paso a paso.
                </p>
                <button
                  type="button"
                  onClick={onOpenFamilyChat}
                  className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-xs font-extrabold text-[#157A4B] hover:text-[#0F5936] hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Abrir Conversar en modo familia</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </section>
        </div>

        {/* BLOQUE 4: Compartir por WhatsApp */}
        <section className="scroll-mt-24 rounded-[22px] border border-[#E2DBD0] bg-[#FFFDF8] p-5 sm:p-7">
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
