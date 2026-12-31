"use client";

import React from "react";
import type { OrientarInput } from "@/lib/schemas";
import type { AudienceMode } from "@/types/audience";
import type { CatalogExplorerItem } from "@/types/catalog";
import { Button } from "@/components/ui/button";
import { GuidedFlow } from "@/features/guidance/GuidedFlow";
import { LoadingChecklist } from "@/features/guidance/LoadingChecklist";

interface GuidanceFlowContainerProps {
  audience: AudienceMode;
  catalogItems?: CatalogExplorerItem[];
  totalCareers: number;
  isLoading: boolean;
  isAgentOpen?: boolean;
  errorMsg?: string | null;
  onClearError?: () => void;
  onSubmit: (payload: OrientarInput) => void;
  onExitFocus: () => void;
}

export function GuidanceFlowContainer({
  audience,
  catalogItems,
  totalCareers,
  isLoading,
  isAgentOpen = false,
  errorMsg,
  onClearError,
  onSubmit,
  onExitFocus,
}: GuidanceFlowContainerProps) {
  return (
    <>
      {isLoading && <LoadingChecklist totalCareers={totalCareers} />}
      <div className={isLoading ? "hidden" : undefined}>
        {!isLoading && errorMsg && (
          <div role="alert" className="mx-auto mb-6 max-w-3xl">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D94B1E]/30 bg-[#FFF1EB] px-5 py-4 text-base font-medium text-[#8F2A09]">
              <span>{errorMsg}</span>
              {onClearError && (
                <Button variant="outline" size="sm" onClick={onClearError}>
                  Cerrar
                </Button>
              )}
            </div>
          </div>
        )}
        <GuidedFlow
          audience={audience}
          catalogItems={catalogItems}
          onSubmit={onSubmit}
          onExitFocus={onExitFocus}
          isLoading={isLoading}
          isAgentOpen={isAgentOpen}
        />
      </div>
    </>
  );
}
