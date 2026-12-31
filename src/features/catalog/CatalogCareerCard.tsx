"use client";

import React from "react";
import Link from "next/link";
import { Check, Eye, Plus } from "lucide-react";
import type { CatalogExplorerItem } from "@/types/catalog";
import { getCareerCostInfo, getCareerSalaryRange } from "@/lib/career-ui-meta";
import { CareerEditorialImage } from "@/features/catalog/CareerEditorialImage";
import { SalaryRefHint } from "@/features/catalog/SalaryRefHint";

interface CatalogCareerCardProps {
  item: CatalogExplorerItem;
  isComparing: boolean;
  isSelected: boolean;
  onOpenDetail: () => void;
  onPreview?: () => void;
  onToggleCompare: () => void;
}

export function CatalogCareerCard({ item, isComparing, isSelected, onOpenDetail, onPreview, onToggleCompare }: CatalogCareerCardProps) {
  const c = item.career;
  const cost = getCareerCostInfo(c.pension_mensual_min_soles_ref, c.pension_mensual_max_soles_ref);
  const salary = getCareerSalaryRange(c.id);
  return (
    <article className={`flex min-w-0 flex-col overflow-hidden rounded-[20px] border bg-[#FFFDF8] transition-colors ${
      isSelected ? "border-[#315B48]" : isComparing ? "border-[#157A4B]" : "border-[#DED7C9]"
    }`}>
      <div className="relative">
        <CareerEditorialImage careerId={c.id} area={c.area} />
        {onPreview && (
          <button type="button" onClick={onPreview} aria-label={`Vista rápida de ${c.nombre}`}
            className="absolute right-3 bottom-3 hidden min-h-10 items-center gap-1.5 rounded-lg bg-[#0E1117]/85 px-3 text-sm font-bold text-white hover:bg-[#0E1117] xl:inline-flex">
            <Eye className="h-4 w-4" aria-hidden="true" /> Vista rápida
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm font-bold text-[#41604E]">{c.area} · {c.tipo === "Programa técnico" ? "Técnica" : "Universitaria"}</p>
        <h3 className="font-display mt-1 text-xl font-extrabold leading-snug text-[#17201D]">
          <Link href={`/carreras/${c.id}`} className="hover:underline">{c.nombre}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#4E5563]">{c.salidas_laborales.slice(0, 3).join(" · ")}</p>
        <dl className="mt-4 space-y-1 border-t border-[#DED7C9] pt-3 text-sm text-[#4E5563]">
          <div className="flex flex-wrap justify-between gap-x-2"><dt>Duración</dt><dd className="font-bold text-[#17201D]">{c.duracion_anios} años</dd></div>
          <div className="flex flex-wrap justify-between gap-x-2"><dt>Pensión referencial</dt><dd className="font-bold text-[#17201D]">{cost.chipText}</dd></div>
          <div className="flex flex-wrap justify-between gap-x-2"><dt className="inline-flex items-center gap-1">Ingreso inicial <SalaryRefHint /></dt><dd className="font-bold text-[#17201D]">{salary.label}</dd></div>
        </dl>
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          <button type="button" onClick={onOpenDetail} className="min-h-11 flex-1 rounded-xl border border-[#CBC2B3] bg-[#F5F1E8] px-3 text-sm font-bold text-[#17201D] hover:border-[#17201D]">Ver ficha</button>
          <button type="button" aria-pressed={isComparing} onClick={onToggleCompare}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[#17201D] px-3 text-sm font-bold text-white hover:bg-[#315B48]">
            {isComparing ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
            {isComparing ? "En comparación" : "Comparar"}
          </button>
        </div>
      </div>
    </article>
  );
}
