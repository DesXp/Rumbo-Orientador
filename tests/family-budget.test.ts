import { describe, expect, it } from "vitest";
import {
  LOCAL_MONTHLY_EXPENSES_REF,
  RELOCATION_MONTHLY_REF,
  calculateCareerFamilyBudget,
  cityHasPublicRegionalUniversity,
  getDefaultFamilyBudgetOptions,
} from "@/lib/family-budget";
import { buildHtmlReportString } from "@/lib/report-export";
import { buildCareerWhatsappText } from "@/lib/career-sheet-export";
import { loadOfficialCareerMap } from "@/lib/data-loader";
import { OrientarInputSchema } from "@/lib/schemas";
import { runDeterministicCounselor } from "@/lib/scoring-engine";

describe("REM-19: family-budget (helper único financiero)", () => {
  const publicUni = {
    pension_mensual_min_soles_ref: 0,
    pension_mensual_max_soles_ref: 1800,
    duracion_anios: 5,
  };
  const privateOnly = {
    pension_mensual_min_soles_ref: 700,
    pension_mensual_max_soles_ref: 2000,
    duracion_anios: 5,
  };

  it("Lima pública con S/ 0 prioriza opción pública y transparenta gastos locales (nunca Total S/ 0)", () => {
    const opts = getDefaultFamilyBudgetOptions("Lima", 0, true);
    expect(opts.usePublicOrBeca).toBe(true);
    expect(opts.requiresRelocation).toBe(false);

    const b = calculateCareerFamilyBudget(publicUni, opts);
    expect(b.monthlyTuition).toBe(0);
    expect(b.monthlyLiving).toBe(LOCAL_MONTHLY_EXPENSES_REF);
    expect(b.totalCareerEstimate).toBe(LOCAL_MONTHLY_EXPENSES_REF * 10 * 5);
    expect(b.totalCareerEstimate).toBeGreaterThan(0);
  });

  it("Lima privada calcula pensión x 10 + gastos locales x 10", () => {
    const b = calculateCareerFamilyBudget(privateOnly, {
      monthlyBudget: 1500,
      usePublicOrBeca: false,
      hasBeca18: false,
      requiresRelocation: false,
    });
    expect(b.monthlyTuition).toBe(700);
    expect(b.totalCareerTuition).toBe(700 * 10 * 5);
    expect(b.totalCareerLiving).toBe(LOCAL_MONTHLY_EXPENSES_REF * 10 * 5);
    expect(b.totalCareerEstimate).toBe((700 + LOCAL_MONTHLY_EXPENSES_REF) * 10 * 5);
  });

  it("Región con universidad pública local (Arequipa/Cusco) NO auto-activa mudanza", () => {
    expect(cityHasPublicRegionalUniversity("Arequipa")).toBe(true);
    expect(cityHasPublicRegionalUniversity("Cusco")).toBe(true);
    expect(getDefaultFamilyBudgetOptions("Arequipa", 500, true).requiresRelocation).toBe(false);
    expect(getDefaultFamilyBudgetOptions("Cusco", 500, true).requiresRelocation).toBe(false);
  });

  it("Mudanza cobra 12 meses/año y Beca 18 cubre pensión + manutención sin duplicar mudanza", () => {
    const moved = calculateCareerFamilyBudget(publicUni, {
      monthlyBudget: 1500,
      usePublicOrBeca: true,
      hasBeca18: false,
      requiresRelocation: true,
    });
    expect(moved.livingMonthsPerYear).toBe(12);
    expect(moved.totalCareerLiving).toBe(RELOCATION_MONTHLY_REF * 12 * 5);
    expect(moved.totalCareerEstimate).toBe(RELOCATION_MONTHLY_REF * 12 * 5);

    const beca = calculateCareerFamilyBudget(privateOnly, {
      monthlyBudget: 0,
      usePublicOrBeca: true,
      hasBeca18: true,
      requiresRelocation: true,
    });
    expect(beca.totalMonthly).toBe(0);
    expect(beca.totalCareerEstimate).toBe(0);
    expect(beca.fitsBudget).toBe(true);
  });
});

describe("REM-23: exportables HTML y WhatsApp", () => {
  it("HTML report incluye modoFamilia, alivioPreocupacion, rutaModular, radarIa y sin #64748B", () => {
    const res = runDeterministicCounselor(
      OrientarInputSchema.parse({ modo: "perfil_demo", perfilDemoId: "P04" })
    ).response;
    const html = buildHtmlReportString(res);
    expect(html).not.toMatch(/#64748B/i);
    expect(html).toContain("Modo Familia");
    expect(html).toContain("Para tu preocupación principal");
    expect(html).toContain("Ruta modular / puente");
    expect(html).toContain("Prueba de criterio frente a IA");
    expect(html).toContain("@media print");
  });

  it("WhatsApp de ficha corrige negrita rota (*Ingreso inicial ref.:*)", () => {
    const career = loadOfficialCareerMap().get("C01")!;
    const text = buildCareerWhatsappText({
      career,
      diaReal: "Analizar sistemas.",
      nivelTransformacion: "alta",
      automatiza: ["Código base"],
      habilidadesHumanas: ["Arquitectura"],
      microRetoTitulo: "Reto 1",
      microRetoDuracion: "3 h",
    });
    expect(text).toContain("*Ingreso inicial ref.:*");
    expect(text).not.toContain("*:*");
  });
});
