"use client";

import React, { useMemo, useState } from "react";
import { Scale } from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import type { RiasecKey, RutaRecomendada } from "@/lib/schemas";
import {
  calculateCareerFamilyBudget,
  type FamilyBudgetOptions,
} from "@/lib/family-budget";
import { getCareerMarketContext } from "@/lib/career-market-meta";
import { getCareerSalaryRange } from "@/lib/career-ui-meta";
import { SalaryRefHint } from "@/components/rumbo/SalaryRefHint";

interface FamilyCompareCareerBoxProps {
  rutas: RutaRecomendada[];
  catalogItems: CatalogExplorerItem[];
  budgetOptions: FamilyBudgetOptions;
  ejesDominantes: RiasecKey[];
}

export function FamilyCompareCareerBox({
  rutas,
  catalogItems,
  budgetOptions,
  ejesDominantes,
}: FamilyCompareCareerBoxProps) {
  const planA = rutas[0];
  const initialAltId = useMemo(() => {
    const usedIds = new Set(rutas.map((r) => r.carreraId));
    return (
      catalogItems.find((i) => !usedIds.has(i.career.id))?.career.id ??
      catalogItems[0]?.career.id ??
      ""
    );
  }, [rutas, catalogItems]);

  const [selectedId, setSelectedId] = useState<string>(initialAltId);

  const selectedItem = useMemo(
    () =>
      catalogItems.find((item) => item.career.id === selectedId) ??
      catalogItems[0] ??
      null,
    [catalogItems, selectedId]
  );

  if (!planA || !selectedItem) return null;

  const planACareer = planA.datosOficialesCsv;
  const altCareer = selectedItem.career;
  const planABudget = calculateCareerFamilyBudget(planACareer, budgetOptions);
  const altBudget = calculateCareerFamilyBudget(altCareer, budgetOptions);
  const planASalary = getCareerSalaryRange(planA.carreraId);
  const altSalary = getCareerSalaryRange(altCareer.id);
  const planAMarket = getCareerMarketContext(planACareer);
  const altMarket = getCareerMarketContext(altCareer);

  const sameArea = planACareer.area === altCareer.area;
  const affinityHint = rutas.some((r) => r.carreraId === altCareer.id)
    ? "Ya aparece entre las 3 rutas sugeridas."
    : sameArea
      ? `Comparte área (${altCareer.area}) con el Plan A; buena opción para contrastar duración y costo.`
      : ejesDominantes.length > 0
        ? `Pertenece a ${altCareer.area} (distinta al Plan A). Conviene conversar cómo se conecta con lo que le interesa al estudiante.`
        : `Pertenece a ${altCareer.area}. Úsenla para contrastar costo, duración y salidas reales en casa.`;

  return (
    <div className="no-print space-y-4 rounded-2xl border border-[#CBC2B3] bg-[#FDFBF7] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFEAE0] text-[#0E1117]">
            <Scale className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h4 className="font-display text-base font-extrabold text-[#0E1117] sm:text-lg">
              Comparar con otra carrera que tenemos en mente en casa
            </h4>
            <p className="mt-0.5 text-sm text-[#4E5563]">
              Elijan cualquier carrera del catálogo de 40 opciones y contrástenla con el Plan A usando los mismos controles de presupuesto.
            </p>
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor="family-compare-career-select"
          className="block text-xs font-extrabold uppercase tracking-wider text-[#0E1117]"
        >
          Carrera que quieren comparar
        </label>
        <select
          id="family-compare-career-select"
          value={selectedItem.career.id}
          onChange={(e) => setSelectedId(e.target.value)}
          className="mt-1.5 min-h-11 w-full rounded-xl border border-[#CBC2B3] bg-[#F6F3EC] px-3.5 py-2 text-sm font-bold text-[#14181F] focus:border-[#0E1117] focus:bg-[#FDFBF7] focus:outline-none sm:max-w-md"
        >
          {catalogItems.map((item) => (
            <option key={item.career.id} value={item.career.id}>
              {item.career.nombre} ({item.career.tipo} · {item.career.duracion_anios} años)
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[
          {
            badge: "Plan A del estudiante",
            badgeClass: "bg-[#0E1117] text-[#FDFBF7]",
            name: planACareer.nombre,
            meta: `${planACareer.tipo} · ${planACareer.area} · ${planACareer.duracion_anios} años`,
            budget: planABudget,
            salary: planASalary.label,
            demand: planAMarket.senialCorta2030,
          },
          {
            badge: "Opción en mente en casa",
            badgeClass: "bg-[#157A4B] text-white",
            name: altCareer.nombre,
            meta: `${altCareer.tipo} · ${altCareer.area} · ${altCareer.duracion_anios} años`,
            budget: altBudget,
            salary: altSalary.label,
            demand: altMarket.senialCorta2030,
          },
        ].map((col) => (
          <div
            key={col.badge}
            className="space-y-2.5 rounded-2xl border border-[#E2DBD0] bg-[#F6F3EC] p-4"
          >
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-extrabold ${col.badgeClass}`}
            >
              {col.badge}
            </span>
            <div>
              <p className="font-display text-base font-extrabold text-[#0E1117]">{col.name}</p>
              <p className="text-xs text-[#4E5563]">{col.meta}</p>
            </div>
            <dl className="space-y-1.5 border-t border-[#E2DBD0] pt-2.5 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-[#4E5563]">Mensual estimado:</dt>
                <dd className="font-data font-extrabold tabular-nums text-[#0E1117]">
                  S/ {col.budget.totalMonthly.toLocaleString("es-PE")}/mes
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#4E5563]">Total carrera est.:</dt>
                <dd className="font-data font-bold tabular-nums text-[#14181F]">
                  S/ {col.budget.totalCareerEstimate.toLocaleString("es-PE")}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="inline-flex items-center gap-1 text-[#4E5563]">
                  <span>Ingreso inicial ref.</span>
                  <SalaryRefHint />
                </dt>
                <dd className="font-data font-semibold tabular-nums text-[#14181F]">
                  {col.salary}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#4E5563]">Demanda 2030:</dt>
                <dd className="text-right font-semibold text-[#0F5936]">
                  {col.demand}
                </dd>
              </div>
            </dl>
          </div>
        ))}
      </div>

      <p className="rounded-xl bg-[#EFEAE0] px-4 py-3 text-xs leading-relaxed text-[#0E1117] sm:text-sm">
        <strong>Nota para conversar:</strong> {affinityHint}
      </p>
    </div>
  );
}
