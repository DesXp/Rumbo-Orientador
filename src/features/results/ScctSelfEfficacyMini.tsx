"use client";

import React from "react";
import type { AutoeficaciaScct } from "@/lib/schemas";
import { AUTOEFICACIA_NIVELES, AUTOEFICACIA_SCCT_ITEMS } from "@/lib/sjt-content";

interface ScctSelfEfficacyMiniProps {
  values: AutoeficaciaScct;
  onChange: (key: keyof AutoeficaciaScct, value: number) => void;
}

export function ScctSelfEfficacyMini({
  values,
  onChange,
}: ScctSelfEfficacyMiniProps) {
  return (
    <div className="space-y-3 border-t border-[#E2DBD0] pt-5">
      <div>
        <p className="text-sm font-extrabold text-[#0E1117]">
          ¿Qué tanta confianza sientes para aprender estas habilidades con práctica? (Opcional · 1 a 4)
        </p>
        <p className="mt-0.5 text-xs text-[#4E5563]">
          No medimos talento fijo: distinguir entre desinterés y falta de práctica evita descartar buenas rutas.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {AUTOEFICACIA_SCCT_ITEMS.map((item) => {
          const current = values[item.id];
          return (
            <div
              key={item.id}
              className="rounded-2xl border border-[#E2DBD0] bg-[#F6F3EC] p-3"
            >
              <p className="text-sm font-bold text-[#14181F]">{item.etiqueta}</p>
              <p className="mt-0.5 text-xs text-[#4E5563]">{item.ejemplo}</p>
              <div
                role="group"
                aria-label={`Confianza para aprender ${item.etiqueta}`}
                className="mt-2.5 flex items-center gap-1.5"
              >
                {AUTOEFICACIA_NIVELES.map((lvl) => {
                  const active = current === lvl.valor;
                  return (
                    <button
                      key={lvl.valor}
                      type="button"
                      aria-pressed={active}
                      title={lvl.texto}
                      onClick={() => onChange(item.id, lvl.valor)}
                      className={`h-9 flex-1 cursor-pointer rounded-lg text-xs font-extrabold tabular-nums transition-all ${
                        active
                          ? lvl.valor >= 3
                            ? "bg-[#157A4B] text-white"
                            : "bg-[#0E1117] text-white"
                          : "border border-[#CBC2B3] bg-[#FDFBF7] text-[#4E5563] hover:border-[#0E1117]"
                      }`}
                    >
                      {lvl.valor}
                    </button>
                  );
                })}
              </div>
              <div className="mt-1 flex justify-between text-xs text-[#4E5563]">
                <span>1 · Aún dudo</span>
                <span>4 · Muy seguro/a</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
