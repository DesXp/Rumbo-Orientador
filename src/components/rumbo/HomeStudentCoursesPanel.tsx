"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  Building2,
  Compass,
  ExternalLink,
  GraduationCap,
  Landmark,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import type { FamilyCatalogPreset } from "@/components/rumbo/LandingFamilySection";

type GuideTabId = "universidad" | "instituto" | "pedagogico" | "becas";

interface HomeStudentCoursesPanelProps {
  catalogItems: CatalogExplorerItem[];
  onStartExploration: () => void;
  onInspectCareer?: (item: CatalogExplorerItem) => void;
  onOpenCatalogPreset?: (preset: FamilyCatalogPreset) => void;
  onOpenExplorer: () => void;
}

const TABS = [
  { id: "universidad" as const, label: "Universidad", Icon: Landmark },
  { id: "instituto" as const, label: "Instituto técnico", Icon: Wrench },
  { id: "pedagogico" as const, label: "Pedagógico", Icon: BookOpenCheck },
  { id: "becas" as const, label: "Becas y apoyos", Icon: Award },
] as const;

interface PathMeta {
  title: string;
  duration: string;
  degreeShort: string;
  authority: string;
  publicSide: { title: string; points: string[] };
  privateSide: { title: string; points: string[] };
  tip: string;
  verifyLabel: string;
  verifyHref: string;
  sampleIds: string[];
  catalogLabel: (count: number) => string;
  catalogPreset: FamilyCatalogPreset;
}

const PATH_DETAILS: Record<Exclude<GuideTabId, "becas">, PathMeta> = {
  universidad: {
    title: "Universidad · Pública vs. Privada",
    duration: "5 a 7 años",
    degreeShort: "Bachiller y título",
    authority: "SUNEDU",
    publicSide: {
      title: "Pública (estatal)",
      points: [
        "Sin pensión mensual de enseñanza",
        "Admisión, matrícula y materiales",
        "Alta competencia por vacantes",
      ],
    },
    privateSide: {
      title: "Privada",
      points: [
        "Pensión variable según escala",
        "Más convocatorias al año",
        "Becas internas por rendimiento",
      ],
    },
    tip: "Necesaria en profesiones colegiadas (medicina, derecho, ingeniería civil) o si buscas investigación y posgrados.",
    verifyLabel: "TUNI.PE (SUNEDU)",
    verifyHref: "https://www.tuni.pe/",
    sampleIds: ["C01", "C11", "C16"],
    catalogLabel: (count) => `Ver ${count} universitarias`,
    catalogPreset: { type: "universitaria" },
  },
  instituto: {
    title: "Instituto o Escuela Técnica (IEST / EEST)",
    duration: "3 a 4 años",
    degreeShort: "Profesional técnico",
    authority: "MINEDU",
    publicSide: {
      title: "Público (IEST / EEST)",
      points: [
        "Sin pensión mensual de enseñanza",
        "Alta práctica en taller o laboratorio",
        "Verifica licenciamiento MINEDU",
      ],
    },
    privateSide: {
      title: "Privado",
      points: [
        "Pensión según carrera y sede",
        "Horarios flexibles y convenios",
        "Convalidable si está licenciado",
      ],
    },
    tip: "Ideal si quieres empezar a trabajar en menos tiempo y mantener abierta la opción de convalidar después.",
    verifyLabel: "Institutos MINEDU",
    verifyHref:
      "https://www.gob.pe/7775-licenciamiento-para-instituto-y-escuela-de-educacion-superior-del-minedu",
    sampleIds: ["C27", "C34", "C35"],
    catalogLabel: (count) => `Ver ${count} técnicas`,
    catalogPreset: { type: "tecnica" },
  },
  pedagogico: {
    title: "Escuela Superior Pedagógica (EESP)",
    duration: "5 años",
    degreeShort: "Lic. en Educación",
    authority: "MINEDU",
    publicSide: {
      title: "Pública",
      points: [
        "Sin pensión mensual en escuelas estatales",
        "Práctica en aula desde ciclos tempranos",
        "Inicial, primaria o especialidad de secundaria",
      ],
    },
    privateSide: {
      title: "Privada",
      points: [
        "Pensión variable por especialidad y región",
        "Más modalidades de ingreso y tutoría",
        "Permite postular a la carrera magisterial",
      ],
    },
    tip: "Si te interesa enseñar, verifica que la EESP tenga licenciamiento vigente del MINEDU antes de matricularte.",
    verifyLabel: "EESP MINEDU",
    verifyHref: "https://www.minedu.gob.pe/superiorpedagogica/instituciones/",
    sampleIds: ["C23", "C13", "C24"],
    catalogLabel: () => "Ver Sociales y Educación",
    catalogPreset: { area: "Sociales y comunicación" },
  },
};

const SCHOLARSHIP_ITEMS = [
  {
    title: "Beca 18 (PRONABEC)",
    tag: "Integral",
    detail:
      "Cubre pensión o matrícula, materiales y manutención en instituciones licenciadas según rendimiento y clasificación SISFOH.",
  },
  {
    title: "Beca Permanencia",
    tag: "Estatales",
    detail:
      "Apoya con alimentación, movilidad y materiales a estudiantes con buen rendimiento que ya estudian en universidad pública.",
  },
  {
    title: "Mérito y becas internas",
    tag: "Rendimiento",
    detail:
      "Tercio superior, primeros puestos o deportes calificados facilitan ingreso preferente o descuentos en pensiones.",
  },
] as const;

export function HomeStudentCoursesPanel({
  catalogItems,
  onStartExploration,
  onInspectCareer,
  onOpenCatalogPreset,
  onOpenExplorer,
}: HomeStudentCoursesPanelProps) {
  const reduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<GuideTabId>("universidad");

  const stats = useMemo(() => {
    const uni = catalogItems.filter(
      ({ career }) => career.tipo === "Carrera universitaria"
    );
    const tech = catalogItems.filter(
      ({ career }) => career.tipo === "Programa técnico"
    );
    const publicTotal = catalogItems.filter(
      ({ career }) => career.pension_mensual_min_soles_ref === 0
    ).length;
    const publicUni = uni.filter(
      ({ career }) => career.pension_mensual_min_soles_ref === 0
    ).length;
    const publicTech = tech.filter(
      ({ career }) => career.pension_mensual_min_soles_ref === 0
    ).length;

    return {
      total: catalogItems.length,
      uniCount: uni.length,
      techCount: tech.length,
      publicTotal,
      publicUni,
      publicTech,
    };
  }, [catalogItems]);

  const activePath = activeTab === "becas" ? null : PATH_DETAILS[activeTab];

  const sampleCareers = useMemo(() => {
    if (!activePath) return [];
    const byId = new Map<string, CatalogExplorerItem>(
      catalogItems.map((it) => [it.career.id, it])
    );
    return activePath.sampleIds
      .map((id) => byId.get(id))
      .filter((it): it is CatalogExplorerItem => Boolean(it));
  }, [activePath, catalogItems]);

  const kpi = useMemo(() => {
    if (activeTab === "universidad") {
      return {
        col1Label: "Carreras en Rumbo",
        col1Value: `${stats.uniCount}`,
        col1Suffix: `de ${stats.total}`,
        col2Label: "Duración y grado",
        col2Main: "5 a 7 años",
        col2Sub: "Bachiller y título",
        col3Label: "Licenciamiento",
        col3Main: "SUNEDU",
        col3Sub: `${stats.publicUni} con opción estatal`,
        catalogCount: stats.uniCount,
      };
    }
    if (activeTab === "instituto") {
      return {
        col1Label: "Carreras en Rumbo",
        col1Value: `${stats.techCount}`,
        col1Suffix: `de ${stats.total}`,
        col2Label: "Duración y grado",
        col2Main: "3 a 4 años",
        col2Sub: "Profesional técnico",
        col3Label: "Licenciamiento",
        col3Main: "MINEDU",
        col3Sub: `${stats.publicTech} con opción estatal`,
        catalogCount: stats.techCount,
      };
    }
    if (activeTab === "pedagogico") {
      return {
        col1Label: "Referencia en Rumbo",
        col1Value: "Educación",
        col1Suffix: "",
        col2Label: "Duración y grado",
        col2Main: "5 años",
        col2Sub: "Lic. en Educación",
        col3Label: "Licenciamiento",
        col3Main: "MINEDU",
        col3Sub: "Práctica en aula",
        catalogCount: 4,
      };
    }
    return {
      col1Label: "Con opción estatal",
      col1Value: `${stats.publicTotal}`,
      col1Suffix: `de ${stats.total}`,
      col2Label: "Beca integral",
      col2Main: "Beca 18",
      col2Sub: "Requiere SISFOH",
      col3Label: "Apoyo estatal",
      col3Main: "Permanencia",
      col3Sub: "Gastos de estudio",
      catalogCount: stats.publicTotal,
    };
  }, [activeTab, stats]);

  function handleOpenCatalog() {
    if (activePath && onOpenCatalogPreset) {
      onOpenCatalogPreset(activePath.catalogPreset);
      return;
    }
    if (activeTab === "becas" && onOpenCatalogPreset) {
      onOpenCatalogPreset({ type: "publica" });
      return;
    }
    onOpenExplorer();
  }

  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F5B79F] bg-[#FFF1EB] px-3 py-1 text-xs font-extrabold text-[#9A2F0C]">
            <GraduationCap className="h-3.5 w-3.5 text-[#D94B1E]" aria-hidden="true" />
            <span>Para estudiantes · Caminos, carreras y becas</span>
          </span>
          <span className="text-xs font-semibold text-[#71717A]">
            Guía rápida en Perú
          </span>
        </div>

        <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#0E1117] sm:text-3xl">
          Qué significa cada camino y qué carreras existen
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#4E5563]">
          Compara universidad, instituto técnico y pedagógico, revisa ejemplos reales del catálogo y conoce las principales becas disponibles.
        </p>

        {/* 1. Selector en 1 sola fila en desktop (2x2 limpio en móvil, sin huérfanos) */}
        <div className="mt-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#B83B12]">
            1. Elige un camino o beca para explorar
          </p>
          <div
            role="tablist"
            aria-label="Caminos educativos y becas en Perú"
            className="mt-2 grid grid-cols-2 gap-1.5 sm:flex sm:flex-nowrap sm:gap-2"
          >
            {TABS.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-2 text-xs font-bold transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 sm:px-3.5 ${
                    active
                      ? "border-[#D94B1E] bg-[#D94B1E] text-white shadow-sm"
                      : "border-[#D4D4D8] bg-white text-[#4E5563] hover:border-[#D94B1E] hover:text-[#9A2F0C]"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      active ? "text-white" : "text-[#D94B1E]"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Franja resumen 3 columnas alineada con el estilo del panel familiar */}
        <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-[#D94B1E]/25 bg-white p-4 sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold text-[#71717A]">
              {kpi.col1Label}
            </p>
            <p className="font-data mt-1 text-2xl font-extrabold text-[#D94B1E]">
              {kpi.col1Value}{" "}
              {kpi.col1Suffix && (
                <span className="text-sm font-bold text-[#4E5563]">
                  {kpi.col1Suffix}
                </span>
              )}
            </p>
          </div>

          <div className="border-t border-[#F4F4F5] pt-2.5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
            <p className="text-xs font-semibold text-[#71717A]">
              {kpi.col2Label}
            </p>
            <p className="mt-1 text-sm font-extrabold text-[#0E1117]">
              {kpi.col2Main}
            </p>
            <p className="text-xs text-[#4E5563]">{kpi.col2Sub}</p>
          </div>

          <div className="border-t border-[#F4F4F5] pt-2.5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
            <p className="text-xs font-semibold text-[#71717A]">
              {kpi.col3Label}
            </p>
            <p className="mt-1 text-sm font-extrabold text-[#0E1117]">
              {kpi.col3Main}
            </p>
            <p className="text-xs text-[#4E5563]">{kpi.col3Sub}</p>
          </div>
        </div>

        {/* 2. Detalle en contenedor terracota suave cohesionado */}
        <div className="mt-4 rounded-2xl border border-[#D94B1E]/25 bg-[#FFF1EB]/75 p-4">
          <AnimatePresence mode="wait">
            {activePath ? (
              <motion.div
                key={activeTab}
                initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
                className="space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#9A2F0C]">
                    2. {activePath.title}
                  </p>
                  <a
                    href={activePath.verifyHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#B83B12] underline decoration-[#F5B79F] underline-offset-2 hover:text-[#0E1117]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[#D94B1E]" aria-hidden="true" />
                    <span>{activePath.verifyLabel}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#D94B1E]/20 bg-white p-3.5">
                    <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#9A2F0C]">
                      <Landmark className="h-3.5 w-3.5 text-[#D94B1E]" aria-hidden="true" />
                      <span>{activePath.publicSide.title}</span>
                    </p>
                    <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[#4E5563]">
                      {activePath.publicSide.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D94B1E]"
                          />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[#D94B1E]/20 bg-white p-3.5">
                    <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#9A2F0C]">
                      <Building2 className="h-3.5 w-3.5 text-[#D94B1E]" aria-hidden="true" />
                      <span>{activePath.privateSide.title}</span>
                    </p>
                    <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[#4E5563]">
                      {activePath.privateSide.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9A2F0C]"
                          />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {sampleCareers.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="mr-1 text-xs font-bold text-[#9A2F0C]">
                      {activeTab === "pedagogico"
                        ? "Afines en Rumbo:"
                        : "Ejemplos en Rumbo:"}
                    </span>
                    {sampleCareers.map((item) => (
                      <button
                        key={item.career.id}
                        type="button"
                        onClick={() => onInspectCareer?.(item)}
                        className="cursor-pointer rounded-full border border-[#F5B79F] bg-white px-2.5 py-1 text-xs font-semibold text-[#14181F] transition-colors hover:border-[#D94B1E] hover:text-[#9A2F0C]"
                      >
                        {item.career.nombre}
                      </button>
                    ))}
                  </div>
                )}

                <p className="text-xs leading-relaxed text-[#4E5563]">
                  <strong className="text-[#9A2F0C]">Clave:</strong>{" "}
                  {activePath.tip}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="becas"
                initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
                className="space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#9A2F0C]">
                    2. Principales becas y apoyos en Perú
                  </p>
                  <a
                    href="https://www.pronabec.gob.pe/beca-18/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#B83B12] underline decoration-[#F5B79F] underline-offset-2 hover:text-[#0E1117]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[#D94B1E]" aria-hidden="true" />
                    <span>PRONABEC · Beca 18</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>

                <div className="space-y-2">
                  {SCHOLARSHIP_ITEMS.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-xl border border-[#D94B1E]/20 bg-white px-3.5 py-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-[#0E1117] sm:text-sm">
                          {item.title}
                        </p>
                        <span className="rounded-full bg-[#FFF1EB] px-2.5 py-0.5 text-xs font-bold text-[#9A2F0C]">
                          {item.tag}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#4E5563]">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="text-xs leading-relaxed text-[#4E5563]">
                  <strong className="text-[#9A2F0C]">Consejo:</strong> tramita tu clasificación SISFOH con anticipación antes de postular a becas estatales.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#D94B1E]/18 pt-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onStartExploration}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#D94B1E] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-[background-color,transform] duration-150 hover:bg-[#B83B12] active:scale-[0.97] motion-reduce:active:scale-100"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Test vocacional</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleOpenCatalog}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D4D4D8] bg-white px-4 py-2.5 text-sm font-bold text-[#0E1117] transition-colors hover:border-[#D94B1E] hover:text-[#9A2F0C]"
          >
            <span>
              {activePath
                ? activePath.catalogLabel(kpi.catalogCount)
                : `Ver ${stats.publicTotal} con opción estatal`}
            </span>
          </button>
        </div>

        <p className="text-xs text-[#71717A]">
          Verifica siempre licenciamiento vigente antes de postular.
        </p>
      </div>
    </div>
  );
}
