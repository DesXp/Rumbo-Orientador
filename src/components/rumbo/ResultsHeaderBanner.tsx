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
    <div className="print-header-clean rounded-[22px] bg-[#0B1B3A] p-5 text-white shadow-md sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#86EFAC]">
            <img
              src="/images/noto/clap.webp"
              alt=""
              aria-hidden="true"
              className="h-4 w-4 object-contain"
            />
            <span>
              40 opciones oficiales · {result.resumenPerfil.ciudad}
            </span>
          </div>

          <h1 className="text-2xl font-extrabold leading-tight text-white sm:text-3xl">
            Tus 3 caminos para explorar
          </h1>
          <p className="text-sm leading-relaxed text-[#CBD5E1]">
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
            <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-1.5 text-sm font-bold text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              <FileCode2 className="h-4 w-4" aria-hidden="true" />
              <span>Exportar</span>
            </summary>
            <div className="absolute right-0 z-30 mt-2 flex w-52 flex-col gap-1 rounded-2xl border border-[#E2E8F0] bg-white p-2 text-[#0B1B3A] shadow-xl">
              <button
                type="button"
                onClick={onDownloadHtml}
                className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold hover:bg-[#EEF2F8]"
              >
                <FileCode2 className="h-4 w-4 shrink-0 text-[#0B1B3A]" aria-hidden="true" />
                <span>Descargar HTML</span>
              </button>
              <button
                type="button"
                onClick={onPrintPdf}
                className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold hover:bg-[#EEF2F8]"
              >
                <Printer className="h-4 w-4 shrink-0 text-[#0B1B3A]" aria-hidden="true" />
                <span>Imprimir / PDF</span>
              </button>
              <button
                type="button"
                onClick={onSaveLocalProfile}
                className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold hover:bg-[#EEF2F8]"
              >
                {savedLocally ? (
                  <BookmarkCheck className="h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
                ) : (
                  <BookmarkPlus className="h-4 w-4 shrink-0 text-[#0B1B3A]" aria-hidden="true" />
                )}
                <span>{savedLocally ? "Avance guardado" : "Guardar avance"}</span>
              </button>
            </div>
          </details>

          <Button
            variant="outline"
            size="sm"
            onClick={onRestart}
            className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Nueva</span>
          </Button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-3 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-extrabold uppercase tracking-wider text-[#86EFAC]">
            Intereses:
          </span>
          {(result.resumenPerfil.interesesDeclarados?.length
            ? result.resumenPerfil.interesesDeclarados.slice(0, 2)
            : result.resumenPerfil.ejesEtiquetas.slice(0, 2)
          ).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-white/12 px-2.5 py-0.5 font-bold text-white"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-extrabold uppercase tracking-wider text-[#FDBA74]">
            Fortalezas:
          </span>
          {(result.resumenPerfil.fortalezasDeclaradas?.length
            ? result.resumenPerfil.fortalezasDeclaradas.slice(0, 2)
            : result.resumenPerfil.ejesEtiquetas.slice(0, 2)
          ).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-white/12 px-2.5 py-0.5 font-bold text-white"
            >
              {tag}
            </span>
          ))}
        </div>

        <span className="ml-auto text-xs font-semibold text-[#CBD5E1]">
          {budgetSummary} · {sourceLabel}
        </span>
      </div>
    </div>
  );
}
