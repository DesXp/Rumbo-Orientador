"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Compass, X } from "lucide-react";
import type { OrientarInput } from "@/lib/schemas";
import type { AudienceMode } from "./LandingHero";
import { RIASEC_LABELS, SJT_1, SJT_2 } from "@/lib/sjt-content";
import { SjtScenarioStep } from "./SjtScenarioStep";
import { GuidedStepTriaje } from "./GuidedStepTriaje";
import { GuidedStepStrengths } from "./GuidedStepStrengths";
import { GuidedStep5, GuidedStep6 } from "./GuidedStepContext";
import { FamilyJourneyLabel, FamilyJourneyNote } from "./FamilyJourneyLabel";
import { AgentTurnBubble, TurnDots } from "@/components/rumbo/AgentTurnBubble";
import { useGuidedFlowState } from "@/hooks/useGuidedFlowState";

interface GuidedFlowProps {
  audience: AudienceMode;
  onSubmit: (payload: OrientarInput) => void;
  onExitFocus?: () => void;
  isLoading: boolean;
  isAgentOpen?: boolean;
}

export function GuidedFlow({
  audience,
  onSubmit,
  onExitFocus,
  isLoading,
  isAgentOpen = false,
}: GuidedFlowProps) {
  const reduceMotion = useReducedMotion();
  const flow = useGuidedFlowState(onSubmit);
  const { step, direction } = flow;

  const agentMessage: Record<number, React.ReactNode> = {
    1: "Hola, soy tu guía. ¿Cómo te sientes hoy con elegir qué estudiar?",
    2: "Imagina la feria de tu colegio. Faltan manos: ¿qué agarras tú y qué le pasas a otro?",
    3: "Ahora un reto de agua en tu barrio. ¿Qué rol tomas y cuál delegas?",
    4: flow.delegatedShortLabel
      ? `Pasaste de ${flow.delegatedShortLabel}. Cuéntame si te interesa poco o aún no lo probaste, y elige tus fortalezas.`
      : "Cuéntame en qué habilidades sientes que destacas más hoy (siempre se pueden entrenar).",
    5: "¿Qué temas te despiertan más curiosidad y cómo te imaginas en 2 años?",
    6: "Última: ¿desde dónde estudiarías y cuánto pueden pagar al mes en casa?",
  };

  const showSideBubble = step === 1 || step === 4;
  const sideBubbleAsideLayout = showSideBubble && !isAgentOpen;
  const sideBubble =
    step === 1 && flow.turno1Triaje === "bloqueo"
      ? {
          notoSrc: "/images/noto/green-heart.webp",
          notoAlt: "Acompañamiento sin presión",
          eyebrow: "Sin presión",
          text: "No tienes que decidir hoy. Vamos a tu ritmo y verás 3 caminos reversibles sin compromisos.",
        }
      : step === 1
        ? {
            notoSrc: "/images/noto/green-heart.webp",
            notoAlt: "Exploración libre",
            eyebrow: "Sin compromisos",
            text: "No hay respuestas correctas ni malas. En 4–5 minutos cruzamos tus intereses y fortalezas con 40 opciones reales de Perú.",
          }
        : {
            notoSrc: "/images/noto/clap.webp",
            notoAlt: "Buen avance",
            eyebrow: "¡Vas por la mitad!",
            text: "Diferenciar entre lo que no te gusta y lo que nunca probaste evita descartar grandes carreras por error.",
          };

  return (
    <section
      aria-label="Conversación de orientación vocacional"
      className="mx-auto w-full max-w-7xl"
    >
      <div className="mb-4 flex items-center gap-3">
        {onExitFocus && (
          <button
            type="button"
            onClick={onExitFocus}
            aria-label="Salir y volver al inicio"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[#475569] transition-colors hover:bg-[#EEF2F8] hover:text-[#0B1B3A]"
          >
            <X className="h-5 w-5" />
          </button>
        )}
        <TurnDots step={step} onStepClick={flow.jumpToStep} />
        <span className="shrink-0 text-xs font-semibold tabular-nums text-[#0B1B3A]">
          Paso {step} de 6
        </span>
        {audience === "familia" && <FamilyJourneyLabel />}
      </div>

      <div
        className={
          sideBubbleAsideLayout
            ? "grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center"
            : "space-y-4"
        }
      >
        <form
          onSubmit={flow.handleFinish}
          className={`rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)] sm:p-6 ${
            sideBubbleAsideLayout ? "lg:col-span-8" : ""
          }`}
        >
        {isAgentOpen ? (
          <h1 className="mb-4 text-base font-extrabold text-[#0B1B3A] sm:text-lg">
            {agentMessage[step]}
          </h1>
        ) : (
          <AgentTurnBubble turnKey={step} message={agentMessage[step]} asHeading />
        )}

        {step === 1 && <FamilyJourneyNote audience={audience} />}

        {flow.fastClickNotice && (
          <div className="mb-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#475569]">
            Sin apuro: tómate unos segundos en cada escena para que las 3 rutas reflejen tus intereses reales.
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={reduceMotion ? false : { opacity: 0, x: direction * 22 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * -18 }}
            transition={{ duration: 0.18, ease: [0.19, 1, 0.22, 1] }}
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
                heading="¿Qué actividad te daría energía y cuál delegarías?"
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
                heading="Segundo escenario: 1 rol para liderar y 1 para delegar"
                contexto={SJT_2.contexto}
                opciones={SJT_2.opciones}
                best={flow.sjt2Best}
                worst={flow.sjt2Worst}
                skipped={flow.sjt2Skipped}
                onSelect={flow.handleSelectSjt2}
                onResetSelection={flow.onResetSjt2}
                onSkipScenario={flow.onSkipSjt2}
                liveConfirmationText={
                  flow.sjt1Best && flow.sjt2Best ? (
                    <>
                      Por tus 2 escenas, te energizan actividades de tipo{" "}
                      <strong>{RIASEC_LABELS[flow.sjt1Best].nombre}</strong> y{" "}
                      <strong>{RIASEC_LABELS[flow.sjt2Best].nombre}</strong>. ¿Te hace sentido? Puedes ajustar cualquier elección arriba antes de seguir.
                    </>
                  ) : undefined
                }
              />
            )}

            {step === 4 && (
              <GuidedStepStrengths
                delegatedCandidates={flow.delegatedCandidates}
                selectedSondaPole={flow.activeSondaPole}
                onSelectSondaPole={flow.onSelectSondaPole}
                sondaMotivo={flow.sondaMotivo}
                onChangeSondaMotivo={flow.onChangeSondaMotivo}
                fortalezasSeleccionadas={flow.fortalezasSeleccionadas}
                onToggleFortaleza={flow.onToggleFortaleza}
                autoeficaciaScct={flow.autoeficaciaScct}
                onChangeAutoeficacia={flow.onChangeAutoeficacia}
              />
            )}

            {step === 5 && (
              <GuidedStep5
                interesesSeleccionados={flow.interesesSeleccionados}
                onToggleInteres={flow.onToggleInteres}
                horizonte2Anios={flow.horizonte2Anios}
                onChangeHorizonte={flow.setHorizonte2Anios}
                valorOcupacional={flow.valorOcupacional}
                onChangeValorOcupacional={flow.setValorOcupacional}
                notas={flow.notas}
                onChangeNota={flow.onChangeNota}
              />
            )}

            {step === 6 && (
              <GuidedStep6
                ciudad={flow.ciudad}
                onChangeCiudad={flow.onChangeCiudad}
                presupuestoMensual={flow.presupuestoMensual}
                onChangePresupuesto={flow.onChangePresupuesto}
                preferencia={flow.preferencia}
                onChangePreferencia={flow.onChangePreferencia}
                preocupacion={flow.preocupacion}
                onChangePreocupacion={flow.onChangePreocupacion}
                presionFamiliar={flow.presionFamiliar}
                onChangePresionFamiliar={flow.onChangePresionFamiliar}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Barra inferior fija de navegación táctil */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
          <button
            type="button"
            disabled={step === 1 || isLoading}
            onClick={() => flow.jumpToStep(Math.max(1, step - 1))}
            className="btn-tactile-surface inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Anterior
          </button>

          {step < 6 ? (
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
              Ver mis 3 caminos reversibles
            </button>
          )}
        </div>
      </form>

      {/* Nota contextual: centrada al costado derecho cuando el chat está cerrado, o integrada debajo si el chat ocupa la derecha */}
      {showSideBubble && (
        <aside
          aria-live="polite"
          className={`relative rounded-2xl border border-[#16A34A]/30 bg-[#F0FDF4]/85 p-5 shadow-sm ${
            sideBubbleAsideLayout ? "min-h-[120px] lg:col-span-4 lg:self-center" : ""
          }`}
        >
          <div className="flex items-start gap-3.5">
            <img
              src={sideBubble.notoSrc}
              alt={sideBubble.notoAlt}
              className="h-11 w-11 shrink-0 object-contain"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#15803D]">
                {sideBubble.eyebrow}
              </p>
              <p className="mt-1 text-sm font-normal leading-relaxed text-[#0B1B3A]">
                {sideBubble.text}
              </p>
            </div>
          </div>
        </aside>
      )}
      </div>
    </section>
  );
}
