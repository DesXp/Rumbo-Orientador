"use client";

import React from "react";
import type { OrientarResponse } from "@/lib/schemas";
import type { CatalogExplorerItem } from "./CareerExplorerPanel";
import { ResultsView } from "./ResultsView";
import type { AudienceMode } from "./LandingHero";

interface ResultsDisplayProps {
  result: OrientarResponse;
  audience: AudienceMode;
  catalogItems?: CatalogExplorerItem[];
  familyJumpSignal?: number;
  onExportJson?: () => void;
  onRestart: () => void;
}

export function ResultsDisplay({
  result,
  audience,
  catalogItems,
  familyJumpSignal = 0,
  onExportJson,
  onRestart,
}: ResultsDisplayProps) {
  return (
    <ResultsView
      result={result}
      audience={audience}
      catalogItems={catalogItems}
      defaultTab={audience === "familia" ? "familia" : "alivio"}
      familyJumpSignal={familyJumpSignal}
      onExportJson={onExportJson}
      onRestart={onRestart}
    />
  );
}
