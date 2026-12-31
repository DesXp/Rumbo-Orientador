"use client";

import React, { useMemo } from "react";
import type { CatalogExplorerItem } from "@/types/catalog";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import { CatalogCareerCard } from "@/features/catalog/CatalogCareerCard";

export type CatalogSortBy = "sector" | "nombre" | "pension" | "salario";

interface CatalogGalleryGridProps {
  items: CatalogExplorerItem[];
  sortBy: CatalogSortBy;
  onSortByChange: (next: CatalogSortBy) => void;
  compareIds: string[];
  savedIds: string[];
  hideCosts: boolean;
  detailCareerId: string | null;
  previewCareerId: string | null;
  singleColumn: boolean;
  onPreview: (item: CatalogExplorerItem) => void;
  onOpenDetail: (item: CatalogExplorerItem) => void;
  onToggleCompare: (id: string) => void;
  onToggleSaved: (id: string, name: string) => void;
}

const SORT_LABELS: Record<CatalogSortBy, string> = {
  sector: "sector (agrupado)",
  nombre: "orden alfabético",
  pension: "menor pensión",
  salario: "mayor ingreso inicial",
};

export function CatalogGalleryGrid({
  items,
  sortBy,
  onSortByChange,
  compareIds,
  savedIds,
  hideCosts,
  detailCareerId,
  previewCareerId,
  singleColumn,
  onPreview,
  onOpenDetail,
  onToggleCompare,
  onToggleSaved,
}: CatalogGalleryGridProps) {
  const grouped = useMemo(() => {
    if (sortBy !== "sector") return null;
    const map = new Map<string, CatalogExplorerItem[]>();
    for (const item of items) {
      const key = item.career.area;
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [items, sortBy]);

  const gridClass = singleColumn
    ? "grid grid-cols-1 gap-4"
    : "grid grid-cols-1 gap-4 lg:grid-cols-2";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#71717A]">
          Ordenando por{" "}
          <strong className="font-semibold text-[#18181B]">
            {SORT_LABELS[sortBy]}
          </strong>
        </span>
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Ordenar galería"
        >
          {(
            [
              ["sector", "Sector"],
              ["nombre", "A–Z"],
              ["pension", "Menor pensión"],
              ["salario", "Mayor ingreso"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={sortBy === id}
              onClick={() => onSortByChange(id)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                sortBy === id
                  ? "border-[#0E1117] bg-[#0E1117] text-white"
                  : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#0E1117] hover:text-[#0E1117]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {grouped ? (
        <div className="space-y-8">
          {grouped.map(([area, areaItems]) => {
            const theme = getAreaVisualTheme(area);
            return (
              <section key={area} aria-label={`Sector ${area}`} className="space-y-3.5">
                <div className="flex items-center justify-between gap-3 border-b border-[#E4E4E7] pb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: theme.hex }}
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-bold tracking-tight text-[#0E1117]">
                      {area}
                    </h3>
                  </div>
                  <span className="font-data text-xs font-medium text-[#71717A]">
                    {areaItems.length}{" "}
                    {areaItems.length === 1 ? "carrera" : "carreras"}
                  </span>
                </div>

                <div className={gridClass}>
                  {areaItems.map((item) => (
                    <CatalogCareerCard
                      key={item.career.id}
                      item={item}
                      isComparing={compareIds.includes(item.career.id)}
                      isSaved={savedIds.includes(item.career.id)}
                      hideCosts={hideCosts}
                      isSelected={
                        detailCareerId === item.career.id ||
                        previewCareerId === item.career.id
                      }
                      onPreview={() => onPreview(item)}
                      onOpenDetail={() => onOpenDetail(item)}
                      onToggleCompare={() => onToggleCompare(item.career.id)}
                      onToggleSaved={() =>
                        onToggleSaved(item.career.id, item.career.nombre)
                      }
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className={gridClass}>
          {items.map((item) => (
            <CatalogCareerCard
              key={item.career.id}
              item={item}
              isComparing={compareIds.includes(item.career.id)}
              isSaved={savedIds.includes(item.career.id)}
              hideCosts={hideCosts}
              isSelected={
                detailCareerId === item.career.id ||
                previewCareerId === item.career.id
              }
              onPreview={() => onPreview(item)}
              onOpenDetail={() => onOpenDetail(item)}
              onToggleCompare={() => onToggleCompare(item.career.id)}
              onToggleSaved={() =>
                onToggleSaved(item.career.id, item.career.nombre)
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
