"use client";

import React from "react";
import Link from "next/link";
import { Check, Eye, Plus } from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import { getCareerCostInfo, getCareerSalaryRange } from "@/lib/career-ui-meta";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";
import { SalaryRefHint } from "@/components/rumbo/SalaryRefHint";

interface CatalogCareerCardProps {
  item: CatalogExplorerItem;
  isComparing: boolean;
  isSelected: boolean;
  onOpenDetail: () => void;
  onToggleCompare: () => void;
}

export function CatalogCareerCard({
  item,
  isComparing,
  isSelected,
  onOpenDetail,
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
      className={`group flex flex-col justify-between overflow-hidden rounded-[18px] border-2 bg-white shadow-[0_6px_22px_-10px_rgba(11,27,58,0.12)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-lg ${
        isSelected
          ? theme.selectedBorder
          : isComparing
            ? "border-[#16A34A] ring-2 ring-[#16A34A]/20"
            : `border-[#CBD5E1] ${theme.cardHoverBorder}`
      }`}
    >
      {/* Cabecera tintada limpia por área (respeta el radio del borde sin cortes) */}
      <div
        className={`flex items-center justify-between gap-2.5 px-4 py-3 ${theme.headerTint}`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${theme.iconBox}`}
          >
            <CareerAreaIcon area={c.area} className="h-4 w-4" />
          </span>
          <span className="flex min-w-0 items-center gap-1.5 text-xs font-extrabold text-[#0B1B3A]">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${theme.dotColor}`}
              aria-hidden="true"
            />
            <span className="truncate">{c.area}</span>
          </span>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${
            isTech
              ? "border-[#86EFAC] bg-[#F0FDF4] text-[#15803D]"
              : "border-[#CBD5E1] bg-white text-[#0B1B3A]"
          }`}
        >
          {isTech ? "Técnica" : "Univ."} · {c.duracion_anios}a
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <h3 className="text-lg font-extrabold leading-snug text-[#0B1B3A]">
            <Link
              href={`/carreras/${c.id}`}
              className="transition-colors hover:text-[#F25C1F]"
            >
              {c.nombre}
            </Link>
          </h3>

          <p className="mt-2 line-clamp-2 text-sm leading-snug text-[#475569]">
            {c.salidas_laborales.slice(0, 3).join(" · ")}
          </p>

          <div className="mt-3 space-y-1.5 text-sm">
            <p className={`font-extrabold ${cost.hasPublic ? "text-[#15803D]" : "text-[#0F172A]"}`}>
              {cost.chipText}
            </p>
            <p className="inline-flex items-center gap-1 font-semibold text-[#475569]">
              <span>Ingreso inicial {salary.label}</span>
              <SalaryRefHint />
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-[#E2E8F0] pt-3.5">
          <button
            type="button"
            onClick={onOpenDetail}
            className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#0B1B3A]/25 border-b-[3px] bg-white px-3 py-1.5 text-sm font-extrabold text-[#0B1B3A] transition-all hover:border-[#0B1B3A] hover:bg-[#EEF2F8] active:translate-y-[1px]"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>Ver ficha</span>
          </button>
          <button
            type="button"
            aria-pressed={isComparing}
            onClick={onToggleCompare}
            className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-xl border-b-[3px] px-3.5 py-1.5 text-sm font-extrabold transition-all active:translate-y-[1px] ${
              isComparing
                ? "border-[#15803D] bg-[#16A34A] text-white"
                : "border-[#061024] bg-[#0B1B3A] text-white hover:bg-[#162C59]"
            }`}
          >
            {isComparing ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Listo</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Comparar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
