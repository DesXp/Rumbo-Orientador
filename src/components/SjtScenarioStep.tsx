"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  CheckCircle2,
  Flame,
  MinusCircle,
  RotateCcw,
} from "lucide-react";

interface SjtOption<T extends string> {
  polo: T;
  etiqueta: string;
  descripcion: string;
}

interface SjtScenarioStepProps<T extends string> {
  eyebrow: string;
  contexto: string;
  opciones: SjtOption<T>[];
  best: T | null;
  worst: T | null;
  onSelect: (polo: T, role: "best" | "worst") => void;
  onResetSelection?: (role: "best" | "worst") => void;
  onSkipScenario?: () => void;
  skipped?: boolean;
}

const POLE_META: Record<
  string,
  { src: string; alt: string; hint: string }
> = {
  R: {
    src: "/images/stitch/sjt-tech-lab.png",
    alt: "Estudiante peruano trabajando con tecnología y equipos en laboratorio práctico",
    hint: "Práctico",
  },
  C: {
    src: "/images/stitch/sjt-finance-data.png",
    alt: "Estudiante peruano analizando datos y presupuestos en laptop y cuaderno",
    hint: "Orden",
  },
  S: {
    src: "/images/stitch/sjt-community-health.png",
    alt: "Estudiante peruano colaborando con personas en un taller comunitario",
    hint: "Personas",
  },
  I: {
    src: "/images/stitch/sjt-science-lab.png",
    alt: "Estudiante peruano investigando en laboratorio de ciencias escolar",
    hint: "Investigar",
  },
  A: {
    src: "/images/stitch/sjt-creative-studio.png",
    alt: "Estudiante peruano diseñando y creando prototipos visuales en estudio creativo",
    hint: "Creativo",
  },
  E: {
    src: "/images/stitch/sjt-library-collab.png",
    alt: "Estudiante peruano liderando un proyecto en biblioteca colaborativa",
    hint: "Liderar",
  },
};

export function SjtScenarioStep<T extends string>({
  eyebrow,
  contexto,
  opciones,
  best,
  worst,
  onSelect,
  onResetSelection,
  onSkipScenario,
  skipped = false,
}: SjtScenarioStepProps<T>) {
  const reduceMotion = useReducedMotion();
  const phase: "pick_best" | "pick_worst" | "done" = !best
    ? "pick_best"
    : !worst
      ? "pick_worst"
      : "done";

  function handleCardClick(polo: T) {
    if (best === polo) {
      onResetSelection?.("best");
      return;
    }
    if (worst === polo) {
      onResetSelection?.("worst");
      return;
    }
    if (phase === "pick_best") {
      onSelect(polo, "best");
    } else if (phase === "pick_worst") {
      onSelect(polo, "worst");
    } else {
      onSelect(polo, "best");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-data text-xs font-extrabold uppercase tracking-wider text-[#0F5936]">
            {eyebrow}
          </p>
          <p className="mt-0.5 text-sm leading-snug text-[#4E5563]">
            {contexto}
          </p>
        </div>

        {phase !== "done" && !skipped && onSkipScenario && (
          <button
            type="button"
            onClick={onSkipScenario}
            className="cursor-pointer rounded-xl border border-[#CBC2B3] bg-[#FDFBF7] px-3 py-1.5 text-xs font-bold text-[#4E5563] transition-colors hover:border-[#0E1117] hover:text-[#0E1117]"
          >
            Ninguna aún / pasar
          </button>
        )}
      </div>

      {/* Barra de fase compacta */}
      <motion.div
        key={skipped ? "skipped" : phase}
        initial={reduceMotion ? false : { opacity: 0.75, y: -3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
        role="status"
        aria-live="polite"
        className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold sm:text-sm ${
          skipped
            ? "border-[#CBC2B3] bg-[#FDFBF7] text-[#4E5563]"
            : phase === "pick_best"
              ? "border-[#157A4B]/30 bg-[#EAF7F0] text-[#0F5936]"
              : phase === "pick_worst"
                ? "border-[#0E1117]/20 bg-[#EFEAE0] text-[#0E1117]"
                : "border-[#157A4B] bg-[#EAF7F0] text-[#0F5936]"
        }`}
      >
        <div className="flex items-center gap-2">
          {skipped ? (
            <span>
              Escena omitida sin penalización. Puedes pulsar <strong>Continuar</strong> o elegir una carta abajo.
            </span>
          ) : phase === "pick_best" ? (
            <>
              <Flame className="h-4 w-4 shrink-0 text-[#D94B1E]" aria-hidden="true" />
              <span>
                <strong>1 de 2:</strong> Toca la carta que{" "}
                <strong className="underline decoration-[#157A4B] underline-offset-2">
                  más te provoca hacer
                </strong>
                .
              </span>
            </>
          ) : phase === "pick_worst" ? (
            <>
              <MinusCircle className="h-4 w-4 shrink-0 text-[#0E1117]" aria-hidden="true" />
              <span>
                <strong>2 de 2:</strong> Ahora toca cuál{" "}
                <strong className="underline decoration-[#0E1117] underline-offset-2">
                  le pasarías a otro
                </strong>
                .
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#157A4B]" aria-hidden="true" />
              <span>
                ¡Listo! Pulsa <strong>Continuar</strong> o toca una carta si quieres cambiar.
              </span>
            </>
          )}
        </div>

        {(best || worst) && onResetSelection && (
          <button
            type="button"
            onClick={() => {
              onResetSelection("best");
              onResetSelection("worst");
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2DBD0] bg-[#FDFBF7] px-2.5 py-1 text-xs font-bold text-[#4E5563] hover:text-[#0E1117]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reiniciar</span>
          </button>
        )}
      </motion.div>

      {/* 3 cartas fotográficas full-bleed con progressive blur */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {opciones.map((op, index) => {
          const isBest = best === op.polo;
          const isWorst = worst === op.polo;
          const meta = POLE_META[op.polo];

          const actionText = isBest
            ? "✓ Me da energía (toca para cambiar)"
            : isWorst
              ? "✓ Pasaría este rol (toca para cambiar)"
              : phase === "pick_best"
                ? "+ Me da más energía"
                : phase === "pick_worst"
                  ? "− Pasaría este rol"
                  : "Punto medio";

          return (
            <motion.button
              key={op.polo}
              type="button"
              aria-pressed={isBest || isWorst}
              onClick={() => handleCardClick(op.polo)}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: !reduceMotion && isBest ? 1.01 : 1,
              }}
              transition={{
                duration: 0.22,
                delay: reduceMotion ? 0 : index * 0.05,
                ease: [0.23, 1, 0.32, 1],
              }}
              className={`group relative h-[340px] cursor-pointer overflow-hidden rounded-[22px] border-2 bg-[#0E1117] text-left transition-[border-color,box-shadow,transform] duration-200 sm:h-[375px] ${
                isBest
                  ? "border-[#198754] shadow-[0_14px_32px_-12px_rgba(21,122,75,0.45)] ring-2 ring-[#198754]/25"
                  : isWorst
                    ? "border-[#0E1117] ring-2 ring-[#0E1117]/30"
                    : "border-[#E2DBD0] hover:border-[#0E1117] hover:shadow-[0_18px_36px_-14px_rgba(14,17,23,0.3)]"
              }`}
            >
              {meta && (
                <img
                  src={meta.src}
                  alt={meta.alt}
                  className={`absolute inset-0 h-full w-full object-cover object-center transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${
                    isWorst ? "opacity-55 grayscale-[30%]" : "opacity-95"
                  }`}
                />
              )}

              {/* Progressive Blur + gradient oscuro para contraste AAA */}
              <div
                aria-hidden="true"
                className="progressive-blur-bottom absolute inset-x-0 bottom-0 h-[62%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0E1117] via-[#0E1117]/78 to-[#0E1117]/15"
              />

              {/* Badges superiores */}
              <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                <span className="font-data flex h-7 w-7 items-center justify-center rounded-lg bg-[#0E1117]/80 text-xs font-bold text-[#FDFBF7] backdrop-blur-md">
                  0{index + 1}
                </span>

                {isBest && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#157A4B] px-2.5 py-1 text-xs font-bold text-[#FDFBF7]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Te da energía
                  </span>
                )}
                {isWorst && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#0E1117]/90 px-2.5 py-1 text-xs font-bold text-[#FDFBF7] ring-1 ring-white/25">
                    Delegarías
                  </span>
                )}
              </div>

              {/* Contenido superpuesto en base */}
              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-4 sm:p-5">
                <div>
                  {meta && (
                    <p className="font-data text-xs font-semibold text-[#D6D0C4]">
                      {meta.hint}
                    </p>
                  )}
                  <p className="mt-1 font-display text-lg font-extrabold leading-snug text-[#FDFBF7]">
                    {op.etiqueta}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#E6E1D6]">
                    {op.descripcion}
                  </p>
                </div>

                <span
                  className={`inline-flex min-h-10 w-full items-center justify-center rounded-xl px-3 py-2 text-center text-xs font-bold transition-colors sm:text-sm ${
                    isBest
                      ? "border border-[#8FE0B7]/50 bg-[#0E1117]/80 text-[#8FE0B7] backdrop-blur-md"
                      : isWorst
                        ? "border border-white/30 bg-[#0E1117]/80 text-[#FDFBF7] backdrop-blur-md"
                        : phase === "pick_best"
                          ? "border-b-[3px] border-[#0F5936] bg-[#157A4B] text-[#FDFBF7] group-hover:bg-[#0F5936]"
                          : phase === "pick_worst"
                            ? "border border-white/25 bg-white/15 text-[#FDFBF7] backdrop-blur-md group-hover:bg-[#FDFBF7] group-hover:text-[#0E1117]"
                            : "bg-white/10 text-[#D6D0C4]"
                  }`}
                >
                  {actionText}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
