"use client";

import React from "react";
import type { OrientarInput, OrientarResponse } from "@/lib/schemas";
import type { CatalogExplorerItem } from "@/types/catalog";
import type { ProfileRefinePatch } from "@/features/results/RefineProfileDialog";
import { ResultsView } from "@/features/results/ResultsView";
import type { AudienceMode } from "@/types/audience";

interface ResultsDisplayProps {
  result: OrientarResponse;
  lastInput?: OrientarInput | null;
  isRefining?: boolean;
  audience: AudienceMode;
  catalogItems?: CatalogExplorerItem[];
  familyJumpSignal?: number;
  onExportJson?: () => void;
  onRefineGuidance?: (patch: ProfileRefinePatch) => void;
  onRestart: () => void;
}

export function ResultsDisplay({
  result,
  lastInput,
  isRefining = false,
  audience,
  catalogItems,
  familyJumpSignal = 0,
  onExportJson,
  onRefineGuidance,
  onRestart,
}: ResultsDisplayProps) {
  return (
    <ResultsView
      result={result}
      lastInput={lastInput}
      isRefining={isRefining}
      audience={audience}
      catalogItems={catalogItems}
      defaultTab={audience === "familia" ? "familia" : "alivio"}
      familyJumpSignal={familyJumpSignal}
      onExportJson={onExportJson}
      onRefineGuidance={onRefineGuidance}
      onRestart={onRestart}
    />
  );
}
