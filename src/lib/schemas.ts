import { z } from "zod";

export const CAREER_IDS = [
  "C01", "C02", "C03", "C04", "C05", "C06", "C07", "C08", "C09", "C10",
  "C11", "C12", "C13", "C14", "C15", "C16", "C17", "C18", "C19", "C20",
  "C21", "C22", "C23", "C24", "C25", "C26", "C27", "C28", "C29", "C30",
  "C31", "C32", "C33", "C34", "C35", "C36", "C37", "C38", "C39", "C40",
] as const;

export type CareerId = (typeof CAREER_IDS)[number];

export const CareerIdSchema = z.enum(CAREER_IDS);

export const RiasecKeySchema = z.enum(["R", "I", "A", "S", "E", "C"]);
export type RiasecKey = z.infer<typeof RiasecKeySchema>;

export const MineduGradeSchema = z.enum(["AD", "A", "B", "C"]);
export type MineduGrade = z.infer<typeof MineduGradeSchema>;

export const MineduCourseSchema = z.enum([
  "Matemática",
  "Comunicación",
  "Ciencia y Tecnología",
  "Ciencias Sociales",
  "Inglés",
  "Arte y Cultura",
  "Educación para el Trabajo",
]);
export type MineduCourse = z.infer<typeof MineduCourseSchema>;

export interface CareerCsvRow {
  id: CareerId;
  nombre: string;
  tipo: "Carrera universitaria" | "Programa técnico";
  area: string;
  duracion_anios: number;
  pension_mensual_min_soles_ref: number;
  pension_mensual_max_soles_ref: number;
  requisitos: string;
  cursos_relacionados: string[];
  intereses_afines: string[];
  salidas_laborales: string[];
}

export interface DemoProfileCsvRow {
  id: string;
  edad: number;
  grado: string;
  ciudad: string;
  intereses: string[];
  fortalezas: string[];
  notas: Record<MineduCourse, MineduGrade>;
  presupuesto_mensual_soles: number;
  preferencia: string;
  preocupacion: string;
}

export interface CareerEnrichment {
  id: CareerId;
  riasec: Record<RiasecKey, number>;
  entornos: string[];
  interesesPuente: string[];
  diaReal: string;
  radarIa: {
    nivelTransformacion: "alta" | "media-alta" | "media" | "baja-media";
    automatiza: string[];
    habilidadesHumanas: string[];
    microReto7Dias: {
      titulo: string;
      duracionHoras: string;
      pasos: string;
      pruebaCriterioIa: string;
      senalDeAjuste: string;
    };
  };
  rutaModular: {
    tipo: "base_tecnica" | "destino_universitario" | "directa";
    carreraRelacionadaId: CareerId | null;
    notaHonesta: string;
  };
  alertaRealidadEspecifica: string;
}

export const OrientarInputSchema = z.object({
  modo: z.enum(["conversacional", "perfil_demo"]).default("conversacional"),
  perfilDemoId: z
    .string()
    .regex(/^P(0[1-9]|10)$/)
    .optional(),
  turno1Triaje: z.enum(["descubrir", "comparar", "bloqueo"]).default("descubrir"),
  sjt1: z
    .object({
      best: z.enum(["R", "C", "S"]),
      worst: z.enum(["R", "C", "S"]),
    })
    .refine((v) => v.best !== v.worst, {
      message: "La opción que más te da energía y la que delegarías deben ser distintas.",
    })
    .optional(),
  sjt2: z
    .object({
      best: z.enum(["I", "A", "E"]),
      worst: z.enum(["I", "A", "E"]),
    })
    .refine((v) => v.best !== v.worst, {
      message: "La opción que más te da energía y la que delegarías deben ser distintas.",
    })
    .optional(),
  sondaScct: z
    .object({
      polo: RiasecKeySchema,
      motivo: z.enum(["no_gusto", "falta_exposicion", "dificultad"]),
    })
    .optional(),
  // Variables psicométricas opcionales (SCCT autoeficacia 1-4 + Valores Dawis & Lofquist)
  // 100% opcionales para que P01-P10 funcionen sin exigirlas
  autoeficaciaScct: z
    .object({
      analitica: z.number().int().min(1).max(4),
      practica: z.number().int().min(1).max(4),
      creativa: z.number().int().min(1).max(4),
      social: z.number().int().min(1).max(4),
    })
    .partial()
    .optional(),
  valorOcupacional: z
    .enum([
      "estabilidad_rapida",
      "profundidad_tecnica",
      "autonomia_creativa",
      "impacto_social",
    ])
    .optional(),
  horizonte2Anios: z.string().max(300).optional().default(""),
  interesesLibres: z.array(z.string().max(60)).max(12).optional().default([]),
  fortalezasLibres: z.array(z.string().max(60)).max(10).optional().default([]),
  notas: z
    .object({
      Matemática: MineduGradeSchema,
      Comunicación: MineduGradeSchema,
      "Ciencia y Tecnología": MineduGradeSchema,
      "Ciencias Sociales": MineduGradeSchema,
      Inglés: MineduGradeSchema,
      "Arte y Cultura": MineduGradeSchema,
      "Educación para el Trabajo": MineduGradeSchema,
    })
    .partial()
    .optional()
    .default({}),
  contexto: z
    .object({
      ciudad: z.string().max(60).optional().default(""),
      presupuestoMensual: z.number().min(0).max(10000).optional(),
      preferencia: z.string().max(120).optional().default("comparar opciones"),
      preocupacion: z.string().max(220).optional().default(""),
      presionFamiliar: z.boolean().optional().default(false),
    })
    .optional()
    .default({
      ciudad: "",
      preferencia: "comparar opciones",
      preocupacion: "",
      presionFamiliar: false,
    }),
  // Campo ignorado intencionalmente por el motor para auditoría contrafactual 0% sesgo
  generoOpcionalSoloTest: z.string().max(30).optional(),
});

export type AutoeficaciaScct = NonNullable<z.infer<typeof OrientarInputSchema>["autoeficaciaScct"]>;
export type ValorOcupacional = NonNullable<z.infer<typeof OrientarInputSchema>["valorOcupacional"]>;
export type OrientarInput = z.infer<typeof OrientarInputSchema>;

export const LlmNarrativeSchema = z.object({
  introduccionEmpatica: z.string().min(20).max(420),
  rutasNarrativa: z
    .array(
      z.object({
        carreraId: CareerIdSchema,
        porQueEncaja: z.string().min(30).max(480),
        pasoWoop: z.string().min(20).max(260),
      })
    )
    .length(3),
  resumenPadres: z.string().min(40).max(520),
});

export type LlmNarrative = z.infer<typeof LlmNarrativeSchema>;

export interface ScoreBreakdown {
  total: number;
  riasec: number;
  notas: number;
  intereses: number;
  viabilidad: number;
}

export interface RutaRecomendada {
  rol:
    | "Plan A · Afinidad principal"
    | "Plan B · Puente práctico / contraste"
    | "Plan C · Opción exploratoria";
  carreraId: CareerId;
  datosOficialesCsv: CareerCsvRow;
  puntajeAuditable: ScoreBreakdown;
  factibilidadEconomica:
    | "publica_disponible"
    | "dentro_presupuesto"
    | "requiere_beca_o_puente"
    | "por_definir";
  porQueEncaja: string;
  trazabilidad: string[];
  diaReal: string;
  alertaRealidad: string;
  pasoWoop: string;
  radarIa: CareerEnrichment["radarIa"];
  rutaModular: {
    tipo: CareerEnrichment["rutaModular"]["tipo"];
    carreraRelacionadaId: CareerId | null;
    carreraRelacionadaNombre: string | null;
    notaHonesta: string;
    checklistConvalidacion: string[];
  };
}

export interface AlivioPreocupacion {
  categoria:
    | "costos_pension"
    | "mudanza_region"
    | "presion_familiar"
    | "prejuicio_arte"
    | "rendimiento_letras"
    | "carrera_larga"
    | "elegir_mal_dinero"
    | "indecision_pares"
    | "general";
  titulo: string;
  validacion: string;
  datosVerificados: string;
  fuente: string;
  accionConcreta: string;
}

export interface ModoFamiliaPayload {
  resumenPadres: string;
  alertaCostosOcultos: string;
  dinamica15Min: {
    paso: number;
    titulo: string;
    instruccion: string;
  }[];
  traductorObjeciones: {
    fraseComun: string;
    miedoProtector: string;
    respuestaConDatos: string;
  }[];
  clausulaRevision: string;
  preguntasEntrevista: string[];
  mensajeWhatsapp: string;
}

export interface CrisisCardPayload {
  titulo: string;
  mensaje: string;
  lineasAyuda: {
    nombre: string;
    contacto: string;
    detalle: string;
  }[];
  notaPrivacidad: string;
}

export interface AlternativaComplementaria {
  id: string;
  nombre: string;
  tipo: string;
  area: string;
  duracion: string;
  costoReferencial: string;
  fuenteOficial: string;
  porQueComplementa: string;
  articulacionRecomendada: string;
  ejesAfines?: RiasecKey[];
}

export interface OrientarResponse {
  estado: "ok" | "modo_calma" | "crisis_derivacion";
  proveedorUsado: "gemini" | "openrouter" | "determinista" | "circuit_breaker";
  piiRedactado: boolean;
  avisoPii: string | null;
  avisoEtico: string;
  introduccionEmpatica: string;
  resumenPerfil: {
    ejesDominantes: RiasecKey[];
    ejesEtiquetas: string[];
    interesesDeclarados?: string[];
    fortalezasDeclaradas?: string[];
    brechaExposicion: RiasecKey[];
    autoeficaciaBajaConInteres?: RiasecKey[];
    valorOcupacional?: ValorOcupacional | null;
    senialVocacionPrestada: boolean;
    perfilDemoCargado: string | null;
    ciudad: string;
    presupuestoMensual: number;
    presupuestoConfirmado?: boolean;
    trazabilidadBase?: string[];
  };
  rutas: RutaRecomendada[];
  alivioPreocupacion: AlivioPreocupacion | null;
  modoFamilia: ModoFamiliaPayload | null;
  crisisCard: CrisisCardPayload | null;
  puenteHumano: {
    titulo: string;
    recursos: string[];
  };
  alternativasComplementarias?: AlternativaComplementaria[];
}

export const CareerCsvRowSchema = z
  .object({
    id: CareerIdSchema,
    nombre: z.string().min(1).max(160),
    tipo: z.enum(["Carrera universitaria", "Programa técnico"]),
    area: z.string().min(1).max(80),
    duracion_anios: z.number().min(1).max(10),
    pension_mensual_min_soles_ref: z.number().min(0).max(20000),
    pension_mensual_max_soles_ref: z.number().min(0).max(20000),
    requisitos: z.string().max(400),
    cursos_relacionados: z.array(z.string().max(80)).max(12),
    intereses_afines: z.array(z.string().max(80)).max(16),
    salidas_laborales: z.array(z.string().max(120)).max(16),
  })
  .strict();

export const ScoreBreakdownSchema = z
  .object({
    total: z.number().min(0).max(100),
    riasec: z.number().min(0).max(40),
    notas: z.number().min(0).max(25),
    intereses: z.number().min(0).max(20),
    viabilidad: z.number().min(0).max(15),
  })
  .strict();

export const RadarIaSchema = z
  .object({
    nivelTransformacion: z.enum(["alta", "media-alta", "media", "baja-media"]),
    automatiza: z.array(z.string().max(260)).max(8),
    habilidadesHumanas: z.array(z.string().max(260)).max(8),
    microReto7Dias: z
      .object({
        titulo: z.string().max(220),
        duracionHoras: z.string().max(80),
        pasos: z.string().max(800),
        pruebaCriterioIa: z.string().max(800),
        senalDeAjuste: z.string().max(500),
      })
      .strict(),
  })
  .strict();

export const RutaRecomendadaSchema = z
  .object({
    rol: z.enum([
      "Plan A · Afinidad principal",
      "Plan B · Puente práctico / contraste",
      "Plan C · Opción exploratoria",
    ]),
    carreraId: CareerIdSchema,
    datosOficialesCsv: CareerCsvRowSchema,
    puntajeAuditable: ScoreBreakdownSchema,
    factibilidadEconomica: z.enum([
      "publica_disponible",
      "dentro_presupuesto",
      "requiere_beca_o_puente",
      "por_definir",
    ]),
    porQueEncaja: z.string().max(800),
    trazabilidad: z.array(z.string().max(360)).max(12),
    diaReal: z.string().max(800),
    alertaRealidad: z.string().max(800),
    pasoWoop: z.string().max(500),
    radarIa: RadarIaSchema,
    rutaModular: z
      .object({
        tipo: z.enum(["base_tecnica", "destino_universitario", "directa"]),
        carreraRelacionadaId: CareerIdSchema.nullable(),
        carreraRelacionadaNombre: z.string().max(160).nullable(),
        notaHonesta: z.string().max(800),
        checklistConvalidacion: z.array(z.string().max(360)).max(8),
      })
      .strict(),
  })
  .strict();

export const AlivioPreocupacionSchema = z
  .object({
    categoria: z.enum([
      "costos_pension",
      "mudanza_region",
      "presion_familiar",
      "prejuicio_arte",
      "rendimiento_letras",
      "carrera_larga",
      "elegir_mal_dinero",
      "indecision_pares",
      "general",
    ]),
    titulo: z.string().max(240),
    validacion: z.string().max(800),
    datosVerificados: z.string().max(1000),
    fuente: z.string().max(300),
    accionConcreta: z.string().max(800),
  })
  .strict();

export const ModoFamiliaPayloadSchema = z
  .object({
    resumenPadres: z.string().max(800),
    alertaCostosOcultos: z.string().max(800),
    dinamica15Min: z
      .array(
        z
          .object({
            paso: z.number().int().min(1).max(10),
            titulo: z.string().max(200),
            instruccion: z.string().max(500),
          })
          .strict()
      )
      .max(6),
    traductorObjeciones: z
      .array(
        z
          .object({
            fraseComun: z.string().max(260),
            miedoProtector: z.string().max(360),
            respuestaConDatos: z.string().max(600),
          })
          .strict()
      )
      .max(6),
    clausulaRevision: z.string().max(600),
    preguntasEntrevista: z.array(z.string().max(300)).max(10),
    mensajeWhatsapp: z.string().max(2000),
  })
  .strict();

export const CrisisCardPayloadSchema = z
  .object({
    titulo: z.string().max(240),
    mensaje: z.string().max(600),
    lineasAyuda: z
      .array(
        z
          .object({
            nombre: z.string().max(160),
            contacto: z.string().max(160),
            detalle: z.string().max(300),
          })
          .strict()
      )
      .max(6),
    notaPrivacidad: z.string().max(400),
  })
  .strict();

export const AlternativaComplementariaSchema = z
  .object({
    id: z.string().max(80),
    nombre: z.string().max(180),
    tipo: z.string().max(120),
    area: z.string().max(100),
    duracion: z.string().max(120),
    costoReferencial: z.string().max(200),
    fuenteOficial: z.string().max(240),
    porQueComplementa: z.string().max(500),
    articulacionRecomendada: z.string().max(500),
    ejesAfines: z.array(RiasecKeySchema).max(6).optional(),
  })
  .strict();

export const OrientarResponseSchema = z
  .object({
    estado: z.enum(["ok", "modo_calma", "crisis_derivacion"]),
    proveedorUsado: z.enum(["gemini", "openrouter", "determinista", "circuit_breaker"]),
    piiRedactado: z.boolean(),
    avisoPii: z.string().max(400).nullable(),
    avisoEtico: z.string().max(600),
    introduccionEmpatica: z.string().max(800),
    resumenPerfil: z
      .object({
        ejesDominantes: z.array(RiasecKeySchema).max(6),
        ejesEtiquetas: z.array(z.string().max(100)).max(6),
        interesesDeclarados: z.array(z.string().max(100)).max(16).optional(),
        fortalezasDeclaradas: z.array(z.string().max(100)).max(16).optional(),
        brechaExposicion: z.array(RiasecKeySchema).max(6),
        autoeficaciaBajaConInteres: z.array(RiasecKeySchema).max(6).optional(),
        valorOcupacional: z
          .enum([
            "estabilidad_rapida",
            "profundidad_tecnica",
            "autonomia_creativa",
            "impacto_social",
          ])
          .nullable()
          .optional(),
        senialVocacionPrestada: z.boolean(),
        perfilDemoCargado: z
          .string()
          .regex(/^P(0[1-9]|10)$/)
          .nullable(),
        ciudad: z.string().max(80),
        presupuestoMensual: z.number().min(0).max(20000),
        presupuestoConfirmado: z.boolean().optional(),
        trazabilidadBase: z.array(z.string().max(360)).max(12).optional(),
      })
      .strict(),
    rutas: z.array(RutaRecomendadaSchema).max(3),
    alivioPreocupacion: AlivioPreocupacionSchema.nullable(),
    modoFamilia: ModoFamiliaPayloadSchema.nullable(),
    crisisCard: CrisisCardPayloadSchema.nullable(),
    puenteHumano: z
      .object({
        titulo: z.string().max(240),
        recursos: z.array(z.string().max(400)).max(8),
      })
      .strict(),
    alternativasComplementarias: z
      .array(AlternativaComplementariaSchema)
      .max(6)
      .optional(),
  })
  .strict();
