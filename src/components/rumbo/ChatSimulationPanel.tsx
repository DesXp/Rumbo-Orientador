"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MessageSquarePlus,
  Play,
  RotateCcw,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import {
  CAREER_SIMULATIONS,
  resolveSimulationOutcome,
  type CareerSimulation,
  type SimulationOption,
} from "@/lib/career-simulations";
import { getCareerCostInfo } from "@/lib/career-ui-meta";

interface ChatSimulationPanelProps {
  catalogItems: CatalogExplorerItem[];
  loading: boolean;
  onShareInChat: (prompt: string, careerId?: string) => void;
}

export function ChatSimulationPanel({
  catalogItems,
  loading,
  onShareInChat,
}: ChatSimulationPanelProps) {
  const [selectedSimId, setSelectedSimId] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [chosenTraits, setChosenTraits] = useState<SimulationOption["trait"][]>(
    []
  );
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);

  const activeSim: CareerSimulation | null =
    CAREER_SIMULATIONS.find((s) => s.id === selectedSimId) ?? null;

  function startSimulation(id: string) {
    setSelectedSimId(id);
    setStepIndex(0);
    setChosenTraits([]);
    setLastFeedback(null);
  }

  function pickOption(opt: SimulationOption) {
    const nextTraits = [...chosenTraits, opt.trait];
    setChosenTraits(nextTraits);
    setLastFeedback(opt.feedback);
    setStepIndex((prev) => prev + 1);
  }

  if (!activeSim) {
    return (
      <section className="space-y-3 rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] p-4 shadow-xs">
        <div>
          <h3 className="font-display text-base font-extrabold text-[#0E1117]">
            Prueba 1 situación real (45 segundos)
          </h3>
          <p className="mt-0.5 text-xs text-[#4E5563]">
            En vez de llenar un test largo, elige un reto cotidiano, toma 3 decisiones rápidas y descubre qué habilidades pusiste en juego.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {CAREER_SIMULATIONS.map((sim) => (
            <button
              key={sim.id}
              type="button"
              onClick={() => startSimulation(sim.id)}
              className="group flex cursor-pointer flex-col justify-between rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] p-3.5 text-left transition-colors hover:border-[#0E1117] hover:bg-[#FDFBF7]"
            >
              <div>
                <span className="inline-block rounded-full bg-[#EFEAE0] px-2.5 py-0.5 text-xs font-bold text-[#0E1117]">
                  {sim.areaLabel}
                </span>
                <p className="mt-2 text-sm font-extrabold text-[#0E1117] group-hover:text-[#B83B12]">
                  {sim.title}
                </p>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4E5563]">
                  {sim.intro}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-[#B83B12]">
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Probar reto</span>
              </span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  const isDone = stepIndex >= activeSim.steps.length;

  if (isDone) {
    const outcome = resolveSimulationOutcome(activeSim, chosenTraits);
    const matchedCareers = outcome.careerIds
      .map((id) => catalogItems.find((i) => i.career.id === id))
      .filter((i): i is CatalogExplorerItem => Boolean(i));

    const chatPrompt = `Probé la situación "${activeSim.title}" y mi enfoque fue "${outcome.skillTitle}". ¿Cómo se conectan ${matchedCareers.map((c) => c.career.nombre).join(" y ")} con esa forma de trabajar?`;

    return (
      <section className="space-y-4 rounded-2xl border border-[#157A4B]/30 bg-[#FDFBF7] p-5 shadow-xs">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0F5936]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Habilidad que pusiste en juego</span>
            </p>
            <h3 className="font-display mt-1 text-lg font-extrabold text-[#0E1117]">
              {outcome.skillTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setSelectedSimId(null)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#CBC2B3] px-2.5 py-1 text-xs font-bold text-[#4E5563] hover:border-[#0E1117] hover:text-[#0E1117]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Otro reto</span>
          </button>
        </div>

        <p className="text-sm leading-relaxed text-[#14181F]">{outcome.summary}</p>

        <div className="space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
            2 carreras afines a tu forma de resolverlo
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {matchedCareers.map((item) => {
              const c = item.career;
              const cost = getCareerCostInfo(
                c.pension_mensual_min_soles_ref,
                c.pension_mensual_max_soles_ref
              );
              return (
                <Link
                  key={c.id}
                  href={`/carreras/${c.id}`}
                  className="group flex flex-col justify-between rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] p-3.5 transition-colors hover:border-[#0E1117] hover:bg-[#FDFBF7]"
                >
                  <div>
                    <p className="text-sm font-extrabold text-[#0E1117] group-hover:text-[#D94B1E]">
                      {c.nombre}
                    </p>
                    <p className="font-data mt-0.5 text-xs text-[#4E5563]">
                      {c.duracion_anios} años ·{" "}
                      {cost.hasPublic ? "Pública sin pensión" : cost.chipText}
                    </p>
                  </div>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#0F5936]">
                    <span>Ver página</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => onShareInChat(chatPrompt, matchedCareers[0]?.career.id)}
          className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-b-[3px] border-[#090C11] bg-[#0E1117] px-4 py-2 text-sm font-extrabold text-[#FDFBF7] transition-colors hover:bg-[#1F2937] disabled:opacity-50"
        >
          <MessageSquarePlus className="h-4 w-4 text-[#F28C63]" aria-hidden="true" />
          <span>Comentar este resultado en el chat</span>
        </button>
      </section>
    );
  }

  const currentStep = activeSim.steps[stepIndex];

  return (
    <section className="space-y-4 rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-[#EFEAE0] px-2.5 py-0.5 text-xs font-extrabold text-[#0E1117]">
          Decisión {stepIndex + 1} de {activeSim.steps.length} · {activeSim.areaLabel}
        </span>
        <button
          type="button"
          onClick={() => setSelectedSimId(null)}
          className="cursor-pointer text-xs font-bold text-[#4E5563] hover:text-[#0E1117]"
        >
          Cambiar reto
        </button>
      </div>

      {stepIndex === 0 && (
        <p className="rounded-xl bg-[#F6F3EC] p-3 text-xs leading-relaxed text-[#14181F]">
          {activeSim.intro}
        </p>
      )}

      {lastFeedback && (
        <p className="rounded-xl border border-[#157A4B]/25 bg-[#EAF7F0] px-3 py-2 text-xs font-semibold text-[#0F5936]">
          {lastFeedback}
        </p>
      )}

      <h3 className="font-display text-base font-extrabold text-[#0E1117]">
        {currentStep.prompt}
      </h3>

      <div className="space-y-2">
        {currentStep.options.map((opt) => (
          <button
            key={opt.label}
            type="button"
            onClick={() => pickOption(opt)}
            className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#CBC2B3] bg-[#F6F3EC] px-3.5 py-3 text-left text-xs font-bold text-[#14181F] transition-colors hover:border-[#157A4B] hover:bg-[#EAF7F0] sm:text-sm"
          >
            <span>{opt.label}</span>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#157A4B]" aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
}
