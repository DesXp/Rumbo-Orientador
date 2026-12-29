"use client";

import React from "react";
import Link from "next/link";
import { Check, Eye, ExternalLink, Plus, X } from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import { cleanUiCopy, getCareerCostInfo, getCareerSalaryRange } from "@/lib/career-ui-meta";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";
import { Button } from "@/components/ui/button";

interface CatalogQuickInspectorProps {
  item: CatalogExplorerItem;
  isComparing: boolean;
  onOpenDetail: () => void;
  onToggleCompare: () => void;
  onClose: () => void;
}

export function CatalogQuickInspector({
  item,
  isComparing,
  onOpenDetail,
  onToggleCompare,
  onClose,
}: CatalogQuickInspectorProps) {
  const c = item.career;
  const theme = getAreaVisualTheme(c.area);
  const cost = getCareerCostInfo(
    c.pension_mensual_min_soles_ref,
    c.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(c.id);
  const isTech = c.tipo === "Programa técnico";

  return (
    <aside
      aria-label={`Vista rápida de ${c.nombre}`}
      className="hidden xl:sticky xl:top-24 xl:block xl:self-start"
    >
      <div className="overflow-hidden rounded-[22px] border border-[#E2DBD0] bg-[#FDFBF7]">
        <div className="bg-[#0E1117] p-5 text-[#FDFBF7]">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${theme.dotColor}`} aria-hidden="true" />
              <span className="font-data text-xs font-semibold text-[#D6D0C4]">
                {c.area} · {isTech ? "Técnica" : "Univ."}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar vista rápida"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-[#FDFBF7] hover:bg-white/20"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/12 text-[#FDFBF7]">
              <CareerAreaIcon area={c.area} className="h-5 w-5" />
            </span>
            <h3 className="font-display text-lg font-extrabold leading-snug text-[#FDFBF7]">
              {c.nombre}
            </h3>
          </div>
        </div>

        <div className="space-y-4 p-5">
          <dl className="divide-y divide-[#E2DBD0] border-y border-[#E2DBD0] text-xs">
            <div className="flex justify-between py-2">
              <dt className="text-[#4E5563]">Duración</dt>
              <dd className="font-data font-bold text-[#0E1117]">{c.duracion_anios} años</dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-[#4E5563]">Pensión ref.</dt>
              <dd className={`font-data font-bold ${cost.hasPublic ? "text-[#157A4B]" : "text-[#0E1117]"}`}>
                {cost.hasPublic ? "Pública S/ 0" : cost.chipText}
              </dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-[#4E5563]">Ingreso inicial</dt>
              <dd className="font-data font-bold text-[#0E1117]">{salary.label}</dd>
            </div>
          </dl>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
              Un día real
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#4E5563]">
              {cleanUiCopy(item.diaReal)}
            </p>
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <Button variant="primary" size="sm" onClick={onOpenDetail} className="w-full">
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>Abrir ficha completa</span>
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={isComparing}
                onClick={onToggleCompare}
                className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                  isComparing
                    ? "bg-[#157A4B] text-[#FDFBF7]"
                    : "border border-[#CBC2B3] bg-[#F6F3EC] text-[#0E1117] hover:border-[#0E1117]"
                }`}
              >
                {isComparing ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                <span>{isComparing ? "Listo" : "Comparar"}</span>
              </button>
              <Link
                href={`/carreras/${c.id}`}
                className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-[#CBC2B3] bg-[#F6F3EC] px-3 py-1.5 text-xs font-bold text-[#0E1117] hover:border-[#0E1117]"
              >
                <span>Página</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
