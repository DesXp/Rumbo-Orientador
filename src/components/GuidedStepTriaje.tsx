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
    <div className="space-y-5">
      <p className="max-w-2xl text-base text-[#4E5563]">
        No tienes que decidir tu vida hoy. Armaremos <strong className="text-[#0E1117]">3 caminos reversibles</strong> con datos reales de Perú.
      </p>

      <div
        className="space-y-3"
        role="radiogroup"
        aria-label="Estado inicial frente a la elección"
      >
        {TURNO1_OPCIONES.map((op) => {
          const selected = turno1Triaje === op.id;
          const noto = TRIAJE_NOTO[op.id];
          return (
            <button
              key={op.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onSelectTriaje(op.id)}
              className={`card-tactile flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left sm:p-5 ${
                selected
                  ? "border-[#0E1117] bg-[#FDFBF7] ring-1 ring-[#0E1117]"
                  : "border-[#E2DBD0] bg-[#FDFBF7]/85 hover:border-[#0E1117]/60 hover:bg-[#FDFBF7]"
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
                    {op.titulo}
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-[#4E5563]">
                    {op.subtitulo}
                  </p>
                </div>
              </div>

              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                  selected
                    ? "border-[#157A4B] bg-[#157A4B] text-[#FDFBF7]"
                    : "border-[#CBC2B3] bg-[#F6F3EC]"
                }`}
              >
                {selected && <CheckCircle2 className="h-4 w-4" />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
