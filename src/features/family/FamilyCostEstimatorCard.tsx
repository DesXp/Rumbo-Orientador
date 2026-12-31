"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator } from "lucide-react";
import type { CatalogExplorerItem } from "@/types/catalog";
import { calculateCareerFamilyBudget } from "@/lib/family-budget";

interface FamilyCostEstimatorCardProps {
  catalogItems: CatalogExplorerItem[];
  initialCareerId?: string | null;
}

export function FamilyCostEstimatorCard({
  catalogItems,
  initialCareerId = null,
}: FamilyCostEstimatorCardProps) {
  const [selectedCareerId, setSelectedCareerId] = useState<string>(() => catalogItems.some((item) => item.career.id === initialCareerId) ? initialCareerId! : "generic");
  const [modality, setModality] = useState<"publica" | "privada">("publica");
  const [years, setYears] = useState<3 | 5>(5);
  const [relocation, setRelocation] = useState(false);

  useEffect(() => {
    if (initialCareerId && catalogItems.some((item) => item.career.id === initialCareerId)) {
      setSelectedCareerId(initialCareerId);
    }
  }, [initialCareerId, catalogItems]);

  const sortedCatalog = useMemo(
    () =>
      [...catalogItems].sort((a, b) =>
        a.career.nombre.localeCompare(b.career.nombre, "es")
      ),
    [catalogItems]
  );

  const selectedCareerItem = useMemo(
    () =>
      selectedCareerId === "generic"
        ? null
        : sortedCatalog.find((i) => i.career.id === selectedCareerId) ?? null,
    [selectedCareerId, sortedCatalog]
  );

  const careerHasPublic =
    selectedCareerItem === null
      ? true
      : selectedCareerItem.career.pension_mensual_min_soles_ref === 0;
  const effectiveModality: "publica" | "privada" = careerHasPublic
    ? modality
    : "privada";
  const effectiveYears = selectedCareerItem
    ? selectedCareerItem.career.duracion_anios
    : years;

  const calc = calculateCareerFamilyBudget(
    selectedCareerItem
      ? {
          pension_mensual_min_soles_ref:
            selectedCareerItem.career.pension_mensual_min_soles_ref,
          pension_mensual_max_soles_ref:
            selectedCareerItem.career.pension_mensual_max_soles_ref,
          duracion_anios: selectedCareerItem.career.duracion_anios,
        }
      : {
          pension_mensual_min_soles_ref: effectiveModality === "publica" ? 0 : 650,
          pension_mensual_max_soles_ref: effectiveModality === "publica" ? 1200 : 1400,
          duracion_anios: years,
        },
    {
      monthlyBudget: 1200,
      usePublicOrBeca: effectiveModality === "publica",
      hasBeca18: false,
      requiresRelocation: relocation,
    }
  );

  const tuitionTotal = calc.monthlyTuition * 10 * effectiveYears;
  const livingMonthsPerYear = relocation ? 12 : 10;
  const livingTotal = calc.monthlyLiving * livingMonthsPerYear * effectiveYears;

  return (
    <section id="presupuesto-familiar" className="scroll-mt-24 rounded-[22px] border border-[#E2DBD0] bg-[#FFFDF8] p-5 sm:p-7 lg:col-span-7">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="font-data text-xs font-bold uppercase tracking-wider text-[#4E5563]">
            Simulador en soles · Conectado al catálogo
          </p>
          <h2 className="mt-0.5 font-display text-xl font-extrabold text-[#0E1117]">
            Estimar gasto mensual y total
          </h2>
        </div>
        <Calculator className="h-5 w-5 text-[#D94B1E]" aria-hidden="true" />
      </div>

      {sortedCatalog.length > 0 && (
        <div className="mt-4">
          <label
            htmlFor="family-career-select"
            className="mb-1.5 block text-xs font-bold text-[#4E5563]"
          >
            Carrera de referencia (elige una de las {sortedCatalog.length} carreras o usa un estimado general)
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <select
              id="family-career-select"
              value={selectedCareerId}
              onChange={(ev) => setSelectedCareerId(ev.target.value)}
              className="min-h-10 flex-1 rounded-xl border border-[#CBC2B3] bg-[#F6F3EC] px-3 py-2 text-sm font-semibold text-[#14181F] focus:border-[#0E1117] focus:outline-none"
            >
              <option value="generic">
                Referencia general (elegir duración 3 o 5 años)
              </option>
              {sortedCatalog.map((item) => (
                <option key={item.career.id} value={item.career.id}>
                  {item.career.nombre} ({item.career.duracion_anios} años ·{" "}
                  {item.career.pension_mensual_min_soles_ref === 0
                    ? "Con opción pública"
                    : `Desde S/ ${item.career.pension_mensual_min_soles_ref}/mes`}
                  )
                </option>
              ))}
            </select>
            {selectedCareerItem && (
              <Link
                href={`/carreras/${selectedCareerItem.career.id}`}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#CBC2B3] bg-[#FDFBF7] px-3 py-2 text-xs font-extrabold text-[#0E1117] transition-colors hover:border-[#0E1117] hover:bg-[#EFEAE0]"
              >
                <span>Ver ficha</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <p className="mb-1.5 text-xs font-bold text-[#4E5563]">Modalidad</p>
          <div className="flex gap-1.5">
            {(
              [
                ["publica", "Pública"],
                ["privada", "Privada"],
              ] as const
            ).map(([id, label]) => {
              const disabled = id === "publica" && !careerHasPublic;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={disabled}
                  onClick={() => setModality(id)}
                  className={`min-h-9 flex-1 cursor-pointer rounded-lg border px-2 text-xs font-bold transition-colors disabled:opacity-45 ${
                    effectiveModality === id
                      ? "border-[#0E1117] bg-[#0E1117] text-[#FDFBF7]"
                      : "border-[#CBC2B3] bg-[#F6F3EC] text-[#14181F]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-bold text-[#4E5563]">Duración</p>
          {selectedCareerItem ? (
            <div className="font-data flex min-h-9 items-center justify-center rounded-lg border border-[#157A4B]/30 bg-[#EAF7F0] px-2 text-xs font-bold text-[#0F5936]">
              {selectedCareerItem.career.duracion_anios} años (
              {selectedCareerItem.career.tipo === "Programa técnico"
                ? "técnica"
                : "univ."}
              )
            </div>
          ) : (
            <div className="flex gap-1.5">
              {([3, 5] as const).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setYears(yr)}
                  className={`font-data min-h-9 flex-1 cursor-pointer rounded-lg border px-2 text-xs font-bold transition-colors ${
                    years === yr
                      ? "border-[#157A4B] bg-[#157A4B] text-[#FDFBF7]"
                      : "border-[#CBC2B3] bg-[#F6F3EC] text-[#14181F]"
                  }`}
                >
                  {yr} años
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="mb-1.5 text-xs font-bold text-[#4E5563]">Alojamiento</p>
          <div className="flex gap-1.5">
            {(
              [
                [false, "En casa"],
                [true, "Mudanza"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={label}
                type="button"
                onClick={() => setRelocation(val)}
                className={`min-h-9 flex-1 cursor-pointer rounded-lg border px-2 text-xs font-bold transition-colors ${
                  relocation === val
                    ? "border-[#D94B1E] bg-[#D94B1E] text-[#FDFBF7]"
                    : "border-[#CBC2B3] bg-[#F6F3EC] text-[#14181F]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-3 rounded-xl border-y border-[#E2DBD0] bg-[#F6F3EC] p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-[#4E5563]">
              Estimado mensual durante los estudios
            </span>
            <span className="font-data text-3xl font-bold text-[#0E1117]">
              S/ {calc.totalMonthly.toLocaleString("es-PE")}
            </span>
            <span className="text-sm text-[#4E5563]"> / mes</span>
          </div>
          <div className="text-left sm:text-right">
            <span className="block text-xs font-semibold text-[#4E5563]">
              Total referencial ({effectiveYears} años)
            </span>
            <span className="font-data text-lg font-bold text-[#0E1117]">
              S/ {calc.totalCareerEstimate.toLocaleString("es-PE")}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex h-3 overflow-hidden rounded-full bg-[#E6DFD1]" aria-hidden="true">
            <div className="bg-[#B83B12]" style={{ width: `${calc.totalMonthly ? (calc.monthlyTuition / calc.totalMonthly) * 100 : 0}%` }} />
            <div className="bg-[#216747]" style={{ width: `${calc.totalMonthly ? (calc.monthlyLiving / calc.totalMonthly) * 100 : 0}%` }} />
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#4E5563]">
            <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[#B83B12]" aria-hidden="true" /> Pensión S/ {calc.monthlyTuition.toLocaleString("es-PE")}</span>
            <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[#216747]" aria-hidden="true" /> {relocation ? "Manutención" : "Pasajes y materiales"} S/ {calc.monthlyLiving.toLocaleString("es-PE")}</span>
          </div>
        </div>
        <div className="font-data space-y-1 border-t border-[#E2DBD0] pt-2.5 text-xs text-[#4E5563]">
          <div className="flex items-center justify-between gap-2">
            <span>
              {effectiveModality === "publica"
                ? "Pensión mensual (pública sin pensión):"
                : `Pensión privada (S/ ${calc.monthlyTuition.toLocaleString("es-PE")} × 10 meses × ${effectiveYears}a):`}
            </span>
            <strong className="text-[#0E1117]">
              S/ {tuitionTotal.toLocaleString("es-PE")}
            </strong>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span>
              {relocation
                ? `Manutención mudanza (S/ ${calc.monthlyLiving.toLocaleString("es-PE")} × 12 meses × ${effectiveYears}a):`
                : `Pasajes y materiales (S/ ${calc.monthlyLiving.toLocaleString("es-PE")} × 10 meses × ${effectiveYears}a):`}
            </span>
            <strong className="text-[#0E1117]">
              S/ {livingTotal.toLocaleString("es-PE")}
            </strong>
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-[#4E5563]">
        {calc.tuitionFormulaNote} Los costos exactos varían por institución y sede; en públicas considera postulación, matrícula y materiales.
      </p>
    </section>
  );
}
