"use client";

import React from "react";
import Link from "next/link";
import { Check, Eye, Heart, Plus } from "lucide-react";
import type { CatalogExplorerItem } from "@/types/catalog";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import {
  formatEscoLine,
  getCareerEscoProfile,
} from "@/lib/career-esco-profile";
import {
  getCareerActivityDomain,
  getCareerWorkContexts,
} from "@/lib/career-guidance-tags";
import {
  cleanUiCopy,
  getCareerCostInfo,
  getCareerSalaryRange,
} from "@/lib/career-ui-meta";
import { CareerEditorialImage } from "@/features/catalog/CareerEditorialImage";
import { SalaryRefHint } from "@/features/catalog/SalaryRefHint";

interface CatalogCareerCardProps {
  item: CatalogExplorerItem;
  isComparing: boolean;
  isSaved?: boolean;
  isSelected: boolean;
  hideCosts?: boolean;
  onOpenDetail: () => void;
  onPreview?: () => void;
  onToggleCompare: () => void;
  onToggleSaved?: () => void;
}

export function CatalogCareerCard({
  item,
  isComparing,
  isSaved = false,
  isSelected,
  hideCosts = false,
  onOpenDetail,
  onPreview,
  onToggleCompare,
  onToggleSaved,
}: CatalogCareerCardProps) {
  const c = item.career;
  const theme = getAreaVisualTheme(c.area);
  const activity = getCareerActivityDomain(c);
  const workContexts = getCareerWorkContexts(item.entornos);
  const cost = getCareerCostInfo(
    c.pension_mensual_min_soles_ref,
    c.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(c.id);
  const compactSalary = `S/ ${salary.min.toLocaleString("es-PE")} – ${salary.max.toLocaleString("es-PE")}/mes`;
  const shortPension = cost.hasPublic
    ? `Estatal o hasta S/ ${c.pension_mensual_max_soles_ref.toLocaleString("es-PE")}*`
    : `S/ ${c.pension_mensual_min_soles_ref.toLocaleString("es-PE")} – ${c.pension_mensual_max_soles_ref.toLocaleString("es-PE")}`;
  const isTech = c.tipo === "Programa técnico";
  const activitySummary = item.diaReal
    ? cleanUiCopy(item.diaReal)
    : c.intereses_afines.slice(0, 3).join(", ");
  const esco = getCareerEscoProfile(c.id);
  const knowledgeBase = esco
    ? formatEscoLine(esco.conocimientos)
    : c.cursos_relacionados.slice(0, 3).join(", ");
  const coreSkills = esco
    ? formatEscoLine(esco.aptitudes)
    : item.habilidadesHumanas.slice(0, 2).join(", ");

  return (
    <article
      className={`group flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-white transition-[border-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] sm:flex-row sm:items-stretch ${
        isSelected
          ? "border-[#0E1117] shadow-md"
          : isComparing
            ? "border-[#059669] shadow-sm"
            : "border-[#E4E4E7] hover:border-[#A1A1AA] hover:shadow-md"
      }`}
    >
      <div className="relative shrink-0 sm:flex">
        <CareerEditorialImage
          careerId={c.id}
          area={c.area}
          variant="portrait"
        />
        <span className="absolute bottom-3 left-3 inline-flex items-center rounded-full bg-white/95 px-2.5 py-1 text-xs font-medium text-[#18181B] shadow-sm backdrop-blur-sm">
          {c.duracion_anios} años · {isTech ? "Técnica" : "Univ."}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${theme.badgeSoft}`}
            >
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: theme.hex }}
                aria-hidden="true"
              />
              <span className="truncate">{c.area}</span>
            </span>

            {onPreview && (
              <button
                type="button"
                onClick={onPreview}
                aria-label={`Vista rápida de ${c.nombre}`}
                className="hidden shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#0E1117] xl:inline-flex"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Vista rápida</span>
              </button>
            )}
          </div>

          <h3 className="mt-2.5 text-xl font-extrabold leading-tight tracking-[-0.015em] text-[#0E1117]">
            <Link
              href={`/carreras/${c.id}`}
              className="transition-colors hover:text-[#D94B1E]"
            >
              {c.nombre}
            </Link>
          </h3>

          {/* Entorno de trabajo (Work Context O*NET) + dominio de actividad + convalidación */}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#71717A]">
            <span>{activity.label}</span>
            {workContexts.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#52525B]">
                  {workContexts.slice(0, 2).join(", ")}
                </span>
              </>
            )}
            {isTech && (
              <span className="rounded-full bg-[#ECFDF5] px-2 py-0.5 text-xs font-medium text-[#065F46]">
                Convalidable*
              </span>
            )}
          </div>

          {/* Actividades centrales (Work Activities O*NET) */}
          <p className="mt-2 line-clamp-2 text-sm font-normal leading-relaxed text-[#3F3F46]">
            {activitySummary}
          </p>

          {/* Conocimientos técnicos y aptitudes curados desde ESCO (separados por comas) */}
          <dl className="mt-3 space-y-1.5 border-t border-[#F4F4F5] pt-2.5 text-xs">
            {knowledgeBase && (
              <div className="flex items-baseline gap-x-1.5">
                <dt className="shrink-0 font-medium text-[#71717A]">
                  Conocimientos:
                </dt>
                <dd className="line-clamp-2 min-w-0 font-normal text-[#18181B]">
                  {knowledgeBase}
                </dd>
              </div>
            )}
            {coreSkills && (
              <div className="flex items-baseline gap-x-1.5">
                <dt className="shrink-0 font-medium text-[#71717A]">
                  Aptitudes:
                </dt>
                <dd className="line-clamp-2 min-w-0 font-normal text-[#3F3F46]">
                  {coreSkills}
                </dd>
              </div>
            )}
          </dl>

          {!hideCosts && (
            <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-[#E4E4E7] pt-3">
              <div>
                <dt className="text-xs font-normal text-[#71717A]">
                  Pensión (ref.)
                </dt>
                <dd className="font-data mt-0.5 text-xs font-semibold text-[#18181B] sm:text-sm">
                  {shortPension}
                </dd>
              </div>
              <div>
                <dt className="inline-flex items-center gap-1 text-xs font-normal text-[#71717A]">
                  <span>Ingreso inicial (ref.)</span>
                  <SalaryRefHint />
                </dt>
                <dd className="font-data mt-0.5 whitespace-nowrap text-xs font-semibold text-[#0F5936] sm:text-sm">
                  {compactSalary}
                </dd>
              </div>
            </dl>
          )}
        </div>

        {/* Botones calmados: Me llama (sin presión financiera), Ver ficha y Comparar */}
        <div className="mt-4 flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onOpenDetail}
            className="min-h-10 flex-1 cursor-pointer whitespace-nowrap rounded-full border border-[#D4D4D8] bg-[#F4F4F5]/70 px-3.5 text-xs font-semibold text-[#0E1117] transition-[background-color,border-color,transform] duration-150 hover:border-[#0E1117] hover:bg-[#F4F4F5] active:scale-[0.98] motion-reduce:active:scale-100 sm:text-sm"
          >
            Ver ficha
          </button>
          {onToggleSaved && (
            <button
              type="button"
              aria-pressed={isSaved}
              aria-label={
                isSaved
                  ? `Quitar ${c.nombre} de Me llaman`
                  : `Guardar ${c.nombre} en Me llaman`
              }
              title={isSaved ? "Guardada en Me llaman" : "Me llama (guardar sin presión)"}
              onClick={onToggleSaved}
              className={`inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border text-xs font-semibold transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.96] motion-reduce:active:scale-100 sm:w-auto sm:px-3 ${
                isSaved
                  ? "border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C] hover:bg-[#FFE4E6]"
                  : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#BE123C] hover:text-[#BE123C]"
              }`}
            >
              <Heart
                className="h-4 w-4 shrink-0"
                fill={isSaved ? "currentColor" : "none"}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {isSaved ? "Guardada" : "Me llama"}
              </span>
            </button>
          )}
          <button
            type="button"
            aria-pressed={isComparing}
            onClick={onToggleCompare}
            className={`inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full border px-3 text-xs font-semibold transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.98] motion-reduce:active:scale-100 ${
              isComparing
                ? "border-[#059669] bg-[#059669] text-white hover:bg-[#047857]"
                : "border-[#E4E4E7] bg-white text-[#3F3F46] hover:border-[#0E1117] hover:text-[#0E1117]"
            }`}
          >
            {isComparing ? (
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{isComparing ? "Lista" : "Comparar"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
