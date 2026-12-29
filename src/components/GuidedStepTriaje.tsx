"use client";

import React from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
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
    <div className="space-y-3.5">
      <p className="text-sm text-[#475569]">
        Toca una opción para empezar. En <strong>~2 minutos</strong> verás 3 carreras reales en Perú para explorar sin compromisos.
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
              className={`card-tactile group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left transition-all sm:p-5 ${
                selected
                  ? "border-[#16A34A] bg-[#F0FDF4]/75"
                  : "border-[#E2E8F0] bg-white hover:border-[#0B1B3A]"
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
                    <span className="mr-1.5 hidden text-xs font-bold text-[#475569] sm:inline">
                      [{index + 1}]
                    </span>
                    {op.titulo}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#475569] sm:text-sm">
                    {op.subtitulo}
                  </p>
                </div>
              </div>

              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  selected
                    ? "border-[#16A34A] bg-[#16A34A] text-white"
                    : "border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] group-hover:border-[#0B1B3A] group-hover:bg-[#0B1B3A] group-hover:text-white"
                }`}
              >
                {selected ? (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
