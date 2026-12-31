"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Heart,
  LayoutGrid,
  RotateCcw,
  Search,
  Table2,
  X,
} from "lucide-react";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import {
  ACTIVITY_DOMAINS,
  type ActivityDomainId,
} from "@/lib/career-guidance-tags";

export type CatalogTypeFilter = "todas" | "tecnica" | "universitaria";
export type CatalogDisplayMode = "galeria" | "tabla";

export interface ActiveFilterChip {
  id: string;
  label: string;
  onRemove: () => void;
}

interface CatalogFilterBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  displayMode: CatalogDisplayMode;
  onDisplayModeChange: (mode: CatalogDisplayMode) => void;
  filteredCount: number;
  typeFilter: CatalogTypeFilter;
  onTypeFilterChange: (value: CatalogTypeFilter) => void;
  areaFilter: string;
  onAreaFilterChange: (value: string) => void;
  areaCounts: Array<[string, number]>;
  activityFilter: ActivityDomainId | "todas";
  onActivityFilterChange: (value: ActivityDomainId | "todas") => void;
  activityCounts: Map<ActivityDomainId, number>;
  savedOnly: boolean;
  savedCount: number;
  onToggleSavedOnly: () => void;
  publicOnly: boolean;
  onTogglePublicOnly: () => void;
  activeFilterChips: ActiveFilterChip[];
  onResetFilters: () => void;
}

export function CatalogFilterBar({
  query,
  onQueryChange,
  displayMode,
  onDisplayModeChange,
  filteredCount,
  typeFilter,
  onTypeFilterChange,
  areaFilter,
  onAreaFilterChange,
  areaCounts,
  activityFilter,
  onActivityFilterChange,
  activityCounts,
  savedOnly,
  savedCount,
  onToggleSavedOnly,
  publicOnly,
  onTogglePublicOnly,
  activeFilterChips,
  onResetFilters,
}: CatalogFilterBarProps) {
  const [areaMenuOpen, setAreaMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const totalInDropdown = areaCounts.reduce((acc, [, n]) => acc + n, 0);
  const selectedAreaCount =
    areaFilter === "todas"
      ? totalInDropdown
      : areaCounts.find(([area]) => area === areaFilter)?.[1] ?? 0;

  useEffect(() => {
    if (!areaMenuOpen) return;
    function handleOutsideClick(ev: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(ev.target as Node)
      ) {
        setAreaMenuOpen(false);
      }
    }
    function handleKeyDown(ev: KeyboardEvent) {
      if (ev.key === "Escape") setAreaMenuOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [areaMenuOpen]);

  return (
    <div className="space-y-4 rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Buscador moderno */}
        <div className="relative flex-1">
          <label htmlFor="career-search-input" className="sr-only">
            Buscar carrera, área o interés
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[#71717A]"
            aria-hidden="true"
          />
          <input
            id="career-search-input"
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Busca una carrera o interés (ej. sistemas, salud, diseño, logística)..."
            className="min-h-12 w-full rounded-full border border-[#E4E4E7] bg-[#F4F4F5] py-2.5 pr-11 pl-12 text-sm text-[#0E1117] placeholder:text-[#71717A] transition-[background-color,border-color] duration-150 focus:border-[#0E1117] focus:bg-white focus:outline-none sm:text-[15px]"
          />
          {query && (
            <button
              type="button"
              aria-label="Limpiar búsqueda"
              onClick={() => onQueryChange("")}
              className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#4E5563] transition-colors hover:bg-[#E4E4E7] hover:text-[#0E1117]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Switch Galería / Tabla + conteo */}
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Formato de vista del catálogo"
            className="inline-flex rounded-full border border-[#E4E4E7] bg-[#F4F4F5] p-1"
          >
            <button
              type="button"
              aria-pressed={displayMode === "galeria"}
              onClick={() => onDisplayModeChange("galeria")}
              className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold transition-[background-color,color] duration-150 sm:text-sm ${
                displayMode === "galeria"
                  ? "bg-[#0E1117] text-white shadow-sm"
                  : "text-[#4E5563] hover:text-[#0E1117]"
              }`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              <span>Galería</span>
            </button>
            <button
              type="button"
              aria-pressed={displayMode === "tabla"}
              onClick={() => onDisplayModeChange("tabla")}
              className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold transition-[background-color,color] duration-150 sm:text-sm ${
                displayMode === "tabla"
                  ? "bg-[#0E1117] text-white shadow-sm"
                  : "text-[#4E5563] hover:text-[#0E1117]"
              }`}
            >
              <Table2 className="h-4 w-4" aria-hidden="true" />
              <span>Tabla</span>
            </button>
          </div>

          <span className="font-data text-sm font-bold text-[#4E5563]">
            {filteredCount} {filteredCount === 1 ? "carrera" : "carreras"}
          </span>
        </div>
      </div>

      {/* Controles de filtrado */}
      <div className="grid gap-4 border-t border-[#E4E4E7] pt-4 sm:grid-cols-2 lg:grid-cols-[auto_minmax(240px,1fr)_auto] lg:items-center">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Tipo de formación"
        >
          {(
            [
              ["todas", "Todas"],
              ["tecnica", "Técnica 3 años"],
              ["universitaria", "Universitaria"],
            ] as const
          ).map(([id, label]) => {
            const active = typeFilter === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => onTypeFilterChange(id)}
                className={`min-h-10 cursor-pointer whitespace-nowrap rounded-full border px-3.5 text-xs font-bold transition-[background-color,color,border-color] duration-150 sm:text-sm ${
                  active
                    ? "border-[#0E1117] bg-[#0E1117] text-white"
                    : "border-[#E4E4E7] bg-white text-[#4E5563] hover:border-[#0E1117] hover:text-[#0E1117]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Lista desplegable personalizada por área (sin flecha nativa duplicada) */}
        <div ref={dropdownRef} className="relative">
          <button
            id="catalog-area"
            type="button"
            aria-haspopup="listbox"
            aria-expanded={areaMenuOpen}
            onClick={() => setAreaMenuOpen((open) => !open)}
            className={`flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-full border bg-white px-4 py-2 text-sm font-bold text-[#0E1117] transition-[border-color,box-shadow] duration-150 ${
              areaMenuOpen
                ? "border-[#0E1117] shadow-sm"
                : "border-[#D4D4D8] hover:border-[#0E1117]"
            }`}
          >
            <span className="flex min-w-0 items-center gap-2">
              {areaFilter !== "todas" && (
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: getAreaVisualTheme(areaFilter).hex }}
                  aria-hidden="true"
                />
              )}
              <span className="truncate">
                {areaFilter === "todas" ? "Todas las áreas" : areaFilter}
              </span>
              <span className="font-data shrink-0 rounded-full bg-[#F4F4F5] px-2 py-0.5 text-xs font-bold text-[#4E5563]">
                {selectedAreaCount}
              </span>
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-[#4E5563] transition-transform duration-150 ${
                areaMenuOpen ? "rotate-180 text-[#0E1117]" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {areaMenuOpen && (
            <ul
              role="listbox"
              aria-label="Seleccionar área profesional"
              className="absolute right-0 left-0 z-40 mt-2 max-h-96 overflow-y-auto rounded-2xl border border-[#E4E4E7] bg-white p-1.5 shadow-xl"
            >
              <li role="option" aria-selected={areaFilter === "todas"}>
                <button
                  type="button"
                  onClick={() => {
                    onAreaFilterChange("todas");
                    setAreaMenuOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                    areaFilter === "todas"
                      ? "bg-[#F4F4F5] font-extrabold text-[#0E1117]"
                      : "font-semibold text-[#4E5563] hover:bg-[#F4F4F5] hover:text-[#0E1117]"
                  }`}
                >
                  <span>Todas las áreas</span>
                  <span className="flex items-center gap-2">
                    <span className="font-data text-xs font-bold text-[#71717A]">
                      {totalInDropdown}
                    </span>
                    {areaFilter === "todas" && (
                      <Check className="h-4 w-4 text-[#0E1117]" aria-hidden="true" />
                    )}
                  </span>
                </button>
              </li>
              {areaCounts.map(([area, count]) => {
                const selected = areaFilter === area;
                const isDisabled = count === 0 && !selected;
                const theme = getAreaVisualTheme(area);
                return (
                  <li
                    key={area}
                    role="option"
                    aria-selected={selected}
                    aria-disabled={isDisabled}
                  >
                    <button
                      type="button"
                      disabled={isDisabled}
                      onClick={() => {
                        if (isDisabled) return;
                        onAreaFilterChange(area);
                        setAreaMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                        selected
                          ? "cursor-pointer bg-[#F4F4F5] font-extrabold text-[#0E1117]"
                          : isDisabled
                            ? "cursor-not-allowed font-medium text-[#A1A1AA] opacity-65"
                            : "cursor-pointer font-semibold text-[#14181F] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{
                            backgroundColor: theme.hex,
                            opacity: isDisabled ? 0.35 : 1,
                          }}
                          aria-hidden="true"
                        />
                        <span className="truncate">{area}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        {isDisabled && (
                          <span className="rounded-full bg-[#F4F4F5] px-2 py-0.5 text-xs font-medium text-[#71717A]">
                            Sin opciones
                          </span>
                        )}
                        <span className="font-data text-xs font-bold text-[#71717A]">
                          {count}
                        </span>
                        {selected && (
                          <Check className="h-4 w-4 text-[#0E1117]" aria-hidden="true" />
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <button
          type="button"
          aria-pressed={publicOnly}
          onClick={onTogglePublicOnly}
          className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm font-bold transition-[background-color,color,border-color] duration-150 ${
            publicOnly
              ? "border-[#059669] bg-[#059669] text-white shadow-sm"
              : "border-[#D4D4D8] bg-white text-[#0E1117] hover:border-[#059669] hover:text-[#047857]"
          }`}
        >
          {publicOnly && <Check className="h-4 w-4" aria-hidden="true" />}
          <span>Con opción estatal</span>
        </button>
      </div>

      {/* Fila orientativa: filtrar por actividad cotidiana (psicología vocacional) y guardadas */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E4E7] pt-3.5">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filtrar por tipo de actividad cotidiana"
        >
          <span className="mr-1 text-xs font-medium text-[#71717A]">
            Actividad:
          </span>
          {ACTIVITY_DOMAINS.map((domain) => {
            const count = activityCounts.get(domain.id) ?? 0;
            const active = activityFilter === domain.id;
            const isDisabled = count === 0 && !active;
            return (
              <button
                key={domain.id}
                type="button"
                disabled={isDisabled}
                aria-disabled={isDisabled}
                aria-pressed={active}
                onClick={() =>
                  onActivityFilterChange(active ? "todas" : domain.id)
                }
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "cursor-pointer border-[#0E1117] bg-[#0E1117] text-white"
                    : isDisabled
                      ? "cursor-not-allowed border-[#E4E4E7] bg-[#F4F4F5]/50 text-[#A1A1AA]"
                      : "cursor-pointer border-[#E4E4E7] bg-white text-[#3F3F46] hover:border-[#0E1117] hover:text-[#0E1117]"
                }`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-[2px]"
                  style={{
                    backgroundColor: active ? "#FFFFFF" : "#52525B",
                    opacity: isDisabled ? 0.35 : 1,
                  }}
                  aria-hidden="true"
                />
                <span>{domain.shortLabel}</span>
                <span
                  className={`font-data text-xs ${
                    active ? "text-[#D4D4D8]" : "text-[#71717A]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-pressed={savedOnly}
          disabled={savedCount === 0 && !savedOnly}
          onClick={onToggleSavedOnly}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
            savedOnly
              ? "cursor-pointer border-[#BE123C] bg-[#FFF1F2] text-[#BE123C]"
              : savedCount === 0
                ? "cursor-not-allowed border-[#E4E4E7] bg-[#F4F4F5]/50 text-[#A1A1AA]"
                : "cursor-pointer border-[#FECDD3] bg-white text-[#9F1239] hover:bg-[#FFF1F2]"
          }`}
        >
          <Heart
            className="h-3.5 w-3.5"
            fill={savedOnly || savedCount > 0 ? "currentColor" : "none"}
            aria-hidden="true"
          />
          <span>Me llaman ({savedCount})</span>
        </button>
      </div>

      {/* Barra de filtros activos (1 clic para quitar cada uno o limpiar todo) */}
      {activeFilterChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-[#E4E4E7] pt-3.5">
          <span className="text-xs font-bold text-[#71717A]">
            Filtros activos:
          </span>
          {activeFilterChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={chip.onRemove}
              aria-label={`Quitar filtro ${chip.label}`}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#F5B79F] bg-[#FFF1EB] px-3 py-1 text-xs font-bold text-[#9A2F0C] transition-colors hover:border-[#D94B1E] hover:bg-[#D94B1E] hover:text-white"
            >
              <span>{chip.label}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={onResetFilters}
            className="ml-1 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold text-[#0E1117] underline decoration-[#D4D4D8] underline-offset-2 transition-colors hover:text-[#D94B1E]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Limpiar todo</span>
          </button>
        </div>
      )}
    </div>
  );
}
