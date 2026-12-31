"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Clock,
  SlidersHorizontal,
  Wallet,
} from "lucide-react";
import type { RutaRecomendada } from "@/lib/schemas";

export type WhatIfBudget = "original" | 0 | 500 | 1200;
export type WhatIfPriority = "equilibrado" | "rapida" | "universitaria";

export interface WhatIfRouteMeta {
  badgeLabel?: string;
  badgeTone?: "success" | "brand" | "warning";
  highlighted?: boolean;
  priorityScore: number;
}

export function evaluateWhatIfForRoute(
  ruta: RutaRecomendada,
  budget: WhatIfBudget,
  priority: WhatIfPriority,
  originalBudget: number
): WhatIfRouteMeta {
  const c = ruta.datosOficialesCsv;
  const activeBudget = budget === "original" ? originalBudget : budget;
  const isTech = c.tipo === "Programa técnico";
  const hasPublic = c.pension_mensual_min_soles_ref === 0;
  const fitsBudget = c.pension_mensual_min_soles_ref <= activeBudget;

  let priorityScore = ruta.puntajeAuditable.total;
  let badgeLabel: string | undefined;
  let badgeTone: "success" | "brand" | "warning" | undefined;
  let highlighted = false;

  if (budget !== "original") {
    if (budget === 0) {
      if (hasPublic) {
        priorityScore += 28;
        badgeLabel = "Tiene opción pública sin pensión";
        badgeTone = "success";
        highlighted = true;
      } else {
        priorityScore -= 18;
        badgeLabel = `Privada desde S/ ${c.pension_mensual_min_soles_ref}/mes · revisar beca`;
        badgeTone = "warning";
      }
    } else if (fitsBudget) {
      priorityScore += 16;
      badgeLabel = hasPublic
        ? `Calza con S/ ${budget} (y tiene opción pública)`
        : `Calza con S/ ${budget}/mes`;
      badgeTone = "success";
      highlighted = true;
    } else {
      priorityScore -= 14;
      badgeLabel = `Desde S/ ${c.pension_mensual_min_soles_ref}/mes · evaluar beca`;
      badgeTone = "warning";
    }
  }

  if (priority === "rapida") {
    if (isTech || c.duracion_anios <= 3) {
      priorityScore += 32;
      badgeLabel = badgeLabel
        ? `${badgeLabel} · Egreso en ${c.duracion_anios} años`
        : `Salida más rápida (${c.duracion_anios} años)`;
      badgeTone = "success";
      highlighted = true;
    } else {
      priorityScore -= 8;
    }
  } else if (priority === "universitaria") {
    if (!isTech && c.duracion_anios >= 5) {
      priorityScore += 22;
      badgeLabel = badgeLabel ?? `Grado universitario (${c.duracion_anios} años)`;
      badgeTone = badgeTone ?? "brand";
      highlighted = true;
    }
  }

  return { badgeLabel, badgeTone, highlighted, priorityScore };
}

export interface OrderedWhatIfRoute {
  ruta: RutaRecomendada;
  originalIndex: number;
  movedUp: boolean;
  badge?: { label: string; tone?: "success" | "brand" | "warning" };
  isHighlighted: boolean;
}

export function orderRoutesWithWhatIf(
  rutas: RutaRecomendada[],
  budget: WhatIfBudget,
  priority: WhatIfPriority,
  originalBudget: number
): OrderedWhatIfRoute[] {
  const isCustom = budget !== "original" || priority !== "equilibrado";
  const evaluated = rutas.map((ruta, originalIndex) => ({
    ruta,
    originalIndex,
    meta: evaluateWhatIfForRoute(ruta, budget, priority, originalBudget),
  }));
  const sorted = isCustom
    ? [...evaluated].sort(
        (a, b) =>
          b.meta.priorityScore - a.meta.priorityScore ||
          a.originalIndex - b.originalIndex
      )
    : evaluated;

  return sorted.map(({ ruta, originalIndex, meta }, idx) => {
    const movedUp = isCustom && idx < originalIndex;
    const rankPrefix = movedUp
      ? idx === 0
        ? "Subió al #1"
        : "Subió de puesto"
      : null;
    const label = rankPrefix
      ? meta.badgeLabel
        ? `${rankPrefix} · ${meta.badgeLabel}`
        : rankPrefix
      : meta.badgeLabel;
    return {
      ruta,
      originalIndex,
      movedUp,
      badge: label ? { label, tone: movedUp ? "success" : meta.badgeTone } : undefined,
      isHighlighted: Boolean(meta.highlighted || movedUp),
    };
  });
}

interface ResultsWhatIfBarProps {
  rutas: RutaRecomendada[];
  originalBudget: number;
  budgetConfirmed?: boolean;
  budget: WhatIfBudget;
  priority: WhatIfPriority;
  onBudgetChange: (next: WhatIfBudget) => void;
  onPriorityChange: (next: WhatIfPriority) => void;
  onJumpToFamily: () => void;
}

const BUDGET_OPTIONS: { id: WhatIfBudget; label: string }[] = [
  { id: "original", label: "Mi presupuesto" },
  { id: 0, label: "Pública sin pensión" },
  { id: 500, label: "Hasta S/ 500" },
  { id: 1200, label: "Hasta S/ 1,200" },
];

const PRIORITY_OPTIONS: { id: WhatIfPriority; label: string }[] = [
  { id: "equilibrado", label: "Orden original" },
  { id: "rapida", label: "Trabajar en 3 años" },
  { id: "universitaria", label: "Grado 5+ años" },
];

export function ResultsWhatIfBar({
  rutas,
  originalBudget,
  budgetConfirmed = true,
  budget,
  priority,
  onBudgetChange,
  onPriorityChange,
  onJumpToFamily,
}: ResultsWhatIfBarProps) {
  const reduceMotion = useReducedMotion();

  const activeBudget = budget === "original" ? originalBudget : budget;
  const viableCount = rutas.filter(
    (r) => r.datosOficialesCsv.pension_mensual_min_soles_ref <= activeBudget
  ).length;
  const publicCount = rutas.filter(
    (r) => r.datosOficialesCsv.pension_mensual_min_soles_ref === 0
  ).length;
  const techRoute = rutas.find(
    (r) => r.datosOficialesCsv.tipo === "Programa técnico" || r.datosOficialesCsv.duracion_anios <= 3
  );
  const isCustomSimulation = budget !== "original" || priority !== "equilibrado";

  let liveInsight = budgetConfirmed
    ? `Con tu presupuesto de referencia (S/ ${originalBudget.toLocaleString("es-PE")}/mes), ${viableCount} de ${rutas.length} rutas encajan sin barrera de pensión.`
    : `Sin presupuesto fijo todavía (${publicCount} de ${rutas.length} rutas tienen opción pública sin pensión). Prueba los filtros para simular tu escenario.`;
  if (budget === 0) {
    liveInsight =
      publicCount > 0
        ? `Escenario sin pensión: ${publicCount} de ${rutas.length} rutas tienen alternativa pública en Perú (considera admisión y materiales; las demás pueden evaluarse con Beca 18).`
        : "Escenario sin pensión: estas rutas son privadas referenciales; revisa Beca 18 o filtra opciones públicas en el catálogo.";
  } else if (priority === "rapida" && techRoute) {
    liveInsight = `Priorizando inserción rápida: ${techRoute.datosOficialesCsv.nombre} te permite egresar en ${techRoute.datosOficialesCsv.duracion_anios} años y luego convalidar si deseas.`;
  } else if (budget !== "original") {
    liveInsight = `Con hasta S/ ${budget.toLocaleString("es-PE")}/mes: ${viableCount} de ${rutas.length} caminos entran en tu presupuesto mensual referencial.`;
  }

  return (
    <div className="no-print relative overflow-hidden rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] p-4 shadow-xs">
      {/* Simulador interactivo "¿Y si cambia mi realidad?" */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0E1117]">
            <SlidersHorizontal className="h-4 w-4 text-[#D94B1E]" aria-hidden="true" />
            <span>Simulador en vivo: ¿Y si cambia tu realidad?</span>
          </p>
          {isCustomSimulation && (
            <button
              type="button"
              onClick={() => {
                onBudgetChange("original");
                onPriorityChange("equilibrado");
              }}
              className="cursor-pointer text-xs font-bold text-[#0E1117] underline underline-offset-2 hover:text-[#D94B1E]"
            >
              Restablecer vista original
            </button>
          )}
        </div>

        <div className="flex flex-col gap-2.5">
          {/* Presupuesto S/ */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Simular presupuesto mensual">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-bold text-[#4E5563]">
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Presupuesto:</span>
            </span>
            {BUDGET_OPTIONS.map((opt) => {
              const active = budget === opt.id;
              return (
                <button
                  key={String(opt.id)}
                  type="button"
                  onClick={() => onBudgetChange(opt.id)}
                  aria-pressed={active}
                  className={`relative min-h-8 cursor-pointer rounded-full px-3 py-1 text-xs font-bold tabular-nums transition-colors ${
                    active
                      ? "text-white"
                      : "border border-[#CBC2B3] bg-[#F6F3EC] text-[#14181F] hover:border-[#0E1117]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="whatif-budget-pill"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 32 }
                      }
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[#0E1117]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Prioridad de duración */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Simular prioridad de duración">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-bold text-[#4E5563]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Meta:</span>
            </span>
            {PRIORITY_OPTIONS.map((opt) => {
              const active = priority === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onPriorityChange(opt.id)}
                  aria-pressed={active}
                  className={`relative min-h-8 cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                    active
                      ? "text-white"
                      : "border border-[#CBC2B3] bg-[#F6F3EC] text-[#14181F] hover:border-[#157A4B]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="whatif-priority-pill"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 32 }
                      }
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[#157A4B]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Lectura viva del escenario simulado */}
        <motion.div
          key={`${budget}-${priority}`}
          initial={reduceMotion ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F6F3EC] px-3.5 py-2.5 text-xs font-semibold text-[#14181F]"
        >
          <span>{liveInsight}</span>
          <button
            type="button"
            onClick={onJumpToFamily}
            className="cursor-pointer font-extrabold text-[#0E1117] underline underline-offset-2 hover:text-[#D94B1E]"
          >
            Abrir simulador completo con mudanza →
          </button>
        </motion.div>
      </div>
    </div>
  );
}
