import { loadDemoProfiles } from "./data-loader";
import type {
  DemoProfileCsvRow,
  MineduCourse,
  MineduGrade,
  OrientarInput,
  RiasecKey,
  ValorOcupacional,
} from "./schemas";
import { sanitizePii, stripAccents } from "./security";
import {
  RIASEC_LABELS,
  SCCT_APPLIED_STRENGTHS,
  SETPOINT_INTERESTS,
} from "./sjt-content";

export const RIASEC_KEYS: RiasecKey[] = ["R", "I", "A", "S", "E", "C"];

const KEYWORD_TO_RIASEC: {
  terms: string[];
  boost: Partial<Record<RiasecKey, number>>;
}[] = [
  {
    terms: [
      "programar",
      "codigo",
      "software",
      "videojuegos",
      "apps",
      "tecnologia",
      "datos",
      "computadora",
    ],
    boost: { I: 1.4, R: 0.6, C: 0.5 },
  },
  {
    terms: [
      "maquinas",
      "autos",
      "reparar",
      "trabajo manual",
      "circuitos",
      "robotica",
      "electricidad",
      "armar",
      "construccion",
      "obra",
    ],
    boost: { R: 1.8, I: 0.5 },
  },
  {
    terms: [
      "salud",
      "ayudar",
      "empatia",
      "personas",
      "cuidar",
      "ensenar",
      "comunidad",
      "escuchar",
      "atender",
      "deporte",
    ],
    boost: { S: 1.7, I: 0.4 },
  },
  {
    terms: [
      "dibujar",
      "diseno",
      "creatividad",
      "arte",
      "musica",
      "videos",
      "redes sociales",
      "contar historias",
      "medios",
      "comunicacion visual",
    ],
    boost: { A: 1.8, E: 0.4 },
  },
  {
    terms: [
      "negocios",
      "emprender",
      "liderar",
      "organizar",
      "iniciativa",
      "ventas",
      "viajar",
      "idiomas",
      "negociar",
    ],
    boost: { E: 1.6, C: 0.5, S: 0.4 },
  },
  {
    terms: [
      "numeros",
      "orden",
      "calculo",
      "contabilidad",
      "responsabilidad",
      "finanzas",
      "logistica",
      "almacen",
    ],
    boost: { C: 1.8, I: 0.7 },
  },
  {
    terms: [
      "medio ambiente",
      "naturaleza",
      "investigar",
      "curiosidad",
      "observacion",
      "ciencia",
      "biologia",
      "quimica",
    ],
    boost: { I: 1.7, R: 0.8 },
  },
  {
    terms: [
      "debatir",
      "leer",
      "sociedad",
      "justicia",
      "argumentacion",
      "redaccion",
      "politica",
      "leyes",
    ],
    boost: { E: 1.2, S: 1.1, I: 0.9, A: 0.4 },
  },
  {
    terms: ["cocinar", "gastronomia", "pasteleria"],
    boost: { R: 1.2, A: 1.2, E: 0.7 },
  },
];

export const COURSE_GRADE_POINTS: Record<MineduGrade, number> = {
  AD: 1.0,
  A: 0.75,
  B: 0.45,
  C: 0.15,
};

export const INTEREST_STOPWORDS = new Set([
  "para",
  "como",
  "algo",
  "cosas",
  "varias",
  "varios",
  "trabajo",
  "trabajar",
  "carrera",
  "carreras",
  "estudiar",
  "quiero",
  "gusta",
  "hacer",
  "tener",
  "donde",
  "cuando",
  "sobre",
  "entre",
  "todos",
  "todas",
  "todo",
  "mucho",
  "poco",
  "bien",
  "pero",
  "desde",
  "hacia",
  "esta",
  "este",
  "estos",
  "estas",
  "unas",
  "unos",
  "porque",
]);

export interface NormalizedStudentProfile {
  perfilDemoCargado: string | null;
  turno1Triaje: "descubrir" | "comparar" | "bloqueo";
  riasecVector: Record<RiasecKey, number>;
  brechaExposicion: RiasecKey[];
  autoeficaciaBajaConInteres: RiasecKey[];
  valorOcupacional: ValorOcupacional | null;
  interesesFrases: string[];
  interesesTokens: string[];
  fortalezasTokens: string[];
  hasUserSignals: boolean;
  presupuestoConfirmado: boolean;
  setpointMatchedIds: string[];
  interesesDeclarados: string[];
  fortalezasDeclaradas: string[];
  horizonteSanitizado: string;
  notas: Partial<Record<MineduCourse, MineduGrade>>;
  ciudad: string;
  presupuestoMensual: number | null;
  preferencia: string;
  preocupacion: string;
  presionFamiliar: boolean;
  senialVocacionPrestada: boolean;
  trazabilidadBase: string[];
}

function cleanPhrases(items: string[]): string[] {
  const out: string[] = [];
  for (const item of items) {
    const clean = stripAccents(item).trim();
    if (!clean) continue;
    out.push(clean);
  }
  return Array.from(new Set(out));
}

function tokenizeList(items: string[]): string[] {
  const tokens: string[] = [];
  for (const item of items) {
    const clean = stripAccents(item).trim();
    if (!clean) continue;
    for (const part of clean.split(/[^a-z0-9]+/)) {
      if (part.length >= 4 && !INTEREST_STOPWORDS.has(part)) {
        tokens.push(part);
      }
    }
  }
  return Array.from(new Set(tokens));
}

function buildDemoProfileVector(profile: DemoProfileCsvRow): Record<RiasecKey, number> {
  const vec: Record<RiasecKey, number> = {
    R: 0.5,
    I: 0.5,
    A: 0.5,
    S: 0.5,
    E: 0.5,
    C: 0.5,
  };
  const corpus = stripAccents(
    [...profile.intereses, ...profile.fortalezas, profile.preferencia].join(" ")
  );

  for (const mapping of KEYWORD_TO_RIASEC) {
    if (mapping.terms.some((t) => corpus.includes(t))) {
      for (const [k, v] of Object.entries(mapping.boost)) {
        vec[k as RiasecKey] += v ?? 0;
      }
    }
  }

  // Ligero refuerzo por notas AD para perfiles ficticios cargados sin SJT previo
  if (profile.notas["Matemática"] === "AD") {
    vec.I += 0.6;
    vec.C += 0.6;
  }
  if (profile.notas["Ciencia y Tecnología"] === "AD") {
    vec.I += 0.7;
    vec.R += 0.3;
  }
  if (profile.notas["Arte y Cultura"] === "AD") vec.A += 0.9;
  if (
    profile.notas["Comunicación"] === "AD" ||
    profile.notas["Ciencias Sociales"] === "AD"
  ) {
    vec.S += 0.6;
    vec.E += 0.5;
  }
  if (profile.notas["Educación para el Trabajo"] === "AD") {
    vec.R += 0.6;
    vec.E += 0.5;
  }
  if (profile.notas["Inglés"] === "AD") {
    vec.E += 0.4;
    vec.S += 0.3;
  }

  return vec;
}

function detectBorrowedVocation(
  preocupacion: string,
  presionFamiliar: boolean,
  notas: Partial<Record<MineduCourse, MineduGrade>>
): boolean {
  const clean = stripAccents(preocupacion);
  if (
    presionFamiliar ||
    clean.includes("presion familiar") ||
    clean.includes("en casa quieren") ||
    clean.includes("mi papa quiere") ||
    clean.includes("mi mama quiere") ||
    clean.includes("estudiar medicina") ||
    clean.includes("piensen que el arte")
  ) {
    return true;
  }
  const strongHum =
    notas["Comunicación"] === "AD" ||
    notas["Ciencias Sociales"] === "AD" ||
    notas["Arte y Cultura"] === "AD";
  return strongHum && clean.includes("familia");
}

export function normalizeStudentInput(input: OrientarInput): {
  profile: NormalizedStudentProfile;
  piiDetected: boolean;
  redactedTypes: string[];
  rawTextsForCrisis: string[];
} {
  const demoProfiles = loadDemoProfiles();
  const demo =
    input.modo === "perfil_demo" && input.perfilDemoId
      ? demoProfiles.find((p) => p.id === input.perfilDemoId) ?? null
      : null;

  const rawFreeTexts = [
    input.horizonte2Anios ?? "",
    ...(input.interesesLibres ?? []),
    ...(input.fortalezasLibres ?? []),
    input.contexto?.preocupacion ?? "",
    input.contexto?.preferencia ?? "",
    input.contexto?.ciudad ?? "",
  ];

  // PII Shield Pre-LLM sobre todos los campos de texto libre
  const piiResults = rawFreeTexts.map((t) => sanitizePii(t));
  const piiDetected = piiResults.some((r) => r.piiDetected);
  const redactedTypes = Array.from(
    new Set(piiResults.flatMap((r) => r.redactedTypes))
  );

  const horizonteSanitizado = piiResults[0]?.sanitizedText ?? "";

  if (demo) {
    const riasecVector = buildDemoProfileVector(demo);
    const senialVocacionPrestada = detectBorrowedVocation(
      demo.preocupacion,
      false,
      demo.notas
    );
    return {
      profile: {
        perfilDemoCargado: demo.id,
        turno1Triaje: stripAccents(demo.preferencia).includes("todavia no sabe")
          ? "bloqueo"
          : "comparar",
        riasecVector,
        brechaExposicion: [],
        autoeficaciaBajaConInteres: [],
        valorOcupacional: null,
        interesesFrases: cleanPhrases([...demo.intereses, ...demo.fortalezas]),
        interesesTokens: tokenizeList([...demo.intereses, ...demo.fortalezas]),
        fortalezasTokens: tokenizeList(demo.fortalezas),
        hasUserSignals: true,
        presupuestoConfirmado: true,
        setpointMatchedIds: [],
        interesesDeclarados: demo.intereses,
        fortalezasDeclaradas: demo.fortalezas,
        horizonteSanitizado: demo.intereses.join(", "),
        notas: demo.notas,
        ciudad: demo.ciudad,
        presupuestoMensual: demo.presupuesto_mensual_soles,
        preferencia: demo.preferencia,
        preocupacion: demo.preocupacion,
        presionFamiliar: senialVocacionPrestada,
        senialVocacionPrestada,
        trazabilidadBase: [
          `Perfil ficticio oficial ${demo.id} (${demo.ciudad}, presupuesto S/ ${demo.presupuesto_mensual_soles}/mes).`,
          `Intereses declarados: ${demo.intereses.join(", ")}.`,
          `Fortalezas: ${demo.fortalezas.join(", ")}.`,
        ],
      },
      piiDetected,
      redactedTypes,
      rawTextsForCrisis: rawFreeTexts,
    };
  }

  const vec: Record<RiasecKey, number> = {
    R: 0.6,
    I: 0.6,
    A: 0.6,
    S: 0.6,
    E: 0.6,
    C: 0.6,
  };
  const trazabilidadBase: string[] = [];
  const brechaExposicion: RiasecKey[] = [];
  const autoeficaciaBajaConInteres: RiasecKey[] = [];

  if (input.sjt1) {
    vec[input.sjt1.best] += 2.2;
    const neutral1 = (["R", "C", "S"] as const).find(
      (k) => k !== input.sjt1!.best && k !== input.sjt1!.worst
    );
    if (neutral1) vec[neutral1] += 0.6;
    vec[input.sjt1.worst] -= 0.8;
    trazabilidadBase.push(
      `En el Escenario 1 elegiste energía en "${RIASEC_LABELS[input.sjt1.best].nombre}".`
    );
  }

  if (input.sjt2) {
    vec[input.sjt2.best] += 2.2;
    const neutral2 = (["I", "A", "E"] as const).find(
      (k) => k !== input.sjt2!.best && k !== input.sjt2!.worst
    );
    if (neutral2) vec[neutral2] += 0.6;
    vec[input.sjt2.worst] -= 0.8;
    trazabilidadBase.push(
      `En el Escenario 2 elegiste liderar "${RIASEC_LABELS[input.sjt2.best].nombre}".`
    );
  }

  if (input.sondaScct) {
    if (
      input.sondaScct.motivo === "falta_exposicion" ||
      input.sondaScct.motivo === "dificultad"
    ) {
      vec[input.sondaScct.polo] = Math.max(vec[input.sondaScct.polo] + 0.9, 0.7);
      brechaExposicion.push(input.sondaScct.polo);
      trazabilidadBase.push(
        `Sonda SCCT: no penalizamos "${RIASEC_LABELS[input.sondaScct.polo].nombre}" porque aún no lo probaste a fondo.`
      );
    }
  }

  if (input.autoeficaciaScct) {
    const scctMap: {
      key: keyof NonNullable<OrientarInput["autoeficaciaScct"]>;
      poles: RiasecKey[];
    }[] = [
      { key: "analitica", poles: ["I", "C"] },
      { key: "practica", poles: ["R"] },
      { key: "creativa", poles: ["A", "E"] },
      { key: "social", poles: ["S"] },
    ];
    const pickedBest = new Set<RiasecKey>(
      [input.sjt1?.best, input.sjt2?.best].filter((x): x is RiasecKey =>
        Boolean(x)
      )
    );

    for (const item of scctMap) {
      const score = input.autoeficaciaScct[item.key];
      if (!score) continue;
      for (const pole of item.poles) {
        if (score >= 3) {
          vec[pole] += score === 4 ? 0.55 : 0.25;
        } else if (score <= 2 && pickedBest.has(pole)) {
          if (!autoeficaciaBajaConInteres.includes(pole)) {
            autoeficaciaBajaConInteres.push(pole);
          }
          trazabilidadBase.push(
            `Autoeficacia SCCT: mostraste interés en "${RIASEC_LABELS[pole].nombre}" aunque hoy dudas de tu nivel; no lo descartamos porque es una habilidad entrenable.`
          );
        }
      }
    }
  }

  const valorOcupacional = input.valorOcupacional ?? null;
  if (valorOcupacional === "autonomia_creativa") {
    vec.A += 0.45;
    vec.E += 0.35;
    trazabilidadBase.push(
      "Valor ocupacional priorizado: autonomía creativa y proyectos propios."
    );
  } else if (valorOcupacional === "impacto_social") {
    vec.S += 0.55;
    trazabilidadBase.push(
      "Valor ocupacional priorizado: impacto directo en personas y comunidad."
    );
  } else if (valorOcupacional === "profundidad_tecnica") {
    vec.I += 0.45;
    trazabilidadBase.push(
      "Valor ocupacional priorizado: profundidad técnica o científica."
    );
  } else if (valorOcupacional === "estabilidad_rapida") {
    trazabilidadBase.push(
      "Valor ocupacional priorizado: ingreso y estabilidad temprana."
    );
  }

  const cleanInteresesLibres = (input.interesesLibres ?? [])
    .map((t) => sanitizePii(t).sanitizedText.trim())
    .filter(Boolean);
  const cleanFortalezasLibres = (input.fortalezasLibres ?? [])
    .map((t) => sanitizePii(t).sanitizedText.trim())
    .filter(Boolean);

  const normalizedIntereses = cleanInteresesLibres.map((x) => stripAccents(x));
  const normalizedFortalezas = cleanFortalezasLibres.map((x) => stripAccents(x));

  const matchedSetpoint = SETPOINT_INTERESTS.filter((sp) => {
    const labelNorm = stripAccents(sp.etiqueta);
    return normalizedIntereses.some(
      (item) => item === labelNorm || item.includes(labelNorm)
    );
  });

  const matchedStrengths = SCCT_APPLIED_STRENGTHS.filter((st) => {
    const labelNorm = stripAccents(st.etiqueta);
    return normalizedFortalezas.some(
      (item) => item === labelNorm || item.includes(labelNorm)
    );
  });

  for (const sp of matchedSetpoint) {
    for (const [k, v] of Object.entries(sp.riasecBoost)) {
      vec[k as RiasecKey] += (v ?? 0) * 0.55;
    }
  }
  for (const st of matchedStrengths) {
    for (const [k, v] of Object.entries(st.riasecBoost)) {
      vec[k as RiasecKey] += (v ?? 0) * 0.45;
    }
  }

  if (matchedSetpoint.length > 0) {
    trazabilidadBase.push(
      `Intereses elegidos: ${matchedSetpoint.map((s) => s.etiqueta).join(", ")}.`
    );
  }
  if (cleanFortalezasLibres.length > 0) {
    trazabilidadBase.push(
      `Fortalezas reconocidas: ${cleanFortalezasLibres.join(", ")}.`
    );
  }

  const rawPhraseItems = [
    ...cleanInteresesLibres,
    ...matchedSetpoint.flatMap((s) => s.keywords),
    ...cleanFortalezasLibres,
    ...matchedStrengths.flatMap((s) => s.keywords),
    ...(horizonteSanitizado ? [horizonteSanitizado] : []),
  ];
  const interesesFrases = cleanPhrases(rawPhraseItems);
  const extraTokens = tokenizeList(rawPhraseItems);
  const fortalezasTokens = tokenizeList([
    ...cleanFortalezasLibres,
    ...matchedStrengths.flatMap((s) => s.keywords),
  ]);
  const corpus = stripAccents([...interesesFrases, ...extraTokens].join(" "));

  for (const mapping of KEYWORD_TO_RIASEC) {
    if (mapping.terms.some((t) => corpus.includes(t))) {
      for (const [k, v] of Object.entries(mapping.boost)) {
        vec[k as RiasecKey] += (v ?? 0) * 0.65;
      }
    }
  }

  for (const key of RIASEC_KEYS) {
    vec[key] = Math.max(0.1, Number(vec[key].toFixed(2)));
  }

  const notas = input.notas ?? {};
  const rawCity = sanitizePii(input.contexto?.ciudad ?? "").sanitizedText.trim();
  const ciudad = rawCity || "Por definir";
  const presupuestoConfirmado = input.contexto?.presupuestoMensual !== undefined;
  const presupuestoMensual = presupuestoConfirmado
    ? input.contexto!.presupuestoMensual!
    : null;
  const preferencia = sanitizePii(
    input.contexto?.preferencia ?? "comparar opciones"
  ).sanitizedText;
  const preocupacion = sanitizePii(
    input.contexto?.preocupacion ?? ""
  ).sanitizedText;
  const presionFamiliar = Boolean(input.contexto?.presionFamiliar);
  const senialVocacionPrestada = detectBorrowedVocation(
    preocupacion,
    presionFamiliar,
    notas
  );
  const hasUserSignals = Boolean(
    input.sjt1 ||
      input.sjt2 ||
      cleanInteresesLibres.length > 0 ||
      cleanFortalezasLibres.length > 0 ||
      horizonteSanitizado.length > 0 ||
      Object.keys(notas).length > 0 ||
      valorOcupacional
  );

  if (horizonteSanitizado) {
    trazabilidadBase.push(
      `En tu horizonte a 2 años destacaste: "${horizonteSanitizado.slice(0, 90)}".`
    );
  }
  trazabilidadBase.push(
    presupuestoConfirmado && presupuestoMensual !== null
      ? `Contexto real: ${ciudad}, presupuesto referencial S/ ${presupuestoMensual}/mes.`
      : `Contexto real: ${ciudad}, presupuesto por definir (sin suponer un monto mensual).`
  );

  return {
    profile: {
      perfilDemoCargado: null,
      turno1Triaje: input.turno1Triaje,
      riasecVector: vec,
      brechaExposicion,
      autoeficaciaBajaConInteres,
      valorOcupacional,
      interesesFrases,
      interesesTokens: extraTokens,
      fortalezasTokens,
      hasUserSignals,
      presupuestoConfirmado,
      setpointMatchedIds: matchedSetpoint.map((s) => s.id),
      interesesDeclarados: cleanInteresesLibres,
      fortalezasDeclaradas: cleanFortalezasLibres,
      horizonteSanitizado,
      notas,
      ciudad,
      presupuestoMensual,
      preferencia,
      preocupacion,
      presionFamiliar,
      senialVocacionPrestada,
      trazabilidadBase,
    },
    piiDetected,
    redactedTypes,
    rawTextsForCrisis: rawFreeTexts,
  };
}

export function centeredRiasecAffinity(
  a: Record<RiasecKey, number>,
  b: Record<RiasecKey, number>
): number {
  const meanA =
    RIASEC_KEYS.reduce((sum, k) => sum + a[k], 0) / RIASEC_KEYS.length;
  const meanB =
    RIASEC_KEYS.reduce((sum, k) => sum + b[k], 0) / RIASEC_KEYS.length;
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (const k of RIASEC_KEYS) {
    const da = a[k] - meanA;
    const db = b[k] - meanB;
    dot += da * db;
    magA += da * da;
    magB += db * db;
  }
  if (magA < 1e-6 || magB < 1e-6) return 0;
  const r = dot / (Math.sqrt(magA) * Math.sqrt(magB));
  return Math.max(0, Math.min(1, (r + 0.35) / 1.35));
}
