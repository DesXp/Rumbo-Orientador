"use client";

import React, { useMemo } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Compass, X } from "lucide-react";
import type { OrientarInput } from "@/lib/schemas";
import type { AudienceMode } from "./LandingHero";
import type { CatalogExplorerItem } from "./CareerExplorerPanel";
import { SJT_1, SJT_2 } from "@/lib/sjt-content";
import {
  computeLiveProfilePulse,
  type PulseCatalogCareer,
} from "@/lib/live-profile-pulse";
import { SjtScenarioStep } from "./SjtScenarioStep";
import { GuidedStepTriaje } from "./GuidedStepTriaje";
import { GuidedStepStrengths } from "./GuidedStepStrengths";
import { GuidedStepReality } from "./GuidedStepContext";
import { FamilyJourneyLabel, FamilyJourneyNote } from "./FamilyJourneyLabel";
import { AgentTurnBubble, TurnDots } from "@/components/rumbo/AgentTurnBubble";
import { LiveProfilePulse } from "@/components/rumbo/LiveProfilePulse";
import { useGuidedFlowState } from "@/hooks/useGuidedFlowState";

interface GuidedFlowProps {
  audience: AudienceMode;
  catalogItems?: CatalogExplorerItem[];
  onSubmit: (payload: OrientarInput) => void;
  onExitFocus?: () => void;
  isLoading: boolean;
  isAgentOpen?: boolean;
}

const TOTAL_STEPS = 5;

export function GuidedFlow({
  audience,
  catalogItems = [],
  onSubmit,
  onExitFocus,
  isLoading,
  isAgentOpen = false,
}: GuidedFlowProps) {
  const reduceMotion = useReducedMotion();
  const flow = useGuidedFlowState(onSubmit);
  const { step, direction } = flow;

  const pulseCatalog = useMemo<PulseCatalogCareer[]>(
    () =>
      catalogItems.map((item) => ({
        id: item.career.id,
        area: item.career.area,
        tipo: item.career.tipo,
        duracionAnios: item.career.duracion_anios,
        pensionMin: item.career.pension_mensual_min_soles_ref,
      })),
    [catalogItems]
  );

  const livePulse = useMemo(
    () =>
      computeLiveProfilePulse(
        {
          sjt1Best: flow.sjt1Best,
          sjt1Worst: flow.sjt1Worst,
          sjt2Best: flow.sjt2Best,
          sjt2Worst: flow.sjt2Worst,
          interesesSeleccionados: flow.interesesSeleccionados,
          fortalezasSeleccionadas: flow.fortalezasSeleccionadas,
          presupuestoMensual: flow.presupuestoMensual,
          ciudad: flow.ciudad,
        },
        pulseCatalog
      ),
    [
      flow.sjt1Best,
      flow.sjt1Worst,
      flow.sjt2Best,
      flow.sjt2Worst,
      flow.interesesSeleccionados,
      flow.fortalezasSeleccionadas,
      flow.presupuestoMensual,
      flow.ciudad,
      pulseCatalog,
    ]
  );

  const agentMessage: Record<number, React.ReactNode> = {
    1: "Antes de arrancar: ¿en qué punto estás hoy con elegir qué estudiar?",
    2: "Imagina que lanzas un evento este sábado. ¿Qué agarras tú y qué le pasas a otro?",
    3: "Ahora imagina una idea para tu barrio. ¿Qué rol tomas primero y cuál pasas?",
    4: "Elige los temas que te dan curiosidad y lo que hoy se te da mejor.",
    5: "Último paso: ajusta tu realidad en Perú para ver tus 3 opciones.",
  };

  return (
    <section
      aria-label="Exploración guiada de orientación vocacional"
      className="mx-auto w-full max-w-5xl"
    >
      <div className="mb-3.5 flex items-center gap-3">
        {onExitFocus && (
          <button
            type="button"
            onClick={onExitFocus}
            aria-label="Salir y volver al inicio"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[#475569] transition-colors hover:bg-[#EEF2F8] hover:text-[#0B1B3A]"
          >
            <X className="h-5 w-5" />
          </button>
        )}
        <TurnDots step={step} total={TOTAL_STEPS} onStepClick={flow.jumpToStep} />
        <span className="shrink-0 text-xs font-extrabold tabular-nums text-[#0B1B3A]">
          Paso {step} de {TOTAL_STEPS}
        </span>
        {audience === "familia" && <FamilyJourneyLabel />}
      </div>

      <form
        onSubmit={flow.handleFinish}
        className="rounded-[20px] border border-[#E2E8F0] bg-white p-4 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)] sm:p-6"
      >
        {isAgentOpen ? (
          <h1 className="mb-3.5 text-base font-extrabold text-[#0B1B3A] sm:text-lg">
            {agentMessage[step]}
          </h1>
        ) : (
          <AgentTurnBubble turnKey={step} message={agentMessage[step]} asHeading />
        )}

        <LiveProfilePulse pulse={livePulse} step={step} />

        {step === 1 && <FamilyJourneyNote audience={audience} />}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={reduceMotion ? false : { opacity: 0, x: direction * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * -16 }}
            transition={{ duration: 0.16, ease: [0.19, 1, 0.22, 1] }}
          >
            {step === 1 && (
              <GuidedStepTriaje
                turno1Triaje={flow.turno1Triaje}
                onSelectTriaje={flow.onSelectTriaje}
              />
            )}

            {step === 2 && (
              <SjtScenarioStep
                eyebrow={SJT_1.titulo}
                contexto={SJT_1.contexto}
                opciones={SJT_1.opciones}
                best={flow.sjt1Best}
                worst={flow.sjt1Worst}
                skipped={flow.sjt1Skipped}
                onSelect={flow.handleSelectSjt1}
                onResetSelection={flow.onResetSjt1}
                onSkipScenario={flow.onSkipSjt1}
              />
            )}

            {step === 3 && (
              <SjtScenarioStep
                eyebrow={SJT_2.titulo}
                contexto={SJT_2.contexto}
                opciones={SJT_2.opciones}
                best={flow.sjt2Best}
                worst={flow.sjt2Worst}
                skipped={flow.sjt2Skipped}
                onSelect={flow.handleSelectSjt2}
                onResetSelection={flow.onResetSjt2}
                onSkipScenario={flow.onSkipSjt2}
              />
            )}

            {step === 4 && (
              <GuidedStepStrengths
                interesesSeleccionados={flow.interesesSeleccionados}
                onToggleInteres={flow.onToggleInteres}
                fortalezasSeleccionadas={flow.fortalezasSeleccionadas}
                onToggleFortaleza={flow.onToggleFortaleza}
                delegatedCandidates={flow.delegatedCandidates}
                selectedSondaPole={flow.activeSondaPole}
                onSelectSondaPole={flow.onSelectSondaPole}
                sondaMotivo={flow.sondaMotivo}
                onChangeSondaMotivo={flow.onChangeSondaMotivo}
              />
            )}

            {step === 5 && (
              <GuidedStepReality
                ciudad={flow.ciudad}
                onChangeCiudad={flow.onChangeCiudad}
                presupuestoMensual={flow.presupuestoMensual}
                onChangePresupuesto={flow.onChangePresupuesto}
                preferencia={flow.preferencia}
                onChangePreferencia={flow.onChangePreferencia}
                preocupacion={flow.preocupacion}
                onChangePreocupacion={flow.onChangePreocupacion}
                horizonte2Anios={flow.horizonte2Anios}
                onChangeHorizonte={flow.setHorizonte2Anios}
                presionFamiliar={flow.presionFamiliar}
                onChangePresionFamiliar={flow.onChangePresionFamiliar}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Barra inferior de navegación táctil */}
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
          <button
            type="button"
            disabled={step === 1 || isLoading}
            onClick={() => flow.jumpToStep(Math.max(1, step - 1))}
            className="btn-tactile-surface inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Anterior
          </button>

          {step < TOTAL_STEPS ? (
            <button
              key="btn-next-step"
              type="button"
              disabled={!flow.canAdvance}
              onClick={flow.handleNext}
              className="btn-tactile-coral inline-flex min-h-11 items-center gap-1.5 rounded-xl px-6 py-2.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40"
            >
              Continuar
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              key="btn-submit-guidance"
              type="submit"
              disabled={isLoading}
              className="btn-tactile-coral inline-flex min-h-11 items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold disabled:opacity-50"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              Ver mis 3 opciones
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
