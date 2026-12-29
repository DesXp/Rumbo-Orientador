"use client";

import React from "react";
import {
  BookmarkCheck,
  BookmarkPlus,
  FileCode2,
  Printer,
  RotateCcw,
  Share2,
  SlidersHorizontal,
} from "lucide-react";
import type { OrientarResponse } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { RumboAtmosphere } from "@/components/rumbo/RumboAtmosphere";

interface ResultsHeaderBannerProps {
  result: OrientarResponse;
  savedLocally: boolean;
  onShareWhatsapp: () => void;
  onDownloadHtml: () => void;
  onPrintPdf: () => void;
  onSaveLocalProfile: () => void;
  onOpenRefine?: () => void;
  onRestart: () => void;
}

export function ResultsHeaderBanner({
  result,
  savedLocally,
  onShareWhatsapp,
  onDownloadHtml,
  onPrintPdf,
  onSaveLocalProfile,
  onOpenRefine,
  onRestart,
}: ResultsHeaderBannerProps) {
  const sourceLabel =
    result.proveedorUsado === "gemini" || result.proveedorUsado === "openrouter"
      ? "Catálogo oficial Perú · Apoyo IA"
      : "Catálogo oficial Perú";

  const budgetSummary = result.resumenPerfil.presupuestoConfirmado
    ? `Presupuesto ref. S/ ${result.resumenPerfil.presupuestoMensual.toLocaleString("es-PE")}/mes`
    : "Presupuesto por definir";

  return (
    <div className="print-header-clean relative overflow-hidden rounded-[24px] bg-[#0E1117] p-6 text-[#FDFBF7] sm:p-8">
      <RumboAtmosphere variant="obsidian" />

      <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 font-data text-xs font-semibold text-[#8FE0B7]">
            <img
              src="/images/noto/clap.webp"
              alt=""
              aria-hidden="true"
              className="h-4 w-4 object-contain"
            />
            <span>40 opciones oficiales · {result.resumenPerfil.ciudad}</span>
          </div>

          <h1 className="font-display text-3xl font-extrabold leading-[1.08] text-[#FDFBF7] sm:text-4xl">
            Tus 3 caminos para explorar
          </h1>
          <p className="text-sm leading-relaxed text-[#D6D0C4] sm:text-base">
            {result.introduccionEmpatica}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <Button variant="success" size="sm" onClick={onShareWhatsapp}>
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>WhatsApp</span>
          </Button>

          {onOpenRefine && (
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenRefine}
              className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Afinar con notas</span>
            </Button>
          )}

          <details className="group relative">
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-sm font-bold text-[#FDFBF7] transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDFBF7]">
              <FileCode2 className="h-4 w-4" aria-hidden="true" />
              <span>Exportar</span>
            </summary>
            <div className="absolute right-0 z-30 mt-2 flex w-52 flex-col gap-1 rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] p-2 text-[#0E1117] shadow-xl">
              <button
                type="button"
                onClick={onDownloadHtml}
                className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold hover:bg-[#EFEAE0]"
              >
                <FileCode2 className="h-4 w-4 shrink-0 text-[#0E1117]" aria-hidden="true" />
                <span>Descargar HTML</span>
              </button>
              <button
                type="button"
                onClick={onPrintPdf}
                className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold hover:bg-[#EFEAE0]"
              >
                <Printer className="h-4 w-4 shrink-0 text-[#0E1117]" aria-hidden="true" />
                <span>Imprimir / PDF</span>
              </button>
              <button
                type="button"
                onClick={onSaveLocalProfile}
                className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold hover:bg-[#EFEAE0]"
              >
                {savedLocally ? (
                  <BookmarkCheck className="h-4 w-4 shrink-0 text-[#157A4B]" aria-hidden="true" />
                ) : (
                  <BookmarkPlus className="h-4 w-4 shrink-0 text-[#0E1117]" aria-hidden="true" />
                )}
                <span>{savedLocally ? "Avance guardado" : "Guardar avance"}</span>
              </button>
            </div>
          </details>

          <Button
            variant="outlineDark"
            size="sm"
            onClick={onRestart}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Nueva</span>
          </Button>
        </div>
      </div>

      <div className="relative z-10 mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/12 pt-4 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-extrabold uppercase tracking-wider text-[#8FE0B7]">
            Intereses:
          </span>
          {(result.resumenPerfil.interesesDeclarados?.length
            ? result.resumenPerfil.interesesDeclarados.slice(0, 2)
            : result.resumenPerfil.ejesEtiquetas.slice(0, 2)
          ).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-white/10 px-2.5 py-0.5 font-semibold text-[#FDFBF7]"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-extrabold uppercase tracking-wider text-[#F6A583]">
            Fortalezas:
          </span>
          {(result.resumenPerfil.fortalezasDeclaradas?.length
            ? result.resumenPerfil.fortalezasDeclaradas.slice(0, 2)
            : result.resumenPerfil.ejesEtiquetas.slice(0, 2)
          ).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-white/10 px-2.5 py-0.5 font-semibold text-[#FDFBF7]"
            >
              {tag}
            </span>
          ))}
        </div>

        <span className="font-data ml-auto text-xs font-semibold text-[#D6D0C4]">
          {budgetSummary} · {sourceLabel}
        </span>
      </div>
    </div>
  );
}
