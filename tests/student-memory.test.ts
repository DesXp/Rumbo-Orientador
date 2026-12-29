import { describe, expect, it } from "vitest";
import {
  buildDeterministicChatReply,
  buildGroundedChatPrompts,
  classifyChatTurnIntent,
  isOutsideVocationalScope,
  isQuestionAboutPreviousRoutes,
  selectRelevantCatalogCareers,
} from "@/lib/chat-grounding";
import {
  loadCareerEnrichment,
  loadOfficialCareerMap,
  loadOfficialCareers,
} from "@/lib/data-loader";
import {
  buildChatQuickRouteSummary,
  formatMissingFieldsGuide,
} from "@/lib/chat-quick-route";
import { OrientarInputSchema } from "@/lib/schemas";
import {
  buildStudentMemorySummary,
  EMPTY_STUDENT_MEMORY,
  extractSafeFreeTokens,
  extractStudentSignalsFromText,
  getStudentMemoryChips,
  mergeStudentMemory,
  removeStudentMemoryChip,
} from "@/lib/student-memory";

describe("student-memory (cero suposiciones + memoria compartida Zero-PII)", () => {
  it("no extrae ni asume ciudad, presupuesto ni intereses cuando el estudiante solo saluda ('hola')", () => {
    const signals = extractStudentSignalsFromText("hola");
    expect(signals).toEqual({});

    const merged = mergeStudentMemory(EMPTY_STUDENT_MEMORY, signals);
    expect(merged.ciudad).toBeUndefined();
    expect(merged.presupuestoMensual).toBeUndefined();
    expect(merged.interesesIds).toEqual([]);
    expect(getStudentMemoryChips(merged)).toEqual([]);
    expect(buildStudentMemorySummary(merged)).toBe("");
  });

  it("extrae señales explícitas reales (ciudad, presupuesto, intereses, habilidades, familia) sin filtrar PII", () => {
    const signals = extractStudentSignalsFromText(
      "Hola, soy de Arequipa, mi DNI es 71234567, podemos pagar hasta S/ 450 y me gusta programar apps y resolver problemas pero mis papás quieren otra cosa"
    );

    expect(signals.ciudad).toBe("Arequipa");
    expect(signals.presupuestoMensual).toBe(450);
    expect(signals.interesesIds).toContain("technology");
    expect(signals.fortalezasIds).toContain("problem_solving");
    expect(signals.presionFamiliar).toBe(true);

    const merged = mergeStudentMemory(EMPTY_STUDENT_MEMORY, signals);
    const summary = buildStudentMemorySummary(merged);
    expect(summary).toContain("Arequipa");
    expect(summary).toContain("S/ 450");
    expect(summary).not.toContain("71234567");
    expect(merged.notasLibres.join(" ")).not.toContain("71234567");
  });

  it("detecta presupuesto S/ 0 cuando el estudiante menciona opción pública o gratuita", () => {
    const signals = extractStudentSignalsFromText(
      "Busco una carrera técnica gratis en Cusco"
    );
    expect(signals.ciudad).toBe("Cusco");
    expect(signals.presupuestoMensual).toBe(0);
    expect(signals.preferenciaModalidad).toBe("tecnica");
  });

  it("permite al estudiante eliminar chips individuales de su historial local", () => {
    let mem = mergeStudentMemory(
      EMPTY_STUDENT_MEMORY,
      extractStudentSignalsFromText("Soy de Piura, hasta S/ 600, me interesa diseño")
    );
    expect(mem.ciudad).toBe("Piura");
    expect(mem.presupuestoMensual).toBe(600);

    mem = removeStudentMemoryChip(mem, "ciudad", "Piura");
    expect(mem.ciudad).toBeUndefined();

    mem = removeStudentMemoryChip(mem, "presupuesto", "600");
    expect(mem.presupuestoMensual).toBeUndefined();

    expect(mem.interesesIds).toContain("creative_expression");
  });

  it("chat-grounding nunca asume Lima ni S/ 800 cuando el estudiante solo dice 'hola'", () => {
    const careers = loadOfficialCareers();
    const enrichment = loadCareerEnrichment();
    const routes = selectRelevantCatalogCareers("hola", careers);

    const { systemPrompt, userPrompt } = buildGroundedChatPrompts({
      sanitizedQuestion: "hola",
      viewMode: "focus",
      guidanceContext: "Paso 1/6 (Punto de partida). Aún sin respuestas confirmadas.",
      studentMemorySummary: "",
      history: [],
      routes,
      enrichmentMap: enrichment.carreras,
      ejesEtiquetas: [],
      routeReasons: [],
    });

    expect(systemPrompt).toContain("PROHIBIDO ASUMIR DATOS NO CONFIRMADOS");
    expect(userPrompt).toContain("ninguno todavía");
    expect(userPrompt).not.toContain("ciudad Lima");
    expect(userPrompt).not.toContain("S/ 800/mes");

    const reply = buildDeterministicChatReply({
      question: "hola",
      viewMode: "focus",
      selectedRoutes: routes,
      ejesEtiquetas: [],
      routeReasons: [],
      studentMemorySummary: "",
      sources: new Set(),
      steps: [],
    });

    expect(reply).not.toMatch(/\bLima\b/i);
    expect(reply).not.toContain("800");
  });

  it("chat-grounding prioriza carreras exploradas en la web (#evidencia / Catálogo)", () => {
    const careers = loadOfficialCareers();
    const careerMap = loadOfficialCareerMap();
    const routes = selectRelevantCatalogCareers("¿cuánto dura esa carrera?", careers, {
      exploredCareerIds: ["C27"],
      studentMemorySummary: "Carreras revisadas en la web: Desarrollo de Software",
      careerMap,
    });
    expect(routes[0]?.id).toBe("C27");
  });

  it("un gusto compartido abre conversación sin convertirlo en pedido de carreras", () => {
    expect(classifyChatTurnIntent("me gusta el arte", ["Desarrollo de Software"])).toBe(
      "interest_share"
    );
    expect(classifyChatTurnIntent("dije arte", ["Desarrollo de Software"])).toBe(
      "interest_share"
    );

    const steps: { label: string; detail: string; status: "done" | "shield" }[] = [];
    const reply = buildDeterministicChatReply({
      question: "me gusta el arte",
      intent: "interest_share",
      viewMode: "results",
      selectedRoutes: [],
      ejesEtiquetas: ["Diseño, arte y expresión"],
      routeReasons: [],
      studentMemorySummary: "Intereses expresados: Diseño, arte y expresión",
      sources: new Set(),
      steps,
    });

    expect(reply).toMatch(/qué disfrutas más del arte/i);
    expect(reply).not.toMatch(/Desarrollo de Software|Ingeniería de Sistemas|Soporte de Tecnologías/i);
    expect(steps[0]?.label).toBe("Seguimiento del interés");
  });

  it("el prompt explica el seguimiento natural y el límite de la demo", () => {
    const enrichment = loadCareerEnrichment();
    const { systemPrompt, userPrompt } = buildGroundedChatPrompts({
      sanitizedQuestion: "me gusta el arte",
      intent: "interest_share",
      activeInterestLabels: ["Diseño, arte y expresión"],
      catalogMatchStatus: "not_searched",
      viewMode: "results",
      guidanceContext: "",
      studentMemorySummary: "Intereses expresados: Diseño, arte y expresión",
      history: [],
      routes: [],
      enrichmentMap: enrichment.carreras,
      ejesEtiquetas: ["Diseño, arte y expresión"],
      routeReasons: [],
    });

    expect(systemPrompt).toContain("No conviertas cada comentario en una solicitud de carreras");
    expect(systemPrompt).toContain("información a plenitud");
    expect(systemPrompt).toContain("próximas actualizaciones");
    expect(userPrompt).toContain("no pidió carreras");
    expect(userPrompt).not.toContain("Desarrollo de Software");
  });

  it("no rellena una búsqueda vocacional sin coincidencias con carreras predeterminadas", () => {
    const careers = loadOfficialCareers();
    const healthCareers = careers.filter((career) => career.area === "Salud");
    const routes = selectRelevantCatalogCareers("¿Qué carreras hay de arte?", healthCareers);
    expect(routes).toEqual([]);
    expect(selectRelevantCatalogCareers("hola", careers)).toEqual([]);
  });

  it("clasifica consultas ajenas como límite de demo y mantiene respuestas a seguimientos cortos", () => {
    expect(isOutsideVocationalScope("cuéntame un chiste")).toBe(true);
    expect(isOutsideVocationalScope("me gusta el arte")).toBe(false);
    expect(
      isOutsideVocationalScope("dibujar", [
        { role: "agent", text: "¿Qué tipo de arte disfrutas más?" },
      ])
    ).toBe(false);
    expect(isQuestionAboutPreviousRoutes("¿Por qué me recomendaste esa carrera?")).toBe(
      true
    );
  });

  it("detecta presupuesto 0 aunque el estudiante escriba solo '0', 'presupuesto 0' o '0 soles', sin confundir edad", () => {
    expect(extractStudentSignalsFromText("0").presupuestoMensual).toBe(0);
    expect(extractStudentSignalsFromText("0").preferenciaModalidad).toBe("publica");
    expect(extractStudentSignalsFromText("mi presupuesto es 0").presupuestoMensual).toBe(0);
    expect(extractStudentSignalsFromText("tengo 0 soles").presupuestoMensual).toBe(0);
    expect(extractStudentSignalsFromText("no tengo plata").presupuestoMensual).toBe(0);
    expect(extractStudentSignalsFromText("tengo 16 años y estoy en 5to").presupuestoMensual).toBeUndefined();
  });

  it("extractSafeFreeTokens divide mensajes largos de chat sin exceder 60 caracteres y pasa OrientarInputSchema", () => {
    const longStarterPrompt =
      "Quiero estudiar con opción pública S/ 0 o trabajar pronto desde mi región sin endeudar a mi familia";
    const tokens = extractSafeFreeTokens(longStarterPrompt, {
      minLen: 4,
      maxLen: 60,
      maxItems: 8,
    });

    expect(tokens.length).toBeGreaterThanOrEqual(2);
    for (const token of tokens) {
      expect(token.length).toBeLessThanOrEqual(60);
    }

    const parsed = OrientarInputSchema.safeParse({
      modo: "conversacional",
      turno1Triaje: "comparar",
      horizonte2Anios: longStarterPrompt.slice(0, 260),
      interesesLibres: tokens,
      fortalezasLibres: [],
      notas: {},
      contexto: {
        ciudad: "Lima",
        presupuestoMensual: 0,
        preferencia: "opción pública (S/ 0) o con beca",
        preocupacion: "costos y presupuesto familiar",
        presionFamiliar: false,
      },
    });
    expect(parsed.success).toBe(true);
  });

  it("chat-grounding adapta el contexto a audiencia familia y entrega señales verificadas Perú 2030", () => {
    const careers = loadOfficialCareers();
    const enrichment = loadCareerEnrichment();
    const routes = selectRelevantCatalogCareers("tecnología software", careers);

    const { systemPrompt, userPrompt } = buildGroundedChatPrompts({
      sanitizedQuestion: "¿Cómo cambia el mercado laboral al 2030?",
      viewMode: "landing",
      audience: "familia",
      guidanceContext: "",
      studentMemorySummary: "",
      history: [],
      routes,
      enrichmentMap: enrichment.carreras,
      ejesEtiquetas: [],
      routeReasons: [],
    });

    expect(systemPrompt).toContain("padre, madre o tutor");
    expect(userPrompt).toContain("Contexto oficial verificado");
    expect(userPrompt).toContain("Independencia:");
    expect(userPrompt).toContain("Exterior:");

    const sources = new Set<string>();
    const steps: { label: string; detail: string; status: "done" | "shield" }[] = [];
    const reply2030 = buildDeterministicChatReply({
      question: "¿Cómo cambia el mercado al 2030 con la IA?",
      viewMode: "landing",
      audience: "familia",
      selectedRoutes: routes,
      ejesEtiquetas: [],
      routeReasons: [],
      studentMemorySummary: "",
      sources,
      steps,
    });
    expect(reply2030).toContain("2030");
    expect(reply2030).toMatch(/licenciamiento en MINEDU o SUNEDU/i);
    expect(reply2030).toContain("no predicción local");
    expect(Array.from(sources).join(" ")).toContain("WEF");

    const replyFamilyGreeting = buildDeterministicChatReply({
      question: "hola",
      viewMode: "landing",
      audience: "familia",
      selectedRoutes: routes,
      ejesEtiquetas: [],
      routeReasons: [],
      studentMemorySummary: "",
      sources: new Set(),
      steps: [],
    });
    expect(replyFamilyGreeting).toContain("familias en Perú");
    expect(replyFamilyGreeting).toContain("2030");
  });

  it("buildChatQuickRouteSummary detecta datos faltantes cuando solo hay Pública S/ 0 sin nada más y siempre entrega payload Zod válido", () => {
    // Caso exacto: solo Pública S/ 0 sin intereses ni ciudad
    const onlyBudget = buildChatQuickRouteSummary([], {
      ...EMPTY_STUDENT_MEMORY,
      presupuestoMensual: 0,
      updatedAt: 1,
    });
    expect(onlyBudget).not.toBeNull();
    expect(onlyBudget?.missingFields).toEqual(["interes", "ciudad"]);
    expect(formatMissingFieldsGuide(onlyBudget?.missingFields ?? [])).toContain(
      "1 tema de interés"
    );
    expect(OrientarInputSchema.safeParse(onlyBudget?.payload).success).toBe(true);

    // Caso captura del usuario: fortaleza + carrera vista, pero sin presupuesto ni ciudad (y no revive chips borrados)
    const partialWithOldMsg = buildChatQuickRouteSummary(
      ["Quiero estudiar con opción pública S/ 0 o trabajar pronto desde mi región"],
      {
        ...EMPTY_STUDENT_MEMORY,
        fortalezasIds: ["problem_solving"],
        carrerasExploradas: [{ id: "C02", nombre: "Ciencia de Datos", area: "Tecnología" }],
        updatedAt: 1,
      }
    );
    expect(partialWithOldMsg).not.toBeNull();
    expect(partialWithOldMsg?.confirmedBudget).toBeUndefined();
    expect(partialWithOldMsg?.missingFields).toEqual(["presupuesto", "ciudad"]);
    expect(OrientarInputSchema.safeParse(partialWithOldMsg?.payload).success).toBe(true);

    // Caso completo: interés + presupuesto + ciudad -> 0 faltantes y 100% válido
    const complete = buildChatQuickRouteSummary(
      ["Quiero estudiar con opción pública S/ 0 o trabajar pronto desde mi región"],
      {
        ...EMPTY_STUDENT_MEMORY,
        interesesIds: ["technology"],
        presupuestoMensual: 0,
        ciudad: "Lima",
        updatedAt: 1,
      }
    );
    expect(complete?.missingFields).toEqual([]);
    expect(OrientarInputSchema.safeParse(complete?.payload).success).toBe(true);
  });

  it("REM-05 / REM-06 / REM-07: parser de miles, alcance Turno 1, preguntas de software y búsqueda exacta", async () => {
    const { getChatScopeRefusal } = await import("@/lib/security");
    const careers = loadOfficialCareers();

    // REM-07: separadores de miles y negaciones
    expect(extractStudentSignalsFromText("Mi presupuesto es S/ 1,200").presupuestoMensual).toBe(1200);
    expect(extractStudentSignalsFromText("Podemos pagar S/ 1.500").presupuestoMensual).toBe(1500);
    expect(extractStudentSignalsFromText("Tengo 1,500 soles").presupuestoMensual).toBe(1500);
    expect(extractStudentSignalsFromText("No puedo pagar 2000 soles").presupuestoMensual).not.toBe(0);

    // REM-07: quick-route no fabrica worst ni presupuesto 0 ni ciudad "Perú (por definir)"
    const quick = buildChatQuickRouteSummary(["Me gusta programar software"]);
    expect(quick?.payload.sjt1).toBeUndefined();
    expect(quick?.payload.sjt2).toBeUndefined();
    expect(quick?.confirmedBudget).toBeUndefined();
    expect(quick?.payload.contexto.presupuestoMensual).toBe(800);
    expect(quick?.payload.contexto.ciudad).toBe("Por definir");

    // REM-05: consultas legítimas en Turno 1 no se bloquean
    expect(
      isOutsideVocationalScope("Mi papá quiere que sea médico pero me da miedo decepcionarlo")
    ).toBe(false);
    expect(isOutsideVocationalScope("¿Cómo hablo con mi mamá sobre mi futuro?")).toBe(false);
    expect(isOutsideVocationalScope("Me gusta la psicología pero tengo dudas?")).toBe(false);
    expect(isOutsideVocationalScope("No me alcanza el tiempo para elegir")).toBe(false);
    expect(isOutsideVocationalScope("Me preocupa mi elección")).toBe(false);

    // REM-05: preguntas vocacionales sobre software pasan; pedidos de escribir código se bloquean
    expect(
      getChatScopeRefusal("¿En Ingeniería de Software se escribe código en Python todo el día?")
    ).toBeNull();
    expect(
      getChatScopeRefusal("Escribe un script en Python para ordenar una lista")
    ).toBe("out_of_scope");

    // REM-06: búsqueda sin falsos positivos por substring o stopwords
    expect(selectRelevantCatalogCareers("¿Qué carreras hay de astronomía espacial?", careers)).toEqual([]);
    expect(selectRelevantCatalogCareers("¿Qué carrera de aviación comercial tienen?", careers)).toEqual([]);
  });

  it("chat-grounding inyecta ecosistema verificado de Perú (CONIDA/IGP) y guía familiar (SISFOH/EESP)", () => {
    const enrichment = loadCareerEnrichment();

    const spacePrompts = buildGroundedChatPrompts({
      sanitizedQuestion: "Me gusta el espacio y los satélites",
      intent: "interest_share",
      activeInterestLabels: [],
      catalogMatchStatus: "not_searched",
      viewMode: "catalog",
      audience: "estudiante",
      guidanceContext: "",
      studentMemorySummary: "",
      history: [],
      routes: [],
      enrichmentMap: enrichment.carreras,
      ejesEtiquetas: [],
      routeReasons: [],
    });
    expect(spacePrompts.userPrompt).toContain("CONIDA");
    expect(spacePrompts.userPrompt).toContain("IGP");

    const familySteps: { label: string; detail: string; status: "done" | "shield" }[] = [];
    const familySources = new Set<string>();
    const sisfohReply = buildDeterministicChatReply({
      question: "¿Qué trámites previos de SISFOH debo adelantar en 4to?",
      viewMode: "landing",
      audience: "familia",
      selectedRoutes: [],
      ejesEtiquetas: [],
      routeReasons: [],
      studentMemorySummary: "",
      sources: familySources,
      steps: familySteps,
    });
    expect(sisfohReply).toContain("SISFOH");
    expect(sisfohReply).toContain("Beca 18");
  });

  it("isChatReplyGrounded acepta menciones institucionales (EESP) y tendencias WEF (ciberseguridad), pero bloquea carreras o montos inventados", async () => {
    const { isChatReplyGrounded } = await import("@/lib/chat-llm");
    const careers = loadOfficialCareers();
    const systems = careers.filter((c) => c.id === "C01");

    // 1. EESP con "Educación Superior Pedagógica" capitalizado no debe rechazarse falsamente
    expect(
      isChatReplyGrounded(
        "Las Escuelas de Educación Superior Pedagógica (EESP) licenciadas por MINEDU forman docentes en 5 años y otorgan grado de bachiller.",
        {
          intent: "career_request",
          catalogMatchStatus: "matched",
          allCareers: careers,
          allowOutsideCatalogIdeas: false,
          routes: systems,
          allowedAmounts: [0, 1130, 1260],
          allowedYears: [5],
          limaMentionedByUser: false,
        }
      )
    ).toBe(true);

    // 2. Tendencia WEF 2025 en minúsculas ("datos y ciberseguridad") no debe rechazarse falsamente
    expect(
      isChatReplyGrounded(
        "Con Ingeniería de Sistemas (5 años) entras a un campo donde crecen habilidades en datos y ciberseguridad a nivel global.",
        {
          intent: "career_request",
          catalogMatchStatus: "matched",
          allCareers: careers,
          allowOutsideCatalogIdeas: false,
          routes: systems,
          allowedAmounts: [0, 1130, 1260, 4500],
          allowedYears: [5],
          limaMentionedByUser: false,
        }
      )
    ).toBe(true);

    // 3. Una recomendación no anclada de otra carrera del catálogo SÍ debe seguir bloqueada
    expect(
      isChatReplyGrounded(
        "También te recomiendo estudiar Medicina Humana porque tiene mucha demanda.",
        {
          intent: "career_request",
          catalogMatchStatus: "matched",
          allCareers: careers,
          allowOutsideCatalogIdeas: false,
          routes: systems,
          allowedAmounts: [0, 1130, 1260],
          allowedYears: [5],
          limaMentionedByUser: false,
        }
      )
    ).toBe(false);

    // 4. Monto inventado S/ 9,999 sigue bloqueado
    expect(
      isChatReplyGrounded(
        "Ingeniería de Sistemas cuesta S/ 9,999 al mes en promedio.",
        {
          intent: "career_request",
          catalogMatchStatus: "matched",
          allCareers: careers,
          allowOutsideCatalogIdeas: false,
          routes: systems,
          allowedAmounts: [0, 1130, 1260, 4500],
          allowedYears: [5],
          limaMentionedByUser: false,
        }
      )
    ).toBe(false);
  });
});
