"use client";

import React, { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, ChevronRight, Heart, Plus } from "lucide-react";
import type { CatalogExplorerItem } from "@/types/catalog";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import type { EscoSecondaryActivity } from "@/lib/career-esco-activities";
import type { ActivityDomainId } from "@/lib/career-guidance-tags";
import {
  formatEscoLine,
  getCareerEscoProfile,
} from "@/lib/career-esco-profile";

export interface SecondaryMapRow {
  item: CatalogExplorerItem;
  area: string;
  secondaryReason: string;
}

interface CatalogMapResultsProps {
  selectedLabel: string | null;
  activeFilterMode: "all" | "activity" | "area";
  domainLabels: ReadonlyMap<ActivityDomainId, string>;
  rows: Array<{
    item: CatalogExplorerItem;
    area: string;
    secondaryActivities?: readonly EscoSecondaryActivity[];
  }>;
  secondaryRows?: SecondaryMapRow[];
  savedIds: string[];
  compareIds: string[];
  onOpenDetail: (item: CatalogExplorerItem) => void;
  onToggleSaved: (id: string, name: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenInGallery: () => void;
}

function getInstitutionLabel(careerId: string, isTech: boolean): string {
  if (careerId === "C23") return "Univ. o EESP (pedagógico)";
  return isTech ? "Instituto técnico" : "Universidad";
}

export function CatalogMapResults({
  selectedLabel,
  activeFilterMode,
  domainLabels,
  rows,
  secondaryRows = [],
  savedIds,
  compareIds,
  onOpenDetail,
  onToggleSaved,
  onToggleCompare,
  onOpenInGallery,
}: CatalogMapResultsProps) {
  const prefersReduced = useReducedMotion();

  // Fija las carreras marcadas con "Me llama" arriba (se mantiene también tras recargar)
  const orderedRows = useMemo(() => {
    const savedSet = new Set(savedIds);
    const pinned: typeof rows = [];
    const rest: typeof rows = [];
    for (const row of rows) {
      if (savedSet.has(row.item.career.id)) pinned.push(row);
      else rest.push(row);
    }
    return [...pinned, ...rest];
  }, [rows, savedIds]);

  const countsSummary = useMemo(() => {
    let uni = 0;
    let tec = 0;
    for (const row of rows) {
      if (row.item.career.tipo === "Programa técnico") tec += 1;
      else uni += 1;
    }
    return { uni, tec };
  }, [rows]);

  const hasEducation =
    rows.some((r) => r.item.career.id === "C23") ||
    secondaryRows.some((r) => r.item.career.id === "C23");

  function renderCard(
    item: CatalogExplorerItem,
    area: string,
    extraLine: string | null,
    isSecondary: boolean
  ) {
    const c = item.career;
    const theme = getAreaVisualTheme(area);
    const esco = getCareerEscoProfile(c.id);
    const knowledge =
      extraLine ??
      (esco
        ? formatEscoLine(esco.conocimientos)
        : c.cursos_relacionados.join(", "));
    const isTech = c.tipo === "Programa técnico";
    const isSaved = savedIds.includes(c.id);
    const isComparing = compareIds.includes(c.id);

    return (
      <article
        key={`${isSecondary ? "sec-" : ""}${c.id}`}
        style={{ borderLeftColor: theme.hex }}
        className={`group min-w-0 rounded-xl border border-l-[3px] px-4 py-3 transition-[transform,box-shadow,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-[1px] hover:shadow-[0_8px_18px_-12px_rgba(14,17,23,0.18)] motion-reduce:hover:translate-y-0 ${
          isComparing
            ? "border-[#059669]/55 bg-white"
            : isSaved
              ? "border-[#FDA4AF]/80 bg-[#FFF1F2]/25"
              : isSecondary
                ? "border-dashed border-[#D4D4D8] bg-[#FAFAFA] hover:border-[#A1A1AA]"
                : "border-[#E4E4E7] bg-white hover:border-[#D4D4D8]"
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpenDetail(item)}
            className="min-w-0 flex-1 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1117]/20"
          >
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-[#3F3F46]">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: theme.hex }}
                  aria-hidden="true"
                />
                <span>{area}</span>
              </span>
              <span className="whitespace-nowrap font-medium text-[#52525B]">
                {c.duracion_anios} años · {getInstitutionLabel(c.id, isTech)}
              </span>
              {isTech && (
                <span className="rounded-full bg-[#ECFDF5] px-1.5 py-0.5 text-xs font-semibold text-[#065F46]">
                  Convalidable*
                </span>
              )}
              {isSecondary && (
                <span className="rounded-full border border-dashed border-[#A1A1AA] bg-white px-1.5 py-0.5 text-xs font-semibold text-[#3F3F46]">
                  Ruta afín
                </span>
              )}
              {isSaved && (
                <span className="rounded-full bg-[#FFF1F2] px-1.5 py-0.5 text-xs font-semibold text-[#BE123C]">
                  Fijada
                </span>
              )}
            </div>

            <h3 className="mt-0.5 inline-flex max-w-full items-center gap-1 text-[15px] font-bold leading-snug text-[#0E1117] transition-colors group-hover:text-[#D94B1E]">
              <span className="truncate">{c.nombre}</span>
              <ChevronRight
                className="h-3.5 w-3.5 shrink-0 text-[#52525B] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#D94B1E]"
                aria-hidden="true"
              />
            </h3>
          </button>

          <div className="flex shrink-0 items-center gap-1 pt-0.5">
            <button
              type="button"
              aria-pressed={isSaved}
              aria-label={
                isSaved
                  ? `Quitar ${c.nombre} de Me llaman`
                  : `Guardar ${c.nombre} en Me llaman`
              }
              title={
                isSaved ? "Fijada arriba (Me llama)" : "Fijar arriba (Me llama)"
              }
              onClick={() => onToggleSaved(c.id, c.nombre)}
              className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.9] motion-reduce:active:scale-100 ${
                isSaved
                  ? "border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]"
                  : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#BE123C] hover:text-[#BE123C]"
              }`}
            >
              <Heart
                className="h-3.5 w-3.5"
                fill={isSaved ? "currentColor" : "none"}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              aria-pressed={isComparing}
              aria-label={
                isComparing
                  ? `Quitar ${c.nombre} del comparador`
                  : `Agregar ${c.nombre} al comparador`
              }
              title={isComparing ? "En el comparador" : "Comparar"}
              onClick={() => onToggleCompare(c.id)}
              className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.9] motion-reduce:active:scale-100 ${
                isComparing
                  ? "border-[#059669] bg-[#059669] text-white"
                  : "border-[#E4E4E7] bg-white text-[#3F3F46] hover:border-[#0E1117] hover:text-[#0E1117]"
              }`}
            >
              {isComparing ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(item)}
          className="mt-0.5 block w-full cursor-pointer text-left"
        >
          <p className="line-clamp-1 text-xs text-[#52525B]">{knowledge}</p>
        </button>
      </article>
    );
  }

  return (
    <div className="flex flex-col rounded-2xl border border-[#E4E4E7] bg-white p-4 sm:p-5 xl:h-[640px]">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E4E4E7]/80 pb-3 sm:flex-nowrap">
        <div className="min-w-0">
          <p className="text-[17px] font-extrabold leading-snug tracking-tight text-[#0E1117]">
            {selectedLabel
              ? activeFilterMode === "activity"
                ? `${selectedLabel} · ${rows.length} ${rows.length === 1 ? "principal" : "principales"}`
                : `${selectedLabel} · ${rows.length}`
              : `Carreras conectadas (${rows.length})`}
          </p>
          <p className="mt-0.5 text-xs text-[#52525B]">
            {countsSummary.uni > 0 && countsSummary.tec > 0
              ? `${countsSummary.uni} en universidad · ${countsSummary.tec} en instituto técnico`
              : countsSummary.uni > 0
                ? `${countsSummary.uni} en universidad`
                : `${countsSummary.tec} en instituto técnico`}
            {secondaryRows.length > 0
              ? ` · +${secondaryRows.length} rutas afines`
              : ""}
          </p>
        </div>
        {selectedLabel && (
          <button
            type="button"
            onClick={onOpenInGallery}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#0E1117] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#27272A]"
          >
            <span>Ver en Galería</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Único scroll interno de la vista Mapa; pb-16 libra el botón flotante Asistente IA */}
      <motion.div
        key={`${selectedLabel ?? "all"}-${rows.length}-${secondaryRows.length}`}
        initial={prefersReduced ? false : { opacity: 0.45, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
        className="mt-3 grid grid-cols-1 gap-2.5 pb-16 md:grid-cols-2 xl:min-h-0 xl:flex-1 xl:grid-cols-1 xl:overflow-y-auto xl:pr-1 3xl:grid-cols-2"
      >
        {orderedRows.map(({ item, area, secondaryActivities }) => {
          const secLine =
            activeFilterMode === "area" &&
            secondaryActivities &&
            secondaryActivities.length > 0
              ? `Rutas afines: ${secondaryActivities
                  .map((s) => domainLabels.get(s.domain) ?? s.domain)
                  .join(", ")}`
              : null;
          return renderCard(item, area, secLine, false);
        })}

        {secondaryRows.length > 0 && (
          <>
            <p className="mt-2 border-t border-dashed border-[#D4D4D8] px-1 pt-2.5 text-xs font-bold text-[#3F3F46] md:col-span-2 xl:col-span-1 3xl:col-span-2">
              También comparten esta actividad (rutas afines) · {secondaryRows.length}
            </p>
            {secondaryRows.map(({ item, area, secondaryReason }) =>
              renderCard(item, area, `También incluye: ${secondaryReason}`, true)
            )}
          </>
        )}

        {hasEducation && (
          <p className="px-1 pt-1 text-xs leading-relaxed text-[#52525B] md:col-span-2 xl:col-span-1 3xl:col-span-2">
            Nota: <strong>Educación</strong> también se dicta en Escuelas de Educación Superior Pedagógica (<strong>EESP</strong>) públicas y privadas licenciadas por MINEDU.
          </p>
        )}
      </motion.div>
    </div>
  );
}
