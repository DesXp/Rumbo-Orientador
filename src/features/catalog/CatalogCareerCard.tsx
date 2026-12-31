"use client";

import React from "react";
import Link from "next/link";
import { Check, Eye, Plus } from "lucide-react";
import type { CatalogExplorerItem } from "@/features/catalog/CareerExplorerPanel";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import { getCareerCostInfo, getCareerSalaryRange } from "@/lib/career-ui-meta";
import { CareerAreaIcon } from "@/features/shared/CareerAreaIcon";
import { SalaryRefHint } from "@/features/catalog/SalaryRefHint";

interface CatalogCareerCardProps {
  item: CatalogExplorerItem;
  isComparing: boolean;
  isSelected: boolean;
  onOpenDetail: () => void;
  onPreview?: () => void;
  onToggleCompare: () => void;
}

export function CatalogCareerCard({
  item,
  isComparing,
  isSelected,
  onOpenDetail,
  onPreview,
  onToggleCompare,
}: CatalogCareerCardProps) {
  const c = item.career;
  const isTech = c.tipo === "Programa técnico";
  const theme = getAreaVisualTheme(c.area);
  const cost = getCareerCostInfo(
    c.pension_mensual_min_soles_ref,
    c.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(c.id);

  return (
    <article
      onClick={() => onPreview?.()}
      className={`group flex flex-col justify-between overflow-hidden rounded-[20px] border bg-[#FDFBF7] p-5 transition-[border-color,box-shadow,transform] duration-150 ${
        onPreview ? "cursor-pointer" : ""
      } ${
        isSelected
          ? "border-[#0E1117] ring-2 ring-[#0E1117]/15"
          : isComparing
            ? "border-[#157A4B] ring-2 ring-[#157A4B]/20"
            : "border-[#E2DBD0] hover:border-[#0E1117]/55"
      }`}
    >
      <div>
        {/* Cabecera minimalista con punto de área (sin franjas pastel saturadas) */}
        <div className="flex items-center justify-between gap-2 pb-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2DBD0] bg-[#F6F3EC] text-[#0E1117]">
              <CareerAreaIcon area={c.area} className="h-4 w-4" />
            </span>
            <span className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-[#4E5563]">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${theme.dotColor}`}
                aria-hidden="true"
              />
              <span className="truncate">{c.area}</span>
            </span>
          </div>
          <span
            className={`font-data shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
              isTech
                ? "bg-[#EAF7F0] text-[#0F5936]"
                : "bg-[#EFEAE0] text-[#0E1117]"
            }`}
          >
            {isTech ? "Técnica" : "Univ."} · {c.duracion_anios}a
          </span>
        </div>

        <h3 className="font-display text-lg font-extrabold leading-snug text-[#0E1117]">
          <Link
            href={`/carreras/${c.id}`}
            onClick={(e) => e.stopPropagation()}
            className="transition-colors hover:text-[#B83B12]"
          >
            {c.nombre}
          </Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm leading-snug text-[#4E5563]">
          {c.salidas_laborales.slice(0, 3).join(" · ")}
        </p>

        <div className="mt-4 space-y-1 border-t border-[#E2DBD0] pt-3 text-xs">
          <p className={`font-data font-bold ${cost.hasPublic ? "text-[#157A4B]" : "text-[#0E1117]"}`}>
            {cost.chipText}
          </p>
          <p className="inline-flex items-center gap-1 font-data font-semibold text-[#4E5563]">
            <span>Ingreso inicial {salary.label}</span>
            <SalaryRefHint />
          </p>
        </div>
      </div>

      <div
        className="mt-4 flex items-center gap-2 pt-1"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onOpenDetail}
          className="inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#CBC2B3] bg-[#F6F3EC] px-3 py-1.5 text-xs font-extrabold text-[#0E1117] transition-colors hover:border-[#0E1117] hover:bg-[#EFEAE0]"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ver ficha</span>
        </button>
        <button
          type="button"
          aria-pressed={isComparing}
          onClick={onToggleCompare}
          className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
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
    </article>
  );
}
