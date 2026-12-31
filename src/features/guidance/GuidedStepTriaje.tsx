"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { TURNO1_OPCIONES } from "@/lib/sjt-content";

const TRIAJE_NOTO: Record<"descubrir" | "comparar" | "bloqueo", { src: string; alt: string }> = {
  descubrir: { src: "/images/noto/globe.webp", alt: "Explorar caminos" },
  comparar: { src: "/images/noto/thinking.webp", alt: "Comparar ideas" },
  bloqueo: { src: "/images/noto/relieved.webp", alt: "Ir con calma" },
};

interface GuidedStepTriajeProps {
  turno1Triaje: "descubrir" | "comparar" | "bloqueo";
  onSelectTriaje: (id: "descubrir" | "comparar" | "bloqueo") => void;
}

export function GuidedStepTriaje({
  turno1Triaje,
  onSelectTriaje,
}: GuidedStepTriajeProps) {
  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm text-[#4E5563]">
        Elige la opción que mejor describa cómo te sientes hoy y luego pulsa{" "}
        <strong className="text-[#0E1117]">Continuar</strong>. En ~2 minutos verás 3 carreras reales en Perú.
      </p>

      <div
        className="space-y-2.5"
        role="radiogroup"
        aria-label="Punto de partida frente a la elección"
      >
        {TURNO1_OPCIONES.map((op, index) => {
          const selected = turno1Triaje === op.id;
          const noto = TRIAJE_NOTO[op.id];
          return (
            <button
              key={op.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onSelectTriaje(op.id)}
              className={`card-tactile group flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border-2 p-4 text-left transition-all sm:p-5 ${
                selected
                  ? "border-[#157A4B] bg-[#EAF7F0]/55 shadow-[0_6px_18px_-10px_rgba(21,122,75,0.3)]"
                  : "border-[#E2DBD0] bg-[#FDFBF7] hover:border-[#0E1117]/50"
              }`}
            >
              <div className="flex items-center gap-4">
                <img
                  src={noto.src}
                  alt={noto.alt}
                  className="h-11 w-11 shrink-0 object-contain"
                />
                <div>
                  <p className="font-display text-base font-extrabold text-[#0E1117] sm:text-lg">
                    <span className="font-data mr-1.5 hidden text-xs font-bold text-[#4E5563] sm:inline">
                      [{index + 1}]
                    </span>
                    {op.titulo}
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-[#4E5563]">
                    {op.subtitulo}
                  </p>
                </div>
              </div>

              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                  selected
                    ? "border-[#157A4B] bg-[#157A4B] text-[#FDFBF7]"
                    : "border-[#CBC2B3] bg-[#FDFBF7] group-hover:border-[#0E1117]"
                }`}
              >
                {selected && (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
