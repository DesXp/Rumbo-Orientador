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
import type { CatalogExplorerItem } from "@/types/catalog";
import type { AudienceMode } from "@/types/audience";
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
import { CrisisDerivationCard } from "@/features/results/CrisisDerivationCard";
import { RouteDetailDialog } from "@/features/results/RouteDetailDialog";
import { MethodologyDialog } from "@/features/results/MethodologyDialog";
import {
  RefineProfileDialog,
  type ProfileRefinePatch,
} from "@/features/results/RefineProfileDialog";
import { ExportableRoiSheet } from "@/features/results/ExportableRoiSheet";
import { ComplementaryCareersView } from "@/features/catalog/ComplementaryCareersView";
import { ResultsComparePanel } from "@/features/results/ResultsComparePanel";
import { ResultsFuturePanel } from "@/features/results/ResultsFuturePanel";
import { ResultsBentoOverview } from "@/features/results/ResultsBentoOverview";
import { PostGuidanceHub } from "@/features/results/PostGuidanceHub";
import { ResultsHeaderBanner } from "@/features/results/ResultsHeaderBanner";
import {
  AlivioPreocupacionCard,
  CalmModeResultsView,
  ResultsPrintSummary,
  ScctSelfEfficacyNotice,
} from "@/features/results/ResultsGuidanceBlocks";
import {
  ResultsWhatIfBar,
  orderRoutesWithWhatIf,
  type WhatIfBudget,
  type WhatIfPriority,
} from "@/features/results/ResultsWhatIfBar";
import { RiasecRadarChart, RoiTimelineChart } from "@/features/results/ResultsCharts";
import { RouteCard } from "@/features/results/RouteCard";
import { FamilySimulator } from "@/features/results/FamilySimulator";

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

  const featuredRoute = orderedRoutes[0];
  const secondaryRoutes = orderedRoutes.slice(1);

  return (
    <section aria-label="Panel de resultados vocacionales" className="space-y-6">
      {audience === "familia" && (
        <p className="rounded-xl border border-[#E2DBD0] bg-[#FDFBF7] px-4 py-3 text-sm leading-relaxed text-[#4E5563]">
          <span className="font-bold text-[#0E1117]">Recorrido en familia.</span>{" "}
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
            <div className="space-y-5">
              {featuredRoute && (
                <RouteCard
                  ruta={featuredRoute.ruta}
                  index={0}
                  featured
                  whatIfBadge={featuredRoute.badge}
                  isHighlighted={featuredRoute.isHighlighted}
                  challengeCompleted={
                    Boolean(passport.routes[featuredRoute.ruta.carreraId]?.milestones.simulador) ||
                    triedChallengeIds.includes(featuredRoute.ruta.carreraId)
                  }
                  onViewRoute={handleOpenRoute}
                  onTryChallenge={handleTryRouteChallenge}
                />
              )}
              <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2">
                {secondaryRoutes.map(({ ruta, badge, isHighlighted }, idx) => (
                  <div key={ruta.carreraId} className="flex min-w-0">
                    <RouteCard
                      ruta={ruta}
                      index={idx + 1}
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
            </div>
          }
          onShowAllTools={() => setShowFullToolsInCalm(true)}
          onOpenMethodology={() => setMethodologyOpen(true)}
        />
      ) : (
        <div className="space-y-6">
          {/* Barra horizontal editorial sticky (libera las 12 columnas completas) */}
          <div className="no-print sticky top-[68px] z-20 -mx-1 border-b border-[#E2DBD0] bg-[#F6F3EC]/92 px-1 py-2.5 backdrop-blur-md">
            <div
              role="tablist"
              aria-label="Secciones de tus resultados"
              className="flex gap-2 overflow-x-auto no-scrollbar"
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
                      if (e.key === "ArrowRight" || e.key === "ArrowDown")
                        nextIdx = (idx + 1) % navItems.length;
                      else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
                        nextIdx = (idx - 1 + navItems.length) % navItems.length;
                      else if (e.key === "Home") nextIdx = 0;
                      else if (e.key === "End") nextIdx = navItems.length - 1;
                      if (nextIdx >= 0) {
                        e.preventDefault();
                        const nextItem = navItems[nextIdx];
                        setActiveSection(nextItem.id);
                        document.getElementById(`results-tab-${nextItem.id}`)?.focus();
                      }
                    }}
                    className={`relative flex min-h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                      active
                        ? "text-[#FDFBF7]"
                        : "border border-[#E2DBD0] bg-[#FDFBF7] text-[#4E5563] hover:border-[#0E1117]/40 hover:text-[#0E1117]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="results-section-pill"
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 380, damping: 32 }
                        }
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-[#0E1117]"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                    {item.badge && (
                      <span
                        className={`font-data relative z-10 rounded-full px-2 py-0.5 text-xs font-bold ${
                          active
                            ? "bg-white/20 text-[#FDFBF7]"
                            : "bg-[#EFEAE0] text-[#0E1117]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              id={`results-panel-${activeSection}`}
              role="tabpanel"
              aria-labelledby={`results-tab-${activeSection}`}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            >
              {/* SECCIÓN 1: BENTO EJECUTIVO + PLAN A/B/C ASIMÉTRICO */}
              {activeSection === "caminos" && (
                <div className="space-y-6">
                  <ResultsBentoOverview
                    result={result}
                    onJumpToFamily={handleJumpToFamily}
                  />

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

                  <div className="space-y-5">
                    {featuredRoute && (
                      <RouteCard
                        ruta={featuredRoute.ruta}
                        index={0}
                        featured
                        whatIfBadge={featuredRoute.badge}
                        isHighlighted={featuredRoute.isHighlighted}
                        challengeCompleted={
                          Boolean(
                            passport.routes[featuredRoute.ruta.carreraId]?.milestones
                              .simulador
                          ) || triedChallengeIds.includes(featuredRoute.ruta.carreraId)
                        }
                        onViewRoute={handleOpenRoute}
                        onTryChallenge={handleTryRouteChallenge}
                      />
                    )}

                    <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2">
                      {secondaryRoutes.map(({ ruta, badge, isHighlighted }, idx) => (
                        <div key={ruta.carreraId} className="flex min-w-0">
                          <RouteCard
                            ruta={ruta}
                            index={idx + 1}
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
                  </div>

                  <ScctSelfEfficacyNotice
                    axes={result.resumenPerfil.autoeficaciaBajaConInteres ?? []}
                  />

                  {result.alivioPreocupacion && (
                    <AlivioPreocupacionCard alivio={result.alivioPreocupacion} />
                  )}

                  {result.resumenPerfil.ejesDominantes.length > 0 && (
                    <details className="rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] p-4 sm:p-5">
                      <summary className="cursor-pointer text-sm font-extrabold text-[#0E1117]">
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
                    <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2DBD0] bg-[#EFEAE0] px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src="/images/noto/green-heart.webp"
                          alt="Apoyo familiar respetuoso"
                          className="h-7 w-7 shrink-0 object-contain"
                        />
                        <p className="text-sm font-bold text-[#0E1117] sm:text-base">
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
                      <details className="rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] p-4 sm:p-5">
                        <summary className="cursor-pointer text-sm font-extrabold text-[#0E1117]">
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

              {activeSection === "futuro" && (
                <ResultsFuturePanel
                  rutas={result.rutas}
                  onOpenRoute={handleOpenRoute}
                />
              )}

              {activeSection === "comparar" && (
                <ResultsComparePanel rutas={result.rutas} />
              )}

              {activeSection === "familia" && (
                <div className="space-y-6">
                  <RoiTimelineChart rutas={result.rutas} />

                  <FamilySimulator
                    result={result}
                    catalogItems={catalogItems}
                    budgetOptions={familyBudgetOptions}
                    onChangeBudgetOptions={setFamilyBudgetOptions}
                  />

                  <div className="no-print rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <FileSpreadsheet className="h-5 w-5 text-[#0E1117]" aria-hidden="true" />
                        <div>
                          <p className="text-sm font-extrabold text-[#0E1117]">
                            Inversión vs. ingresos estimados en soles
                          </p>
                          <p className="text-xs text-[#4E5563]">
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
                      <div className="mt-5 border-t border-[#E2DBD0] pt-5">
                        <ExportableRoiSheet
                          rutas={result.rutas}
                          budgetOptions={familyBudgetOptions}
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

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

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2DBD0] pt-6">
            <p className="max-w-2xl text-xs leading-relaxed text-[#4E5563] sm:text-sm">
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
      )}

      <ResultsPrintSummary result={result} activeSection={activeSection} passport={passport} />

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
