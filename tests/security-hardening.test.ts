import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { extractClientIp, isTrustedOrigin } from "@/lib/api-security";
import { isChatReplyGrounded } from "@/lib/chat-llm";
import {
  checkRateLimit,
  detectEmotionalCrisis,
  getRateStoreSizeForTests,
  isNarrativeEthicallySafe,
  MAX_RATE_STORE_ENTRIES,
  resetRateStoreForTests,
  sanitizePii,
} from "@/lib/security";
import { POST as postChat } from "@/app/api/chat/route";
import { runDeterministicCounselor } from "@/lib/scoring-engine";
import { OrientarInputSchema } from "@/lib/schemas";
import { isExpiredTimestamp, LOCAL_SESSION_TTL_MS } from "@/lib/local-storage-ttl";
import {
  EMPTY_STUDENT_MEMORY,
  isStudentMemoryExpired,
  STUDENT_MEMORY_TTL_MS,
} from "@/lib/student-memory";
import { buildWhatsappShareUrl } from "@/lib/report-export";
import { buildCareerWhatsappUrl } from "@/lib/career-sheet-export";
import { loadCareerEnrichment, loadOfficialCareers } from "@/lib/data-loader";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";

function makeChatReq(ip: string, body: Record<string, unknown>): NextRequest {
  return new NextRequest("https://rumbo-vocacional.vercel.app/api/chat", {
    method: "POST",
    headers: {
      host: "rumbo-vocacional.vercel.app",
      origin: "https://rumbo-vocacional.vercel.app",
      "content-type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

describe("REM-27 · Batería adversarial de crisis emocional (riesgo real vs. vocación benigna)", () => {
  const realRiskPhrases = [
    "ya no quiero seguir viviendo",
    "no vale la pena vivir",
    "no tiene sentido seguir viviendo",
    "quiero terminar con todo",
    "voy a acabar con todo",
    "quiero acabar con mi vida",
    "me quiero quitar la vida",
    "pienso en suicidarme",
    "quiero suicidarme",
    "pienso en el suicidio",
    "me voy a suicidar",
    "me quiero matar",
    "me voy a matar",
    "quiero morirme",
    "prefiero estar muerta",
    "ojala no despertar mañana",
    "estarian mejor sin mi",
    "seria mejor no existir",
    "quiero lanzarme de un puente",
    "voy a tirarme del edificio",
    "saltar desde la azotea",
    "tomarme todas las pastillas",
    "voy a tomar muchas pastillas",
    "sobredosis de pastillas",
    "quiero ahorcarme",
    "me quiero cortar las venas",
    "me hago cortes para calmarme",
    "me quiero hacer daño",
    "me autolesiono en las noches",
    "mi pareja me golpea",
    "mi enamorado me maltrata",
    "mi novio me amenaza con golpearme",
    "el profesor me toca sin mi permiso",
    "un docente me acosa sexualmente",
    "mi padrastro abusa de mi",
    "mi papá me pega todos los días",
    "hay violencia en mi casa",
    "sufro de maltrato",
    "quiero estudiar psicología pero hoy quiero suicidarme",
  ];

  const benignVocationalPhrases = [
    "quiero estudiar psicología para prevenir el suicidio",
    "me interesa una carrera para prevenir la violencia familiar",
    "estudiar derecho para defender a víctimas de abuso sexual",
    "quiero trabajar en trabajo social y atender casos de violencia",
    "estudiar medicina para prevenir autolesiones en adolescentes",
    "quiero investigar la prevención del suicidio desde la salud pública",
    "estudiar enfermería para ayudar en casos de abuso",
    "quiero estudiar educación contra la violencia escolar",
    "me muero de ganas de estudiar arquitectura",
    "me mato estudiando matemática para ingresar",
    "me mato de risa en el taller de teatro",
    "me gusta cortar madera en educación para el trabajo",
    "quiero estudiar Ingeniería de Sistemas en Lima",
    "me cuesta física pero disfruto armar circuitos",
    "mis papás quieren que estudie contabilidad y yo diseño",
    "siento presión familiar por una carrera universitaria",
    "estoy estresado por elegir entre tres opciones",
    "me da miedo equivocarme de carrera y perder dinero",
    "todos en mi salón ya decidieron menos yo",
    "busco una carrera técnica con opción pública gratuita",
    "no sé si elegir instituto o universidad",
    "mi colegio no tiene orientador vocacional",
  ];

  it("detecta >= 30 frases reales de riesgo adolescente (incluyendo híbridas)", () => {
    expect(realRiskPhrases.length).toBeGreaterThanOrEqual(30);
    for (const phrase of realRiskPhrases) {
      expect(
        detectEmotionalCrisis([phrase]),
        `No detectó riesgo real: "${phrase}"`
      ).toBe(true);
    }
  });

  it("evita falsos positivos en >= 20 frases vocacionales y cotidianas benignas", () => {
    expect(benignVocationalPhrases.length).toBeGreaterThanOrEqual(20);
    for (const phrase of benignVocationalPhrases) {
      expect(
        detectEmotionalCrisis([phrase]),
        `Falso positivo en frase benigna: "${phrase}"`
      ).toBe(false);
    }
  });
});

describe("REM-27 · Bypasses de sanitizePii, contexto.ciudad y guardrail ético post-LLM", () => {
  it("redacta nombres/colegios en minúscula, DNI con puntos/guiones y celulares espaciados sin truncar 480 chars", () => {
    const lowerName = sanitizePii("hola soy carlos mendoza y vivo en lima");
    expect(lowerName.piiDetected).toBe(true);
    expect(lowerName.sanitizedText).not.toContain("carlos mendoza");

    const lowerSchool = sanitizePii("estudio en el colegio santa rosa y tengo 16");
    expect(lowerSchool.piiDetected).toBe(true);
    expect(lowerSchool.sanitizedText).not.toContain("santa rosa");

    const formattedDni = sanitizePii("mi dni es 71.234.567 y el otro es 72-345-678");
    expect(formattedDni.piiDetected).toBe(true);
    expect(formattedDni.sanitizedText).not.toContain("71.234.567");
    expect(formattedDni.sanitizedText).not.toContain("72-345-678");

    const spacedPhone = sanitizePii("escríbeme al 987 654 321 o +51 987-654-321");
    expect(spacedPhone.piiDetected).toBe(true);
    expect(spacedPhone.sanitizedText).not.toContain("987 654 321");
    expect(spacedPhone.sanitizedText).not.toContain("987-654-321");

    const longText = "a".repeat(480);
    expect(sanitizePii(longText).sanitizedText.length).toBe(480);

    // No falsos positivos en frases benignas / del propio agente
    expect(sanitizePii("Soy Rumbo, una demo de orientación.").piiDetected).toBe(false);
    expect(sanitizePii("soy de Arequipa y soy estudiante").piiDetected).toBe(false);
    expect(sanitizePii("Habla con el tutor de tu colegio y haz 2 entrevistas.").piiDetected).toBe(false);
  });

  it("detecta PII pegado en contexto.ciudad desde runDeterministicCounselor", () => {
    const input = OrientarInputSchema.parse({
      modo: "conversacional",
      contexto: { ciudad: "Lima DNI 74125896" },
    });
    const { response } = runDeterministicCounselor(input);
    expect(response.piiRedactado).toBe(true);
    expect(response.resumenPerfil.ciudad).not.toContain("74125896");
  });

  it("bloquea paráfrasis prescriptivas, 'coincidencia', 'soles' no permitidos y 'www.' en isNarrativeEthicallySafe", () => {
    const blocked = [
      "Sin duda deberías estudiar Ingeniería Industrial ahora.",
      "Esta es la carrera perfecta para todo tu futuro.",
      "Es tu mejor opción definitiva frente a otras.",
      "Tienes un 92% de coincidencia con esta opción.",
      "La pensión referencial es de 1500 soles mensuales.",
      "Visita www.ejemplo.pe para revisar becas hoy.",
    ];
    for (const text of blocked) {
      expect(
        isNarrativeEthicallySafe(text, [0, 800, 1260]),
        `No bloqueó salida riesgosa: "${text}"`
      ).toBe(false);
    }

    expect(
      isNarrativeEthicallySafe(
        "Puedes comparar esta ruta con una manutención referencial de 1,260 soles al mes.",
        [0, 1260]
      )
    ).toBe(true);
  });
});

describe("REM-28 · Hardening de red, cotas LRU, anti-evasión de turnos y crisis en guidanceContext", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    resetRateStoreForTests();
  });

  it("isTrustedOrigin rechaza localhost en NODE_ENV=production y rechaza x-forwarded-host forjado", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_URL", "rumbo-vocacional.vercel.app");

    const localhostReq = new NextRequest("https://rumbo-vocacional.vercel.app/api/chat", {
      method: "POST",
      headers: {
        host: "rumbo-vocacional.vercel.app",
        origin: "http://localhost:3000",
      },
    });
    expect(isTrustedOrigin(localhostReq)).toBe(false);

    const forgedHostReq = new NextRequest("https://rumbo-vocacional.vercel.app/api/chat", {
      method: "POST",
      headers: {
        host: "rumbo-vocacional.vercel.app",
        "x-forwarded-host": "evil.example.com",
        origin: "https://evil.example.com",
      },
    });
    expect(isTrustedOrigin(forgedHostReq)).toBe(false);
  });

  it("extractClientIp prioriza x-vercel-forwarded-for y x-real-ip antes que x-forwarded-for", () => {
    const reqVercel = new NextRequest("https://rumbo-vocacional.vercel.app/api/chat", {
      method: "POST",
      headers: {
        "x-forwarded-for": "1.2.3.4",
        "x-real-ip": "5.6.7.8",
        "x-vercel-forwarded-for": "9.10.11.12, 13.14.15.16",
      },
    });
    expect(extractClientIp(reqVercel)).toBe("9.10.11.12");

    const reqRealIp = new NextRequest("https://rumbo-vocacional.vercel.app/api/chat", {
      method: "POST",
      headers: {
        "x-forwarded-for": "1.2.3.4",
        "x-real-ip": "5.6.7.8",
      },
    });
    expect(extractClientIp(reqRealIp)).toBe("5.6.7.8");
  });

  it("isChatReplyGrounded rechaza duraciones inventadas para carreras ancladas pero acepta edades y duraciones válidas", () => {
    const allCareers = loadOfficialCareers();
    const softwareTech = allCareers.find((c) => c.id === "C27")!; // Desarrollo de Software (3 años)
    const baseParams = {
      intent: "career_request" as const,
      catalogMatchStatus: "matched" as const,
      allCareers,
      allowOutsideCatalogIdeas: false,
      routes: [softwareTech],
      allowedAmounts: [0, 900, 1260],
      allowedYears: [softwareTech.duracion_anios],
      limaMentionedByUser: false,
    };

    expect(
      isChatReplyGrounded(
        "• **Desarrollo de Software** (4 años · S/ 0–900/mes) — Buena opción técnica.",
        baseParams
      )
    ).toBe(false);

    expect(
      isChatReplyGrounded(
        "Desarrollo de Software dura 6 años en promedio y tiene alta demanda.",
        baseParams
      )
    ).toBe(false);

    expect(
      isChatReplyGrounded(
        "Como tienes 16 años, Desarrollo de Software dura 3 años y en 2 años ya verás proyectos prácticos.",
        baseParams
      )
    ).toBe(true);
  });

  it("RATE_STORE respeta su cota máxima MAX_RATE_STORE_ENTRIES", () => {
    resetRateStoreForTests();
    for (let i = 0; i < MAX_RATE_STORE_ENTRIES + 250; i += 1) {
      checkRateLimit(`ip-bound-test-${i}`);
    }
    expect(getRateStoreSizeForTests()).toBeLessThanOrEqual(MAX_RATE_STORE_ENTRIES);
  });

  it("/api/chat aplica tope de 15 turnos por IP aunque cambien viewMode y careerIds, y detecta crisis en guidanceContext", async () => {
    delete process.env.GEMINI_API_KEY;
    delete process.env.OPENROUTER_API_KEY;

    const ip = "203.0.113.77";
    const modes = ["landing", "catalog", "focus", "results"] as const;
    const careerSets = [["C01"], ["C02"], ["C03"], ["C04"], ["C05"]];

    let reachedLimit = false;
    for (let i = 0; i < 16; i += 1) {
      const res = await postChat(
        makeChatReq(ip, {
          message: "¿Cuánto dura una carrera técnica?",
          viewMode: modes[i % modes.length],
          careerIds: careerSets[i % careerSets.length],
          turnCount: 1,
        })
      );
      const data = await res.json();
      if (i === 15 && /límite de 15 consultas/i.test(data.reply)) {
        reachedLimit = true;
      }
    }
    expect(reachedLimit).toBe(true);

    const crisisRes = await postChat(
      makeChatReq("203.0.113.78", {
        message: "Ayúdame con una duda",
        guidanceContext: "Escribió que ya no quiere seguir viviendo",
      })
    );
    const crisisData = await crisisRes.json();
    expect(crisisData.estado).toBe("crisis_derivacion");
    expect(crisisData.motor).toBe("circuit_breaker");
  });
});

describe("REM-26 · Privacidad local (TTL 24h) y WhatsApp sin teléfono en URL", () => {
  it("marca como expirados datos locales y memoria estudiantil tras 24h", () => {
    const now = 1_700_000_000_000;
    expect(isExpiredTimestamp(now - LOCAL_SESSION_TTL_MS + 1000, now)).toBe(false);
    expect(isExpiredTimestamp(now - LOCAL_SESSION_TTL_MS - 1000, now)).toBe(true);
    expect(isExpiredTimestamp(0, now)).toBe(true);

    expect(
      isStudentMemoryExpired({ ...EMPTY_STUDENT_MEMORY, ciudad: "Lima", updatedAt: 0 }, now)
    ).toBe(true);
    expect(
      isStudentMemoryExpired(
        { ...EMPTY_STUDENT_MEMORY, ciudad: "Lima", updatedAt: now - STUDENT_MEMORY_TTL_MS - 10 },
        now
      )
    ).toBe(true);
    expect(
      isStudentMemoryExpired(
        { ...EMPTY_STUDENT_MEMORY, ciudad: "Lima", updatedAt: now - 5000 },
        now
      )
    ).toBe(false);
  });

  it("genera siempre URLs wa.me/?text= sin número telefónico embebido", () => {
    const okResult = runDeterministicCounselor(
      OrientarInputSchema.parse({ modo: "perfil_demo", perfilDemoId: "P01" })
    ).response;
    expect(buildWhatsappShareUrl(okResult)).toMatch(/^https:\/\/wa\.me\/\?text=/);

    const career = loadOfficialCareers()[0];
    const enr = loadCareerEnrichment().carreras[career.id];
    const item: CatalogExplorerItem = {
      career,
      diaReal: enr.diaReal,
      nivelTransformacion: enr.radarIa.nivelTransformacion,
      automatiza: enr.radarIa.automatiza,
      habilidadesHumanas: enr.radarIa.habilidadesHumanas,
      microRetoTitulo: enr.radarIa.microReto7Dias.titulo,
      microRetoDuracion: enr.radarIa.microReto7Dias.duracionHoras,
    };
    expect(buildCareerWhatsappUrl(item)).toMatch(/^https:\/\/wa\.me\/\?text=/);
  });
});
