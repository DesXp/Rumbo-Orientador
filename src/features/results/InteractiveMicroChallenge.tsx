"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Cpu,
  Play,
  RotateCcw,
} from "lucide-react";
import { cleanUiCopy } from "@/lib/career-ui-meta";
import { readLocalWithTtl, writeLocalWithTtl } from "@/lib/local-storage-ttl";
import {
  buildThreeStepSimulation,
  sanitizeSimulationReflection,
  type InterestShift,
  type SimulationOutcome,
} from "@/lib/career-simulator";

interface InteractiveMicroChallengeProps {
  carreraId: string;
  careerName: string;
  area: string;
  titulo: string;
  duracionHoras: string;
  pasos: string;
  pruebaCriterioIa?: string;
  senalDeAjuste?: string;
  habilidadHumana?: string;
  automatizaEjemplo?: string;
  onChallengeTried?: (carreraId: string, outcome?: SimulationOutcome) => void;
}

const STORAGE_KEY = "rumbo_tried_challenges_v1";

const MOOD_OPTIONS: {
  id: InterestShift;
  label: string;
  sublabel: string;
  activeClass: string;
}[] = [
  {
    id: "subio",
    label: "Subió mi interés",
    sublabel: "Me dio energía, quiero explorar más",
    activeClass: "border-[#157A4B] bg-[#EAF7F0] text-[#0F5936]",
  },
  {
    id: "igual",
    label: "Se mantuvo igual",
    sublabel: "Necesito contrastar un poco más",
    activeClass: "border-[#0E1117] bg-[#EFEAE0] text-[#0E1117]",
  },
  {
    id: "bajo",
    label: "Bajó mi interés",
    sublabel: "Me sirvió para descartar con datos",
    activeClass: "border-[#D94B1E] bg-[#FFF1EB] text-[#B83B12]",
  },
];

export function InteractiveMicroChallenge({
  carreraId,
  careerName,
  area,
  titulo,
  duracionHoras,
  pasos,
  pruebaCriterioIa,
  senalDeAjuste,
  habilidadHumana,
  automatizaEjemplo,
  onChallengeTried,
}: InteractiveMicroChallengeProps) {
  const reduceMotion = useReducedMotion();
  const [openSim, setOpenSim] = useState(false);
  const [stepIdx, setStepIdx] = useState<0 | 1 | 2>(0);
  const [choices, setChoices] = useState<Record<number, string>>({});
  const [mood, setMood] = useState<InterestShift | null>(null);
  const [reflection, setReflection] = useState("");
  const [savedOutcome, setSavedOutcome] = useState<SimulationOutcome | null>(null);
  const [alreadyTried, setAlreadyTried] = useState(false);

  const sim = useMemo(
    () =>
      buildThreeStepSimulation({
        careerName,
        area,
        pruebaCriterioIa,
        senalDeAjuste,
        habilidadHumana,
        automatizaEjemplo,
      }),
    [careerName, area, pruebaCriterioIa, senalDeAjuste, habilidadHumana, automatizaEjemplo]
  );

  useEffect(() => {
    const parsed = readLocalWithTtl<string[]>(STORAGE_KEY);
    if (Array.isArray(parsed) && parsed.includes(carreraId)) {
      setAlreadyTried(true);
    }
  }, [carreraId]);

  function startOrRestart() {
    setOpenSim(true);
    setStepIdx(0);
    setChoices({});
    setMood(null);
    setReflection("");
    setSavedOutcome(null);
  }

  function handleSaveOutcome() {
    if (!mood) return;
    const cleanReflection = sanitizeSimulationReflection(reflection);
    const outcome: SimulationOutcome = {
      carreraId,
      mood,
      reflection: cleanReflection,
      choices: [choices[0] ?? "", choices[1] ?? ""].filter(Boolean),
      completedAt: Date.now(),
    };
    setSavedOutcome(outcome);
    setAlreadyTried(true);

    const list = readLocalWithTtl<string[]>(STORAGE_KEY);
    const current = Array.isArray(list) ? list : [];
    if (!current.includes(carreraId)) {
      writeLocalWithTtl(STORAGE_KEY, [...current, carreraId]);
    }
    onChallengeTried?.(carreraId, outcome);
  }

  const currentStep = stepIdx === 0 || stepIdx === 1 ? sim.steps[stepIdx] : null;
  const selectedOpt =
    currentStep && choices[stepIdx]
      ? currentStep.options.find((o) => o.id === choices[stepIdx]) ?? null
      : null;

  return (
    <div className="space-y-3 rounded-2xl border border-[#E2DBD0] bg-[#F6F3EC] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F5936]">
            Reto gratis ({duracionHoras}) · Sin rankings ni cuentas
          </p>
          <p className="mt-0.5 text-sm font-extrabold text-[#0E1117] sm:text-base">
            {titulo}
          </p>
        </div>

        {alreadyTried && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF7F0] px-2.5 py-1 text-xs font-bold text-[#0F5936] ring-1 ring-[#157A4B]/25">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tarde probada</span>
          </span>
        )}
      </div>

      <p className="text-sm leading-relaxed text-[#14181F]">
        {cleanUiCopy(pasos)}
      </p>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => (openSim ? setOpenSim(false) : startOrRestart())}
          className="btn-tactile-coral inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold text-white sm:text-sm"
        >
          {openSim ? (
            <>
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Ocultar simulación</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>
                {alreadyTried
                  ? "Repetir tarde simulada (3 min)"
                  : "Jugar: prueba una tarde (3 min)"}
              </span>
            </>
          )}
        </button>

        {!openSim && (
          <span className="text-xs font-medium text-[#4E5563]">
            3 micro-decisiones para sentir el oficio real y guardar tu claridad.
          </span>
        )}
      </div>

      <AnimatePresence initial={false}>
        {openSim && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="mt-3 space-y-4 rounded-2xl border border-[#0E1117]/15 bg-[#FDFBF7] p-4 shadow-xs">
              {/* Progreso limpio de 3 escenas */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DBD0] pb-2.5">
                <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
                  <Cpu className="h-3.5 w-3.5 text-[#D94B1E]" aria-hidden="true" />
                  <span>{sim.badge}</span>
                </p>
                <div className="flex items-center gap-1.5" aria-label="Progreso de la simulación">
                  {[0, 1, 2].map((idx) => (
                    <span
                      key={idx}
                      className={`h-2 w-7 rounded-full transition-colors ${
                        savedOutcome || idx < stepIdx
                          ? "bg-[#157A4B]"
                          : idx === stepIdx
                            ? "bg-[#D94B1E]"
                            : "bg-[#E2DBD0]"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {savedOutcome ? (
                <div className="space-y-3 rounded-xl border border-[#157A4B]/30 bg-[#EAF7F0] p-4">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#157A4B]" aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="text-sm font-extrabold text-[#0F5936]">
                        Claridad guardada en tu Pasaporte de Exploración
                      </p>
                      <p className="text-xs leading-relaxed text-[#14181F] sm:text-sm">
                        {savedOutcome.mood === "bajo"
                          ? "Descubrir que una carrera no encaja contigo con una prueba de 3 minutos también es avanzar: te ahorra tiempo y dinero."
                          : savedOutcome.mood === "subio"
                            ? "Qué buena señal: esta actividad despertó tu curiosidad. El siguiente paso útil es revisar sus costos reales o conversar 15 minutos con alguien del rubro."
                            : "Es completamente válido quedar en punto medio. Revisa los primeros 2 ciclos o prueba una segunda tarde simulada en otro camino para comparar."}
                      </p>
                      {savedOutcome.reflection && (
                        <p className="text-xs font-semibold text-[#14181F]">
                          Tu nota: «{savedOutcome.reflection}»
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={startOrRestart}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#157A4B]/40 bg-[#FDFBF7] px-3 py-1.5 text-xs font-bold text-[#0F5936] hover:bg-[#EAF7F0]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Volver a jugar</span>
                  </button>
                </div>
              ) : currentStep ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-bold text-[#0F5936]">
                      {currentStep.stepLabel}
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold text-[#0E1117] sm:text-base">
                      {currentStep.title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#14181F]">
                      {currentStep.situation}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {currentStep.options.map((opt) => {
                      const active = choices[stepIdx] === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            setChoices((prev) => ({ ...prev, [stepIdx]: opt.id }))
                          }
                          className={`flex min-h-11 w-full cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left text-xs font-bold transition-all sm:text-sm ${
                            active
                              ? opt.signal === "riesgo"
                                ? "border-[#D94B1E] bg-[#FFF1EB] text-[#B83B12]"
                                : "border-[#157A4B] bg-[#EAF7F0] text-[#0F5936]"
                              : "border-[#CBC2B3] bg-[#F6F3EC] text-[#14181F] hover:border-[#0E1117] hover:bg-[#EFEAE0]/60"
                          }`}
                        >
                          <span
                            className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                              active
                                ? opt.signal === "riesgo"
                                  ? "bg-[#D94B1E]"
                                  : "bg-[#157A4B]"
                                : "bg-[#CBC2B3]"
                            }`}
                            aria-hidden="true"
                          />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedOpt && (
                    <div className="space-y-3 rounded-xl border border-[#CBC2B3] bg-[#F6F3EC] p-3.5">
                      <p className="text-xs leading-relaxed text-[#14181F] sm:text-sm">
                        {selectedOpt.feedback}
                      </p>
                      <button
                        type="button"
                        onClick={() => setStepIdx(stepIdx === 0 ? 1 : 2)}
                        className="btn-tactile-surface inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#0E1117] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#1F2937]"
                      >
                        <span>
                          {stepIdx === 0
                            ? "Siguiente: el giro de la IA"
                            : "Ir al cierre: ¿cómo te sentiste?"}
                        </span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-bold text-[#0F5936]">
                      {sim.closingPrompt.stepLabel}
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold text-[#0E1117] sm:text-base">
                      {sim.closingPrompt.title}
                    </p>
                    <p className="mt-1 rounded-xl bg-[#EFEAE0] px-3 py-2 text-xs leading-relaxed text-[#0E1117]">
                      <strong>Señal para fijarte:</strong> {sim.closingPrompt.signalHint}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {MOOD_OPTIONS.map((opt) => {
                      const active = mood === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setMood(opt.id)}
                          className={`flex min-h-11 cursor-pointer flex-col items-start rounded-xl border p-3 text-left transition-all ${
                            active
                              ? opt.activeClass
                              : "border-[#CBC2B3] bg-[#FDFBF7] text-[#14181F] hover:border-[#0E1117]"
                          }`}
                        >
                          <span className="text-xs font-extrabold sm:text-sm">
                            {opt.label}
                          </span>
                          <span className="mt-0.5 text-xs font-medium opacity-90">
                            {opt.sublabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor={`sim-reflection-${carreraId}`}
                      className="block text-xs font-bold text-[#0E1117]"
                    >
                      En 1 frase opcional: ¿qué te gustó o no te gustó? (sin datos personales)
                    </label>
                    <input
                      id={`sim-reflection-${carreraId}`}
                      type="text"
                      maxLength={140}
                      value={reflection}
                      onChange={(e) => setReflection(e.target.value)}
                      placeholder="Ej. Me gustó resolver el caso, pero no me imagino atendiendo todo el día."
                      className="min-h-11 w-full rounded-xl border border-[#CBC2B3] bg-[#FDFBF7] px-3 py-2 text-xs text-[#14181F] placeholder:text-[#4E5563] focus:border-[#0E1117] focus:outline-none sm:text-sm"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={!mood}
                      onClick={handleSaveOutcome}
                      className="btn-tactile-coral inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Guardar mi claridad</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStepIdx(1)}
                      className="inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-[#CBC2B3] bg-[#FDFBF7] px-3 py-2 text-xs font-bold text-[#4E5563] hover:border-[#0E1117] hover:text-[#0E1117]"
                    >
                      Volver atrás
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
