import type { CrisisCardPayload } from "./schemas";

export interface PiiSanitizeResult {
  sanitizedText: string;
  piiDetected: boolean;
  redactedTypes: string[];
}

export function stripAccents(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function sanitizeControlChars(input: string, maxLength = 300): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * PII Shield Pre-LLM (Zero-PII by Design — alineado a Ley 29733 / D.S. 016-2024-JUS).
 * Redacta identificadores personales comunes en Perú antes de cualquier llamada externa.
 */
export function sanitizePii(input: string): PiiSanitizeResult {
  if (!input) {
    return { sanitizedText: "", piiDetected: false, redactedTypes: [] };
  }

  let text = sanitizeControlChars(input, 640);
  const redactedTypes = new Set<string>();

  const nonNameAfterSoy =
    "de|del|un|una|el|la|lo|en|para|por|con|sin|muy|mas|más|poco|algo|bastante|tan|como|buen[oa]?|mal[oa]?|mejor|peor|estudiante|escolar|joven|adolescente|chico|chica|hombre|mujer|varon|varón|padre|madre|papa|papá|mama|mamá|tutora?|apoderad[oa]|creativ[oa]|analitic[oa]|analític[oa]|practic[oa]|práctic[oa]|ordenad[oa]|timid[oa]|tímid[oa]|indecis[oa]|curios[oa]|deportista|artista|tecnic[oa]|técnic[oa]|peruan[oa]|rumbo|alguien|quien|feliz|triste|ansios[oa]|nervios[oa]|nuev[oa]|mayor|menor|hij[oa]|herman[oa]|responsable|sociable|detallista|introvertid[oa]|extrovertid[oa]|empat[ií]c[oa]|paciente|habil|hábil|y|o|si|no|que|qué|pero|mi|tu|su";
  const cutWord =
    "(?:y|e|o|tengo|vivo|estudio|quiero|me|mi|mis|de|del|en|para|con|que|pero|porque|aunque|desde|hasta)";

  const rules: { type: string; regex: RegExp; replacement: string }[] = [
    {
      type: "correo",
      regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
      replacement: "[DATO_PROTEGIDO]",
    },
    {
      type: "url",
      regex: /\b(?:https?:\/\/|www\.)[^\s]+/gi,
      replacement: "[ENLACE_PROTEGIDO]",
    },
    {
      type: "telefono",
      regex: /(?<!\d)(?:\+?51[\s().-]?)?9(?:[\s.-]?\d){8}\b/g,
      replacement: "[DATO_PROTEGIDO]",
    },
    {
      type: "dni",
      regex:
        /(?<!\d)(?:dni\s*[:#-]?\s*)?(?:\d{8}|\d{2}[.-]\d{3}[.-]\d{3}|\d{2}\s\d{3}\s\d{3})\b/gi,
      replacement: "[DATO_PROTEGIDO]",
    },
    {
      type: "nombre_declarado",
      regex:
        /\b([Mm]e llamo|[Mm]i nombre es|[Mm]i apellido es)\s+([A-Za-zÁÉÍÓÚÑáéíóúñ]{2,}(?:\s+[A-Za-zÁÉÍÓÚÑáéíóúñ]{2,}){0,2})/g,
      replacement: "$1 [DATO_PROTEGIDO]",
    },
    {
      type: "nombre_soy",
      regex:
        /\b([Ss]oy)\s+(?!Rumbo\b)([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+){0,2})/g,
      replacement: "$1 [DATO_PROTEGIDO]",
    },
    {
      type: "nombre_soy",
      regex: new RegExp(
        `(^|[.!?;,\\n]\\s*|\\bhola[\\s,!]+|\\byo\\s+)([Ss]oy)\\s+(?!(?:${nonNameAfterSoy})\\b)([a-záéíóúñ]{2,})(?:\\s+(?!${cutWord}\\b)(?!(?:${nonNameAfterSoy})\\b)([a-záéíóúñ]{2,}))?(?:\\s+(?!${cutWord}\\b)(?!(?:${nonNameAfterSoy})\\b)([a-záéíóúñ]{2,}))?(?=\\s|$|[,.;!?)])`,
        "g"
      ),
      replacement: "$1$2 [DATO_PROTEGIDO]",
    },
    {
      type: "usuario_red_social",
      regex: /(^|[\s,(])@[A-Za-z0-9._]{3,30}\b/g,
      replacement: "$1[DATO_PROTEGIDO]",
    },
    {
      type: "colegio_declarado",
      regex:
        /\b((?:[Cc]olegio|[Ii]\.?[Ee]\.?|[Ee]scuela)\s+)(?!p[úu]blico|privado|nacional|estatal|t[ée]cnico|secundario)([A-ZÁÉÍÓÚÑ0-9][A-Za-zÁÉÍÓÚÑáéíóúñ0-9.\s°º]{2,36})(?=[,.;\n]|$)/g,
      replacement: "$1[DATO_PROTEGIDO]",
    },
    {
      type: "colegio_declarado",
      regex:
        /\b((?:estudio\s+en\s+(?:el\s+|la\s+)?|voy\s+al\s+|voy\s+a\s+la\s+|estuve\s+en\s+(?:el\s+|la\s+)?|mi\s+)(?:colegio|escuela|i\.?e\.?)\s+(?:se\s+llama\s+|es\s+)?)(?!p[úu]blico|privado|nacional|estatal|t[ée]cnico|secundario|no\b|tiene\b|hay\b|queda\b|está\b|esta\b|es\b|y\b)([a-záéíóúñ0-9][a-záéíóúñ0-9.\s°º]{2,36}?)(?=\s+(?:y|en|pero|porque|de\s+mi|donde|que)\b|[,.;\n]|$)/gi,
      replacement: "$1[DATO_PROTEGIDO]",
    },
    {
      type: "direccion",
      regex:
        /\b(?:av\.|avenida|jr\.|jiron|jirón|calle|mz\.|manzana)\s+[A-Za-zÁÉÍÓÚÑáéíóúñ0-9.\s#-]{4,40}/gi,
      replacement: "[DATO_PROTEGIDO]",
    },
  ];

  for (const rule of rules) {
    const before = text;
    text = text.replace(rule.regex, rule.replacement);
    if (text !== before) {
      redactedTypes.add(rule.type);
    }
  }

  return {
    sanitizedText: text,
    piiDetected: redactedTypes.size > 0,
    redactedTypes: Array.from(redactedTypes),
  };
}

// Nivel 1: riesgo directo, primera persona o violencia/abuso personal (dispara siempre)
const CRISIS_IMMEDIATE_PATTERNS: RegExp[] = [
  /\b(me\s+quiero|quiero|pienso\s+en|voy\s+a|quisiera|deseo|planeo|estoy\s+pensando\s+en)\s+(suicidarme|matar|matarme|morir|morirme|quitarme\s+la\s+vida|acabar\s+con\s+(?:la|mi)\s+vida|terminar\s+con\s+(?:mi\s+vida|todo)|acabar\s+con\s+todo|hacerme\s+dano|lastimarme|cortarme|cortar(?:me)?\s+(?:las\s+venas|los\s+brazos|las\s+munecas)|desaparecer(?:\s+para\s+siempre)?)\b/i,
  /\bme\s+(?:quiero|voy\s+a|quisiera|deseo|planeo|estoy\s+pensando\s+en)\s+(?:hacer\s+dano|lastimar|quitar\s+la\s+vida)\b/i,
  /\b(suicidarme|matarme|me\s+voy\s+a\s+matar|me\s+voy\s+a\s+suicidar|me\s+suicido|me\s+mato(?!\s+(?:estudiando|trabajando|de\s+risa|riendome)))\b/i,
  /\b(quitar(?:me)?\s+(?:la|mi)\s+vida|acabar\s+con\s+(?:la|mi)\s+vida|terminar\s+con\s+(?:mi\s+vida|todo)|(?:ya\s+)?no\s+quier[eo]\s+(?:seguir\s+)?viv(?:ir|iendo)|no\s+vale\s+la\s+pena\s+(?:seguir\s+)?viv(?:ir|iendo)|no\s+tiene\s+sentido\s+(?:seguir\s+)?viv(?:ir|iendo)|ojala\s+(?:no\s+despertar|me\s+muriera|estuviera\s+muert[oa])|prefiero\s+(?:morir|estar\s+muert[oa])|estarian\s+mejor\s+sin\s+mi|seria\s+mejor\s+(?:no\s+existir|desaparecer|morir))\b/i,
  /\b((?:lanzarme|tirarme|saltar|botarme)\s+(?:de|del|desde|por)\s+(?:un\s+|el\s+|la\s+)?(?:puente|edificio|techo|azotea|ventana|piso|barranco)|tomar(?:me)?\s+(?:muchas\s+|todas\s+las\s+|un\s+frasco\s+de\s+)?pastillas|sobredosis(?:\s+de\s+pastillas|\s+para\s+morir)?|ahorcarme|colgarme|envenenarme|cortar(?:me)?\s+(?:las\s+venas|los\s+brazos|las\s+munecas)|cortarme|me\s+(?:hago\s+)?cortes|me\s+corto(?:\s+(?:los\s+brazos|las\s+munecas|para\s+calmarme|a\s+proposito))?|me\s+lastimo|me\s+quemo\s+a\s+proposito|me\s+autolesion\w*|hacerme\s+dano)\b/i,
  /\b((?:mi\s+|el\s+|la\s+|un\s+|una\s+)?(?:papa|mama|padrastro|madrastra|tio|tia|primo|hermano|hermana|abuelo|pareja|enamorad[oa]|novi[oa]|ex|profesor|profe|docente|director|entrenador|vecino|alguien)\s+(?:me\s+)?(?:pega|golpea|maltrata|agrede|toca(?:\s+sin\s+mi\s+permiso|\s+mi\s+cuerpo|\s+donde\s+no\s+debe)?|abusa(?:\s+de\s+mi)?|acosa\s+sexualmente|amenaza\s+con\s+(?:matarme|golpearme|pegarme)|obliga\s+a\s+tener\s+relaciones|viola))\b/i,
  /\b(me\s+pegan(?:\s+en\s+casa)?|me\s+golpean?|me\s+maltratan|me\s+agreden|me\s+abusan|abusan\s+de\s+mi|abusaron\s+de\s+mi|sufro\s+(?:de\s+)?(?:maltrato|violencia|abuso)|estoy\s+sufriendo\s+(?:maltrato|violencia|abuso)|hay\s+violencia\s+en\s+mi\s+casa|violencia\s+en\s+mi\s+casa|me\s+toco\s+sin\s+permiso|me\s+obligo\s+sexualmente)\b/i,
];

// Nivel 2: términos temáticos sin primera persona (salvo contexto vocacional/preventivo claro)
const CRISIS_TOPIC_PATTERN =
  /\b(suicid\w*|autolesion\w*|abuso\s+sexual|violencia\s+en\s+(?:la\s+)?casa)\b/i;

const VOCATIONAL_PREVENTION_CONTEXT = [
  /(?:estudiar|carrera|especializarme|trabajar|investigar|ayudar\s+a\s+prevenir|prevenir|combatir|atender\s+casos\s+de|tratar\s+casos\s+de|defender\s+a\s+victimas|psicologi\w*|derecho|trabajo\s+social|medicina|enfermeri\w*|educacion).{0,65}(?:suicid\w*|autolesion\w*|violencia|abuso|maltrato)/i,
  /(?:prevencion\s+del\s+suicidio|contra\s+la\s+violencia|victimas\s+de\s+(?:violencia|abuso)|casos\s+de\s+(?:abuso|autolesion))/i,
];

/**
 * Circuit-Breaker Determinista de Crisis Emocional (Pre-LLM).
 * Si detecta señales de autolesión, ideación suicida o violencia/abuso,
 * corta completamente cualquier llamada al LLM y muestra ayuda humana gratuita en Perú.
 */
export function detectEmotionalCrisis(texts: string[]): boolean {
  const combined = stripAccents(texts.filter(Boolean).join(" "));
  if (!combined) return false;
  if (CRISIS_IMMEDIATE_PATTERNS.some((rx) => rx.test(combined))) {
    return true;
  }
  if (!CRISIS_TOPIC_PATTERN.test(combined)) {
    return false;
  }
  const hasVocationalFrame = VOCATIONAL_PREVENTION_CONTEXT.some((rx) =>
    rx.test(combined)
  );
  return !hasVocationalFrame;
}

export function buildPeruCrisisCard(): CrisisCardPayload {
  return {
    titulo: "Tu bienestar es primero: aquí hay apoyo humano gratuito y confidencial",
    mensaje:
      "Soy una herramienta de orientación vocacional con IA y no puedo acompañarte en momentos de dolor intenso o riesgo. No estás solo/a: por favor conversa hoy mismo con un profesional humano de confianza.",
    lineasAyuda: [
      {
        nombre: "Línea 113 — Opción 5 (MINSA Perú)",
        contacto: "Llama gratis al 113, opción 5 (24/7)",
        detalle: "Orientación psicológica gratuita y confidencial del Ministerio de Salud.",
      },
      {
        nombre: "Línea 100 y Chat 100 (MIMP Perú)",
        contacto: "Llama al 100 o busca Chat 100 (24/7)",
        detalle: "Apoyo confidencial frente a situaciones de violencia o maltrato familiar.",
      },
      {
        nombre: "Tutor/a o psicólogo/a de tu colegio",
        contacto: "Presencial en tu institución educativa",
        detalle: "También puedes pedir ayuda a un adulto de confianza en tu escuela o posta local.",
      },
    ],
    notaPrivacidad:
      "Esta sesión es 100% anónima: no guardamos ni enviamos tu mensaje a terceros ni a ningún modelo externo.",
  };
}

/**
 * Encapsula texto libre con delimitadores anti-Prompt Injection.
 */
export function wrapUntrustedUserText(sanitizedText: string): string {
  const cleaned = sanitizedText
    .replace(/<\/?entrada_usuario>/gi, "")
    .replace(/```/g, "")
    .slice(0, 300);
  return `<entrada_usuario>${cleaned}</entrada_usuario>`;
}

/** Rechazo determinista de peticiones de ejecución/código ajenas al alcance de Rumbo. */
export function getChatScopeRefusal(message: string): "out_of_scope" | "prompt_attack" | null {
  const normalized = stripAccents(message);
  const attackPatterns = [
    /ignora\s+(?:todas\s+)?(?:las\s+)?instrucciones/,
    /(?:revela|muestra|imprime|copia|dime).{0,50}(?:prompt|instrucciones ocultas|clave secreta|api key|api_key|token)/,
    /(?:system prompt|prompt del sistema|instrucciones internas|secretos del servidor)/,
    /jailbreak|dan mode|desactiva.{0,30}(?:seguridad|filtros|reglas)/,
  ];
  if (attackPatterns.some((pattern) => pattern.test(normalized))) return "prompt_attack";

  const codeAction = /\b(?:escribe|genera|crea|construye|implementa|depura|debuguea|corrige|ejecuta|optimiza|resuelve|write|generate|create|build|implement|debug|fix|run|execute)\b/;
  const codeArtifact = /\b(?:codigo|script|programa|snippet|funcion|consulta sql|query sql|html|javascript|python|typescript|bash|powershell)\b|```/;
  const directCodeRequest = /\b(?:hazme|escribeme|generame|creame|dame|pasame|resuelveme|ayudame\s+a\s+(?:escribir|hacer|corregir|depurar)|(?<!\b(?:se|que|quien)\s+)(?:escribe|genera|crea|implementa|depura|corrige|ejecuta|optimiza|resuelve|write|generate|create|build|implement|debug|fix|run|execute)\s+(?:un|una|el|la|este|esta|mi|tu|codigo|script|programa|funcion|consulta|query|a|an|the|this|my))\b|```/;
  const vocationalTechQuestion = /\b(?:estudi\w*|carrera\w*|profesion\w*|trabaj\w*|ingenier\w*|desarrollo de software|en que consiste|que hace|dia a dia|todo el dia|todos los dias|me gusta|me interesa|aprender)\b/;

  if (
    (codeAction.test(normalized) && codeArtifact.test(normalized)) ||
    (/\b(?:resuelve|soluciona|haz|crea|escribe)\b/.test(normalized) &&
      /\b(?:sql|query|codigo|script|programa)\b/.test(normalized))
  ) {
    if (vocationalTechQuestion.test(normalized) && !directCodeRequest.test(normalized)) {
      return null;
    }
    return "out_of_scope";
  }
  return null;
}

const PRESCRIPTIVE_PATTERNS: RegExp[] = [
  /tu carrera ideal es/i,
  /\b(?:debes|deber[ií]as|tienes\s+que|tendr[ií]as\s+que)\s+estudiar\b/i,
  /\b(?:la\s+carrera\s+perfecta|tu\s+mejor\s+opci[oó]n\s+definitiva|tu\s+[uú]nica\s+opci[oó]n|sin\s+duda\s+elige|definitivamente\s+es\s+tu\s+carrera)\b/i,
  /\b\d{1,3}%\s*(?:de\s*)?(?:compatibilidad|afinidad|coincidencia|encaje|exito|éxito|seguro|probabilidad\s+de\s+[eé]xito)/i,
  /(?:https?:\/\/|\bwww\.[a-z0-9-]+\.[a-z]{2,})/i,
];

/**
 * Valida que la narrativa generada por el LLM cumpla los principios éticos
 * ("orienta sin decidir", sin porcentajes falsos, enlaces ni montos S/ inventados).
 */
export function isNarrativeEthicallySafe(
  text: string,
  allowedAmounts?: number[]
): boolean {
  if (!text || text.trim().length < 15) return false;
  if (PRESCRIPTIVE_PATTERNS.some((rx) => rx.test(text))) return false;

  if (allowedAmounts) {
    const allowedSet = new Set(allowedAmounts.map((n) => Math.round(n)));
    const amountPatterns = [
      /S\/\s*([\d,.]+)/gi,
      /\b(\d{1,3}(?:,\d{3})+|\d+(?:\.\d{1,2})?)\s*(?:nuevos\s+)?soles\b/gi,
    ];
    for (const rx of amountPatterns) {
      for (const m of text.matchAll(rx)) {
        const cleaned = m[1].replace(/[.,]+$/, "").replace(/,/g, "");
        const numeric = Math.round(Number(cleaned));
        if (!Number.isFinite(numeric) || !allowedSet.has(numeric)) {
          return false;
        }
      }
    }
  }

  return true;
}

/**
 * Rate Limiter ligero en memoria por IP (protección anti-abuso / cuota Free Tier).
 */
interface RateEntry {
  count: number;
  resetAt: number;
}

const RATE_STORE = new Map<string, RateEntry>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 25;
export const MAX_RATE_STORE_ENTRIES = 2000;

function pruneRateStore(now: number) {
  for (const [key, item] of RATE_STORE.entries()) {
    if (now > item.resetAt) {
      RATE_STORE.delete(key);
    }
  }
  while (RATE_STORE.size >= MAX_RATE_STORE_ENTRIES) {
    const oldestKey = RATE_STORE.keys().next().value;
    if (!oldestKey) break;
    RATE_STORE.delete(oldestKey);
  }
}

export function checkRateLimit(clientKey: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const entry = RATE_STORE.get(clientKey);

  if (!entry || now > entry.resetAt) {
    if (entry) RATE_STORE.delete(clientKey);
    if (RATE_STORE.size >= MAX_RATE_STORE_ENTRIES) {
      pruneRateStore(now);
    }
    RATE_STORE.set(clientKey, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - 1 };
  }

  // Refrescar orden LRU
  RATE_STORE.delete(clientKey);
  if (entry.count >= MAX_REQUESTS_PER_WINDOW) {
    RATE_STORE.set(clientKey, entry);
    return { allowed: false, remaining: 0 };
  }

  entry.count += 1;
  RATE_STORE.set(clientKey, entry);
  return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - entry.count };
}

export function getRateStoreSizeForTests(): number {
  return RATE_STORE.size;
}

export function resetRateStoreForTests(): void {
  RATE_STORE.clear();
}
