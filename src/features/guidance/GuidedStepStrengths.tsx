"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import type { RiasecKey } from "@/lib/schemas";
import {
  RIASEC_LABELS,
  SCCT_APPLIED_STRENGTHS,
  SETPOINT_INTERESTS,
  SONDA_SCCT_OPCIONES,
} from "@/lib/sjt-content";

interface GuidedStepStrengthsProps {
  interesesSeleccionados: string[];
  onToggleInteres: (interes: string) => void;
  fortalezasSeleccionadas: string[];
  onToggleFortaleza: (fortaleza: string) => void;
  delegatedCandidates: RiasecKey[];
  selectedSondaPole: RiasecKey | null;
  onSelectSondaPole: (pole: RiasecKey) => void;
  sondaMotivo: "no_gusto" | "falta_exposicion" | "dificultad" | null;
  onChangeSondaMotivo: (motivo: "no_gusto" | "falta_exposicion" | "dificultad") => void;
}

export function GuidedStepStrengths({
  interesesSeleccionados,
  onToggleInteres,
  fortalezasSeleccionadas,
  onToggleFortaleza,
  delegatedCandidates,
  selectedSondaPole,
  onSelectSondaPole,
  sondaMotivo,
  onChangeSondaMotivo,
}: GuidedStepStrengthsProps) {
  const activePoleLabel = selectedSondaPole
    ? RIASEC_LABELS[selectedSondaPole].nombre.split("/")[0].trim().toLowerCase()
    : "";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Bloque A: Intereses temáticos (SETPOINT) */}
        <div className="rounded-2xl border border-[#E2DBD0] bg-[#F6F3EC] p-3.5 sm:p-4">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-extrabold text-[#0E1117]">
                1. ¿Qué temas te dan curiosidad?
              </p>
              <p className="text-xs text-[#4E5563]">Elige hasta 3 mundos</p>
            </div>
            <span className="shrink-0 rounded-full border border-[#E2DBD0] bg-[#FDFBF7] px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-[#0E1117]">
              {interesesSeleccionados.length}/3
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {SETPOINT_INTERESTS.map((item) => {
              const active = interesesSeleccionados.includes(item.etiqueta);
              const limitReached = !active && interesesSeleccionados.length >= 3;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  disabled={limitReached}
                  onClick={() => onToggleInteres(item.etiqueta)}
                  className={`flex min-h-[68px] cursor-pointer items-start justify-between gap-1.5 rounded-xl border-2 p-2.5 text-left transition-all ${
                    active
                      ? "border-[#157A4B] bg-[#EAF7F0]"
                      : limitReached
                        ? "cursor-not-allowed border-[#E2DBD0] bg-white/70 opacity-55"
                        : "border-[#E2DBD0] bg-[#FDFBF7] hover:border-[#0E1117]"
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-extrabold leading-snug sm:text-sm ${
                        active ? "text-[#0F5936]" : "text-[#0E1117]"
                      }`}
                    >
                      {item.tituloCorto}
                    </p>
                    <p className="mt-0.5 text-xs leading-tight text-[#4E5563]">
                      {item.ejemploCorto}
                    </p>
                  </div>
                  {active && (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#157A4B]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bloque B: Fortalezas cotidianas (SCCT) */}
        <div className="rounded-2xl border border-[#E2DBD0] bg-[#F6F3EC] p-3.5 sm:p-4">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-extrabold text-[#0E1117]">
                2. ¿Qué se te da mejor hoy?
              </p>
              <p className="text-xs text-[#4E5563]">
                Elige hasta 3 (todo se puede entrenar)
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-[#E2DBD0] bg-[#FDFBF7] px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-[#0E1117]">
              {fortalezasSeleccionadas.length}/3
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {SCCT_APPLIED_STRENGTHS.map((item) => {
              const active = fortalezasSeleccionadas.includes(item.etiqueta);
              const limitReached = !active && fortalezasSeleccionadas.length >= 3;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  disabled={limitReached}
                  onClick={() => onToggleFortaleza(item.etiqueta)}
                  className={`flex min-h-[68px] cursor-pointer items-start justify-between gap-1.5 rounded-xl border-2 p-2.5 text-left transition-all ${
                    active
                      ? "border-[#157A4B] bg-[#EAF7F0]"
                      : limitReached
                        ? "cursor-not-allowed border-[#E2DBD0] bg-white/70 opacity-55"
                        : "border-[#E2DBD0] bg-[#FDFBF7] hover:border-[#0E1117]"
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-extrabold leading-snug sm:text-sm ${
                        active ? "text-[#0F5936]" : "text-[#0E1117]"
                      }`}
                    >
                      {item.tituloCorto}
                    </p>
                    <p className="mt-0.5 text-xs leading-tight text-[#4E5563]">
                      {item.ejemploCorto}
                    </p>
                  </div>
                  {active && (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#157A4B]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Micro-sonda anti-sesgo en 1 sola fila compacta (opcional) */}
      {delegatedCandidates.length > 0 && (
        <div className="rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] px-3.5 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#0E1117]">
              Opcional · El rol{" "}
              <span className="text-[#0F5936]">{activePoleLabel}</span> que pasaste antes: ¿no te gusta o nunca lo probaste?
            </p>
            {delegatedCandidates.length === 2 && (
              <div className="flex items-center gap-1.5" role="group" aria-label="Elegir rol delegado">
                {delegatedCandidates.map((pole) => {
                  const active = selectedSondaPole === pole;
                  return (
                    <button
                      key={pole}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSelectSondaPole(pole)}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                        active
                          ? "border-[#0E1117] bg-[#0E1117] text-white"
                          : "border-[#CBC2B3] bg-[#F6F3EC] text-[#4E5563] hover:border-[#0E1117]"
                      }`}
                    >
                      {RIASEC_LABELS[pole].nombre.split("/")[0].trim()}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div
            className="mt-2.5 flex flex-wrap gap-2"
            role="radiogroup"
            aria-label="Motivo del rol delegado"
          >
            {SONDA_SCCT_OPCIONES.map((op) => {
              const selected = sondaMotivo === op.id;
              return (
                <button
                  key={op.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChangeSondaMotivo(op.id)}
                  className={`cursor-pointer rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-all ${
                    selected
                      ? "border-[#0E1117] bg-[#0E1117] text-white"
                      : "border-[#E2DBD0] bg-[#F6F3EC] text-[#0E1117] hover:border-[#0E1117]"
                  }`}
                >
                  {op.etiquetaCorta}
                </button>
              );
            })}
          </div>

          {sondaMotivo === "falta_exposicion" && (
            <p className="mt-2 text-xs font-semibold text-[#0F5936]">
              Buen dato: no descartaremos esa área solo porque aún no tuviste chance de probarla.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
