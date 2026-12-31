"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Heart, Plus } from "lucide-react";
import type { CatalogExplorerItem } from "@/types/catalog";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import {
  formatEscoLine,
  getCareerEscoProfile,
} from "@/lib/career-esco-profile";

interface CatalogMapResultsProps {
  selectedLabel: string | null;
  rows: Array<{ item: CatalogExplorerItem; area: string }>;
  savedIds: string[];
  compareIds: string[];
  onOpenDetail: (item: CatalogExplorerItem) => void;
  onToggleSaved: (id: string, name: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenInGallery: () => void;
}

export function CatalogMapResults({
  selectedLabel,
  rows,
  savedIds,
  compareIds,
  onOpenDetail,
  onToggleSaved,
  onToggleCompare,
  onOpenInGallery,
}: CatalogMapResultsProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div className="flex flex-col rounded-2xl border border-[#E4E4E7] bg-white p-5 xl:h-[620px]">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#F4F4F5] pb-4">
        <div className="min-w-0">
          <p className="text-base font-extrabold leading-snug tracking-tight text-[#0E1117]">
            {selectedLabel
              ? `${selectedLabel} · ${rows.length} ${rows.length === 1 ? "carrera" : "carreras"}`
              : `Carreras conectadas (${rows.length})`}
          </p>
          <p className="mt-0.5 text-xs text-[#71717A]">
            Toca un bloque del mapa para actualizar esta lista.
          </p>
        </div>
        {selectedLabel && (
          <button
            type="button"
            onClick={onOpenInGallery}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#0E1117] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#27272A]"
          >
            <span>Ver en Galería</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <motion.div
        key={selectedLabel ?? "all"}
        initial={prefersReduced ? false : { opacity: 0.4, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
        className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:flex-1 xl:grid-cols-1 xl:overflow-y-auto xl:pr-1"
      >
        {rows.map(({ item, area }) => {
          const c = item.career;
          const theme = getAreaVisualTheme(area);
          const esco = getCareerEscoProfile(c.id);
          const knowledge = esco
            ? formatEscoLine(esco.conocimientos)
            : c.cursos_relacionados.join(", ");
          const isTech = c.tipo === "Programa técnico";
          const isSaved = savedIds.includes(c.id);
          const isComparing = compareIds.includes(c.id);

          return (
            <article
              key={c.id}
              style={{ borderLeftColor: theme.hex }}
              className={`group flex min-w-0 flex-col justify-between gap-2.5 rounded-xl border border-l-[3px] bg-white p-3.5 transition-[transform,box-shadow,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-[1px] hover:shadow-[0_10px_22px_-12px_rgba(14,17,23,0.16)] motion-reduce:hover:translate-y-0 ${
                isComparing
                  ? "border-[#059669]/55"
                  : isSaved
                    ? "border-[#FDA4AF]/80"
                    : "border-[#E4E4E7] hover:border-[#D4D4D8]"
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B]">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: theme.hex }}
                      aria-hidden="true"
                    />
                    <span>{area}</span>
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#71717A]">
                    <span>
                      {c.duracion_anios}a · {isTech ? "Técnica" : "Univ."}
                    </span>
                    {isTech && (
                      <span className="rounded-full bg-[#ECFDF5] px-2 py-0.5 text-xs font-semibold text-[#065F46]">
                        Convalidable*
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="mt-1.5 text-sm font-bold leading-snug text-[#0E1117] transition-colors group-hover:text-[#0E1117]">
                  {c.nombre}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#52525B]">
                  {knowledge}
                </p>
              </div>

              <div className="flex items-center gap-1.5 border-t border-[#F4F4F5] pt-2.5">
                <button
                  type="button"
                  onClick={() => onOpenDetail(item)}
                  className="min-h-9 flex-1 cursor-pointer rounded-full border border-[#D4D4D8] bg-[#F4F4F5]/75 px-3 text-xs font-semibold text-[#0E1117] transition-[background-color,border-color,transform] duration-150 hover:border-[#0E1117] hover:bg-[#F4F4F5] active:scale-[0.98]"
                >
                  Ver ficha
                </button>
                <button
                  type="button"
                  aria-pressed={isSaved}
                  aria-label={
                    isSaved
                      ? `Quitar ${c.nombre} de Me llaman`
                      : `Guardar ${c.nombre} en Me llaman`
                  }
                  title={isSaved ? "Guardada en Me llaman" : "Me llama"}
                  onClick={() => onToggleSaved(c.id, c.nombre)}
                  className={`inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.9] motion-reduce:active:scale-100 ${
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
                  onClick={() => onToggleCompare(c.id)}
                  className={`inline-flex min-h-9 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full border px-3 text-xs font-semibold transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.98] ${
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
                  <span>{isComparing ? "Lista" : "Comparar"}</span>
                </button>
              </div>
            </article>
          );
        })}
      </motion.div>
    </div>
  );
}
