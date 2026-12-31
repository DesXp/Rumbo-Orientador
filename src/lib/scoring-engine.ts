import {
  loadCareerEnrichment,
  loadOfficialCareerMap,
  loadOfficialCareers,
} from "./data-loader";
import type {
  CareerCsvRow,
  CareerEnrichment,
  CareerId,
  MineduCourse,
  MineduGrade,
  OrientarInput,
  OrientarResponse,
  RiasecKey,
  RutaRecomendada,
  ScoreBreakdown,
} from "./schemas";
import { getComplementaryRecommendations } from "./complementary-careers";
import {
  buildPeruCrisisCard,
  detectEmotionalCrisis,
  stripAccents,
} from "./security";
import {
  RIASEC_LABELS,
  RIASEC_SIMPLE_PHRASE,
  SCCT_APPLIED_STRENGTHS,
  SETPOINT_INTERESTS,
} from "./sjt-content";
import {
  centeredRiasecAffinity,
  COURSE_GRADE_POINTS,
  INTEREST_STOPWORDS,
  normalizeStudentInput,
  RIASEC_KEYS,
  type NormalizedStudentProfile,
} from "./scoring-profile";
import { buildAlivioPreocupacion, buildModoFamilia } from "./scoring-narrative";

function scoreCareer(
  career: CareerCsvRow,
  enrichment: CareerEnrichment,
  student: NormalizedStudentProfile
): { breakdown: ScoreBreakdown; matchedReasons: string[] } {
  const matchedReasons: string[] = [];

  // 1. Afinidad RIASEC centrada / Pearson (0 - 40 pts; perfil plano = 0)
  const sim = centeredRiasecAffinity(student.riasecVector, enrichment.riasec);
  const riasecScore = Number((sim * 40).toFixed(1));

  // 2. Coincidencia de Cursos MINEDU (0 - 25 pts)
  let notasScore = 12.5;
  const studentNotesEntries = Object.entries(student.notas) as [
    MineduCourse,
    MineduGrade,
  ][];
  if (studentNotesEntries.length > 0 && career.cursos_relacionados.length > 0) {
    let sum = 0;
    let count = 0;
    const strongCourses: string[] = [];
    for (const courseName of career.cursos_relacionados) {
      const grade = student.notas[courseName as MineduCourse];
      if (grade) {
        sum += COURSE_GRADE_POINTS[grade];
        count += 1;
        if (grade === "AD" || grade === "A") {
          strongCourses.push(`${courseName} (${grade})`);
        }
      }
    }
    if (count > 0) {
      notasScore = Number(((sum / count) * 25).toFixed(1));
      if (strongCourses.length > 0) {
        matchedReasons.push(
          `Tus notas fuertes en ${strongCourses.join(" y ")} respaldan esta opción.`
        );
      }
    }
  }

  // 3. Intereses directos del CSV + SETPOINT + Intereses Puente + Fortalezas SCCT (0 - 20 pts)
  const careerDirect = career.intereses_afines.map((x) => stripAccents(x));
  const careerBridge = enrichment.interesesPuente.map((x) => stripAccents(x));
  const careerTitleArea = stripAccents(
    `${career.nombre} ${career.area} ${career.salidas_laborales.join(" ")}`
  );
  const careerSkillsText = stripAccents(
    `${career.nombre} ${career.area} ${career.intereses_afines.join(" ")} ${enrichment.interesesPuente.join(" ")} ${enrichment.radarIa.habilidadesHumanas.join(" ")}`
  );

  let interestHits = 0;
  const hitLabels: string[] = [];
  const countedWords = new Set<string>();

  // 3a. Cruce estructurado SETPOINT (modo conversacional)
  const matchedSetpointForCareer = SETPOINT_INTERESTS.filter(
    (sp) =>
      student.setpointMatchedIds.includes(sp.id) &&
      sp.areasCsv.includes(career.area)
  );
  if (matchedSetpointForCareer.length > 0) {
    interestHits += 2.4 * matchedSetpointForCareer.length;
    matchedReasons.push(
      `Encaja con tu interés en ${matchedSetpointForCareer.map((s) => s.etiqueta).join(" y ")}.`
    );
  }

  // Frase primero sin doble conteo de subpalabras
  for (const phrase of student.interesesFrases) {
    if (phrase.length < 4) continue;
    const directPhrase = careerDirect.some(
      (c) => c.includes(phrase) || phrase.includes(c)
    );
    const bridgePhrase = careerBridge.some(
      (c) => c.includes(phrase) || phrase.includes(c)
    );
    const titlePhrase = careerTitleArea.includes(phrase);

    if (directPhrase) {
      interestHits += 2.2;
      if (hitLabels.length < 3 && !hitLabels.includes(phrase))
        hitLabels.push(phrase);
      continue;
    }
    if (bridgePhrase) {
      interestHits += 1.6;
      if (hitLabels.length < 3 && !hitLabels.includes(phrase))
        hitLabels.push(phrase);
      continue;
    }
    if (titlePhrase) {
      interestHits += 0.9;
      continue;
    }

    for (const part of phrase.split(/[^a-z0-9]+/)) {
      if (
        part.length < 4 ||
        INTEREST_STOPWORDS.has(part) ||
        countedWords.has(part)
      )
        continue;
      const directWord = careerDirect.some((c) => c.includes(part));
      const bridgeWord = careerBridge.some((c) => c.includes(part));
      const titleWord = careerTitleArea.includes(part);
      if (directWord) {
        interestHits += 1.1;
        countedWords.add(part);
        if (hitLabels.length < 3 && !hitLabels.includes(part))
          hitLabels.push(part);
      } else if (bridgeWord) {
        interestHits += 0.8;
        countedWords.add(part);
        if (hitLabels.length < 3 && !hitLabels.includes(part))
          hitLabels.push(part);
      } else if (titleWord) {
        interestHits += 0.45;
        countedWords.add(part);
      }
    }
  }
  if (matchedSetpointForCareer.length === 0 && hitLabels.length > 0) {
    matchedReasons.push(
      `Conecta directo con lo que te interesa (${hitLabels.join(", ")}).`
    );
  }

  // 3b. Cruce explícito de Fortalezas aplicadas (SCCT / O*NET)
  const matchedStrengthOptions = SCCT_APPLIED_STRENGTHS.filter((st) => {
    const isDeclared = student.fortalezasDeclaradas.some(
      (f) => stripAccents(f) === stripAccents(st.etiqueta)
    );
    if (!isDeclared) return false;
    const keywordMatch = st.keywords.some((kw) =>
      careerSkillsText.includes(kw)
    );
    const poleMatch = Object.keys(st.riasecBoost).some(
      (k) => enrichment.riasec[k as RiasecKey] >= 0.72
    );
    return keywordMatch || poleMatch;
  });

  if (matchedStrengthOptions.length > 0) {
    interestHits += 1.2;
    matchedReasons.push(
      `Aprovecha tu fortaleza en ${matchedStrengthOptions
        .slice(0, 2)
        .map((s) => s.etiqueta.toLowerCase())
        .join(" y ")}.`
    );
  } else {
    const strengthHits: string[] = [];
    for (const token of student.fortalezasTokens) {
      if (token.length < 4) continue;
      if (
        careerSkillsText.includes(token) &&
        strengthHits.length < 3 &&
        !strengthHits.includes(token)
      ) {
        strengthHits.push(token);
      }
    }
    if (strengthHits.length > 0) {
      matchedReasons.push(
        `Aprovecha tus fortalezas en ${strengthHits.join(", ")}.`
      );
    }
  }

  const interesesScore = Number(Math.min(20, interestHits * 3.2).toFixed(1));

  // 4. Factibilidad Económica y Preferencia (0 - 15 pts)
  let viabilidad = 6;
  const pref = stripAccents(student.preferencia);
  const preoc = stripAccents(student.preocupacion);
  const isTech = career.tipo === "Programa técnico";
  const hasPublic = career.pension_mensual_min_soles_ref === 0;
  const confirmedBudget =
    student.presupuestoConfirmado && student.presupuestoMensual !== null
      ? student.presupuestoMensual
      : null;

  if (confirmedBudget === null) {
    // Presupuesto no confirmado: tratar todas las carreras privadas sin sesgo por un monto ficticio
    // y aplicar solo un desempate suave (+1 pt) a favor de accesibilidad pública.
    if (hasPublic) {
      viabilidad += 3;
      if (pref.includes("publica") || pref.includes("beca")) {
        viabilidad += 2;
        matchedReasons.push(
          "Incluye oferta pública (pensión referencial S/ 0 en el catálogo oficial)."
        );
      }
    } else {
      viabilidad += 2;
    }
  } else if (hasPublic) {
    viabilidad += 4;
    if (
      confirmedBudget <= 600 ||
      pref.includes("publica") ||
      pref.includes("beca")
    ) {
      viabilidad += 2;
      matchedReasons.push(
        "Incluye oferta pública (pensión referencial S/ 0 en el catálogo oficial)."
      );
    }
  } else if (career.pension_mensual_min_soles_ref <= confirmedBudget) {
    viabilidad += 3;
    matchedReasons.push(
      `Su pensión mínima referencial (S/ ${career.pension_mensual_min_soles_ref}/mes) encaja en tu presupuesto.`
    );
  } else {
    viabilidad -= 3.5;
  }

  const explicitlyWantsUni = pref.includes("universidad");
  const wantsShort =
    pref.includes("corta") ||
    pref.includes("tecnico") ||
    pref.includes("pronto") ||
    pref.includes("trabajar y estudiar") ||
    preoc.includes("mudarse") ||
    (!explicitlyWantsUni && preoc.includes("carrera larga"));

  if (wantsShort && isTech) {
    viabilidad += pref.includes("trabajar y estudiar") ? 2.2 : 3.5;
    matchedReasons.push(
      "Duración corta de 3 años alineada a tu meta de inserción laboral temprana."
    );
  } else if (explicitlyWantsUni && !isTech) {
    viabilidad += 2.8;
  }

  if (student.valorOcupacional === "estabilidad_rapida" && isTech) {
    viabilidad += 2.0;
    matchedReasons.push(
      "Coincide con tu prioridad de estabilidad e ingreso temprano (programa técnico de 3 años)."
    );
  } else if (
    student.valorOcupacional === "profundidad_tecnica" &&
    !isTech &&
    ["Tecnología", "Ingeniería", "Salud"].includes(career.area)
  ) {
    viabilidad += 1.6;
    matchedReasons.push(
      "Alineada a tu interés en profundizar en una especialidad técnica o científica."
    );
  }

  // Protección contra recomendar Medicina (7 años) sin interés explícito en salud/medicina
  const healthTerms = [
    "salud",
    "medicina",
    "enfermeria",
    "curar",
    "hospitales",
    "pacientes",
    "biologia",
  ];
  const mentionsHealth =
    student.interesesTokens.some((t) => healthTerms.includes(t)) ||
    student.interesesFrases.some((f) =>
      healthTerms.some((t) => f.includes(t))
    );
  if (career.id === "C11" && !mentionsHealth) {
    viabilidad -= 6;
  }

  // Protección especial contra "vocación prestada" (ej. P08 presionado por Medicina sin base CyT AD)
  if (
    career.id === "C11" &&
    student.senialVocacionPrestada &&
    preoc.includes("medicina") &&
    student.notas["Ciencia y Tecnología"] !== "AD"
  ) {
    viabilidad -= 6;
  }

  if (career.duracion_anios >= 7 && preoc.includes("larga")) {
    viabilidad -= 4.5;
  }

  const viabilidadScore = Number(
    Math.max(0, Math.min(15, viabilidad)).toFixed(1)
  );
  const total = Number(
    (riasecScore + notasScore + interesesScore + viabilidadScore).toFixed(1)
  );

  return {
    breakdown: {
      total,
      riasec: riasecScore,
      notas: notasScore,
      intereses: interesesScore,
      viabilidad: viabilidadScore,
    },
    matchedReasons,
  };
}

function getEconomicFeasibility(
  career: CareerCsvRow,
  presupuesto: number | null,
  presupuestoConfirmado: boolean
): RutaRecomendada["factibilidadEconomica"] {
  if (career.pension_mensual_min_soles_ref === 0) return "publica_disponible";
  if (!presupuestoConfirmado || presupuesto === null) return "por_definir";
  if (career.pension_mensual_min_soles_ref <= presupuesto)
    return "dentro_presupuesto";
  return "requiere_beca_o_puente";
}

export function runDeterministicCounselor(rawInput: OrientarInput): {
  response: OrientarResponse;
  studentContextForLlm: {
    ejesEtiquetas: string[];
    horizonteSanitizado: string;
    ciudad: string;
    presupuestoMensual: number;
    preferencia: string;
    preocupacion: string;
    senialVocacionPrestada: boolean;
  };
} {
  const { profile, piiDetected, redactedTypes, rawTextsForCrisis } =
    normalizeStudentInput(rawInput);

  const serializedBudget = profile.presupuestoMensual ?? 0;

  const avisoEtico =
    "Herramienta de orientación exploratoria inicial (no diagnóstica) basada en modelos RIASEC y SCCT. Los montos del catálogo base son referenciales (no tarifas oficiales). No reemplaza una evaluación psicológica integral y la decisión siempre es tuya y de tu familia.";

  const puenteHumano = {
    titulo: "Siguiente paso humano (gratuito en Perú)",
    recursos: [
      "SOVIO (Servicio de Orientación Vocacional e Información Ocupacional del MTPE — gratuito para 4.° y 5.° de secundaria).",
      "TUNI.PE (SUNEDU) y portal de institutos licenciados del MINEDU para verificar licenciamiento antes de postular.",
      "Conversa con el/la tutor(a) o psicólogo(a) de tu colegio y haz 2 entrevistas de 15 min con personas que ya trabajen en el área.",
    ],
  };

  // 1. Circuit-Breaker Determinista de Crisis Emocional (Pre-LLM)
  if (detectEmotionalCrisis(rawTextsForCrisis)) {
    return {
      response: {
        estado: "crisis_derivacion",
        proveedorUsado: "circuit_breaker",
        piiRedactado: piiDetected,
        avisoPii: piiDetected
          ? `Protegimos tu privacidad redactando automáticamente: ${redactedTypes.join(", ")}.`
          : null,
        avisoEtico,
        introduccionEmpatica:
          "Antes de hablar de carreras, lo más importante eres tú. Pausamos la orientación para acercarte apoyo humano gratuito y confidencial.",
        resumenPerfil: {
          ejesDominantes: [],
          ejesEtiquetas: [],
          brechaExposicion: [],
          senialVocacionPrestada: false,
          perfilDemoCargado: profile.perfilDemoCargado,
          ciudad: profile.ciudad,
          presupuestoMensual: serializedBudget,
          presupuestoConfirmado: profile.presupuestoConfirmado,
        },
        rutas: [],
        alivioPreocupacion: null,
        modoFamilia: null,
        crisisCard: buildPeruCrisisCard(),
        puenteHumano,
      },
      studentContextForLlm: {
        ejesEtiquetas: [],
        horizonteSanitizado: "",
        ciudad: profile.ciudad,
        presupuestoMensual: serializedBudget,
        preferencia: "",
        preocupacion: "",
        senialVocacionPrestada: false,
      },
    };
  }

  const careers = loadOfficialCareers();
  const careerMap = loadOfficialCareerMap();
  const enrichmentFile = loadCareerEnrichment();

  // 2. Scoring determinista sobre las 40 carreras oficiales
  const scored = careers
    .map((career) => {
      const enr = enrichmentFile.carreras[career.id];
      const { breakdown, matchedReasons } = scoreCareer(career, enr, profile);
      return { career, enr, breakdown, matchedReasons };
    })
    .sort(
      (a, b) =>
        b.breakdown.total - a.breakdown.total ||
        a.career.id.localeCompare(b.career.id)
    );

  // 3. Selección de las 3 Hipótesis Reversibles con Paridad Técnica/Universitaria + Opción C
  const selected: typeof scored = [];
  const usedIds = new Set<CareerId>();
  const selectionReasons = new Map<CareerId, string>();

  const hasConfirmedBudget =
    profile.presupuestoConfirmado && profile.presupuestoMensual !== null;
  const fitsBudget = (s: (typeof scored)[number]) =>
    !hasConfirmedBudget ||
    s.career.pension_mensual_min_soles_ref === 0 ||
    s.career.pension_mensual_min_soles_ref <= profile.presupuestoMensual!;
  const studentHasInterests =
    profile.hasUserSignals &&
    (profile.interesesFrases.length > 0 ||
      profile.setpointMatchedIds.length > 0);
  const hasMinInterest = (s: (typeof scored)[number]) =>
    !studentHasInterests || s.breakdown.intereses > 0;

  // Plan A: Mejor afinidad global
  selected.push(scored[0]);
  usedIds.add(scored[0].career.id);
  selectionReasons.set(
    scored[0].career.id,
    profile.hasUserSignals
      ? "Plan A seleccionado por mayor afinidad integral entre intereses, notas y viabilidad."
      : "Plan A exploratorio inicial (aún sin respuestas suficientes para calcular afinidad personal)."
  );

  // Plan B: Contraste estructural / ruta modular respetando presupuesto (si fue confirmado) e intereses mínimos
  const planAIsTech = scored[0].career.tipo === "Programa técnico";
  const oppositeCandidates = scored.filter(
    (s) => !usedIds.has(s.career.id) && s.career.tipo !== scored[0].career.tipo
  );
  const modularPartnerId = scored[0].enr.rutaModular.carreraRelacionadaId;
  const modularPartner =
    modularPartnerId && !usedIds.has(modularPartnerId)
      ? scored.find((s) => s.career.id === modularPartnerId)
      : undefined;

  const canUseModular = Boolean(
    modularPartner &&
      modularPartner.career.tipo !== scored[0].career.tipo &&
      (fitsBudget(modularPartner) || !oppositeCandidates.some(fitsBudget)) &&
      (hasMinInterest(modularPartner) ||
        !oppositeCandidates.some((s) => fitsBudget(s) && hasMinInterest(s))) &&
      modularPartner.breakdown.total >=
        (oppositeCandidates[0]?.breakdown.total ?? 0) - 12
  );

  let planB: (typeof scored)[number] | undefined;
  let planBReason =
    "Plan B seleccionado como contraste entre ruta técnica y universitaria.";
  if (canUseModular && modularPartner) {
    planB = modularPartner;
    planBReason = `Plan B seleccionado como puente modular directo desde ${scored[0].career.nombre}${hasConfirmedBudget ? " dentro de tu viabilidad" : ""}.`;
  } else {
    planB =
      oppositeCandidates.find((s) => fitsBudget(s) && hasMinInterest(s)) ??
      oppositeCandidates.find(fitsBudget) ??
      oppositeCandidates.find(hasMinInterest) ??
      oppositeCandidates[0] ??
      scored.find((s) => !usedIds.has(s.career.id));
    if (planB) {
      const modalityLabel =
        planB.career.tipo === "Programa técnico"
          ? "técnico de 3 años"
          : "universitario";
      planBReason = !hasConfirmedBudget
        ? `Plan B seleccionado como contraste ${modalityLabel} para ampliar tu comparación.`
        : fitsBudget(planB)
          ? `Plan B seleccionado como contraste ${modalityLabel} ajustado a tu presupuesto.`
          : "Plan B seleccionado como contraste de modalidad (evalúa beca o ruta pública complementaria).";
    }
  }
  if (planB) {
    selected.push(planB);
    usedIds.add(planB.career.id);
    selectionReasons.set(planB.career.id, planBReason);
  }

  // Plan C ("Opción C" Exploratoria): amplía el radar respetando presupuesto (si fue confirmado) e intereses mínimos
  const usedAreas = new Set(selected.map((s) => s.career.area));
  const needsTechParity = !selected.some(
    (s) => s.career.tipo === "Programa técnico"
  );
  const remaining = scored.filter(
    (s) =>
      !usedIds.has(s.career.id) &&
      (!needsTechParity || s.career.tipo === "Programa técnico")
  );
  const isDiverseOrExposure = (s: (typeof scored)[number]) =>
    !usedAreas.has(s.career.area) ||
    (profile.brechaExposicion.length > 0 &&
      profile.brechaExposicion.some((p) => s.enr.riasec[p] >= 0.75));

  const planC =
    remaining.find(
      (s) => fitsBudget(s) && isDiverseOrExposure(s) && hasMinInterest(s)
    ) ??
    remaining.find((s) => fitsBudget(s) && hasMinInterest(s)) ??
    remaining.find((s) => fitsBudget(s) && isDiverseOrExposure(s)) ??
    remaining.find(fitsBudget) ??
    remaining[0] ??
    scored.find((s) => !usedIds.has(s.career.id))!;

  selected.push(planC);
  usedIds.add(planC.career.id);
  const budgetSuffix =
    hasConfirmedBudget && fitsBudget(planC) ? " dentro de tu presupuesto" : "";
  selectionReasons.set(
    planC.career.id,
    !usedAreas.has(planC.career.area)
      ? `Plan C exploratorio para ampliar tu panorama hacia ${planC.career.area}${budgetSuffix}.`
      : `Plan C exploratorio con buena afinidad complementaria${budgetSuffix}.`
  );

  const roles: RutaRecomendada["rol"][] = [
    "Plan A · Afinidad principal",
    "Plan B · Puente práctico / contraste",
    "Plan C · Opción exploratoria",
  ];

  const ejesDominantes = [...RIASEC_KEYS]
    .sort((a, b) => profile.riasecVector[b] - profile.riasecVector[a])
    .slice(0, 3);
  const ejesEtiquetas = profile.hasUserSignals
    ? ejesDominantes.map((k) => RIASEC_LABELS[k].nombre)
    : [];

  const rutas: RutaRecomendada[] = selected.map((item, idx) => {
    const { career, enr, breakdown, matchedReasons } = item;
    const relId = enr.rutaModular.carreraRelacionadaId;
    const relCareer = relId ? careerMap.get(relId) ?? null : null;

    const costText =
      career.pension_mensual_min_soles_ref === 0
        ? `cuenta con oferta pública (pensión referencial S/ 0) hasta S/ ${career.pension_mensual_max_soles_ref}/mes en privadas`
        : `tiene pensión referencial de S/ ${career.pension_mensual_min_soles_ref} a S/ ${career.pension_mensual_max_soles_ref}/mes`;

    const roleReason = !profile.hasUserSignals
      ? `Opción inicial de muestra para empezar a comparar (${career.tipo}, ${career.duracion_anios} años). Completa tus escenarios o intereses para afinar estas 3 rutas.`
      : idx === 0
        ? `Encaja contigo porque disfrutas ${RIASEC_SIMPLE_PHRASE[ejesDominantes[0]]} y ${RIASEC_SIMPLE_PHRASE[ejesDominantes[1]]}, justo lo que pide ${career.nombre} (${career.duracion_anios} años).`
        : idx === 1
          ? planAIsTech
            ? `Si prefieres comparar una ruta universitaria de ${career.duracion_anios} años, aquí también aprovechas tu gusto por ${RIASEC_SIMPLE_PHRASE[ejesDominantes[0]]}.`
            : `Es una ruta técnica de ${career.duracion_anios} años para empezar a trabajar antes usando tu afinidad por ${RIASEC_SIMPLE_PHRASE[ejesDominantes[0]]}, con menor riesgo económico.`
          : `Amplía tus opciones hacia ${career.area}: conecta con lo que buscas y te abre salidas laborales en ${career.salidas_laborales.slice(0, 2).join(" o ")}.`;

    const extraReason = matchedReasons[0] ? ` ${matchedReasons[0]}` : "";
    const secondReason = matchedReasons[1] ? ` ${matchedReasons[1]}` : "";
    const porQueEncaja = `${roleReason}${extraReason}${secondReason} Además, ${costText}.`;

    const checklistConvalidacion =
      career.tipo === "Programa técnico"
        ? [
            "¿El instituto está licenciado por el MINEDU? (Al 1 de julio de 2026 había 51 institutos públicos licenciados de 246 totales, frente a 343 IEST públicos reportados en 2025).",
            "¿Tiene convenio escrito de convalidación de créditos con alguna universidad licenciada por SUNEDU?",
          ]
        : [
            "¿La universidad está licenciada por SUNEDU (verificar gratis en TUNI.PE)?",
            "¿El presupuesto familiar cubre no solo la pensión, sino también admisión, materiales y movilidad/manutención?",
          ];

    const trazabilidad = [
      selectionReasons.get(career.id) ?? "",
      ...matchedReasons,
      `Desglose auditable: RIASEC ${breakdown.riasec}/40 · Notas ${breakdown.notas}/25 · Intereses ${breakdown.intereses}/20 · Viabilidad ${breakdown.viabilidad}/15.`,
    ].filter(Boolean);

    return {
      rol: roles[idx],
      carreraId: career.id,
      datosOficialesCsv: career,
      puntajeAuditable: breakdown,
      factibilidadEconomica: getEconomicFeasibility(
        career,
        profile.presupuestoMensual,
        profile.presupuestoConfirmado
      ),
      porQueEncaja,
      trazabilidad,
      diaReal: enr.diaReal,
      alertaRealidad: enr.alertaRealidadEspecifica,
      pasoWoop: `Si esta semana reservo 45 minutos el fin de semana, haré el primer paso del reto "${enr.radarIa.microReto7Dias.titulo}" para probar si esta actividad me da energía real.`,
      radarIa: enr.radarIa,
      rutaModular: {
        tipo: enr.rutaModular.tipo,
        carreraRelacionadaId: relCareer ? relCareer.id : null,
        carreraRelacionadaNombre: relCareer ? relCareer.nombre : null,
        notaHonesta: enr.rutaModular.notaHonesta,
        checklistConvalidacion,
      },
    };
  });

  const alivioPreocupacion = buildAlivioPreocupacion(profile, rutas);
  const modoFamilia = buildModoFamilia(profile, rutas, alivioPreocupacion);

  const estado: OrientarResponse["estado"] =
    profile.turno1Triaje === "bloqueo" || !profile.hasUserSignals
      ? "modo_calma"
      : "ok";

  const ciudadIntro =
    stripAccents(profile.ciudad) === "por definir"
      ? "Perú (ciudad por definir)"
      : profile.ciudad;
  const fraseEstilo = `${RIASEC_SIMPLE_PHRASE[ejesDominantes[0]]} y ${RIASEC_SIMPLE_PHRASE[ejesDominantes[1]]}`;
  const introduccionEmpatica = !profile.hasUserSignals
    ? `Aún no marcaste escenarios ni intereses específicos, así que activamos el Modo Calma con 3 opciones referenciales para que compares sin presión y luego ajustes tus respuestas.`
    : estado === "modo_calma"
      ? `Explora a tu ritmo: no tienes que decidir tu vida hoy. Armamos 3 caminos reversibles para tu realidad en ${ciudadIntro}, conectando tu interés por ${fraseEstilo} con opciones oficiales en Perú.`
      : `A partir de tus intereses, fortalezas y tu realidad en ${ciudadIntro}, cruzamos las 40 opciones oficiales para proponerte 3 caminos contrastados (técnico y universitario) donde aprovechas ${fraseEstilo}.`;

  return {
    response: {
      estado,
      proveedorUsado: "determinista",
      piiRedactado: piiDetected,
      avisoPii: piiDetected
        ? `Tu privacidad está protegida: redactamos automáticamente posibles datos personales (${redactedTypes.join(", ")}) antes de procesar tu respuesta.`
        : null,
      avisoEtico,
      introduccionEmpatica,
      resumenPerfil: {
        ejesDominantes: profile.hasUserSignals ? ejesDominantes : [],
        ejesEtiquetas,
        interesesDeclarados: profile.interesesDeclarados.slice(0, 4),
        fortalezasDeclaradas: profile.fortalezasDeclaradas.slice(0, 4),
        brechaExposicion: profile.brechaExposicion,
        autoeficaciaBajaConInteres: profile.autoeficaciaBajaConInteres,
        valorOcupacional: profile.valorOcupacional,
        senialVocacionPrestada: profile.senialVocacionPrestada,
        perfilDemoCargado: profile.perfilDemoCargado,
        ciudad: profile.ciudad,
        presupuestoMensual: serializedBudget,
        presupuestoConfirmado: profile.presupuestoConfirmado,
        trazabilidadBase: profile.trazabilidadBase,
      },
      rutas,
      alivioPreocupacion,
      modoFamilia,
      crisisCard: null,
      puenteHumano,
      alternativasComplementarias:
        getComplementaryRecommendations(ejesDominantes),
    },
    studentContextForLlm: {
      ejesEtiquetas,
      horizonteSanitizado: profile.horizonteSanitizado,
      ciudad: profile.ciudad,
      presupuestoMensual: serializedBudget,
      preferencia: profile.preferencia,
      preocupacion: profile.preocupacion,
      senialVocacionPrestada: profile.senialVocacionPrestada,
    },
  };
}
