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
      <section className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
        <div>
          <h3 className="text-base font-extrabold text-[#0B1B3A]">
            Prueba 1 situación real (45 segundos)
          </h3>
          <p className="mt-0.5 text-xs text-[#475569]">
            En vez de llenar un test largo, elige un reto cotidiano, toma 3 decisiones rápidas y descubre qué habilidades pusiste en juego.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {CAREER_SIMULATIONS.map((sim) => (
            <button
              key={sim.id}
              type="button"
              onClick={() => startSimulation(sim.id)}
              className="group flex cursor-pointer flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-left transition-colors hover:border-[#0F766E] hover:bg-white"
            >
              <div>
                <span className="inline-block rounded-full bg-[#EEF2F8] px-2.5 py-0.5 text-xs font-bold text-[#0B1B3A]">
                  {sim.areaLabel}
                </span>
                <p className="mt-2 text-sm font-extrabold text-[#0B1B3A] group-hover:text-[#0F766E]">
                  {sim.title}
                </p>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                  {sim.intro}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-[#0F766E]">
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
      <section className="space-y-4 rounded-2xl border border-[#16A34A]/30 bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Habilidad que pusiste en juego</span>
            </p>
            <h3 className="mt-1 text-lg font-extrabold text-[#0B1B3A]">
              {outcome.skillTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setSelectedSimId(null)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#CBD5E1] px-2.5 py-1 text-xs font-bold text-[#475569] hover:border-[#0B1B3A] hover:text-[#0B1B3A]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Otro reto</span>
          </button>
        </div>

        <p className="text-sm leading-relaxed text-[#334155]">{outcome.summary}</p>

        <div className="space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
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
                  className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 transition-colors hover:border-[#0B1B3A] hover:bg-white"
                >
                  <div>
                    <p className="text-sm font-extrabold text-[#0B1B3A] group-hover:text-[#F25C1F]">
                      {c.nombre}
                    </p>
                    <p className="mt-0.5 text-xs text-[#475569]">
                      {c.duracion_anios} años ·{" "}
                      {cost.hasPublic ? "Pública sin pensión" : cost.chipText}
                    </p>
                  </div>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#0F766E]">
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
          className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2 text-sm font-extrabold text-white transition-colors hover:bg-[#115E59] disabled:opacity-50"
        >
          <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
          <span>Comentar este resultado en el chat</span>
        </button>
      </section>
    );
  }

  const currentStep = activeSim.steps[stepIndex];

  return (
    <section className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-[#EEF2F8] px-2.5 py-0.5 text-xs font-extrabold text-[#0B1B3A]">
          Decisión {stepIndex + 1} de {activeSim.steps.length} · {activeSim.areaLabel}
        </span>
        <button
          type="button"
          onClick={() => setSelectedSimId(null)}
          className="cursor-pointer text-xs font-bold text-[#475569] hover:text-[#0B1B3A]"
        >
          Cambiar reto
        </button>
      </div>

      {stepIndex === 0 && (
        <p className="rounded-xl bg-[#F8FAFC] p-3 text-xs leading-relaxed text-[#334155]">
          {activeSim.intro}
        </p>
      )}

      {lastFeedback && (
        <p className="rounded-xl border border-[#16A34A]/25 bg-[#F0FDF4] px-3 py-2 text-xs font-semibold text-[#14532D]">
          {lastFeedback}
        </p>
      )}

      <h3 className="text-base font-extrabold text-[#0B1B3A]">
        {currentStep.prompt}
      </h3>

      <div className="space-y-2">
        {currentStep.options.map((opt) => (
          <button
            key={opt.label}
            type="button"
            onClick={() => pickOption(opt)}
            className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-3 text-left text-xs font-bold text-[#0F172A] transition-colors hover:border-[#0F766E] hover:bg-[#EDF8F5] sm:text-sm"
          >
            <span>{opt.label}</span>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
}
