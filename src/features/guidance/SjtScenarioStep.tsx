"use client";

import React from "react";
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
  const bestLabel = opciones.find((o) => o.polo === best)?.etiqueta ?? null;
  const worstLabel = opciones.find((o) => o.polo === worst)?.etiqueta ?? null;
  const isComplete = Boolean((best && worst && best !== worst) || skipped);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-data text-xs font-extrabold uppercase tracking-wider text-[#0F5936]">
            {eyebrow}
          </p>
          <p className="mt-0.5 text-sm leading-snug text-[#4E5563]">
            {contexto}
          </p>
        </div>

        {onSkipScenario && (
          <div className="shrink-0">
            {isComplete ? (
              <span className="inline-flex min-h-8 items-center gap-1.5 rounded-xl border border-[#157A4B]/30 bg-[#EAF7F0] px-3 py-1 text-xs font-bold text-[#0F5936]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Escena lista</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={onSkipScenario}
                className="inline-flex min-h-8 cursor-pointer items-center rounded-xl border border-[#CBC2B3] bg-[#FDFBF7] px-3 py-1 text-xs font-bold text-[#4E5563] transition-colors hover:border-[#0E1117] hover:text-[#0E1117]"
              >
                Ninguna aún / pasar
              </button>
            )}
          </div>
        )}
      </div>

      {/* Checklist fijo de 2 elecciones claras (altura estable: 0px de salto al elegir) */}
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-[54px] items-center justify-between gap-3 rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] px-4 py-2.5 text-xs sm:text-sm"
      >
        <div className="min-w-0 flex-1">
          {skipped ? (
            <span className="font-semibold text-[#4E5563]">
              Escena omitida sin penalización. Puedes pulsar{" "}
              <strong className="text-[#0E1117]">Continuar</strong> o elegir abajo si cambias de idea.
            </span>
          ) : (
            <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-1.5">
              <span className="inline-flex items-center gap-1.5">
                <Flame
                  className={`h-4 w-4 shrink-0 ${bestLabel ? "text-[#157A4B]" : "text-[#D94B1E]"}`}
                  aria-hidden="true"
                />
                <strong className="text-[#0E1117]">1. Me da energía:</strong>{" "}
                <span className={bestLabel ? "font-bold text-[#0F5936]" : "text-[#4E5563]"}>
                  {bestLabel ?? "elige 1 carta"}
                </span>
              </span>

              <span className="inline-flex items-center gap-1.5">
                <MinusCircle
                  className={`h-4 w-4 shrink-0 ${worstLabel ? "text-[#0E1117]" : "text-[#4E5563]"}`}
                  aria-hidden="true"
                />
                <strong className="text-[#0E1117]">2. Pasaría este rol:</strong>{" "}
                <span className={worstLabel ? "font-bold text-[#0E1117]" : "text-[#4E5563]"}>
                  {worstLabel ?? "elige 1 carta"}
                </span>
              </span>
            </div>
          )}
        </div>

        {onResetSelection && (
          <button
            type="button"
            disabled={!best && !worst}
            aria-hidden={!best && !worst ? true : undefined}
            tabIndex={!best && !worst ? -1 : 0}
            onClick={() => {
              onResetSelection("best");
              onResetSelection("worst");
            }}
            className={`inline-flex min-h-8 shrink-0 items-center gap-1 rounded-lg border border-[#E2DBD0] bg-[#F6F3EC] px-2.5 py-1 text-xs font-bold text-[#4E5563] transition-opacity hover:border-[#0E1117] hover:text-[#0E1117] ${
              best || worst
                ? "cursor-pointer opacity-100"
                : "pointer-events-none invisible opacity-0"
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reiniciar</span>
          </button>
        )}
      </div>

      {/* 3 tarjetas editoriales limpias sobre papel con 2 botones explícitos por carta */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {opciones.map((op, index) => {
          const isBest = best === op.polo;
          const isWorst = worst === op.polo;
          const meta = POLE_META[op.polo];

          return (
            <article
              key={op.polo}
              className={`flex flex-col justify-between overflow-hidden rounded-[20px] border-2 bg-[#FDFBF7] transition-colors duration-150 ${
                isBest
                  ? "border-[#157A4B] bg-[#EAF7F0]/45 shadow-[0_8px_22px_-12px_rgba(21,122,75,0.35)]"
                  : isWorst
                    ? "border-[#0E1117] bg-[#EFEAE0]/55"
                    : "border-[#E2DBD0] hover:border-[#CBC2B3]"
              }`}
            >
              <div>
                {meta && (
                  <div className="relative h-32 w-full overflow-hidden bg-[#EFEAE0] sm:h-36">
                    <img
                      src={meta.src}
                      alt={meta.alt}
                      className={`h-full w-full object-cover object-center ${
                        isWorst ? "opacity-75" : ""
                      }`}
                    />
                    <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
                      <span className="font-data rounded-lg bg-[#0E1117]/80 px-2 py-0.5 text-xs font-bold text-[#FDFBF7]">
                        0{index + 1} · {meta.hint}
                      </span>

                      {isBest && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#157A4B] px-2.5 py-0.5 text-xs font-bold text-[#FDFBF7]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Elegida
                        </span>
                      )}
                      {isWorst && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#0E1117] px-2.5 py-0.5 text-xs font-bold text-[#FDFBF7]">
                          Delegarías
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="p-4">
                  <h3 className="font-display text-base font-extrabold leading-snug text-[#0E1117] sm:text-lg">
                    {op.etiqueta}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4E5563]">
                    {op.descripcion}
                  </p>
                </div>
              </div>

              {/* Acciones explícitas en la base: sin cambios confusos ni texto sobre blur */}
              <div className="flex min-h-[112px] flex-col justify-center border-t border-[#E2DBD0] bg-[#F6F3EC]/65 p-3">
                {isBest ? (
                  <button
                    type="button"
                    aria-pressed="true"
                    onClick={() => onResetSelection?.("best")}
                    className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#157A4B] px-3 py-2 text-xs font-extrabold text-[#FDFBF7] transition-colors hover:bg-[#0F5936] sm:text-sm"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Me da energía · Quitar</span>
                  </button>
                ) : isWorst ? (
                  <button
                    type="button"
                    aria-pressed="true"
                    onClick={() => onResetSelection?.("worst")}
                    className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0E1117] px-3 py-2 text-xs font-extrabold text-[#FDFBF7] transition-colors hover:bg-[#1F2937] sm:text-sm"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Pasaría este rol · Quitar</span>
                  </button>
                ) : (
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      aria-pressed="false"
                      onClick={() => onSelect(op.polo, "best")}
                      className={`inline-flex min-h-10 w-full cursor-pointer items-center justify-center rounded-xl px-3 py-2 text-xs font-extrabold transition-colors sm:text-sm ${
                        !best
                          ? "border-b-2 border-[#0F5936] bg-[#157A4B] text-[#FDFBF7] hover:bg-[#0F5936]"
                          : "border border-[#CBC2B3] bg-[#FDFBF7] text-[#0F5936] hover:border-[#157A4B] hover:bg-[#EAF7F0]"
                      }`}
                    >
                      + Me da más energía
                    </button>
                    <button
                      type="button"
                      aria-pressed="false"
                      onClick={() => onSelect(op.polo, "worst")}
                      className={`inline-flex min-h-10 w-full cursor-pointer items-center justify-center rounded-xl px-3 py-2 text-xs font-bold transition-colors sm:text-sm ${
                        best && !worst
                          ? "border-b-2 border-[#090C11] bg-[#0E1117] text-[#FDFBF7] hover:bg-[#1F2937]"
                          : "border border-[#CBC2B3] bg-[#FDFBF7] text-[#4E5563] hover:border-[#0E1117] hover:text-[#0E1117]"
                      }`}
                    >
                      − Pasaría este rol
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
