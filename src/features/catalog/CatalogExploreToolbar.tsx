"use client";

import React from "react";
import { Eye, EyeOff, ListTree, Network } from "lucide-react";

interface CatalogExploreToolbarProps {
  filteredCount: number;
  directoryOpen: boolean;
  showCostToggle: boolean;
  hideCosts: boolean;
  onToggleDirectoryDesktop: () => void;
  onOpenMobileDirectory: () => void;
  onOpenMap: () => void;
  onToggleHideCosts: () => void;
}

export function CatalogExploreToolbar({
  filteredCount,
  directoryOpen,
  showCostToggle,
  hideCosts,
  onToggleDirectoryDesktop,
  onOpenMobileDirectory,
  onOpenMap,
  onToggleHideCosts,
}: CatalogExploreToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-expanded={directoryOpen}
          onClick={onToggleDirectoryDesktop}
          className={`hidden cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors xl:inline-flex ${
            directoryOpen
              ? "border-[#0E1117] bg-[#0E1117] text-white"
              : "border-[#D4D4D8] bg-white text-[#18181B] hover:border-[#0E1117] hover:bg-[#F4F4F5]"
          }`}
        >
          <ListTree className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{directoryOpen ? "Ocultar índice" : `Índice (${filteredCount})`}</span>
        </button>

        <button
          type="button"
          onClick={onOpenMobileDirectory}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D4D4D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#18181B] hover:border-[#0E1117] xl:hidden"
        >
          <ListTree className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Índice ({filteredCount})</span>
        </button>

        <button
          type="button"
          onClick={onOpenMap}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#0E1117]"
        >
          <Network className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Explorar en mapa</span>
        </button>
      </div>

      {showCostToggle && (
        <button
          type="button"
          aria-pressed={hideCosts}
          onClick={onToggleHideCosts}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            hideCosts
              ? "border-[#D4D4D8] bg-[#F4F4F5] text-[#0E1117] hover:border-[#0E1117] hover:bg-white"
              : "border-[#0E1117] bg-[#0E1117] text-white hover:bg-[#27272A]"
          }`}
        >
          {hideCosts ? (
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{hideCosts ? "Mostrar montos (S/)" : "Ocultar montos (S/)"}</span>
        </button>
      )}
    </div>
  );
}
