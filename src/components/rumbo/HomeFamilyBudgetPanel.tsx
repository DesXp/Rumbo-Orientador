"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  Calculator,
  ExternalLink,
  Home,
  Landmark,
  ShieldCheck,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import type { FamilyCatalogPreset } from "@/components/rumbo/LandingFamilySection";

interface HomeFamilyBudgetPanelProps {
  catalogItems: CatalogExplorerItem[];
  onOpenFamilies: () => void;
  onOpenCatalogPreset?: (preset: FamilyCatalogPreset) => void;
  onOpenExplorer: () => void;
}

type FamilyInstTab = "universidad" | "instituto" | "pedagogico";

const BUDGET_PRESETS = [
  { value: 0, label: "Solo estatal" },
  { value: 500, label: "Hasta S/ 500" },
  { value: 1000, label: "Hasta S/ 1,000" },
  { value: 2000, label: "Hasta S/ 2,000" },
] as const;

const REGIONAL_MOVE_COST_REF = 1260;

const FAMILY_INSTITUTIONS: Record<
  FamilyInstTab,
  {
    label: string;
    duration: string;
    summary: string;
    publicVsPrivate: string;
    verifyLabel: string;
    verifyHref: string;
  }
> = {
  universidad: {
    label: "Universidad",
    duration: "5 a 7 años",
    summary: "Bachiller y título profesional. Clave en carreras colegiadas y posgrados.",
    publicVsPrivate:
      "Pública: sin pensión mensual (considera admisión y gastos propios). Privada: pensión variable por escala con más convocatorias.",
    verifyLabel: "TUNI.PE (SUNEDU)",
    verifyHref: "https://www.tuni.pe/",
  },
  instituto: {
    label: "Instituto técnico",
    duration: "3 a 4 años",
    summary: "Profesional o bachiller técnico (IEST/EEST) con entrada más rápida al trabajo.",
    publicVsPrivate:
      "Público: sin pensión mensual, alta práctica. Privado: horarios flexibles y convenios con empresas; convalidable si está licenciado.",
    verifyLabel: "Licenciamiento MINEDU",
    verifyHref:
      "https://www.gob.pe/7775-licenciamiento-para-instituto-y-escuela-de-educacion-superior-del-minedu",
  },
  pedagogico: {
    label: "Pedagógico (EESP)",
    duration: "5 años",
    summary: "Bachiller y licenciado en Educación (inicial, primaria o secundaria).",
    publicVsPrivate:
      "Público o privado con práctica en aula desde ciclos tempranos. Verifica siempre licenciamiento vigente del MINEDU.",
    verifyLabel: "EESP MINEDU",
    verifyHref: "https://www.minedu.gob.pe/superiorpedagogica/instituciones/",
  },
};

export function HomeFamilyBudgetPanel({
  catalogItems,
  onOpenFamilies,
  onOpenCatalogPreset,
  onOpenExplorer,
}: HomeFamilyBudgetPanelProps) {
  const reduceMotion = useReducedMotion();
  const [monthlyBudget, setMonthlyBudget] = useState<number>(500);
  const [needsRelocation, setNeedsRelocation] = useState<boolean>(false);
  const [instTab, setInstTab] = useState<FamilyInstTab>("universidad");

  const budgetStats = useMemo(() => {
    const matching = catalogItems.filter(
      ({ career }) => career.pension_mensual_min_soles_ref <= monthlyBudget
    );
    const matchingTech = matching.filter(
      ({ career }) => career.tipo === "Programa técnico"
    ).length;
    const matchingUni = matching.filter(
      ({ career }) => career.tipo === "Carrera universitaria"
    ).length;
    const estimatedMonthlyTotal =
      monthlyBudget + (needsRelocation ? REGIONAL_MOVE_COST_REF : 0);

    return {
      total: matching.length,
      tech: matchingTech,
      uni: matchingUni,
      estimatedMonthlyTotal,
    };
  }, [catalogItems, monthlyBudget, needsRelocation]);

  const activeInst = FAMILY_INSTITUTIONS[instTab];

  function handleOpenBudgetCatalog() {
    if (monthlyBudget === 0 && onOpenCatalogPreset) {
      onOpenCatalogPreset({ type: "publica" });
      return;
    }
    onOpenExplorer();
  }

  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#6EE7B7] bg-[#ECFDF5] px-3 py-1 text-xs font-extrabold text-[#065F46]">
            <Users className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
            <span>Para padres y tutores · Presupuesto y caminos</span>
          </span>
          <span className="text-xs font-semibold text-[#71717A]">
            Montos referenciales en S/
          </span>
        </div>

        <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#0E1117] sm:text-3xl">
          Planifica costos y compara tipos de institución
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#4E5563]">
          Estima el gasto mensual según pensión o mudanza, revisa becas y entiende la diferencia entre universidad, instituto técnico y escuela pedagógica.
        </p>

        <div className="mt-5 space-y-4">
          {/* 1. Simulador rápido de presupuesto */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#047857]">
              1. Tope mensual pensado para pensión
            </p>
            <div
              role="radiogroup"
              aria-label="Presupuesto mensual referencial para pensión"
              className="mt-2 flex flex-wrap gap-2"
            >
              {BUDGET_PRESETS.map((preset) => {
                const active = monthlyBudget === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setMonthlyBudget(preset.value)}
                    className={`cursor-pointer rounded-full border px-3.5 py-2 text-xs font-bold transition-[background-color,color,border-color] duration-150 sm:text-sm ${
                      active
                        ? "border-[#059669] bg-[#059669] text-white shadow-sm"
                        : "border-[#D4D4D8] bg-white text-[#4E5563] hover:border-[#059669] hover:text-[#047857]"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#D4D4D8] bg-white px-4 py-3 transition-colors hover:border-[#059669]">
            <span className="flex items-center gap-2.5">
              <Home className="h-4 w-4 shrink-0 text-[#059669]" aria-hidden="true" />
              <span>
                <span className="block text-sm font-bold text-[#0E1117]">
                  ¿Estudiaría fuera de su ciudad?
                </span>
                <span className="block text-xs text-[#4E5563]">
                  Suma manutención referencial (~S/ {REGIONAL_MOVE_COST_REF.toLocaleString("es-PE")}/mes entre cuarto, comida y pasajes)
                </span>
              </span>
            </span>
            <input
              type="checkbox"
              checked={needsRelocation}
              onChange={(e) => setNeedsRelocation(e.target.checked)}
              className="h-5 w-5 shrink-0 cursor-pointer rounded border-[#D4D4D8] accent-[#059669]"
            />
          </label>

          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#10B981]/30 bg-white p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-semibold text-[#71717A]">
                Carreras compatibles
              </p>
              <p className="font-data mt-1 text-2xl font-extrabold text-[#059669]">
                {budgetStats.total}{" "}
                <span className="text-sm font-bold text-[#4E5563]">
                  de {catalogItems.length}
                </span>
              </p>
            </div>

            <div className="border-t border-[#F4F4F5] pt-2.5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
              <p className="text-xs font-semibold text-[#71717A]">
                Desglose disponible
              </p>
              <p className="mt-1 text-sm font-extrabold text-[#0E1117]">
                {budgetStats.uni} univ. · {budgetStats.tech} técnicas
              </p>
            </div>

            <div className="border-t border-[#F4F4F5] pt-2.5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
              <p className="text-xs font-semibold text-[#71717A]">
                Gasto mensual ref.
              </p>
              <p className="font-data mt-1 text-lg font-extrabold text-[#0E1117]">
                {budgetStats.estimatedMonthlyTotal === 0
                  ? "Estatal*"
                  : `~S/ ${budgetStats.estimatedMonthlyTotal.toLocaleString("es-PE")}/mes`}
              </p>
            </div>
          </div>

          {/* 2. Tipos de institución (Universidad / Instituto técnico / Pedagógico EESP) */}
          <div className="rounded-2xl border border-[#10B981]/30 bg-[#ECFDF5]/65 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#065F46]">
                2. Conoce los 3 tipos de institución
              </p>
              <div
                role="tablist"
                aria-label="Tipos de institución superior en Perú"
                className="flex flex-wrap gap-1.5"
              >
                {(
                  [
                    { id: "universidad" as const, label: "Universidad", Icon: Landmark },
                    { id: "instituto" as const, label: "Instituto", Icon: Wrench },
                    { id: "pedagogico" as const, label: "Pedagógico", Icon: BookOpenCheck },
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const active = instTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setInstTab(id)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                        active
                          ? "bg-[#059669] text-white"
                          : "bg-white text-[#065F46] hover:bg-[#D1FAE5]"
                      }`}
                    >
                      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={instTab}
                initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#14181F]"
              >
                <p>
                  <strong className="text-[#065F46]">
                    {activeInst.label} ({activeInst.duration}):
                  </strong>{" "}
                  {activeInst.summary}
                </p>
                <p className="text-[#4E5563]">{activeInst.publicVsPrivate}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#065F46]">
                    <Award className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Beca 18 (PRONABEC) aplica a licenciadas con SISFOH.</span>
                  </span>
                  <a
                    href={activeInst.verifyHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-bold text-[#047857] underline decoration-[#6EE7B7] underline-offset-2 hover:text-[#0E1117]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{activeInst.verifyLabel}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E4E7] pt-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenFamilies}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#059669] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#047857]"
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
            <span>Abrir guía familiar y becas</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleOpenBudgetCatalog}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D4D4D8] bg-white px-4 py-2.5 text-sm font-bold text-[#0E1117] transition-colors hover:border-[#059669]"
          >
            <Wallet className="h-4 w-4 text-[#059669]" aria-hidden="true" />
            <span>Ver {budgetStats.total} opciones</span>
          </button>
        </div>

        <p className="text-xs text-[#71717A]">
          *En estatales considera admisión, matrícula y materiales.
        </p>
      </div>
    </div>
  );
}
