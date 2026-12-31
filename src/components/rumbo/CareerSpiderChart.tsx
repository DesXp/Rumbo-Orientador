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
  layout?: "stacked" | "split";
}

const AXIS_LEVEL_LABELS: Record<number, string> = {
  1: "Bajo",
  2: "Moderado-bajo",
  3: "Intermedio",
  4: "Alto",
  5: "Muy alto",
};

const AXIS_PLAIN_EXPLANATIONS: Record<string, string> = {
  "Salida rápida":
    "Qué tan pronto terminas de estudiar para empezar a trabajar en el sector.",
  "Costo accesible":
    "Facilidad para estudiarla con menor pensión o en institución estatal.",
  "Ingreso inicial":
    "Referencia relativa del ingreso promedio al empezar en Perú.",
  Independencia:
    "Posibilidad de trabajar por tu cuenta, emprender o hacer consultoría.",
  "Exterior / remoto":
    "Facilidad para trabajar a distancia o para empresas fuera del país.",
  "Demanda 2030":
    "Proyección de vacantes y crecimiento esperado en los próximos años.",
  Analítico:
    "Resolver problemas usando lógica, fórmulas, investigación o datos.",
  Práctico:
    "Aprender haciendo: equipos, campo, laboratorio o prototipos reales.",
  Creativo:
    "Diseñar propuestas originales, contenido visual o soluciones nuevas.",
  Social:
    "Escuchar, acompañar, enseñar o coordinar directamente con personas.",
  Gestión:
    "Organizar proyectos, equipos, presupuestos o metas comerciales.",
  Digital:
    "Uso intensivo de software, programación o herramientas digitales.",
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

export function CareerSpiderChart({
  item,
  accentHex,
  layout = "stacked",
}: CareerSpiderChartProps) {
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
  const cx = 210;
  const cy = 148;
  const maxR = 88;
  const levels = [1, 2, 3, 4, 5];

  const points = rows.map((row, i) => {
    const val = Math.max(1, Math.min(5, Number(row.c0 ?? 3)));
    const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
    const pt = polarToCartesian(cx, cy, (val / 5) * maxR, angle);
    const labelPt = polarToCartesian(cx, cy, maxR + 24, angle);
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
  const levelLabel =
    AXIS_LEVEL_LABELS[Math.round(activePoint.value)] ?? "Intermedio";
  const plainDesc =
    AXIS_PLAIN_EXPLANATIONS[activePoint.eje] ?? activePoint.ayuda;
  const isSplit = layout === "split";

  return (
    <section
      aria-label="Mapa visual de la carrera"
      className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold tracking-tight text-[#0E1117]">
            Mapa visual de la carrera
          </h3>
          <p className="mt-1 text-sm text-[#4E5563]">
            Toca un eje o una barra para ver qué significa en la práctica.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Tipo de gráfico"
          className="inline-flex rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "realidad"}
            onClick={() => {
              setMode("realidad");
              setSelectedIndex(0);
            }}
            className={`min-h-9 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-bold transition-[background-color,color] duration-150 sm:text-sm ${
              mode === "realidad"
                ? "bg-[#0E1117] text-white shadow-sm"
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
            className={`min-h-9 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-bold transition-[background-color,color] duration-150 sm:text-sm ${
              mode === "perfil"
                ? "bg-[#0E1117] text-white shadow-sm"
                : "text-[#4E5563] hover:text-[#0E1117]"
            }`}
          >
            Perfil que pide
          </button>
        </div>
      </div>

      <div
        className={
          isSplit
            ? "mt-5 grid grid-cols-1 items-center gap-6 md:grid-cols-12"
            : "mt-5 space-y-5"
        }
      >
        {/* Radar SVG amplio con etiquetas legibles */}
        <div
          className={`flex justify-center rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5]/45 px-2 py-3 sm:px-4 ${
            isSplit ? "md:col-span-6" : ""
          }`}
        >
          <svg
            viewBox="0 0 420 296"
            className="h-auto w-full max-w-[440px] overflow-visible"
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
                  fill={lvl === 5 ? "#FFFFFF" : "none"}
                  stroke={lvl === 5 ? "#D4D4D8" : "#E4E4E7"}
                  strokeWidth={lvl === 5 ? 1.4 : 1}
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
                  stroke={isSelected ? accentHex : "#D4D4D8"}
                  strokeWidth={isSelected ? 2 : 1}
                />
              );
            })}

            <polygon
              points={polygonPoints}
              fill={accentHex}
              fillOpacity={0.18}
              stroke={accentHex}
              strokeWidth={2.5}
              strokeLinejoin="round"
            />

            {points.map((p, idx) => {
              const isSelected = idx === selectedIndex;
              const anchor =
                Math.abs(p.labelX - cx) < 18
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
                    r={isSelected ? 7 : 4.5}
                    fill={isSelected ? accentHex : "#FFFFFF"}
                    stroke={accentHex}
                    strokeWidth={2.4}
                  />
                  <text
                    x={p.labelX}
                    y={p.labelY + 5}
                    textAnchor={anchor}
                    fontSize={isSelected ? 13.5 : 12.5}
                    fontWeight={isSelected ? 800 : 600}
                    className="select-none"
                    fill={isSelected ? "#0E1117" : "#4E5563"}
                  >
                    {p.eje}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Desglose interactivo con barras + lectura clara */}
        <div className={isSplit ? "space-y-4 md:col-span-6" : "space-y-4"}>
          <div className="rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5]/65 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-base font-extrabold text-[#0E1117]">
                {activePoint.eje}
              </span>
              <span
                className="rounded-full px-3 py-1 text-xs font-extrabold text-white"
                style={{ backgroundColor: accentHex }}
              >
                {levelLabel} · {Math.round(activePoint.value)}/5
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#4E5563]">
              {plainDesc}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {points.map((p, idx) => {
              const isSelected = idx === selectedIndex;
              const pct = Math.round((p.value / 5) * 100);
              return (
                <button
                  key={p.eje}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  aria-pressed={isSelected}
                  className={`cursor-pointer rounded-xl border px-3.5 py-2.5 text-left transition-[border-color,background-color] duration-150 ${
                    isSelected
                      ? "border-[#0E1117] bg-white shadow-sm"
                      : "border-[#E4E4E7] bg-white hover:border-[#A1A1AA]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs sm:text-sm ${
                        isSelected
                          ? "font-extrabold text-[#0E1117]"
                          : "font-semibold text-[#4E5563]"
                      }`}
                    >
                      {p.eje}
                    </span>
                    <span className="font-data text-xs font-bold text-[#0E1117]">
                      {Math.round(p.value)}/5
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E4E4E7]">
                    <div
                      className="h-full rounded-full transition-[width] duration-200"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: isSelected ? accentHex : "#71717A",
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
