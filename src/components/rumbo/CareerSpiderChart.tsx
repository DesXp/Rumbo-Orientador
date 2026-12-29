"use client";

import React, { useMemo, useState } from "react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import {
  buildCompetencyRadarData,
  buildRealityRadarData,
} from "@/lib/compare-metrics";

interface CareerSpiderChartProps {
  item: CatalogExplorerItem;
  accentHex: string;
}

const AXIS_LEVEL_LABELS: Record<number, string> = {
  1: "Bajo",
  2: "Moderado-bajo",
  3: "Intermedio",
  4: "Alto",
  5: "Muy alto",
};

const AXIS_PLAIN_EXPLANATIONS: Record<string, string> = {
  "Salida rápida": "Qué tan pronto terminas de estudiar para entrar al mercado laboral.",
  "Costo accesible": "Facilidad para estudiarla con menor pensión o en modalidad pública.",
  "Ingreso inicial": "Referencia relativa del sueldo promedio al empezar en Perú.",
  Independencia: "Posibilidad de trabajar por tu cuenta, emprender o hacer consultoría.",
  "Exterior / remoto": "Facilidad para trabajar para empresas fuera o a distancia.",
  "Demanda 2030": "Proyección de vacantes y crecimiento esperado en los próximos años.",
  Analítico: "Resolver problemas usando lógica, fórmulas, investigación o datos.",
  Práctico: "Aprender haciendo: equipos, campo, laboratorio o prototipos reales.",
  Creativo: "Diseñar propuestas originales, contenido visual o soluciones nuevas.",
  Social: "Escuchar, acompañar, enseñar o coordinar directamente con personas.",
  Gestión: "Organizar proyectos, equipos, presupuestos o metas comerciales.",
  Digital: "Uso intensivo de software, programación o herramientas digitales.",
};

function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleRad: number
) {
  return {
    x: cx + radius * Math.cos(angleRad),
    y: cy + radius * Math.sin(angleRad),
  };
}

export function CareerSpiderChart({ item, accentHex }: CareerSpiderChartProps) {
  const [mode, setMode] = useState<"realidad" | "perfil">("realidad");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const rows = useMemo(
    () =>
      mode === "realidad"
        ? buildRealityRadarData([item])
        : buildCompetencyRadarData([item]),
    [item, mode]
  );

  const count = rows.length;
  const cx = 230;
  const cy = 154;
  const maxR = 86;
  const levels = [1, 2, 3, 4, 5];

  const points = rows.map((row, i) => {
    const val = Math.max(1, Math.min(5, Number(row.c0 ?? 3)));
    const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
    const pt = polarToCartesian(cx, cy, (val / 5) * maxR, angle);
    const labelPt = polarToCartesian(cx, cy, maxR + 20, angle);
    return {
      eje: row.eje,
      ayuda: row.ayuda,
      value: val,
      angle,
      x: pt.x,
      y: pt.y,
      labelX: labelPt.x,
      labelY: labelPt.y,
    };
  });

  const polygonPoints = points
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");

  const activePoint = points[selectedIndex] ?? points[0];
  const levelLabel = AXIS_LEVEL_LABELS[Math.round(activePoint.value)] ?? "Intermedio";
  const plainDesc =
    AXIS_PLAIN_EXPLANATIONS[activePoint.eje] ?? activePoint.ayuda;

  return (
    <section
      aria-label="Mapa visual de la carrera"
      className="rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0E1117]">
            Mapa visual de la carrera
          </h3>
          <p className="mt-0.5 text-xs text-[#4E5563]">
            Toca cualquier eje para ver qué significa en la práctica.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Tipo de gráfico"
          className="inline-flex rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "realidad"}
            onClick={() => {
              setMode("realidad");
              setSelectedIndex(0);
            }}
            className={`min-h-9 cursor-pointer rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
              mode === "realidad"
                ? "bg-[#0E1117] text-white"
                : "text-[#4E5563] hover:text-[#0E1117]"
            }`}
          >
            Realidad laboral
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "perfil"}
            onClick={() => {
              setMode("perfil");
              setSelectedIndex(0);
            }}
            className={`min-h-9 cursor-pointer rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
              mode === "perfil"
                ? "bg-[#0E1117] text-white"
                : "text-[#4E5563] hover:text-[#0E1117]"
            }`}
          >
            Perfil que pide
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 items-center gap-4 md:grid-cols-12">
        <div className="flex justify-center overflow-visible md:col-span-7">
          <svg
            viewBox="0 0 460 308"
            className="h-auto w-full max-w-[460px] overflow-visible"
            role="img"
            aria-label={`Gráfico radial de ${item.career.nombre}`}
          >
            {levels.map((lvl) => {
              const r = (lvl / 5) * maxR;
              const ring = Array.from({ length: count }, (_, i) => {
                const a = (Math.PI * 2 * i) / count - Math.PI / 2;
                const p = polarToCartesian(cx, cy, r, a);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              }).join(" ");
              return (
                <polygon
                  key={lvl}
                  points={ring}
                  fill={lvl === 5 ? "#F6F3EC" : "none"}
                  stroke="#CBC2B3"
                  strokeWidth={lvl === 5 ? 1.2 : 0.8}
                  strokeDasharray={lvl === 5 ? undefined : "3 3"}
                />
              );
            })}

            {points.map((p, idx) => {
              const outer = polarToCartesian(cx, cy, maxR, p.angle);
              const isSelected = idx === selectedIndex;
              return (
                <line
                  key={`axis-${p.eje}`}
                  x1={cx}
                  y1={cy}
                  x2={outer.x}
                  y2={outer.y}
                  stroke={isSelected ? accentHex : "#CBC2B3"}
                  strokeWidth={isSelected ? 1.6 : 0.9}
                />
              );
            })}

            <polygon
              points={polygonPoints}
              fill={accentHex}
              fillOpacity={0.22}
              stroke={accentHex}
              strokeWidth={2.5}
              strokeLinejoin="round"
            />

            {points.map((p, idx) => {
              const isSelected = idx === selectedIndex;
              const anchor =
                Math.abs(p.labelX - cx) < 16
                  ? "middle"
                  : p.labelX > cx
                    ? "start"
                    : "end";
              return (
                <g
                  key={p.eje}
                  className="cursor-pointer"
                  onClick={() => setSelectedIndex(idx)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                >
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isSelected ? 6 : 4.2}
                    fill={isSelected ? accentHex : "#FDFBF7"}
                    stroke={accentHex}
                    strokeWidth={2.2}
                  />
                  <text
                    x={p.labelX}
                    y={p.labelY + 4}
                    textAnchor={anchor}
                    className="select-none text-xs font-bold"
                    fill={isSelected ? "#0E1117" : "#4E5563"}
                  >
                    {p.eje}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-3 md:col-span-5">
          <div className="rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-[#0E1117]">
                {activePoint.eje}
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-xs font-extrabold text-white"
                style={{ backgroundColor: accentHex }}
              >
                {levelLabel}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#14181F]">
              {plainDesc}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {points.map((p, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={p.eje}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                    isSelected
                      ? "border-[#0E1117] bg-[#0E1117] text-white"
                      : "border-[#E2DBD0] bg-[#FDFBF7] text-[#4E5563] hover:border-[#0E1117] hover:text-[#0E1117]"
                  }`}
                >
                  {p.eje}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
