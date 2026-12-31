"use client";

import React, { useMemo, useState } from "react";
import { Network, Search, X } from "lucide-react";
import type { CatalogExplorerItem } from "@/types/catalog";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import { normalizeText } from "@/lib/utils";

interface CatalogDirectoryIndexProps {
  items: CatalogExplorerItem[];
  selectedCareerId?: string | null;
  onSelectCareer: (item: CatalogExplorerItem) => void;
  onOpenSankeyMap: () => void;
  onClose?: () => void;
  inDialog?: boolean;
}

export function CatalogDirectoryIndex({
  items,
  selectedCareerId = null,
  onSelectCareer,
  onOpenSankeyMap,
  onClose,
  inDialog = false,
}: CatalogDirectoryIndexProps) {
  const [localQuery, setLocalQuery] = useState("");

  const groups = useMemo(() => {
    const q = normalizeText(localQuery.trim());
    const map = new Map<string, CatalogExplorerItem[]>();
    for (const item of items) {
      if (
        q &&
        !normalizeText(`${item.career.nombre} ${item.career.area}`).includes(q)
      ) {
        continue;
      }
      const list = map.get(item.career.area) ?? [];
      list.push(item);
      map.set(item.career.area, list);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0], "es"))
      .map(
        ([area, list]) =>
          [
            area,
            list.sort((a, b) =>
              a.career.nombre.localeCompare(b.career.nombre, "es")
            ),
          ] as const
      );
  }, [items, localQuery]);

  const totalVisible = groups.reduce((acc, [, list]) => acc + list.length, 0);

  return (
    <nav
      aria-label="Índice rápido de carreras por sector"
      className={
        inDialog
          ? "flex max-h-[82vh] flex-col bg-white"
          : "flex max-h-[calc(100vh-7.5rem)] flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white"
      }
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#E4E4E7] px-4 py-3">
        <div>
          <p className="text-sm font-bold text-[#0E1117]">
            Índice ({totalVisible})
          </p>
          <p className="text-xs text-[#71717A]">Salta directo a una carrera</p>
        </div>
        {onClose && !inDialog && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar índice de carreras"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#0E1117]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="border-b border-[#E4E4E7] p-3">
        <div className="relative">
          <label htmlFor={inDialog ? "dir-search-dialog" : "dir-search"} className="sr-only">
            Buscar en el índice
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]"
            aria-hidden="true"
          />
          <input
            id={inDialog ? "dir-search-dialog" : "dir-search"}
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="Filtrar lista..."
            className="min-h-9 w-full rounded-full border border-[#E4E4E7] bg-[#F4F4F5] py-1 pr-8 pl-8 text-xs text-[#0E1117] placeholder:text-[#71717A] focus:border-[#0E1117] focus:bg-white focus:outline-none"
          />
          {localQuery && (
            <button
              type="button"
              aria-label="Limpiar filtro del índice"
              onClick={() => setLocalQuery("")}
              className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-[#52525B] hover:bg-[#E4E4E7]"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-3">
        {groups.length === 0 ? (
          <p className="px-2 py-6 text-center text-xs text-[#71717A]">
            Sin coincidencias en la lista.
          </p>
        ) : (
          groups.map(([area, list]) => {
            const theme = getAreaVisualTheme(area);
            return (
              <div key={area} className="space-y-1">
                <div className="flex items-center justify-between px-2 py-0.5">
                  <span className="inline-flex min-w-0 items-center gap-1.5 text-xs font-bold text-[#18181B]">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: theme.hex }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{area}</span>
                  </span>
                  <span className="font-data text-xs text-[#71717A]">
                    {list.length}
                  </span>
                </div>

                <ul className="space-y-0.5">
                  {list.map((item) => {
                    const isSelected = selectedCareerId === item.career.id;
                    const isTech = item.career.tipo === "Programa técnico";
                    return (
                      <li key={item.career.id}>
                        <button
                          type="button"
                          onClick={() => onSelectCareer(item)}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors ${
                            isSelected
                              ? "bg-[#0E1117] font-semibold text-white"
                              : "font-normal text-[#3F3F46] hover:bg-[#F4F4F5] hover:text-[#0E1117]"
                          }`}
                        >
                          <span className="truncate">{item.career.nombre}</span>
                          <span
                            className={`shrink-0 text-xs ${
                              isSelected ? "text-[#C7CDD6]" : "text-[#A1A1AA]"
                            }`}
                          >
                            {isTech ? "3a" : `${item.career.duracion_anios}a`}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })
        )}
      </div>

      <div className="border-t border-[#E4E4E7] p-3">
        <button
          type="button"
          onClick={onOpenSankeyMap}
          className="inline-flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#E4E4E7] bg-[#F4F4F5] px-3 text-xs font-semibold text-[#0E1117] transition-colors hover:border-[#0E1117] hover:bg-white"
        >
          <Network className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ver mapa de conexiones</span>
        </button>
      </div>
    </nav>
  );
}
