"use client";

import React from "react";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { CIUDADES_PERU } from "@/lib/sjt-content";

const CLIENT_PII_HINT_REGEX =
  /(@[a-z0-9._-]{2,}|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}|\b\d{8,9}\b|\b(me llamo|mi nombre es)\s+[a-zA-ZáéíóúñÁÉÍÓÚÑ]+)/i;

const BUDGET_PRESETS = [
  { value: 0, label: "Pública sin pensión", sub: "S/ 0 o Beca 18" },
  { value: 600, label: "Hasta S/ 600", sub: "Instituto accesible" },
  { value: 1200, label: "Hasta S/ 1,200", sub: "Escala intermedia" },
  { value: 2000, label: "S/ 2,000+", sub: "Privada amplia" },
] as const;

const PRIORITY_QUICK_CHIPS = [
  {
    label: "Trabajar pronto (3 años)",
    value: "Carrera corta (3 años) para trabajar pronto",
  },
  {
    label: "Pública o con beca",
    value: "Opción pública (S/ 0) o con beca",
  },
  {
    label: "Universidad (5 años)",
    value: "Universidad (5 años) con buena salida laboral",
  },
  {
    label: "Trabajar y estudiar",
    value: "Trabajar y estudiar a la vez",
  },
  {
    label: "Aún comparando",
    value: "Todavía no sé, quiero comparar",
  },
] as const;

const WORRY_QUICK_CHIPS = [
  {
    label: "Pensión o costos",
    value: "Que la universidad sea muy cara o no poder pagar pensión",
  },
  {
    label: "Mudarme de ciudad",
    value: "El costo de mudarse o que no haya la carrera en mi ciudad",
  },
  {
    label: "Presión en casa",
    value: "Presión familiar por estudiar una carrera específica (ej. Medicina)",
  },
  {
    label: "Lo creativo y el trabajo",
    value: "Que en casa piensen que lo creativo o el arte no da trabajo",
  },
  {
    label: "Elegir mal",
    value: "Elegir mal y perder tiempo o dinero",
  },
] as const;

interface GuidedStepRealityProps {
  ciudad: string;
  onChangeCiudad: (v: string) => void;
  presupuestoMensual: number | null;
  onChangePresupuesto: (v: number | null) => void;
  preferencia: string;
  onChangePreferencia: (v: string) => void;
  preocupacion: string;
  onChangePreocupacion: (v: string) => void;
  horizonte2Anios: string;
  onChangeHorizonte: (v: string) => void;
  presionFamiliar: boolean;
  onChangePresionFamiliar: (v: boolean) => void;
}

export function GuidedStepReality({
  ciudad,
  onChangeCiudad,
  presupuestoMensual,
  onChangePresupuesto,
  preferencia,
  onChangePreferencia,
  preocupacion,
  onChangePreocupacion,
  horizonte2Anios,
  onChangeHorizonte,
  presionFamiliar,
  onChangePresionFamiliar,
}: GuidedStepRealityProps) {
  const isOutsideLima = Boolean(ciudad) && ciudad !== "Lima" && ciudad !== "Por definir";
  const possiblePii = CLIENT_PII_HINT_REGEX.test(horizonte2Anios);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Columna izquierda: Presupuesto + Ciudad (chips rápidos, cero select aburrido) */}
      <div className="space-y-4 lg:col-span-6">
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
              Presupuesto mensual aproximado
            </span>
            <div className="flex items-center gap-2">
              <span className="whitespace-nowrap rounded-full bg-[#EAF7F0] px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-[#0F5936]">
                {presupuestoMensual === null
                  ? "Por definir"
                  : presupuestoMensual === 0
                    ? "Pública sin pensión"
                    : `S/ ${presupuestoMensual.toLocaleString("es-PE")}/mes`}
              </span>
              {presupuestoMensual !== null && (
                <button
                  type="button"
                  onClick={() => onChangePresupuesto(null)}
                  className="cursor-pointer whitespace-nowrap text-xs font-semibold text-[#4E5563] underline hover:text-[#0E1117]"
                >
                  Limpiar
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {BUDGET_PRESETS.map((preset) => {
              const active = presupuestoMensual === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangePresupuesto(preset.value)}
                  className={`cursor-pointer rounded-xl border-2 p-2.5 text-left transition-all ${
                    active
                      ? "border-[#157A4B] bg-[#EAF7F0] shadow-xs"
                      : "border-[#E2DBD0] bg-[#FDFBF7] hover:border-[#0E1117]"
                  }`}
                >
                  <p className="text-xs font-extrabold tabular-nums text-[#0E1117] sm:text-sm">
                    {preset.label}
                  </p>
                  <p className="text-xs font-medium text-[#4E5563]">{preset.sub}</p>
                </button>
              );
            })}
          </div>

          <input
            id="presupuesto-range"
            aria-label="Ajustar presupuesto mensual en soles"
            type="range"
            min={0}
            max={2500}
            step={100}
            value={presupuestoMensual ?? 800}
            onChange={(e) => onChangePresupuesto(Number(e.target.value))}
            className="mt-2.5 w-full accent-[#157A4B]"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
              ¿Desde dónde estudiarías?
            </span>
            {ciudad && (
              <button
                type="button"
                onClick={() => onChangeCiudad("")}
                className="cursor-pointer text-xs font-semibold text-[#4E5563] underline hover:text-[#0E1117]"
              >
                Por definir
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Elegir ciudad o región">
            {CIUDADES_PERU.map((city) => {
              const active = ciudad === city;
              return (
                <button
                  key={city}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeCiudad(active ? "" : city)}
                  className={`cursor-pointer rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-all ${
                    active
                      ? "border-[#0E1117] bg-[#0E1117] text-white"
                      : "border-[#E2DBD0] bg-[#FDFBF7] text-[#14181F] hover:border-[#0E1117]"
                  }`}
                >
                  {city}
                </button>
              );
            })}
          </div>

          {isOutsideLima && (
            <div className="mt-2.5 rounded-xl border border-[#D94B1E]/30 bg-[#FFF1EB] px-3 py-2 text-xs text-[#B83B12]">
              <strong>{ciudad}:</strong> no ocultamos ninguna carrera; en tus resultados verás la referencia de mudanza (~S/ 1,260/mes) para comparar con calma.
            </div>
          )}
        </div>
      </div>

      {/* Columna derecha: Prioridad + Duda principal + Idea libre + Modo Familia */}
      <div className="space-y-4 lg:col-span-6">
        <div>
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
            ¿Qué pesa más para ti hoy? (Opcional)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {PRIORITY_QUICK_CHIPS.map((chip) => {
              const active = preferencia === chip.value;
              return (
                <button
                  key={chip.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangePreferencia(chip.value)}
                  className={`cursor-pointer rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-all ${
                    active
                      ? "border-[#0E1117] bg-[#0E1117] text-white"
                      : "border-[#E2DBD0] bg-[#FDFBF7] text-[#14181F] hover:border-[#0E1117]"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
            ¿Alguna duda que te ronde la cabeza? (Opcional)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {WORRY_QUICK_CHIPS.map((chip) => {
              const active = preocupacion === chip.value;
              return (
                <button
                  key={chip.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    onChangePreocupacion(chip.value);
                    if (chip.label === "Presión en casa" && !active) {
                      onChangePresionFamiliar(true);
                    }
                  }}
                  className={`cursor-pointer rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-all ${
                    active
                      ? "border-[#D94B1E] bg-[#FFF1EB] text-[#B83B12]"
                      : "border-[#E2DBD0] bg-[#FDFBF7] text-[#14181F] hover:border-[#0E1117]"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="horizonte-input"
            className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[#0E1117]"
          >
            ¿Hay algo que ya te llame la atención? (Opcional)
          </label>
          <textarea
            id="horizonte-input"
            rows={2}
            maxLength={300}
            value={horizonte2Anios}
            onChange={(e) => onChangeHorizonte(e.target.value)}
            placeholder="Ej. videojuegos, espacio, crear un negocio, trabajar en laboratorio, ayudar personas..."
            className="w-full rounded-xl border border-[#CBC2B3] bg-[#FDFBF7] px-3.5 py-2 text-sm text-[#14181F] placeholder:text-[#4E5563] focus:border-[#0E1117] focus:outline-none focus:ring-2 focus:ring-[#0E1117]/15"
          />
          <div className="mt-1 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-[#0F5936]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Sin registro · No escribas tu nombre, DNI ni colegio
            </span>
            <span className="tabular-nums text-[#4E5563]">
              {horizonte2Anios.length}/300
            </span>
          </div>

          {possiblePii && (
            <div
              role="status"
              className="mt-1.5 flex items-start gap-2 rounded-xl border border-[#D94B1E]/35 bg-[#FFF1EB] px-3 py-2 text-xs text-[#B83B12]"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Detectamos un posible dato personal. Puedes borrarlo; igual lo ocultaremos automáticamente.
              </span>
            </div>
          )}
        </div>

        <label
          htmlFor="presion-familiar-check"
          className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] p-3 hover:border-[#0E1117]/40"
        >
          <input
            id="presion-familiar-check"
            type="checkbox"
            checked={presionFamiliar}
            onChange={(e) => onChangePresionFamiliar(e.target.checked)}
            className="mt-0.5 h-5 w-5 rounded accent-[#0E1117]"
          />
          <span className="text-xs font-medium leading-snug text-[#14181F]">
            En casa esperan una carrera específica y quiero llevar una guía clara para conversarlo (<strong>Modo Familia</strong>).
          </span>
        </label>
      </div>
    </div>
  );
}
