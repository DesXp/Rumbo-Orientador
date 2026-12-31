"use client";

import React from "react";
import { Scale, X } from "lucide-react";
import type { CatalogExplorerItem } from "@/types/catalog";
import { Button } from "@/components/ui/button";

interface CatalogStickyCompareBarProps {
  items: CatalogExplorerItem[];
  onRemove: (careerId: string) => void;
  onOpenComparator: () => void;
}

export function CatalogStickyCompareBar({
  items,
  onRemove,
  onOpenComparator,
}: CatalogStickyCompareBarProps) {
  if (items.length === 0) return null;

  return (
    <div className="sticky bottom-4 z-30 mr-0 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0E1117] px-5 py-3.5 text-white shadow-2xl md:mr-44">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-data text-sm font-bold text-[#34D399]">
          Comparador ({items.length}/3):
        </span>
        {items.map((item) => (
          <span
            key={item.career.id}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-semibold"
          >
            {item.career.nombre}
            <button
              type="button"
              aria-label={`Quitar ${item.career.nombre}`}
              onClick={() => onRemove(item.career.id)}
              className="cursor-pointer transition-colors hover:text-[#F28C63]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </span>
        ))}
      </div>

      <Button variant="primary" size="sm" onClick={onOpenComparator}>
        <Scale className="h-4 w-4" aria-hidden="true" />
        <span>Ver lado a lado</span>
      </Button>
    </div>
  );
}
