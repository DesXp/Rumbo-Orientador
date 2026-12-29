"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Compass,
  FileSpreadsheet,
  Scale,
  TrendingUp,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import type { OrientarInput, OrientarResponse, RutaRecomendada } from "@/lib/schemas";
import type { CatalogExplorerItem } from "./CareerExplorerPanel";
import type { AudienceMode } from "./LandingHero";
import { getDefaultFamilyBudgetOptions, type FamilyBudgetOptions } from "@/lib/family-budget";
import { buildWhatsappShareUrl, downloadHtmlReport } from "@/lib/report-export";
import { readLocalWithTtl } from "@/lib/local-storage-ttl";
import {
  createEmptyPassport,
  readExplorationPassport,
  recordSimulationInPassport,
  summarizePassportProgress,
  writeExplorationPassport,
  type ExplorationPassport,
} from "@/lib/exploration-passport";
import { Button } from "@/components/ui/button";
import { CrisisDerivationCard } from "@/components/rumbo/CrisisDerivationCard";
import { RouteDetailDialog } from "@/components/rumbo/RouteDetailDialog";
import { MethodologyDialog } from "@/components/rumbo/MethodologyDialog";
import {
  RefineProfileDialog,
  type ProfileRefinePatch,
} from "@/components/rumbo/RefineProfileDialog";
import { ExportableRoiSheet } from "@/components/rumbo/ExportableRoiSheet";
import { ComplementaryCareersView } from "@/components/rumbo/ComplementaryCareersView";
import { ResultsComparePanel } from "@/components/rumbo/ResultsComparePanel";
import { ResultsFuturePanel } from "@/components/rumbo/ResultsFuturePanel";
import { PostGuidanceHub } from "@/components/rumbo/PostGuidanceHub";
import { ResultsHeaderBanner } from "@/components/rumbo/ResultsHeaderBanner";
import {
  AlivioPreocupacionCard,
  CalmModeResultsView,
  ResultsPrintSummary,
  ScctSelfEfficacyNotice,
} from "@/components/rumbo/ResultsGuidanceBlocks";
import { ResultsWhatIfBar, orderRoutesWithWhatIf, type WhatIfBudget, type WhatIfPriority } from "@/components/rumbo/ResultsWhatIfBar";
import { RiasecRadarChart, RoiTimelineChart } from "@/components/rumbo/ResultsCharts";
import { RouteCard } from "./RouteCard";
import { FamilySimulator } from "./FamilySimulator";

interface ResultsViewProps {
  result: OrientarResponse;
  lastInput?: OrientarInput | null;
  isRefining?: boolean;
  audience?: AudienceMode;
  catalogItems?: CatalogExplorerItem[];
  defaultTab?: "familia" | "alivio";
  familyJumpSignal?: number;
  onExportJson?: () => void;
  onRefineGuidance?: (patch: ProfileRefinePatch) => void;
  onRestart: () => void;
}

type ResultSection = "caminos" | "futuro" | "comparar" | "familia" | "plan";

export function ResultsView({
  result,
  lastInput = null,
  isRefining = false,
  audience = "estudiante",
  catalogItems,
  defaultTab,
  familyJumpSignal = 0,
  onExportJson,
  onRefineGuidance,
  onRestart,
}: ResultsViewProps) {
  const reduceMotion = useReducedMotion();
  const [activeSection, setActiveSection] = useState<ResultSection>("caminos");
  const [showFullToolsInCalm, setShowFullToolsInCalm] = useState<boolean>(false);
  const [showRoiSheet, setShowRoiSheet] = useState<boolean>(false);
  const [selectedRoute, setSelectedRoute] = useState<RutaRecomendada | null>(null);
  const [detailFocus, setDetailFocus] = useState<"overview" | "challenge">("overview");
  const [methodologyOpen, setMethodologyOpen] = useState<boolean>(false);
  const [refineOpen, setRefineOpen] = useState<boolean>(false);
  const [triedChallengeIds, setTriedChallengeIds] = useState<string[]>([]);
  const [passport, setPassport] = useState<ExplorationPassport>(() =>
    createEmptyPassport(result.rutas)
  );
  const [savedLocally, setSavedLocally] = useState<boolean>(false);
  const [whatIfBudget, setWhatIfBudget] = useState<WhatIfBudget>("original");
  const [whatIfPriority, setWhatIfPriority] = useState<WhatIfPriority>("equilibrado");
  const [familyBudgetOptions, setFamilyBudgetOptions] = useState<FamilyBudgetOptions>(() =>
    getDefaultFamilyBudgetOptions(
      result.resumenPerfil.ciudad,
      result.resumenPerfil.presupuestoMensual,
      result.resumenPerfil.presupuestoConfirmado
    )
  );

  const isCalmMode = result.estado === "modo_calma";
  const calmMinimalActive = isCalmMode && !showFullToolsInCalm;

  function updatePassport(next: ExplorationPassport) {
    setPassport(next);
    writeExplorationPassport(next);
  }

  function handleSaveLocalProfile() {
    if (onExportJson) {
      onExportJson();
      setSavedLocally(true);
      return;
    }
    toast.error("No se pudo exportar tu avance en este momento.");
  }

  function handleShareWhatsapp() {
    window.open(buildWhatsappShareUrl(result), "_blank", "noopener,noreferrer");
  }

  function handleDownloadHtml() {
    downloadHtmlReport(result, passport);
    toast.success("Reporte HTML descargado (se abre sin internet en celular o PC).");
  }

  useEffect(() => {
    if (defaultTab === "familia") {
      setActiveSection("familia");
    } else if (defaultTab === "alivio") {
      setActiveSection("caminos");
    }
  }, [defaultTab]);

  useEffect(() => {
    if (familyJumpSignal > 0) {
      setActiveSection("familia");
    }
  }, [familyJumpSignal]);

  useEffect(() => {
    const tried = readLocalWithTtl<string[]>("rumbo_tried_challenges_v1");
    if (Array.isArray(tried)) {
      setTriedChallengeIds(tried.filter((id): id is string => typeof id === "string"));
    }
  }, []);

  useEffect(() => {
    setPassport(readExplorationPassport(result.rutas));
  }, [result.rutas]);

  function handleOpenRoute(ruta: RutaRecomendada) {
    setDetailFocus("overview");
    setSelectedRoute(ruta);
  }

  function handleTryRouteChallenge(ruta: RutaRecomendada) {
    setDetailFocus("challenge");
    setSelectedRoute(ruta);
  }

  const passportSummary = summarizePassportProgress(passport, result.rutas);
  const orderedRoutes = orderRoutesWithWhatIf(
    result.rutas,
    whatIfBudget,
    whatIfPriority,
    result.resumenPerfil.presupuestoMensual
  );

  function handleJumpToFamily() {
    setActiveSection("familia");
  }

  if (result.estado === "crisis_derivacion" && result.crisisCard) {
    return (
      <CrisisDerivationCard
        crisisCard={result.crisisCard}
        onRestart={onRestart}
      />
    );
  }

  const navItems: {
    id: ResultSection;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }[] = [
    {
      id: "caminos",
      label: "Tus 3 caminos",
      icon: <Compass className="h-4 w-4" aria-hidden="true" />,
      badge: "3",
    },
    {
      id: "futuro",
      label: "Futuro 2030",
      icon: <TrendingUp className="h-4 w-4" aria-hidden="true" />,
      badge: "2030",
    },
    {
      id: "comparar",
      label: "Comparar",
      icon: <Scale className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: "familia",
      label: "Modo Familia",
      icon: <Users className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: "plan",
      label: "Mi plan 7 días",
      icon: <CheckCircle2 className="h-4 w-4" aria-hidden="true" />,
      badge: `${passportSummary.completedMilestones}/${passportSummary.totalMilestones}`,
    },
  ];

  return (
    <section aria-label="Panel de resultados vocacionales" className="space-y-8">
      {audience === "familia" && (
        <p className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm leading-relaxed text-[#334155]">
          <span className="font-bold text-[#0B1B3A]">Recorrido en familia.</span>{" "}
          Estas rutas parten de las respuestas del estudiante; úsenlas para conversar y explorar opciones juntos.
        </p>
      )}
      <ResultsHeaderBanner
        result={result}
        savedLocally={savedLocally}
        onShareWhatsapp={handleShareWhatsapp}
        onDownloadHtml={handleDownloadHtml}
        onPrintPdf={() => window.print()}
        onSaveLocalProfile={handleSaveLocalProfile}
        onOpenRefine={
          onRefineGuidance && lastInput ? () => setRefineOpen(true) : undefined
        }
        onRestart={onRestart}
      />

      {calmMinimalActive ? (
        <CalmModeResultsView
          result={result}
          routesGrid={
            <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
              {orderedRoutes.map(({ ruta, badge, isHighlighted }, idx) => (
                <div key={ruta.carreraId} className="flex min-w-0">
                  <RouteCard
                    ruta={ruta}
                    index={idx}
                    whatIfBadge={badge}
                    isHighlighted={isHighlighted}
                    challengeCompleted={
                      Boolean(passport.routes[ruta.carreraId]?.milestones.simulador) ||
                      triedChallengeIds.includes(ruta.carreraId)
                    }
                    onViewRoute={handleOpenRoute}
                    onTryChallenge={handleTryRouteChallenge}
                  />
                </div>
              ))}
            </div>
          }
          onShowAllTools={() => setShowFullToolsInCalm(true)}
          onOpenMethodology={() => setMethodologyOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="no-print min-w-0 lg:col-span-3">
            <div
              role="tablist"
              aria-label="Secciones de tus resultados"
              className="flex gap-2 overflow-x-auto pb-1 lg:sticky lg:top-24 lg:flex-col lg:overflow-visible lg:rounded-2xl lg:border lg:border-[#E2E8F0] lg:bg-white lg:p-3 lg:shadow-xs"
            >
              {navItems.map((item, idx) => {
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    id={`results-tab-${item.id}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls={`results-panel-${item.id}`}
                    onClick={() => setActiveSection(item.id)}
                    onKeyDown={(e) => {
                      let nextIdx = -1;
                      if (e.key === "ArrowRight" || e.key === "ArrowDown") nextIdx = (idx + 1) % navItems.length;
                      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") nextIdx = (idx - 1 + navItems.length) % navItems.length;
                      else if (e.key === "Home") nextIdx = 0;
                      else if (e.key === "End") nextIdx = navItems.length - 1;
                      if (nextIdx >= 0) {
                        e.preventDefault();
                        const nextItem = navItems[nextIdx];
                        setActiveSection(nextItem.id);
                        document.getElementById(`results-tab-${nextItem.id}`)?.focus();
                      }
                    }}
                    className={`relative flex min-h-11 shrink-0 cursor-pointer items-center justify-between gap-2.5 overflow-hidden rounded-xl px-4 py-2.5 text-sm font-bold transition-colors lg:w-full ${
                      active
                        ? "text-white"
                        : "border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#EEF2F8] hover:text-[#0B1B3A] lg:border-transparent"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="results-section-pill"
                        transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-xl bg-[#0B1B3A] shadow-xs"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2.5">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                    {item.badge && (
                      <span
                        className={`relative z-10 rounded-full px-2 py-0.5 text-xs font-extrabold tabular-nums ${
                          active ? "bg-white/20 text-white" : "bg-[#F1F5F9] text-[#0B1B3A]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="min-w-0 space-y-8 lg:col-span-9">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                id={`results-panel-${activeSection}`}
                role="tabpanel"
                aria-labelledby={`results-tab-${activeSection}`}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.19, 1, 0.22, 1] }}
              >
                {/* SECCIÓN 1: TUS 3 CAMINOS */}
                {activeSection === "caminos" && (
                  <div className="space-y-6">
                    <ResultsWhatIfBar
                      rutas={result.rutas}
                      originalBudget={result.resumenPerfil.presupuestoMensual}
                      budgetConfirmed={result.resumenPerfil.presupuestoConfirmado}
                      budget={whatIfBudget}
                      priority={whatIfPriority}
                      onBudgetChange={setWhatIfBudget}
                      onPriorityChange={setWhatIfPriority}
                      onJumpToFamily={handleJumpToFamily}
                    />

                    <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
                      {orderedRoutes.map(({ ruta, badge, isHighlighted }, idx) => (
                        <motion.div
                          key={ruta.carreraId}
                          layout={!reduceMotion}
                          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : {
                                  layout: { type: "spring", stiffness: 320, damping: 28 },
                                  duration: 0.22,
                                  delay: idx * 0.08,
                                }
                          }
                          className="flex min-w-0"
                        >
                          <RouteCard
                            ruta={ruta}
                            index={idx}
                            whatIfBadge={badge}
                            isHighlighted={isHighlighted}
                            challengeCompleted={
                              Boolean(passport.routes[ruta.carreraId]?.milestones.simulador) ||
                              triedChallengeIds.includes(ruta.carreraId)
                            }
                            onViewRoute={handleOpenRoute}
                            onTryChallenge={handleTryRouteChallenge}
                          />
                        </motion.div>
                      ))}
                    </div>

                    <ScctSelfEfficacyNotice
                      axes={result.resumenPerfil.autoeficaciaBajaConInteres ?? []}
                    />

                    {result.alivioPreocupacion && (
                      <AlivioPreocupacionCard alivio={result.alivioPreocupacion} />
                    )}

                    {result.resumenPerfil.ejesDominantes.length > 0 && (
                      <details className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
                        <summary className="cursor-pointer text-sm font-extrabold text-[#0B1B3A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1B3A]">
                          Ver perfil visual de tus intereses
                        </summary>
                        <div className="mt-4">
                          <RiasecRadarChart
                            ejesDominantes={result.resumenPerfil.ejesDominantes}
                            brechaExposicion={result.resumenPerfil.brechaExposicion}
                          />
                        </div>
                      </details>
                    )}

                    {result.resumenPerfil.senialVocacionPrestada && (
                      <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-[#EEF2F8] px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src="/images/noto/green-heart.webp"
                            alt="Apoyo familiar respetuoso"
                            className="h-7 w-7 shrink-0 object-contain"
                          />
                          <p className="text-sm font-bold text-[#0B1B3A] sm:text-base">
                            ¿Quieres conversarlo en casa? Mira el Modo Familia para revisar datos juntos con calma.
                          </p>
                        </div>
                        <Button variant="secondary" size="sm" onClick={handleJumpToFamily}>
                          <span>Ir a Modo Familia</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    )}

                    {result.alternativasComplementarias &&
                      result.alternativasComplementarias.length > 0 && (
                        <details className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
                          <summary className="cursor-pointer text-sm font-extrabold text-[#0B1B3A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1B3A]">
                            Ver carreras afines adicionales
                          </summary>
                          <div className="mt-4">
                            <ComplementaryCareersView
                              items={result.alternativasComplementarias as never}
                            />
                          </div>
                        </details>
                      )}
                  </div>
                )}

                {/* SECCIÓN 2: FUTURO 2030 */}
                {activeSection === "futuro" && (
                  <ResultsFuturePanel
                    rutas={result.rutas}
                    onOpenRoute={handleOpenRoute}
                  />
                )}

                {/* SECCIÓN 3: COMPARAR */}
                {activeSection === "comparar" && (
                  <ResultsComparePanel rutas={result.rutas} />
                )}

                {/* SECCIÓN 4: MODO FAMILIA Y COSTOS */}
                {activeSection === "familia" && (
                  <div className="space-y-6">
                    <RoiTimelineChart rutas={result.rutas} />

                    <FamilySimulator
                      result={result}
                      catalogItems={catalogItems}
                      budgetOptions={familyBudgetOptions}
                      onChangeBudgetOptions={setFamilyBudgetOptions}
                    />

                    <div className="no-print rounded-2xl border border-[#E2E8F0] bg-white p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <FileSpreadsheet className="h-5 w-5 text-[#0B1B3A]" aria-hidden="true" />
                          <div>
                            <p className="text-sm font-extrabold text-[#0B1B3A]">
                              Inversión vs. ingresos estimados en soles
                            </p>
                            <p className="text-xs text-[#475569]">
                              Compara años de estudio vs. años generando ingresos.
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowRoiSheet((v) => !v)}
                        >
                          {showRoiSheet ? "Ocultar comparativa" : "Ver comparativa en soles"}
                        </Button>
                      </div>

                      {showRoiSheet && (
                        <div className="mt-5 border-t border-[#E2E8F0] pt-5">
                          <ExportableRoiSheet
                            rutas={result.rutas}
                            budgetOptions={familyBudgetOptions}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* SECCIÓN 5: MI PLAN DE 7 DÍAS Y RECURSOS */}
                {activeSection === "plan" && (
                  <PostGuidanceHub
                    result={result}
                    passport={passport}
                    onUpdatePassport={updatePassport}
                    onPlaySimulator={handleTryRouteChallenge}
                    onPrintForTutor={() => window.print()}
                    onDownloadSummaryHtml={handleDownloadHtml}
                  />
                )}
              </motion.div>
            </AnimatePresence>

            {/* Pie transparente de ética y metodología */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] pt-6">
              <p className="max-w-2xl text-xs leading-relaxed text-[#475569] sm:text-sm">
                {result.avisoEtico}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setMethodologyOpen(true)}
                className="shrink-0"
              >
                <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                <span>Metodología y fuentes</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      <ResultsPrintSummary result={result} activeSection={activeSection} passport={passport} />

      {/* Dialog enfocado de "Ver ruta" */}
      <RouteDetailDialog
        ruta={selectedRoute}
        open={Boolean(selectedRoute)}
        initialFocus={detailFocus}
        onOpenChange={(open) => {
          if (!open) setSelectedRoute(null);
        }}
        onChallengeTried={(carreraId, outcome) => {
          setTriedChallengeIds((prev) =>
            prev.includes(carreraId) ? prev : [...prev, carreraId]
          );
          if (outcome) {
            updatePassport(recordSimulationInPassport(passport, outcome));
          }
          toast.success("¡Tarde simulada registrada en tu pasaporte de exploración!");
        }}
      />

      {/* Dialog de Metodología Científica y Alcance Exploratorio */}
      <MethodologyDialog open={methodologyOpen} onOpenChange={setMethodologyOpen} />

      {/* Afinamiento opcional con notas MINEDU y valores */}
      {onRefineGuidance && lastInput && (
        <RefineProfileDialog
          open={refineOpen}
          onOpenChange={setRefineOpen}
          initialInput={lastInput}
          isLoading={isRefining}
          onApply={onRefineGuidance}
        />
      )}
    </section>
  );
}
