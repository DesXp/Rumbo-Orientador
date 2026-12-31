import { createHash } from "crypto";
import { readFileSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";
import { SOCIAL_FORCES_2030 } from "@/lib/career-market-meta";
import {
  getCareerSalaryRange,
  SALARY_REF_METADATA,
} from "@/lib/career-ui-meta";
import {
  loadOfficialCareers,
  parseDemoProfilesCsv,
  parseOfficialCareersCsv,
} from "@/lib/data-loader";
import { PERU_EVIDENCE_METRICS } from "@/lib/evidence-explorer";
import { calculateCareerFamilyBudget } from "@/lib/family-budget";

const ROOT = process.cwd();
const sha = (rel: string) =>
  createHash("sha256").update(readFileSync(join(ROOT, rel))).digest("hex");
const rows = (rel: string) =>
  readFileSync(join(ROOT, rel), "utf8").trim().split(/\r?\n/).length - 1;

/**
 * Control interno de veracidad (docs/evidencia-investigacion.md#6-calidad-y-revisión-de-fuentes).
 * Si estos hashes cambian, alguien tocó los datos oficiales Manantial: revisar
 * antes de actualizar el hash a propósito.
 */
describe("integridad de datos oficiales y capa complementaria", () => {
  it("los CSV oficiales Manantial no han sido modificados", () => {
    expect(sha("data/raw/manantial-carreras.csv")).toBe(
      "52575ddd73b5790d3045b992361bd5f661343998f4090b1d492961ebe34ba3be"
    );
    expect(sha("data/raw/manantial-perfiles.csv")).toBe(
      "72fbc008d2667a35b6245021344e798812b80e479777d64b6097ca7b9b9d2641"
    );
  });

  it("las cifras citadas en la web coinciden con los datos (40 carreras, 10 perfiles)", () => {
    expect(rows("data/raw/manantial-carreras.csv")).toBe(40);
    expect(rows("data/raw/manantial-perfiles.csv")).toBe(10);
  });

  it("la capa complementaria declara su separación y lista fuentes", () => {
    const j = JSON.parse(
      readFileSync(join(ROOT, "data/processed/carreras-enriquecimiento.json"), "utf8")
    );
    expect(j.metadata.notaSeparacion).toMatch(/NO modifica/i);
    expect(j.metadata.fuentes.length).toBeGreaterThan(0);
    expect(Object.keys(j.carreras)).toHaveLength(40);
  });

  it("cada tendencia 2030 mostrada trae fuente y cifra", () => {
    for (const f of SOCIAL_FORCES_2030) {
      expect(f.fuente.trim().length).toBeGreaterThan(5);
      expect(f.cifra.trim().length).toBeGreaterThan(0);
    }
  });

  it("los conteos de públicas, técnicas y universitarias coinciden con el CSV real", () => {
    const careers = loadOfficialCareers();
    expect(careers).toHaveLength(40);
    expect(careers.filter((c) => c.pension_mensual_min_soles_ref === 0)).toHaveLength(33);
    expect(careers.filter((c) => c.tipo === "Programa técnico")).toHaveLength(14);
    expect(careers.filter((c) => c.tipo === "Carrera universitaria")).toHaveLength(26);
  });

  it("SALARY_REF_METADATA declara estimación referencial y las 40 carreras tienen rangos válidos", () => {
    expect(SALARY_REF_METADATA.tipo).toBe("estimacion_referencial_equipo");
    expect(SALARY_REF_METADATA.contrasteOficial.trim().length).toBeGreaterThan(0);
    expect(SALARY_REF_METADATA.fechaRevision.trim().length).toBeGreaterThan(0);
    expect(SALARY_REF_METADATA.notaCorta.trim().length).toBeGreaterThan(0);

    for (const career of loadOfficialCareers()) {
      const range = getCareerSalaryRange(career.id);
      expect(range.min).toBeGreaterThan(0);
      expect(range.max).toBeGreaterThan(range.min);
    }
  });

  it("PERU_EVIDENCE_METRICS corrige informalidad rural (94,3%) y retira 30% atribuido a UNESCO", () => {
    const serialized = JSON.stringify(PERU_EVIDENCE_METRICS);
    expect(serialized).toContain("94,3% rural");
    expect(serialized).not.toContain("84,0% rural");
    for (const metric of PERU_EVIDENCE_METRICS) {
      if (metric.source.includes("UNESCO")) {
        expect(metric.headline).not.toContain("30%");
        expect(metric.detail).not.toContain("30%");
      }
    }
  });

  it("calculateCareerFamilyBudget marca explícitamente el supuesto intermedio del 50%", () => {
    const publicCareer = {
      pension_mensual_min_soles_ref: 0,
      pension_mensual_max_soles_ref: 2000,
      duracion_anios: 5,
    };
    const midpoint = calculateCareerFamilyBudget(publicCareer, {
      monthlyBudget: 1500,
      usePublicOrBeca: false,
      hasBeca18: false,
      requiresRelocation: false,
    });
    expect(midpoint.isMidpointAssumption).toBe(true);
    expect(midpoint.tuitionFormulaNote).toContain("50%");

    const asPublic = calculateCareerFamilyBudget(publicCareer, {
      monthlyBudget: 1500,
      usePublicOrBeca: true,
      hasBeca18: false,
      requiresRelocation: false,
    });
    expect(asPublic.isMidpointAssumption).toBe(false);

    const asBeca = calculateCareerFamilyBudget(publicCareer, {
      monthlyBudget: 1500,
      usePublicOrBeca: false,
      hasBeca18: true,
      requiresRelocation: false,
    });
    expect(asBeca.isMidpointAssumption).toBe(false);

    const privateOnly = calculateCareerFamilyBudget(
      {
        pension_mensual_min_soles_ref: 900,
        pension_mensual_max_soles_ref: 2400,
        duracion_anios: 5,
      },
      {
        monthlyBudget: 1500,
        usePublicOrBeca: false,
        hasBeca18: false,
        requiresRelocation: false,
      }
    );
    expect(privateOnly.isMidpointAssumption).toBe(false);
  });

  it("scoring-engine.ts y scoring-narrative.ts no reintroducen citas retiradas o no verificables", () => {
    const src =
      readFileSync(join(ROOT, "src/lib/scoring-engine.ts"), "utf8") +
      "\n" +
      readFileSync(join(ROOT, "src/lib/scoring-narrative.ts"), "utf8");
    expect(src).not.toContain("Reporte N.º 004");
    expect(src).not.toContain("S/ 2,052");
    expect(src).not.toContain("Beca 18 cubre solo ~2.4%");
  });

  it("parseOfficialCareersCsv y parseDemoProfilesCsv lanzan errores claros ante filas incompletas o números inválidos", () => {
    const header =
      "id,nombre,tipo,area,duracion_anios,pension_mensual_min_soles_ref,pension_mensual_max_soles_ref,requisitos,cursos_relacionados,intereses_afines,salidas_laborales";
    expect(() =>
      parseOfficialCareersCsv(`${header}\nC01,SoloTresColumnas,Tecnología`)
    ).toThrow(/se esperaban 11 columnas/i);

    expect(() =>
      parseOfficialCareersCsv(
        `${header}\nC01,Ingeniería de Sistemas,Carrera universitaria,Tecnología,abc,0,2200,Secundaria,Matemática,tecnología,Desarrollo`
      )
    ).toThrow(/duracion_anios/i);

    expect(() =>
      parseOfficialCareersCsv(
        `${header}\nC01,Ingeniería de Sistemas,Carrera universitaria,Tecnología,5,2500,1000,Secundaria,Matemática,tecnología,Desarrollo`
      )
    ).toThrow(/pension_mensual_max_soles_ref/i);

    const profileHeader =
      "id,edad,grado,ciudad,intereses,fortalezas,mat,com,cyt,ccss,ing,art,ept,presupuesto,pref,preoc";
    expect(() =>
      parseDemoProfilesCsv(`${profileHeader}\nP01,16,5to,Lima`)
    ).toThrow(/se esperaban 16 columnas/i);

    expect(() =>
      parseDemoProfilesCsv(
        `${profileHeader}\nP01,16,5to,Lima,tech,orden,ZZ,A,A,A,A,A,A,800,uni,costos`
      )
    ).toThrow(/nota inválida/i);
  });

  it("curiosity-topics.json solo referencia carreras oficiales C01–C40 y URLs HTTPS", () => {
    const validIds = new Set<string>(loadOfficialCareers().map((c) => c.id));
    const parsed = JSON.parse(
      readFileSync(join(ROOT, "data/curated/curiosity-topics.json"), "utf8")
    ) as {
      topics: Array<{
        id: string;
        careerIds: string[];
        ecosistemaPeru: Array<{ href: string }>;
      }>;
    };
    expect(parsed.topics.length).toBeGreaterThanOrEqual(8);
    for (const topic of parsed.topics) {
      expect(topic.careerIds.length).toBeGreaterThanOrEqual(3);
      for (const cid of topic.careerIds) {
        expect(validIds.has(cid)).toBe(true);
      }
      for (const entity of topic.ecosistemaPeru) {
        expect(entity.href).toMatch(/^https:\/\//);
      }
    }
  });

  it("career-simulations.ts solo referencia carreras oficiales C01–C40 y getEntityScopeLabel distingue Perú vs global", async () => {
    const { CAREER_SIMULATIONS } = await import("../src/lib/career-simulations");
    const { getEntityScopeLabel } = await import("../src/lib/curiosity-topics");
    const validIds = new Set<string>(loadOfficialCareers().map((c) => c.id));

    expect(CAREER_SIMULATIONS.length).toBeGreaterThanOrEqual(4);
    for (const sim of CAREER_SIMULATIONS) {
      expect(sim.steps).toHaveLength(3);
      for (const outcome of Object.values(sim.outcomes)) {
        for (const cid of outcome.careerIds) {
          expect(validIds.has(cid)).toBe(true);
        }
      }
    }
    expect(getEntityScopeLabel("https://www.gob.pe/conida")).toBe("En Perú");
    expect(getEntityScopeLabel("https://www.freecodecamp.org/espanol/")).toBe(
      "Recurso recomendado"
    );
  });
});
