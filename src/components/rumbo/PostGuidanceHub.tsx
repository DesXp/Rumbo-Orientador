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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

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

      <PuenteHumanoCard
        puente={result.puenteHumano}
        onPrintForTutor={onPrintForTutor}
        onDownloadSummaryHtml={onDownloadSummaryHtml}
      />

      <Accordion type="multiple" className="space-y-3">
        <AccordionItem value="mision">
          <AccordionTrigger>Misión: entrevista de 15 min</AccordionTrigger>
          <AccordionContent className="space-y-4">
      <InterviewMissionCard
        rutas={result.rutas}
        passport={passport}
        onUpdatePassport={onUpdatePassport}
      />

      <CareerActionResources
        rutas={result.rutas}
        ciudad={result.resumenPerfil.ciudad}
      />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="recursos">
          <AccordionTrigger>Recursos en tu ciudad</AccordionTrigger>
          <AccordionContent className="space-y-4">
      <CareerActionResources
        rutas={result.rutas}
        ciudad={result.resumenPerfil.ciudad}
      />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="checklist">
          <AccordionTrigger>Mi checklist de 7 días</AccordionTrigger>
          <AccordionContent className="space-y-4">
<ProgressStepper
        steps={weeklySteps}
        completedIds={completedSteps}
        triedChallengesCount={triedChallengesCount}
        onToggleStep={onToggleStep}
      />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="guardar">
          <AccordionTrigger>Guardar o recuperar mi avance</AccordionTrigger>
          <AccordionContent className="space-y-4">
<RecoveryCodeCard result={result} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
