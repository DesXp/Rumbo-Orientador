import { describe, expect, it } from "vitest";
import { loadOfficialCareers } from "@/lib/data-loader";
import {
  computeLiveProfilePulse,
  type PulseCatalogCareer,
} from "@/lib/live-profile-pulse";
import { SCCT_APPLIED_STRENGTHS, SETPOINT_INTERESTS } from "@/lib/sjt-content";

function buildOfficialPulseCatalog(): PulseCatalogCareer[] {
  const careers = loadOfficialCareers();
  return careers.map((c) => ({
    id: c.id,
    area: c.area,
    tipo: c.tipo,
    duracionAnios: c.duracion_anios,
    pensionMin: c.pension_mensual_min_soles_ref,
  }));
}

describe("LiveProfilePulse (pulso vivo del cuestionario)", () => {
  const catalog = buildOfficialPulseCatalog();

  it("no inventa señales ni áreas antes de que el estudiante elija algo", () => {
    const res = computeLiveProfilePulse(
      {
        sjt1Best: null,
        sjt1Worst: null,
        sjt2Best: null,
        sjt2Worst: null,
        interesesSeleccionados: [],
        fortalezasSeleccionadas: [],
        presupuestoMensual: null,
      },
      catalog
    );

    expect(res.hasSignals).toBe(false);
    expect(res.signalCount).toBe(0);
    expect(res.topAreas).toEqual([]);
    expect(res.matchingCareersCount).toBe(40);
    expect(res.publicMatchingCount).toBeGreaterThan(25);
  });

  it("reacciona al instante a SJT1 + SJT2 con perfil combinado y conteo real de carreras en Perú", () => {
    const res = computeLiveProfilePulse(
      {
        sjt1Best: "R",
        sjt1Worst: "S",
        sjt2Best: "I",
        sjt2Worst: "E",
        interesesSeleccionados: [],
        fortalezasSeleccionadas: [],
        presupuestoMensual: null,
      },
      catalog
    );

    expect(res.hasSignals).toBe(true);
    expect(res.signalCount).toBe(2);
    expect(res.headline).toMatch(/práctico y curioso/i);
    expect(res.topAreas.length).toBeGreaterThanOrEqual(2);
    expect(res.topAreas.length).toBeLessThanOrEqual(3);
    expect(res.matchingCareersCount).toBeGreaterThan(0);
    expect(res.matchingCareersCount).toBeLessThanOrEqual(40);
  });

  it("refleja intereses SETPOINT, fortalezas SCCT y presupuesto pública sin pensión", () => {
    const tech = SETPOINT_INTERESTS.find((i) => i.id === "technology")!;
    const solve = SCCT_APPLIED_STRENGTHS.find((s) => s.id === "problem_solving")!;

    const res = computeLiveProfilePulse(
      {
        sjt1Best: "R",
        sjt1Worst: "C",
        sjt2Best: "I",
        sjt2Worst: "E",
        interesesSeleccionados: [tech.etiqueta],
        fortalezasSeleccionadas: [solve.etiqueta],
        presupuestoMensual: 0,
      },
      catalog
    );

    expect(res.hasSignals).toBe(true);
    expect(res.topAreas).toContain("Tecnología");
    expect(res.subline).toContain("pública sin pensión");
    expect(res.publicMatchingCount).toBeGreaterThan(0);
  });
});
