"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ExternalLink,
  Eye,
  Plus,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/types/catalog";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import { getCareerMarketContext } from "@/lib/career-market-meta";
import { getCareerScorecard } from "@/lib/compare-metrics";
import { getCareerCostInfo, getCareerSalaryRange } from "@/lib/career-ui-meta";
import { SalaryRefHint } from "@/features/catalog/SalaryRefHint";

type SortKey = "nombre" | "duracion" | "pension" | "salario" | "demanda";

interface CatalogQuickTableProps {
  items: CatalogExplorerItem[];
  compareIds: string[];
  selectedId?: string | null;
  compact?: boolean;
  onSelectPreview: (item: CatalogExplorerItem) => void;
  onOpenDetail: (item: CatalogExplorerItem) => void;
  onToggleCompare: (id: string) => void;
}

const DEMAND_SIGNAL_STYLE = {
  alta: {
    pill: "bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]",
    bar: "bg-[#059669]",
    label: "Alta",
  },
  solida: {
    pill: "bg-[#F0F9FF] text-[#075985] border border-[#BAE6FD]",
    bar: "bg-[#0284C7]",
    label: "Sólida",
  },
  competitiva: {
    pill: "bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]",
    bar: "bg-[#D97706]",
    label: "Competitiva",
  },
} as const;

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
      setAsc(nextKey !== "salario" && nextKey !== "demanda");
    }
  }

  function applyQuickPreset(nextKey: SortKey, nextAsc: boolean) {
    setSortKey(nextKey);
    setAsc(nextAsc);
  }

  function renderSortIcon(key: SortKey) {
    if (sortKey !== key) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />;
    }
    return asc ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#0E1117]" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#0E1117]" aria-hidden="true" />
    );
  }

  const summary = useMemo(() => {
    const publicCount = items.filter(
      ({ career }) => career.pension_mensual_min_soles_ref === 0
    ).length;
    const techCount = items.filter(
      ({ career }) => career.tipo === "Programa técnico"
    ).length;
    const avgYears =
      items.length > 0
        ? (
            items.reduce((acc, { career }) => acc + career.duracion_anios, 0) /
            items.length
          ).toFixed(1)
        : "0";
    return { publicCount, techCount, uniCount: items.length - techCount, avgYears };
  }, [items]);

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
            b.career.pension_mensual_min_soles_ref ||
          a.career.pension_mensual_max_soles_ref -
            b.career.pension_mensual_max_soles_ref;
      } else if (sortKey === "demanda") {
        cmp =
          getCareerScorecard(a).demanda2030 -
          getCareerScorecard(b).demanda2030;
      } else {
        cmp =
          getCareerSalaryRange(a.career.id).min -
          getCareerSalaryRange(b.career.id).min;
      }
      return asc ? cmp : -cmp;
    });
    return list;
  }, [items, sortKey, asc]);

  const headerBtn =
    "inline-flex cursor-pointer items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#52525B] transition-colors hover:text-[#0E1117]";

  const presetBtn = (active: boolean) =>
    `cursor-pointer whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold transition-[background-color,color,border-color] duration-150 ${
      active
        ? "border-[#0E1117] bg-[#0E1117] text-white"
        : "border-[#E4E4E7] bg-white text-[#4E5563] hover:border-[#0E1117] hover:text-[#0E1117]"
    }`;

  return (
    <div className="space-y-3">
      {/* Barra analítica simplificada de Tabla */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5]/55 px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#52525B] sm:text-sm">
          <span className="inline-flex items-center gap-1.5">
            <span>
              <strong className="font-data font-semibold text-[#0E1117]">{summary.uniCount}</strong> univ.
            </span>
            <span className="text-[#A1A1AA]" aria-hidden="true">·</span>
            <span>
              <strong className="font-data font-semibold text-[#0E1117]">{summary.techCount}</strong> técnicas
            </span>
          </span>
          <span>
            <strong className="font-data font-semibold text-[#0F5936]">{summary.publicCount}</strong> con estatal
          </span>
          <span>
            Promedio:{" "}
            <strong className="font-data font-semibold text-[#0E1117]">{summary.avgYears} años</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Orden rápido de tabla">
          <span className="mr-1 text-xs font-medium text-[#71717A]">Ordenar:</span>
          <button
            type="button"
            onClick={() => applyQuickPreset("pension", true)}
            className={presetBtn(sortKey === "pension" && asc)}
          >
            Menor pensión
          </button>
          <button
            type="button"
            onClick={() => applyQuickPreset("salario", false)}
            className={presetBtn(sortKey === "salario" && !asc)}
          >
            Mayor ingreso
          </button>
          <button
            type="button"
            onClick={() => applyQuickPreset("demanda", false)}
            className={presetBtn(sortKey === "demanda" && !asc)}
          >
            Mayor demanda
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white">
        <div className="overflow-x-auto">
          <table
            className={`w-full border-collapse text-left text-sm ${
              compact ? "min-w-[540px]" : "min-w-[820px]"
            }`}
          >
            <thead>
              <tr className="border-b border-[#E4E4E7] bg-[#F4F4F5]/75">
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort("nombre")}
                    className={headerBtn}
                  >
                    <span>Carrera</span>
                    {renderSortIcon("nombre")}
                  </button>
                </th>
                <th className="px-2.5 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort("duracion")}
                    className={headerBtn}
                  >
                    <span>Formación</span>
                    {renderSortIcon("duracion")}
                  </button>
                </th>
                <th className="px-2.5 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort("pension")}
                    className={headerBtn}
                  >
                    <span>Pensión (ref.)</span>
                    {renderSortIcon("pension")}
                  </button>
                </th>
                {!compact && (
                  <>
                    <th className="px-2.5 py-3">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleSort("salario")}
                          className={headerBtn}
                        >
                          <span>Ingreso inicial</span>
                          {renderSortIcon("salario")}
                        </button>
                        <SalaryRefHint />
                      </div>
                    </th>
                    <th className="px-2.5 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort("demanda")}
                        className={headerBtn}
                      >
                        <span>Demanda 2030</span>
                        {renderSortIcon("demanda")}
                      </button>
                    </th>
                  </>
                )}
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[#52525B]">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7]">
              {sorted.map((item) => {
                const c = item.career;
                const theme = getAreaVisualTheme(c.area);
                const cost = getCareerCostInfo(
                  c.pension_mensual_min_soles_ref,
                  c.pension_mensual_max_soles_ref
                );
                const salary = getCareerSalaryRange(c.id);
                const market = getCareerMarketContext(c);
                const scorecard = getCareerScorecard(item);
                const signal = DEMAND_SIGNAL_STYLE[scorecard.demandaTono];
                const isComparing = compareIds.includes(c.id);
                const isSelected = selectedId === c.id;
                const isTech = c.tipo === "Programa técnico";
                const compactSalary = `S/ ${salary.min.toLocaleString("es-PE")} – ${salary.max.toLocaleString("es-PE")}/mes`;

                return (
                  <tr
                    key={c.id}
                    onClick={() => onSelectPreview(item)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? "bg-[#FFF7F3]" : "hover:bg-[#F4F4F5]/65"
                    }`}
                  >
                    <td className="max-w-[260px] px-4 py-3">
                      <p className="text-sm font-bold leading-snug text-[#0E1117]">
                        {c.nombre}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${theme.badgeSoft}`}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: theme.hex }}
                            aria-hidden="true"
                          />
                          <span>{c.area}</span>
                        </span>
                        {compact && (
                          <span className="font-data text-xs font-medium text-[#0F5936]">
                            {compactSalary}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-2.5 py-3">
                      <p className="text-xs font-medium text-[#18181B]">
                        {isTech ? "Técnica" : "Univ."}
                      </p>
                      <p className="font-data text-xs text-[#71717A]">
                        {c.duracion_anios} años
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-2.5 py-3">
                      <p
                        className={`font-data text-xs font-semibold ${
                          cost.hasPublic ? "text-[#0F5936]" : "text-[#18181B]"
                        }`}
                      >
                        {cost.hasPublic
                          ? `Estatal o hasta S/ ${c.pension_mensual_max_soles_ref.toLocaleString("es-PE")}*`
                          : `S/ ${c.pension_mensual_min_soles_ref.toLocaleString("es-PE")} – ${c.pension_mensual_max_soles_ref.toLocaleString("es-PE")}`}
                      </p>
                      <p className="mt-0.5 text-xs font-normal text-[#71717A]">
                        {cost.hasPublic ? "Con opción estatal" : "Solo privada"}
                      </p>
                    </td>
                    {!compact && (
                      <>
                        <td className="font-data whitespace-nowrap px-2.5 py-3 text-xs font-semibold text-[#0F5936] sm:text-sm">
                          {compactSalary}
                        </td>
                        <td className="whitespace-nowrap px-2.5 py-3">
                          <span
                            title={market.senialCorta2030}
                            className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold ${signal.pill}`}
                          >
                            <span className="inline-flex items-end gap-0.5" aria-hidden="true">
                              {[1, 2, 3, 4, 5].map((step) => (
                                <span
                                  key={step}
                                  className={`w-1 rounded-full ${
                                    step === 1
                                      ? "h-1.5"
                                      : step === 2
                                        ? "h-2"
                                        : step === 3
                                          ? "h-2.5"
                                          : step === 4
                                            ? "h-3"
                                            : "h-3.5"
                                  } ${step <= scorecard.demanda2030 ? signal.bar : "bg-[#E4E4E7]"}`}
                                />
                              ))}
                            </span>
                            <span>{signal.label}</span>
                          </span>
                        </td>
                      </>
                    )}
                    <td
                      className="whitespace-nowrap px-4 py-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenDetail(item)}
                          className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-[#D4D4D8] bg-white px-2.5 py-1 text-xs font-semibold text-[#0E1117] transition-colors hover:border-[#0E1117] hover:bg-[#F4F4F5]"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Ficha</span>
                        </button>
                        <button
                          type="button"
                          aria-pressed={isComparing}
                          onClick={() => onToggleCompare(c.id)}
                          className={`inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                            isComparing
                              ? "bg-[#059669] text-white hover:bg-[#047857]"
                              : "bg-[#0E1117] text-white hover:bg-[#27272A]"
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
                        <Link
                          href={`/carreras/${c.id}`}
                          aria-label={`Abrir página completa de ${c.nombre}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#52525B] transition-colors hover:border-[#0E1117] hover:text-[#0E1117]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-[#71717A]">
        *Montos e ingresos son referenciales (contrasta en Mi Carrera · MTPE). Todas las carreras en instituciones licenciadas por SUNEDU/MINEDU pueden aplicar a Beca 18 (PRONABEC) según requisitos y SISFOH.
      </p>
    </div>
  );
}
