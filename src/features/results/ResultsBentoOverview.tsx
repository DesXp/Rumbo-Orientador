"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import type { OrientarResponse } from "@/lib/schemas";
import { getCareerCostInfo } from "@/lib/career-ui-meta";

interface ResultsBentoOverviewProps {
  result: OrientarResponse;
  onJumpToFamily: () => void;
}

export function ResultsBentoOverview({
  result,
  onJumpToFamily,
}: ResultsBentoOverviewProps) {
  const ejes = result.resumenPerfil.ejesEtiquetas.slice(0, 3);
  const publicCount = result.rutas.filter(
    (r) => r.datosOficialesCsv.pension_mensual_min_soles_ref === 0
  ).length;
  const minMonthly = Math.min(
    ...result.rutas.map((r) => r.datosOficialesCsv.pension_mensual_min_soles_ref)
  );
  const hasTechRoute = result.rutas.some(
    (r) => r.datosOficialesCsv.tipo === "Programa técnico"
  );
  const maxYears = Math.max(
    ...result.rutas.map((r) => r.datosOficialesCsv.duracion_anios),
    5
  );

  return (
    <section
      aria-label="Resumen ejecutivo de tus 3 rutas"
      className="grid grid-cols-1 gap-4 lg:grid-cols-12"
    >
      {/* Módulo 1: Mapa de energía */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] p-5 lg:col-span-5">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#4E5563]">
            Tu energía principal
          </p>
          <p className="mt-1 font-display text-lg font-extrabold text-[#0E1117]">
            {ejes.length > 0 ? ejes.join(" · ") : "Exploración abierta"}
          </p>
        </div>

        <div className="mt-4 space-y-2.5">
          {(ejes.length > 0 ? ejes : ["Práctico", "Analítico"]).map((label, i) => {
            const width = i === 0 ? "w-[88%]" : i === 1 ? "w-[68%]" : "w-[50%]";
            const color =
              i === 0
                ? "bg-[#0E1117]"
                : i === 1
                  ? "bg-[#157A4B]"
                  : "bg-[#D94B1E]";
            return (
              <div key={label} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-[#4E5563]">
                  <span className="truncate">{label}</span>
                  <span className="font-data text-[#0E1117]">
                    {i === 0 ? "Alta" : i === 1 ? "Fuerte" : "Presente"}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFEAE0]">
                  <div className={`h-full rounded-full ${width} ${color}`} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Módulo 2: Horizonte 3 vs 5 años */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] p-5 lg:col-span-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#4E5563]">
            Horizonte de estudio
          </p>
          <p className="mt-1 font-display text-lg font-extrabold text-[#0E1117]">
            {hasTechRoute ? "Incluye salida rápida de 3 años" : "Rutas de formación completa"}
          </p>
        </div>

        <div className="mt-4 space-y-2.5">
          {result.rutas.map((r, idx) => {
            const pct = Math.max(
              38,
              Math.round((r.datosOficialesCsv.duracion_anios / maxYears) * 100)
            );
            const barTone =
              idx === 0
                ? "bg-[#0E1117]"
                : idx === 1
                  ? "bg-[#157A4B]"
                  : "bg-[#D94B1E]";
            return (
              <div key={r.carreraId} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-[#14181F]">
                    {r.datosOficialesCsv.nombre}
                  </span>
                  <span className="font-data shrink-0 font-bold text-[#0E1117]">
                    {r.datosOficialesCsv.duracion_anios}a
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFEAE0]">
                  <div
                    className={`h-full rounded-full ${barTone}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Módulo 3: Realidad en Soles */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] p-5 lg:col-span-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#4E5563]">
            Realidad en soles
          </p>
          <p className="font-data mt-2 text-2xl font-bold text-[#157A4B]">
            {minMonthly === 0
              ? "S/ 0"
              : `S/ ${minMonthly.toLocaleString("es-PE")}`}
          </p>
          <p className="mt-0.5 text-xs leading-snug text-[#4E5563]">
            {publicCount > 0
              ? `${publicCount} de 3 rutas con opción pública sin pensión`
              : getCareerCostInfo(minMonthly, minMonthly).chipText}
          </p>
        </div>

        <button
          type="button"
          onClick={onJumpToFamily}
          className="mt-4 inline-flex cursor-pointer items-center gap-1.5 border-t border-[#E2DBD0] pt-3 text-xs font-extrabold text-[#0E1117] transition-colors hover:text-[#B83B12]"
        >
          <span>Simular en Modo Familia</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
