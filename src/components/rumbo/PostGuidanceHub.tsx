"use client";

import React from "react";
import type { OrientarResponse, RutaRecomendada } from "@/lib/schemas";
import type { ExplorationPassport } from "@/lib/exploration-passport";
import { ExplorationPassportPanel } from "./ExplorationPassportPanel";
import { InterviewMissionCard } from "./InterviewMissionCard";
import { CareerActionResources } from "./CareerActionResources";
import { PuenteHumanoCard } from "./ResultsGuidanceBlocks";
import { RecoveryCodeCard } from "./RecoveryCodeCard";
import { ProgressStepper } from "./ProgressStepper";

interface WeeklyStep {
  id: string;
  label: string;
}

interface PostGuidanceHubProps {
  result: OrientarResponse;
  passport: ExplorationPassport;
  weeklySteps: readonly WeeklyStep[];
  completedSteps: string[];
  triedChallengesCount: number;
  onUpdatePassport: (next: ExplorationPassport) => void;
  onPlaySimulator: (ruta: RutaRecomendada) => void;
  onToggleStep: (id: string) => void;
  onPrintForTutor: () => void;
  onDownloadSummaryHtml: () => void;
}

export function PostGuidanceHub({
  result,
  passport,
  weeklySteps,
  completedSteps,
  triedChallengesCount,
  onUpdatePassport,
  onPlaySimulator,
  onToggleStep,
  onPrintForTutor,
  onDownloadSummaryHtml,
}: PostGuidanceHubProps) {
  return (
    <div className="space-y-6">
      <ExplorationPassportPanel
        rutas={result.rutas}
        passport={passport}
        onUpdatePassport={onUpdatePassport}
        onPlaySimulator={onPlaySimulator}
      />

      <InterviewMissionCard
        rutas={result.rutas}
        passport={passport}
        onUpdatePassport={onUpdatePassport}
      />

      <CareerActionResources
        rutas={result.rutas}
        ciudad={result.resumenPerfil.ciudad}
      />

      <PuenteHumanoCard
        puente={result.puenteHumano}
        onPrintForTutor={onPrintForTutor}
        onDownloadSummaryHtml={onDownloadSummaryHtml}
      />

      <RecoveryCodeCard result={result} />

      <ProgressStepper
        steps={weeklySteps}
        completedIds={completedSteps}
        triedChallengesCount={triedChallengesCount}
        onToggleStep={onToggleStep}
      />
    </div>
  );
}
