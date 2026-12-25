import { afterEach, describe, expect, it, vi } from "vitest";
import { loadCareerEnrichment, loadOfficialCareers } from "@/lib/data-loader";
import { runDeterministicCounselor } from "@/lib/scoring-engine";
import { OrientarInputSchema, type RutaRecomendada } from "@/lib/schemas";
import { getRouteDeepDive } from "@/lib/route-deep-dive";
import {
  buildThreeStepSimulation,
  sanitizeSimulationReflection,
} from "@/lib/career-simulator";
import {
  createEmptyPassport,
  getPassportTtlMs,
  parsePassportBackup,
  PERSONAL_DEVICE_TTL_MS,
  recordSimulationInPassport,
  serializePassportBackup,
  setPassportInterviewNotes,
  setPassportStorageScope,
  setPassportThermometer,
  SHARED_PC_TTL_MS,
  summarizePassportProgress,
  togglePassportMilestone,
} from "@/lib/exploration-passport";
import {
  buildInterviewPracticePrompt,
  buildInterviewScript,
  buildInterviewWhatsappUrl,
  buildPrintableInterviewHtml,
} from "@/lib/interview-mission";
import { buildHtmlReportString } from "@/lib/report-export";

const PRESCRIPTIVE_RE =
  /\b(tu carrera ideal es|debes estudiar|deber[ií]as estudiar|sin duda estudia|la carrera perfecta|tu mejor opci[oó]n definitiva)\b/i;

const INTERNAL_CODE_RE = /\bC(?:0[1-9]|[1-3]\d|40)\b/;

function buildAllSyntheticRoutes(): RutaRecomendada[] {
  const careers = loadOfficialCareers();
  const enrichment = loadCareerEnrichment().carreras;

  return careers.map((career) => {
    const enr = enrichment[career.id];
    const rel = enr.rutaModular.carreraRelacionadaId
      ? careers.find((c) => c.id === enr.rutaModular.carreraRelacionadaId) ?? null
      : null;

    return {
      rol: "Plan A · Afinidad principal",
      carreraId: career.id,
      datosOficialesCsv: career,
      puntajeAuditable: {
        total: 85,
        riasec: 30,
        notas: 15,
        intereses: 25,
        viabilidad: 15,
      },
      factibilidadEconomica:
        career.pension_mensual_min_soles_ref === 0
          ? "publica_disponible"
          : "dentro_presupuesto",
      porQueEncaja: `Opción afín para explorar ${career.nombre}.`,
      trazabilidad: ["Traza de prueba exploratoria."],
      diaReal: enr.diaReal,
      alertaRealidad: `Alerta de prueba para ${career.nombre}.`,
      pasoWoop: `Micro-reto de prueba para ${career.nombre}.`,
      radarIa: enr.radarIa,
      rutaModular: {
        tipo: enr.rutaModular.tipo,
        carreraRelacionadaId: enr.rutaModular.carreraRelacionadaId,
        carreraRelacionadaNombre: rel?.nombre ?? null,
        notaHonesta: enr.rutaModular.notaHonesta,
        checklistConvalidacion: ["Verificar convenio escrito de convalidación."],
      },
    };
  });
}

describe("EVO-01 · Radiografía sin filtro (40 carreras C01–C40)", () => {
  it("genera primeros 2 ciclos, financiamiento Perú y realidad laboral sin lenguaje prescriptivo ni códigos internos", () => {
    const routes = buildAllSyntheticRoutes();
    expect(routes).toHaveLength(40);

    for (const ruta of routes) {
      const dive = getRouteDeepDive(ruta);

      expect(dive.primerosDosCiclos.cursosBase.length).toBeGreaterThanOrEqual(3);
      expect(dive.primerosDosCiclos.queFrustraAlInicio.length).toBeGreaterThan(20);
      expect(dive.financiamientoPeru.enlacesOficiales).toHaveLength(3);
      expect(
        dive.financiamientoPeru.enlacesOficiales.every((e) =>
          e.href.startsWith("https://")
        )
      ).toBe(true);
      expect(dive.realidadLaboral.primerRolTipico.length).toBeGreaterThan(10);
      expect(dive.realidadLaboral.iaVsHumano.automatiza.length).toBeGreaterThan(5);
      expect(dive.realidadLaboral.iaVsHumano.ventajaHumana.length).toBeGreaterThan(5);

      const joined = JSON.stringify(dive);
      expect(joined, `Tono prescriptivo en ${ruta.carreraId}`).not.toMatch(
        PRESCRIPTIVE_RE
      );
      expect(joined, `Código interno expuesto en ${ruta.carreraId}`).not.toMatch(
        INTERNAL_CODE_RE
      );
      expect(joined).not.toMatch(/#64748B/i);
    }
  });
});

describe("EVO-02 · Simulador jugable de 3 escenas (40 carreras C01–C40)", () => {
  it("genera 2 escenas de decisión + cierre usando pruebaCriterioIa y senalDeAjuste propias de cada carrera", () => {
    const routes = buildAllSyntheticRoutes();
    expect(routes).toHaveLength(40);

    for (const ruta of routes) {
      const sim = buildThreeStepSimulation({
        careerName: ruta.datosOficialesCsv.nombre,
        area: ruta.datosOficialesCsv.area,
        pruebaCriterioIa: ruta.radarIa.microReto7Dias.pruebaCriterioIa,
        senalDeAjuste: ruta.radarIa.microReto7Dias.senalDeAjuste,
        habilidadHumana: ruta.radarIa.habilidadesHumanas[0],
        automatizaEjemplo: ruta.radarIa.automatiza[0],
      });

      expect(sim.steps).toHaveLength(2);
      expect(sim.steps[0].id).toBe("arranque");
      expect(sim.steps[1].id).toBe("criterio_ia");
      expect(sim.steps[0].options).toHaveLength(3);
      expect(sim.steps[1].options).toHaveLength(3);

      const expectedAiSnippet = ruta.radarIa.microReto7Dias.pruebaCriterioIa
        .trim()
        .slice(0, 20);
      if (expectedAiSnippet.length >= 10) {
        expect(sim.steps[1].situation).toContain(expectedAiSnippet);
      }
      const expectedHintSnippet = ruta.radarIa.microReto7Dias.senalDeAjuste
        .trim()
        .slice(0, 20);
      if (expectedHintSnippet.length >= 10) {
        expect(sim.closingPrompt.signalHint).toContain(expectedHintSnippet);
      }

      const serialized = JSON.stringify(sim);
      expect(serialized, `Tono prescriptivo en simulador ${ruta.carreraId}`).not.toMatch(
        PRESCRIPTIVE_RE
      );
      expect(serialized).not.toMatch(INTERNAL_CODE_RE);
    }

    const sanitized = sanitizeSimulationReflection(
      "Me llamo Juan Pérez y mi celular es 987654321, me gustó el caso"
    );
    expect(sanitized).not.toContain("987654321");
    expect(sanitized.length).toBeLessThanOrEqual(140);
  });
});

describe("EVO-03 · Pasaporte de Exploración (CRUD, PII, descarte, TTL y respaldo)", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("gestiona hitos, termómetro, simulación, celebración del descarte y sanitización PII", () => {
    const sample = runDeterministicCounselor(
      OrientarInputSchema.parse({ modo: "perfil_demo", perfilDemoId: "P01" })
    ).response;
    const [r0, r1, r2] = sample.rutas;

    let passport = createEmptyPassport(sample.rutas);
    expect(passport.storageScope).toBe("shared_24h");
    expect(getPassportTtlMs(passport.storageScope)).toBe(SHARED_PC_TTL_MS);

    passport = setPassportStorageScope(passport, "personal_14d");
    expect(getPassportTtlMs(passport.storageScope)).toBe(PERSONAL_DEVICE_TTL_MS);

    passport = togglePassportMilestone(passport, r0.carreraId, "costos");
    expect(passport.routes[r0.carreraId].milestones.costos).toBe(true);
    passport = togglePassportMilestone(passport, r0.carreraId, "costos");
    expect(passport.routes[r0.carreraId].milestones.costos).toBe(false);

    passport = recordSimulationInPassport(passport, {
      carreraId: r0.carreraId,
      mood: "subio",
      reflection: "Mi DNI es 74125896 y me encantó analizar casos reales",
      choices: ["reproduce", "audit_ia"],
      completedAt: Date.now(),
    });
    expect(passport.routes[r0.carreraId].milestones.simulador).toBe(true);
    expect(passport.routes[r0.carreraId].reflection).not.toContain("74125896");

    passport = setPassportThermometer(
      passport,
      r1.carreraId,
      "bajo",
      "Teléfono 999888777, prefiero otra rutina diaria"
    );
    expect(passport.routes[r1.carreraId].reflection).not.toContain("999888777");

    passport = setPassportInterviewNotes(passport, r2.carreraId, [
      "Escribeme a test@colegio.pe para más datos",
      "El primer año tiene bastante práctica de campo",
      "",
    ]);
    expect(passport.routes[r2.carreraId].milestones.entrevista).toBe(true);
    expect(passport.routes[r2.carreraId].interviewNotes[0]).not.toContain(
      "test@colegio.pe"
    );

    const summary = summarizePassportProgress(passport, sample.rutas);
    expect(summary.raisedCount).toBe(1);
    expect(summary.discardedCount).toBe(1);
    expect(summary.completedMilestones).toBe(2);
    expect(summary.totalMilestones).toBe(12);
    expect(summary.summaryLine).toMatch(/descartaste 1/i);
    expect(summary.summaryLine).toMatch(/descartar también es avanzar/i);
  });

  it("exporta e importa respaldo JSON válido y rechaza archivos corruptos o ajenos", () => {
    const sample = runDeterministicCounselor(
      OrientarInputSchema.parse({ modo: "perfil_demo", perfilDemoId: "P02" })
    ).response;
    const r0 = sample.rutas[0];

    let passport = createEmptyPassport(sample.rutas);
    passport = togglePassportMilestone(passport, r0.carreraId, "familia");
    passport = setPassportThermometer(passport, r0.carreraId, "igual", "Quiero comparar costos.");

    const raw = serializePassportBackup(passport);
    const restored = parsePassportBackup(raw, sample.rutas);
    expect(restored).not.toBeNull();
    expect(restored?.routes[r0.carreraId].milestones.familia).toBe(true);
    expect(restored?.routes[r0.carreraId].interestShift).toBe("igual");
    expect(restored?.routes[r0.carreraId].reflection).toBe("Quiero comparar costos.");

    expect(parsePassportBackup("no-es-json", sample.rutas)).toBeNull();
    expect(
      parsePassportBackup(JSON.stringify({ tipo: "otro", passport }), sample.rutas)
    ).toBeNull();
    expect(
      parsePassportBackup(
        JSON.stringify({ tipo: "rumbo_pasaporte_v1", passport: { version: 99 } }),
        sample.rutas
      )
    ).toBeNull();
    expect(parsePassportBackup("x".repeat(65 * 1024), sample.rutas)).toBeNull();
  });
});

describe("EVO-04 · Misión de entrevista con adulto de confianza", () => {
  it("genera 5 preguntas, enlace WhatsApp sin teléfono, aviso de práctica simulada y HTML escapado contra XSS", () => {
    const sample = runDeterministicCounselor(
      OrientarInputSchema.parse({ modo: "perfil_demo", perfilDemoId: "P03" })
    ).response;
    const ruta = sample.rutas[0];

    const script = buildInterviewScript(ruta);
    expect(script.questions).toHaveLength(5);
    expect(script.adultTip).toMatch(/adulto de confianza/i);

    const waUrl = buildInterviewWhatsappUrl(ruta);
    expect(waUrl).toMatch(/^https:\/\/wa\.me\/\?text=/);
    expect(waUrl).not.toMatch(/wa\.me\/51\d+/);

    const prompt = buildInterviewPracticePrompt(ruta, script.questions[0]);
    expect(prompt).toMatch(/PRÁCTICA SIMULADA/i);
    expect(prompt).toMatch(/no una persona real/i);

    const xssRoute: RutaRecomendada = {
      ...ruta,
      datosOficialesCsv: {
        ...ruta.datosOficialesCsv,
        nombre: "<script>alert(1)</script> Carrera",
      },
    };
    const printableHtml = buildPrintableInterviewHtml(xssRoute);
    expect(printableHtml).not.toContain("<script>alert(1)</script>");
    expect(printableHtml).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(printableHtml).not.toMatch(/#64748B/i);
  });
});

describe("EVO-07 · Hoja HTML para tutoría escolar o SOVIO (MTPE)", () => {
  it("incluye avances/reflexiones del pasaporte y bloque SOVIO sin PII ni colores prohibidos", () => {
    const sample = runDeterministicCounselor(
      OrientarInputSchema.parse({ modo: "perfil_demo", perfilDemoId: "P04" })
    ).response;
    const [r0] = sample.rutas;

    let passport = createEmptyPassport(sample.rutas);
    passport = recordSimulationInPassport(passport, {
      carreraId: r0.carreraId,
      mood: "bajo",
      reflection: "Cel 987654321 no me gustó atender público",
      choices: ["calm_listen", "audit_ia"],
      completedAt: Date.now(),
    });
    passport = setPassportInterviewNotes(passport, r0.carreraId, [
      "Las prácticas empiezan al cuarto ciclo.",
      "",
      "",
    ]);

    const html = buildHtmlReportString(sample, passport);
    expect(html).toContain("Pasaporte de Exploración");
    expect(html).toContain("Hoja lista para tutoría escolar o SOVIO (MTPE)");
    expect(html).toContain("Bajó (me sirvió descartar)");
    expect(html).toContain("Las prácticas empiezan al cuarto ciclo.");
    expect(html).not.toContain("987654321");
    expect(html).not.toMatch(/#64748B/i);
    expect(html).not.toMatch(/Sparkles|✨/);
  });
});
