"use client";

import React from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { OrientarInput, OrientarResponse } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { LandingHero } from "@/features/landing/LandingHero";
import type { AudienceMode } from "@/types/audience";
import type { FamilyCatalogPreset } from "@/features/family/LandingFamilySection";
import type { CatalogExplorerItem } from "@/types/catalog";
import type { ProfileRefinePatch } from "@/features/results/RefineProfileDialog";
import type { ViewMode } from "@/features/shell/SiteNavbar";

function ViewLoadingFrame() {
  return (
    <div
      aria-busy="true"
      className="mx-auto my-8 max-w-[1440px] animate-pulse space-y-4 rounded-[22px] border border-[#E4E4E7] bg-[#F4F4F5]/60 p-8"
    >
      <div className="h-5 w-44 rounded-full bg-[#E4E4E7]" />
      <div className="h-8 w-2/3 rounded-xl bg-[#E4E4E7]" />
      <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-3">
        <div className="h-32 rounded-2xl bg-white" />
        <div className="h-32 rounded-2xl bg-white" />
        <div className="h-32 rounded-2xl bg-white" />
      </div>
    </div>
  );
}

const LandingFamilySection = dynamic(
  () =>
    import("@/features/family/LandingFamilySection").then(
      (mod) => mod.LandingFamilySection
    ),
  { loading: ViewLoadingFrame }
);

const CareerExplorerPanel = dynamic(
  () =>
    import("@/features/catalog/CareerExplorerPanel").then((mod) => mod.CareerExplorerPanel),
  { loading: ViewLoadingFrame }
);

const ChatWorkspaceView = dynamic(
  () =>
    import("@/features/chat/ChatWorkspaceView").then((mod) => mod.ChatWorkspaceView),
  { loading: ViewLoadingFrame }
);

const GuidanceFlowContainer = dynamic(
  () =>
    import("@/features/guidance/GuidanceFlowContainer").then((mod) => mod.GuidanceFlowContainer),
  { loading: ViewLoadingFrame }
);

const LoadingChecklist = dynamic(
  () => import("@/features/guidance/LoadingChecklist").then((mod) => mod.LoadingChecklist),
  { loading: ViewLoadingFrame }
);

const ResultsDisplay = dynamic(
  () => import("@/features/results/ResultsDisplay").then((mod) => mod.ResultsDisplay),
  { loading: ViewLoadingFrame }
);

interface GuidanceCoordinatorProps {
  viewMode: ViewMode;
  audience: AudienceMode;
  familyJumpSignal?: number;
  familyBudgetCareerId?: string | null;
  onOpenFamilyBudget: (id: string) => void;
  isAgentOpen?: boolean;
  onAudienceChange: (mode: AudienceMode) => void;
  catalogItems: CatalogExplorerItem[];
  initialCatalogCareerId?: string | null;
  onClearInitialCatalogCareer?: () => void;
  initialCatalogPreset?: FamilyCatalogPreset | null;
  onClearInitialCatalogPreset?: () => void;
  initialChatCareerId?: string | null;
  onClearInitialChatCareer?: () => void;
  totalCareers: number;
  publicCareersCount: number;
  result: OrientarResponse | null;
  lastInput?: OrientarInput | null;
  isLoading: boolean;
  errorMsg: string | null;
  onClearError: () => void;
  onNavigate: (mode: ViewMode) => void;
  onOpenCatalogCareer?: (careerId: string) => void;
  onOpenCatalogPreset?: (preset: FamilyCatalogPreset) => void;
  onOpenFamilyChat?: () => void;
  onOpenResultsFamily?: () => void;
  onExportJson?: () => void;
  onRefineGuidance?: (patch: ProfileRefinePatch) => void;
  onSubmitGuidance: (payload: OrientarInput) => void;
}

export function GuidanceCoordinator({
  viewMode,
  audience,
  familyJumpSignal = 0,
  familyBudgetCareerId = null,
  onOpenFamilyBudget,
  isAgentOpen = false,
  onAudienceChange,
  catalogItems,
  initialCatalogCareerId = null,
  onClearInitialCatalogCareer,
  initialCatalogPreset = null,
  onClearInitialCatalogPreset,
  initialChatCareerId = null,
  onClearInitialChatCareer,
  totalCareers,
  publicCareersCount,
  result,
  lastInput = null,
  isLoading,
  errorMsg,
  onClearError,
  onNavigate,
  onOpenCatalogCareer,
  onOpenCatalogPreset,
  onOpenFamilyChat,
  onOpenResultsFamily,
  onExportJson,
  onRefineGuidance,
  onSubmitGuidance,
}: GuidanceCoordinatorProps) {
  const reduceMotion = useReducedMotion();
  const transitionProps = reduceMotion
    ? { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.08 } }
    : {
        initial: { opacity: 0, y: 6 },
        animate: { opacity: 1, y: 0, transition: { duration: 0.16, ease: [0.23, 1, 0.32, 1] as const } },
        exit: { opacity: 0, y: -4, transition: { duration: 0.09, ease: [0.23, 1, 0.32, 1] as const } },
      };

  return (
    <AnimatePresence mode="wait">
      {viewMode === "landing" ? (
        <motion.main key="view-landing" {...transitionProps} className="flex-1 bg-white">
          {errorMsg && (
            <div role="alert" className="mx-auto mt-6 max-w-[1440px] px-4 sm:px-6 lg:px-10">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D94B1E]/30 bg-[#FFF1EB] px-5 py-4 text-base font-medium text-[#8F2A09]">
                <span>{errorMsg}</span>
                <Button variant="outline" size="sm" onClick={onClearError}>
                  Cerrar
                </Button>
              </div>
            </div>
          )}

          <LandingHero
            audience={audience}
            isAgentOpen={isAgentOpen}
            onAudienceChange={onAudienceChange}
            catalogItems={catalogItems}
            totalCareers={totalCareers}
            publicCareersCount={publicCareersCount}
            onStartExploration={() => onNavigate("focus")}
            onOpenExplorer={() => onNavigate("catalog")}
            onOpenCatalogCareer={onOpenCatalogCareer}
            onOpenCatalogPreset={onOpenCatalogPreset}
            onOpenFamilies={() => onNavigate("families")}
            onOpenChat={() => onNavigate("chat")}
          />
        </motion.main>
      ) : viewMode === "families" ? (
        <motion.main key="view-families" {...transitionProps} className="flex-1 bg-white">
          <LandingFamilySection
            publicCareersCount={publicCareersCount}
            totalCareers={totalCareers}
            catalogItems={catalogItems}
            hasResult={Boolean(result)}
            initialBudgetCareerId={familyBudgetCareerId}
            onStartExploration={() => onNavigate("focus")}
            onOpenFamilyChat={onOpenFamilyChat}
            onOpenCatalogPreset={onOpenCatalogPreset}
            onOpenResultsFamily={onOpenResultsFamily}
          />
        </motion.main>
      ) : (
        <motion.main
          key={`view-${viewMode}`}
          {...transitionProps}
          className={`mx-auto w-full flex-1 bg-white px-4 py-6 sm:px-6 lg:px-10 ${viewMode === "catalog" ? "xl:px-6 2xl:px-10" : "max-w-[1440px]"}`}
        >
          {viewMode !== "focus" && errorMsg && (
            <div role="alert" className="mb-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D94B1E]/30 bg-[#FFF1EB] px-5 py-4 text-base font-medium text-[#8F2A09]">
                <span>{errorMsg}</span>
                <Button variant="outline" size="sm" onClick={onClearError}>
                  Cerrar
                </Button>
              </div>
            </div>
          )}

          {viewMode === "chat" && (
            <ChatWorkspaceView
              audience={audience}
              onAudienceChange={onAudienceChange}
              catalogItems={catalogItems}
              initialCareerId={initialChatCareerId}
              onClearInitialCareer={onClearInitialChatCareer}
              result={result}
              onNavigate={onNavigate}
              onOpenCatalogCareer={onOpenCatalogCareer}
              onGenerateRoutes={onSubmitGuidance}
            />
          )}

          {viewMode === "catalog" && (
            <CareerExplorerPanel
              items={catalogItems}
              initialCareerId={initialCatalogCareerId}
              onClearInitialCareer={onClearInitialCatalogCareer}
              initialPreset={initialCatalogPreset}
              onClearInitialPreset={onClearInitialCatalogPreset}
              onStartGuided={() => onNavigate("focus")}
              onEstimateFamilyCost={onOpenFamilyBudget}
            />
          )}

          {viewMode === "focus" && (
            <GuidanceFlowContainer
              audience={audience}
              catalogItems={catalogItems}
              totalCareers={totalCareers}
              isLoading={isLoading}
              isAgentOpen={isAgentOpen}
              errorMsg={errorMsg}
              onClearError={onClearError}
              onSubmit={onSubmitGuidance}
              onExitFocus={() => onNavigate("landing")}
            />
          )}

          {viewMode !== "focus" && isLoading && (
            <LoadingChecklist totalCareers={totalCareers} />
          )}

          {viewMode === "results" && !isLoading && result && (
            <ResultsDisplay
              result={result}
              lastInput={lastInput}
              isRefining={isLoading}
              audience={audience}
              catalogItems={catalogItems}
              familyJumpSignal={familyJumpSignal}
              onRestart={() => onNavigate("focus")}
              onExportJson={onExportJson}
              onRefineGuidance={onRefineGuidance}
            />
          )}
        </motion.main>
      )}
    </AnimatePresence>
  );
}
