"use client";

import React from "react";
import type { OrientarResponse, RutaRecomendada } from "@/lib/schemas";
import type { ExplorationPassport } from "@/lib/exploration-passport";
import { ExplorationPassportPanel } from "@/features/results/ExplorationPassportPanel";
import { InterviewMissionCard } from "@/features/results/InterviewMissionCard";
import { CareerActionResources } from "@/features/catalog/CareerActionResources";
import { PuenteHumanoCard } from "@/features/results/ResultsGuidanceBlocks";
import { RecoveryCodeCard } from "@/features/session/RecoveryCodeCard";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface PostGuidanceHubProps {
  result: OrientarResponse;
  passport: ExplorationPassport;
  onUpdatePassport: (next: ExplorationPassport) => void;
  onPlaySimulator: (ruta: RutaRecomendada) => void;
  onPrintForTutor: () => void;
  onDownloadSummaryHtml: () => void;
}

export function PostGuidanceHub({
  result,
  passport,
  onUpdatePassport,
  onPlaySimulator,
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
