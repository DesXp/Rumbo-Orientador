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
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
            {eyebrow}
          </p>
          <p className="mt-0.5 text-sm leading-snug text-[#475569]">
            {contexto}
          </p>
        </div>

        {phase !== "done" && !skipped && onSkipScenario && (
          <button
            type="button"
            onClick={onSkipScenario}
            className="cursor-pointer rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-bold text-[#475569] transition-colors hover:border-[#0B1B3A] hover:text-[#0B1B3A]"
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
        transition={{ duration: 0.16, ease: [0.19, 1, 0.22, 1] }}
        role="status"
        aria-live="polite"
        className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold sm:text-sm ${
          skipped
            ? "border-[#CBD5E1] bg-[#F8FAFC] text-[#334155]"
            : phase === "pick_best"
              ? "border-[#16A34A]/35 bg-[#F0FDF4] text-[#15803D]"
              : phase === "pick_worst"
                ? "border-[#0B1B3A]/25 bg-[#EEF2F8] text-[#0B1B3A]"
                : "border-[#16A34A] bg-[#F0FDF4] text-[#15803D]"
        }`}
      >
        <div className="flex items-center gap-2">
          {skipped ? (
            <span>
              Escena omitida sin penalización. Puedes pulsar <strong>Continuar</strong> o elegir una carta abajo.
            </span>
          ) : phase === "pick_best" ? (
            <>
              <Flame className="h-4 w-4 shrink-0 text-[#F25C1F]" aria-hidden="true" />
              <span>
                <strong>1 de 2:</strong> Toca la carta que{" "}
                <strong className="underline decoration-[#16A34A] underline-offset-2">
                  más te provoca hacer
                </strong>
                .
              </span>
            </>
          ) : phase === "pick_worst" ? (
            <>
              <MinusCircle className="h-4 w-4 shrink-0 text-[#0B1B3A]" aria-hidden="true" />
              <span>
                <strong>2 de 2:</strong> Ahora toca cuál{" "}
                <strong className="underline decoration-[#0B1B3A] underline-offset-2">
                  le pasarías a otro
                </strong>
                .
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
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
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#475569] shadow-xs hover:text-[#0B1B3A]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reiniciar</span>
          </button>
        )}
      </motion.div>

      {/* Tarjetas completamente clicables: horizontales compactas en móvil, 3 columnas en tablet/desktop */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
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
                duration: 0.18,
                delay: reduceMotion ? 0 : index * 0.04,
                ease: [0.19, 1, 0.22, 1],
              }}
              className={`group flex w-full cursor-pointer flex-row items-stretch overflow-hidden rounded-[18px] border-2 border-b-4 text-left transition-all duration-150 md:flex-col ${
                isBest
                  ? "border-[#16A34A] border-b-[#15803D] bg-[#F0FDF4]/70 shadow-md ring-2 ring-[#16A34A]/20"
                  : isWorst
                    ? "border-[#0B1B3A] border-b-[#071228] bg-[#EEF2F8]/75 shadow-sm ring-2 ring-[#0B1B3A]/15"
                    : "border-[#E2E8F0] border-b-[#CBD5E1] bg-white hover:-translate-y-0.5 hover:border-[#0B1B3A] hover:border-b-[#071228] hover:shadow-md"
              }`}
            >
              {meta && (
                <div className="relative w-24 shrink-0 overflow-hidden bg-[#0B1B3A]/10 sm:w-28 md:h-40 md:w-full">
                  <img
                    src={meta.src}
                    alt={meta.alt}
                    className={`h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105 ${
                      isWorst ? "opacity-75 grayscale-[25%]" : ""
                    }`}
                  />
                  <span className="absolute top-2 left-2 rounded-full bg-white/95 px-2 py-0.5 text-xs font-extrabold text-[#0B1B3A] shadow-xs">
                    {meta.hint}
                  </span>
                </div>
              )}

              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 p-3 sm:p-3.5 md:p-4">
                <div>
                  <p className="text-sm font-extrabold leading-snug text-[#0B1B3A] sm:text-base">
                    {op.etiqueta}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-[#475569] sm:text-sm">
                    {op.descripcion}
                  </p>
                </div>

                <span
                  className={`inline-flex w-full items-center justify-center rounded-xl px-2.5 py-2 text-center text-xs font-bold transition-colors sm:text-sm ${
                    isBest
                      ? "bg-[#16A34A] text-white"
                      : isWorst
                        ? "bg-[#0B1B3A] text-white"
                        : phase === "pick_best"
                          ? "bg-[#F0FDF4] text-[#15803D] group-hover:bg-[#16A34A] group-hover:text-white"
                          : phase === "pick_worst"
                            ? "bg-[#EEF2F8] text-[#0B1B3A] group-hover:bg-[#0B1B3A] group-hover:text-white"
                            : "bg-[#F8FAFC] text-[#475569]"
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
