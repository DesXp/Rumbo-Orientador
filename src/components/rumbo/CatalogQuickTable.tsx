"use client";

import React, { useMemo, useState } from "react";
import { ArrowUpDown, Check, Eye, Plus } from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import { getCareerCostInfo, getCareerSalaryRange } from "@/lib/career-ui-meta";

type SortKey = "nombre" | "duracion" | "pension" | "salario";

interface CatalogQuickTableProps {
  items: CatalogExplorerItem[];
  compareIds: string[];
  selectedId?: string | null;
  compact?: boolean;
  onSelectPreview: (item: CatalogExplorerItem) => void;
  onOpenDetail: (item: CatalogExplorerItem) => void;
  onToggleCompare: (id: string) => void;
}

function parseSalaryMin(label: string): number {
  const match = label.replace(/,/g, "").match(/\d+/);
  return match ? Number(match[0]) : 0;
}

export function CatalogQuickTable({
  items,
  compareIds,
  selectedId,
  compact = false,
  onSelectPreview,
  onOpenDetail,
  onToggleCompare,
}: CatalogQuickTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("pension");
  const [asc, setAsc] = useState(true);

  function handleSort(nextKey: SortKey) {
    if (sortKey === nextKey) {
      setAsc((prev) => !prev);
    } else {
      setSortKey(nextKey);
      setAsc(nextKey !== "salario");
    }
  }

  const sorted = useMemo(() => {
    const list = [...items];
    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "nombre") {
        cmp = a.career.nombre.localeCompare(b.career.nombre, "es");
      } else if (sortKey === "duracion") {
        cmp = a.career.duracion_anios - b.career.duracion_anios;
      } else if (sortKey === "pension") {
        cmp =
          a.career.pension_mensual_min_soles_ref -
          b.career.pension_mensual_min_soles_ref;
      } else {
        cmp =
          parseSalaryMin(getCareerSalaryRange(a.career.id).label) -
          parseSalaryMin(getCareerSalaryRange(b.career.id).label);
      }
      return asc ? cmp : -cmp;
    });
    return list;
  }, [items, sortKey, asc]);

  const headerBtn =
    "inline-flex cursor-pointer items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#4E5563] hover:text-[#0E1117]";

  return (
    <div className="overflow-hidden rounded-[20px] border border-[#E2DBD0] bg-[#FDFBF7]">
      <div className="overflow-x-auto">
        <table
          className={`w-full border-collapse text-left text-sm ${
            compact ? "min-w-[560px]" : "min-w-[680px]"
          }`}
        >
          <thead>
            <tr className="border-b border-[#E2DBD0] bg-[#EFEAE0]/65">
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => handleSort("nombre")}
                  className={headerBtn}
                >
                  <span>Carrera</span>
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </th>
              <th className="px-2.5 py-3">
                <button
                  type="button"
                  onClick={() => handleSort("duracion")}
                  className={headerBtn}
                >
                  <span>Duración</span>
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </th>
              <th className="px-2.5 py-3">
                <button
                  type="button"
                  onClick={() => handleSort("pension")}
                  className={headerBtn}
                >
                  <span>Pensión ref.</span>
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </th>
              {!compact && (
                <th className="px-2.5 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort("salario")}
                    className={headerBtn}
                  >
                    <span>Ingreso inicial</span>
                    <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </th>
              )}
              <th className="px-3 py-3 text-right text-xs font-extrabold uppercase tracking-wider text-[#4E5563]">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2DBD0]">
            {sorted.map((item) => {
              const c = item.career;
              const theme = getAreaVisualTheme(c.area);
              const cost = getCareerCostInfo(
                c.pension_mensual_min_soles_ref,
                c.pension_mensual_max_soles_ref
              );
              const salary = getCareerSalaryRange(c.id);
              const isComparing = compareIds.includes(c.id);
              const isSelected = selectedId === c.id;
              const isTech = c.tipo === "Programa técnico";

              return (
                <tr
                  key={c.id}
                  onClick={() => onSelectPreview(item)}
                  className={`cursor-pointer transition-colors ${
                    isSelected ? "bg-[#EFEAE0]/70" : "hover:bg-[#F6F3EC]"
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${theme.dotColor}`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="font-display text-sm font-extrabold text-[#0E1117]">
                          {c.nombre}
                        </p>
                        <p className="text-xs text-[#4E5563]">
                          {c.area} · {isTech ? "Técnica" : "Univ."}
                          {compact ? ` · ${salary.label}` : ""}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="font-data whitespace-nowrap px-2.5 py-3 text-xs font-bold text-[#0E1117]">
                    {c.duracion_anios}a
                  </td>
                  <td
                    className={`font-data whitespace-nowrap px-2.5 py-3 text-xs font-bold ${
                      cost.hasPublic ? "text-[#157A4B]" : "text-[#0E1117]"
                    }`}
                  >
                    {cost.hasPublic ? "Pública S/ 0" : cost.chipText}
                  </td>
                  {!compact && (
                    <td className="font-data whitespace-nowrap px-2.5 py-3 text-xs font-semibold text-[#4E5563]">
                      {salary.label}
                    </td>
                  )}
                  <td
                    className="whitespace-nowrap px-3 py-3 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(item)}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#CBC2B3] bg-[#FDFBF7] px-2.5 py-1 text-xs font-bold text-[#0E1117] hover:border-[#0E1117] hover:bg-[#EFEAE0]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ver ficha</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={isComparing}
                        onClick={() => onToggleCompare(c.id)}
                        className={`inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                          isComparing
                            ? "bg-[#157A4B] text-[#FDFBF7]"
                            : "bg-[#0E1117] text-[#FDFBF7] hover:bg-[#1F2937]"
                        }`}
                      >
                        {isComparing ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Listo</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Comparar</span>
                          </>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
