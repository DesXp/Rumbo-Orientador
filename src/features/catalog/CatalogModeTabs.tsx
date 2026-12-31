"use client";

import React from "react";
import { Compass, LayoutGrid, Network, Scale } from "lucide-react";

export type CatalogTab = "explorar" | "mapa" | "curiosidad" | "comparar";

interface MemoryChip {
  key: string;
  label: string;
}

interface CatalogModeTabsProps {
  totalCareers: number;
  filteredCount: number;
  compareCount: number;
  activeTab: CatalogTab;
  onTabChange: (tab: CatalogTab) => void;
  hasMemoryContext: boolean;
  memoryChips: MemoryChip[];
  onApplyMemory: () => void;
}

export function CatalogModeTabs({
  totalCareers,
  filteredCount,
  compareCount,
  activeTab,
  onTabChange,
  hasMemoryContext,
  memoryChips,
  onApplyMemory,
}: CatalogModeTabsProps) {
  return (
    <>
      {hasMemoryContext && memoryChips.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#10B981]/30 bg-[#ECFDF5]/60 px-4 py-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-[#065F46]">
              De tu conversación con el Asistente IA:
            </span>
            {memoryChips.map((chip) => (
              <span
                key={chip.key}
                className="rounded-full border border-[#6EE7B7] bg-white px-2.5 py-0.5 text-xs font-medium text-[#065F46]"
              >
                {chip.label}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={onApplyMemory}
            className="inline-flex min-h-9 shrink-0 cursor-pointer items-center rounded-full bg-[#059669] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#047857]"
          >
            Aplicar estos filtros
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E4E7] pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.025em] text-[#0E1117] sm:text-4xl">
            Catálogo de {totalCareers} carreras en Perú
          </h1>
          <p className="mt-1.5 text-sm text-[#4E5563] sm:text-base">
            Explora qué se hace en cada carrera, sus conocimientos, aptitudes y entorno; activa los montos referenciales cuando quieras comparar.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Modo del catálogo"
          className="inline-flex flex-wrap gap-1 rounded-full border border-[#E4E4E7] bg-[#F4F4F5] p-1"
        >
          {(
            [
              {
                id: "explorar",
                label: `Explorar (${filteredCount})`,
                Icon: LayoutGrid,
                activeCls: "bg-[#0E1117] text-white shadow-sm",
              },
              {
                id: "mapa",
                label: "Mapa",
                Icon: Network,
                activeCls: "bg-[#1B4B9B] text-white shadow-sm",
              },
              {
                id: "curiosidad",
                label: "Por curiosidad",
                Icon: Compass,
                activeCls: "bg-[#059669] text-white shadow-sm",
              },
              {
                id: "comparar",
                label: `Comparador (${compareCount}/3)`,
                Icon: Scale,
                activeCls: "bg-[#D94B1E] text-white shadow-sm",
              },
            ] as const
          ).map(({ id, label, Icon, activeCls }) => (
            <button
              key={id}
              id={`catalog-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              aria-controls={`catalog-panel-${id}`}
              onClick={() => onTabChange(id)}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold transition-[background-color,color] duration-150 ${
                activeTab === id ? activeCls : "text-[#4E5563] hover:text-[#0E1117]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
