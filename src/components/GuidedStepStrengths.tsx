"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import type { AutoeficaciaScct, RiasecKey } from "@/lib/schemas";
import {
  RIASEC_LABELS,
  SCCT_APPLIED_STRENGTHS,
  SONDA_SCCT_OPCIONES,
} from "@/lib/sjt-content";
import { ScctSelfEfficacyMini } from "@/components/rumbo/ScctSelfEfficacyMini";

interface GuidedStepStrengthsProps {
  delegatedCandidates: RiasecKey[];
  selectedSondaPole: RiasecKey | null;
  onSelectSondaPole: (pole: RiasecKey) => void;
  sondaMotivo: "no_gusto" | "falta_exposicion" | "dificultad" | null;
  onChangeSondaMotivo: (motivo: "no_gusto" | "falta_exposicion" | "dificultad") => void;
  fortalezasSeleccionadas: string[];
  onToggleFortaleza: (fortaleza: string) => void;
  autoeficaciaScct: AutoeficaciaScct;
  onChangeAutoeficacia: (key: keyof AutoeficaciaScct, value: number) => void;
}

export function GuidedStepStrengths({
  delegatedCandidates,
  selectedSondaPole,
  onSelectSondaPole,
  sondaMotivo,
  onChangeSondaMotivo,
  fortalezasSeleccionadas,
  onToggleFortaleza,
  autoeficaciaScct,
  onChangeAutoeficacia,
}: GuidedStepStrengthsProps) {
  return (
    <div className="space-y-5">
      {/* 1. Protagonista: Fortalezas aplicadas (habilidades concretas que ya usas o entrenas) */}
      <div className="rounded-2xl border border-[#E2DBD0] bg-[#F6F3EC] p-4">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-extrabold text-[#0E1117]">
              ¿En qué habilidades sientes que destacas más? (Elige hasta 3)
            </p>
            <p className="mt-0.5 text-xs text-[#4E5563]">
              Piensa en lo que te sale más natural en el colegio, proyectos o en casa. Las habilidades se entrenan; no necesitas ser experto/a hoy.
            </p>
          </div>
          <span className="font-data shrink-0 rounded-full border border-[#E2DBD0] bg-[#FDFBF7] px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-[#0E1117]">
            {fortalezasSeleccionadas.length}/3
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
                className={`flex cursor-pointer items-start justify-between gap-2.5 rounded-xl border-2 p-3 text-left transition-all ${
                  active
                    ? "border-[#157A4B] bg-[#EAF7F0]"
                    : limitReached
                      ? "cursor-not-allowed border-[#E2DBD0] bg-[#FDFBF7]/70 opacity-60"
                      : "border-[#E2DBD0] bg-[#FDFBF7] hover:border-[#0E1117]"
                }`}
              >
                <div className="min-w-0">
                  <p
                    className={`text-xs font-extrabold sm:text-sm ${
                      active ? "text-[#0F5936]" : "text-[#0E1117]"
                    }`}
                  >
                    {item.etiqueta}
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-[#4E5563]">
                    {item.ejemplo}
                  </p>
                </div>
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    active
                      ? "border-[#157A4B] bg-[#157A4B] text-white"
                      : "border-[#CBC2B3] bg-[#FDFBF7]"
                  }`}
                >
                  {active && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Sonda anti-descarte por falta de exposición */}
      {delegatedCandidates.length === 0 ? (
        <div className="rounded-2xl border border-[#E2DBD0] bg-[#F6F3EC] px-4 py-3 text-xs leading-relaxed text-[#4E5563] sm:text-sm">
          Omitiste los escenarios anteriores, así que no descartaremos ningún área por defecto: tus fortalezas e intereses del siguiente paso guiarán tus 3 rutas.
        </div>
      ) : (
        <div className="space-y-2.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
            Sobre el rol que delegaste en los escenarios anteriores (opcional)
          </p>

          {delegatedCandidates.length === 2 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Elegir rol delegado a revisar">
              {delegatedCandidates.map((pole) => {
                const active = selectedSondaPole === pole;
                return (
                  <button
                    key={pole}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectSondaPole(pole)}
                    className={`cursor-pointer rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? "border-[#0E1117] bg-[#0E1117] text-[#FDFBF7]"
                        : "border-[#CBC2B3] bg-[#FDFBF7] text-[#0E1117] hover:border-[#0E1117]"
                    }`}
                  >
                    {RIASEC_LABELS[pole].nombre}
                  </button>
                );
              })}
            </div>
          )}

          <div className="space-y-2.5" role="radiogroup" aria-label="Motivo de descarte">
            {SONDA_SCCT_OPCIONES.map((op) => {
              const selected = sondaMotivo === op.id;
              return (
                <button
                  key={op.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChangeSondaMotivo(op.id)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-3.5 text-left transition-all ${
                    selected
                      ? "border-[#0E1117] bg-[#EFEAE0]/80"
                      : "border-[#E2DBD0] bg-[#FDFBF7] hover:border-[#CBC2B3]"
                  }`}
                >
                  <div>
                    <p className="text-sm font-extrabold text-[#0E1117] sm:text-base">
                      {op.etiqueta}
                    </p>
                    <p className="mt-0.5 text-xs text-[#4E5563] sm:text-sm">{op.efecto}</p>
                  </div>
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                      selected
                        ? "border-[#0E1117] bg-[#0E1117] text-[#FDFBF7]"
                        : "border-[#CBC2B3] bg-[#FDFBF7]"
                    }`}
                  >
                    {selected && <CheckCircle2 className="h-4 w-4" />}
                  </span>
                </button>
              );
            })}
          </div>

          {sondaMotivo === "falta_exposicion" && (
            <div className="flex items-center gap-3 rounded-2xl border border-[#157A4B]/30 bg-[#EAF7F0] px-4 py-3 text-sm font-bold text-[#0F5936]">
              <img
                src="/images/noto/plant.webp"
                alt="Opción abierta"
                className="h-8 w-8 shrink-0 object-contain"
              />
              <span>
                ¡Genial! No descartaremos esta área; la dejaremos abierta como opción exploratoria.
              </span>
            </div>
          )}
        </div>
      )}

      {/* 3. Ajuste opcional de confianza para aprender */}
      <details className="rounded-2xl border border-[#E2DBD0] bg-[#F6F3EC] p-4">
        <summary className="cursor-pointer text-sm font-extrabold text-[#0E1117]">
          ¿Quieres afinar tu nivel de confianza para aprender nuevas habilidades? (Opcional)
        </summary>
        <div className="mt-4">
          <ScctSelfEfficacyMini
            values={autoeficaciaScct}
            onChange={onChangeAutoeficacia}
          />
        </div>
      </details>
    </div>
  );
}
