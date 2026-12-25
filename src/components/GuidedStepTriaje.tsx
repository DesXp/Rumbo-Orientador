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
      <p className="text-sm text-[#475569]">
        No tienes que decidir tu vida hoy. Armaremos <strong>3 caminos reversibles</strong> con datos reales de Perú.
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
              className={`card-tactile flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left sm:p-5 ${
                selected
                  ? "border-[#16A34A] bg-[#F0FDF4]/70"
                  : "border-[#E2E8F0] bg-white hover:border-[#0B1B3A]/50"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <img
                  src={noto.src}
                  alt={noto.alt}
                  className="h-10 w-10 shrink-0 object-contain"
                />
                <div>
                  <p className="text-sm font-extrabold text-[#0F172A] sm:text-base">
                    {op.titulo}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#475569] sm:text-sm">
                    {op.subtitulo}
                  </p>
                </div>
              </div>

              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                  selected
                    ? "border-[#16A34A] bg-[#16A34A] text-white"
                    : "border-[#CBD5E1] bg-white"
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
