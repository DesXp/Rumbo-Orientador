"use client";

import React from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Calculator,
  CheckCircle2,
  Compass,
  GraduationCap,
  Search,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { HeroVisualShowcase } from "@/features/landing/HeroVisualShowcase";
import { RumboAtmosphere } from "@/features/shared/RumboAtmosphere";
import { SectorShowcaseRail } from "@/features/landing/SectorShowcaseRail";
import { HomeValueShowcase } from "@/features/landing/HomeValueShowcase";
import { LandingFaqCompact } from "@/features/landing/LandingFaqCompact";
import type { CatalogExplorerItem } from "@/types/catalog";
import type { AudienceMode } from "@/types/audience";
export type { AudienceMode } from "@/types/audience";
import type { FamilyCatalogPreset } from "@/features/family/LandingFamilySection";
import { useStudentMemory } from "@/hooks/useStudentMemory";
import { useCareerComparator } from "@/hooks/useCareerComparator";

const CatalogCareerDetail = dynamic(
  () =>
    import("@/features/catalog/CatalogCareerDetail").then(
      (mod) => mod.CatalogCareerDetail
    ),
  { ssr: false }
);

interface LandingHeroProps {
  audience: AudienceMode;
  isAgentOpen?: boolean;
  onAudienceChange: (mode: AudienceMode) => void;
  catalogItems: CatalogExplorerItem[];
  totalCareers: number;
  publicCareersCount: number;
  onStartExploration: () => void;
  onOpenExplorer: () => void;
  onOpenCatalogCareer?: (careerId: string) => void;
  onOpenCatalogPreset?: (preset: FamilyCatalogPreset) => void;
  onOpenFamilies: () => void;
  onOpenChat: () => void;
}

export function LandingHero({
  audience,
  isAgentOpen = false,
  onAudienceChange,
  catalogItems,
  totalCareers,
  publicCareersCount,
  onStartExploration,
  onOpenExplorer,
  onOpenCatalogPreset,
  onOpenFamilies,
  onOpenChat,
}: LandingHeroProps) {
  const reduceMotion = useReducedMotion();
  const isStudent = audience === "estudiante";

  const { recordExploredCareer } = useStudentMemory();
  const { detailItem, setDetailItem, openDetail, compareIds, toggleCompare } =
    useCareerComparator(catalogItems, recordExploredCareer);

  return (
    <div className="no-print bg-white text-[#14181F]">
      {/* 1. HERO OBSIDIAN INK + TOPOGRAFÍA CARTOGRÁFICA */}
      <section
        id="inicio"
        aria-label="Inicio de Rumbo Perú"
        className="relative scroll-mt-24 overflow-hidden bg-[#0E1117] text-white"
      >
        <RumboAtmosphere variant="obsidian" />

        <div
          className={`relative z-10 mx-auto grid w-full grid-cols-1 items-center gap-10 px-4 pt-10 pb-14 sm:px-6 sm:pt-14 sm:pb-18 lg:px-10 xl:px-14 ${
            isAgentOpen
              ? "min-[1400px]:grid-cols-12 min-[1400px]:gap-14"
              : "lg:grid-cols-12 lg:gap-14"
          }`}
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
            className={isAgentOpen ? "min-[1400px]:col-span-7" : "lg:col-span-7"}
          >
            <div
              role="tablist"
              aria-label="Elige tu perfil"
              className="inline-flex rounded-full border border-white/15 bg-white/8 p-1 backdrop-blur-md"
            >
              {(
                [
                  {
                    id: "estudiante" as const,
                    label: "Estudiante",
                    Icon: GraduationCap,
                  },
                  {
                    id: "familia" as const,
                    label: "Padre, madre o tutor",
                    Icon: Users,
                  },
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
                    className={`relative inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold transition-colors ${
                      active ? "text-[#0E1117]" : "text-[#D4D4D8] hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hero-audience-pill"
                        transition={{ type: "spring", stiffness: 430, damping: 34 }}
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

            <div className="mt-6 grid">
              <div
                aria-hidden="true"
                className="invisible pointer-events-none col-start-1 row-start-1 select-none"
              >
                <p className="max-w-3xl text-[36px] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-[50px] lg:text-[56px]">
                  Explora carreras reales en Perú con datos claros.
                </p>
                <p className="mt-5 max-w-2xl text-base leading-relaxed sm:text-lg">
                  Compara {totalCareers} carreras universitarias y técnicas de 3 años por sector, haz el Test vocacional o resuelve dudas con el Asistente IA.
                </p>
              </div>
              <div
                aria-hidden="true"
                className="invisible pointer-events-none col-start-1 row-start-1 select-none"
              >
                <p className="max-w-3xl text-[36px] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-[50px] lg:text-[56px]">
                  Acompaña su elección vocacional con costos en soles.
                </p>
                <p className="mt-5 max-w-2xl text-base leading-relaxed sm:text-lg">
                  Simula presupuesto mensual, revisa becas vigentes y compara instituciones estatales y privadas en Perú antes de tomar decisiones.
                </p>
              </div>

              <div className="col-start-1 row-start-1">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={audience}
                    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                  >
                    <h1 className="max-w-3xl text-[36px] font-extrabold leading-[1.05] tracking-[-0.03em] text-white sm:text-[50px] lg:text-[56px]">
                      {isStudent ? (
                        <>
                          Explora carreras reales en Perú{" "}
                          <span className="text-[#F28C63]">con datos claros.</span>
                        </>
                      ) : (
                        <>
                          Acompaña su elección vocacional{" "}
                          <span className="text-[#34D399]">con costos en soles.</span>
                        </>
                      )}
                    </h1>

                    <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#D4D4D8] sm:text-lg">
                      {isStudent
                        ? `Compara ${totalCareers} carreras universitarias y técnicas de 3 años por sector, haz el Test vocacional o resuelve dudas con el Asistente IA.`
                        : `Simula presupuesto mensual, revisa becas vigentes y compara instituciones estatales y privadas en Perú antes de tomar decisiones.`}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              {isStudent ? (
                <Button
                  variant="primary"
                  size="lg"
                  onClick={onStartExploration}
                  className="w-full sm:w-[270px]"
                >
                  <Compass className="h-5 w-5" aria-hidden="true" />
                  <span>Test vocacional</span>
                </Button>
              ) : (
                <Button
                  variant="success"
                  size="lg"
                  onClick={onOpenFamilies}
                  className="w-full border-[#065F46] bg-[#059669] text-white hover:bg-[#047857] sm:w-[270px]"
                >
                  <Calculator className="h-5 w-5" aria-hidden="true" />
                  <span>Simulador y guía familiar</span>
                </Button>
              )}

              <Button
                variant="outlineDark"
                size="lg"
                onClick={onOpenExplorer}
                className="w-full sm:w-auto"
              >
                <Search className="h-5 w-5" aria-hidden="true" />
                <span>Explorar catálogo</span>
              </Button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/12 pt-5 text-sm font-medium text-[#D4D4D8]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#8FE0B7]" aria-hidden="true" />
                Gratis y sin registro
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#8FE0B7]" aria-hidden="true" />
                {totalCareers} carreras en 8 sectores
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#8FE0B7]" aria-hidden="true" />
                {publicCareersCount} con opción estatal
              </span>
            </div>
          </motion.div>

          <HeroVisualShowcase
            audience={audience}
            isAgentOpen={isAgentOpen}
            totalCareers={totalCareers}
          />
        </div>
      </section>

      {/* 2. EXPLORADOR DESLIZANTE POR SECTORES */}
      <SectorShowcaseRail
        catalogItems={catalogItems}
        onInspectCareer={openDetail}
        onOpenCatalogPreset={onOpenCatalogPreset}
        onOpenExplorer={onOpenExplorer}
      />

      {/* 3. PANEL INTERACTIVO ADAPTADO AL PERFIL (Estudiante: modalidades / Familia: presupuesto y becas) + ASISTENTE IA */}
      <HomeValueShowcase
        audience={audience}
        catalogItems={catalogItems}
        onStartExploration={onStartExploration}
        onOpenFamilies={onOpenFamilies}
        onOpenChat={onOpenChat}
        onInspectCareer={openDetail}
        onOpenCatalogPreset={onOpenCatalogPreset}
        onOpenExplorer={onOpenExplorer}
      />

      {/* 4. PREGUNTAS FRECUENTES ENRIQUECIDAS */}
      <LandingFaqCompact />

      {/* VENTANA EMERGENTE DE FICHA DE CARRERA (sin salir de Inicio) */}
      <Dialog
        open={Boolean(detailItem)}
        onOpenChange={(open) => {
          if (!open) setDetailItem(null);
        }}
      >
        <DialogContent className="max-h-[94vh] w-full max-w-[860px] overflow-y-auto border-0 bg-transparent p-0 sm:w-[94vw] sm:max-w-[860px] sm:p-0">
          <DialogTitle className="sr-only">
            {detailItem?.career.nombre ?? "Detalle de carrera"}
          </DialogTitle>
          {detailItem && (
            <CatalogCareerDetail
              item={detailItem}
              isComparing={compareIds.includes(detailItem.career.id)}
              onToggleCompare={toggleCompare}
              onClose={() => setDetailItem(null)}
              onStartGuided={() => {
                setDetailItem(null);
                onStartExploration();
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
