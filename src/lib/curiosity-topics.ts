import rawTopics from "../../data/curated/curiosity-topics.json";

export interface CuriosityEntityLink {
  name: string;
  detail: string;
  href: string;
}

export interface CuriosityTopic {
  id: string;
  title: string;
  subtitle: string;
  hook: string;
  enOrganizaciones: string;
  porTuCuenta: string;
  herramientasQueAprendes: string[];
  rutaPosgrado: string;
  careerIds: string[];
  ecosistemaPeru: CuriosityEntityLink[];
  ideaGratuita: string;
}

export const CURIOSITY_TOPICS: CuriosityTopic[] =
  rawTopics.topics as CuriosityTopic[];

export const CURIOSITY_VERIFIED_AT = rawTopics.verifiedAt;

const TOPIC_KEYWORD_PATTERNS: ReadonlyArray<{
  topicId: string;
  pattern: RegExp;
}> = [
  {
    topicId: "espacio-tierra",
    pattern:
      /\b(espacio|astronom\w*|satelit\w*|telescop\w*|planeta\w*|universo|cohete\w*|aeroespacial|conida|senamhi|igp|geoespacio|observatorio|clima espacial|meteorolog\w*)\b/i,
  },
  {
    topicId: "salud-cuerpo-mente",
    pattern:
      /\b(cruz roja|voluntariado en salud|instituto nacional de salud|primeros auxilios|salud mental|nutrici[oó]n|hospital\w*|biom[eé]dic\w*|anatom[ií]a|enfermer[ií]a|medicina|psicolog[ií]a|odontolog[ií]a)\b/i,
  },
  {
    topicId: "codigo-apps-ia",
    pattern:
      /\b(videojuego\w*|programar|c[oó]digo|software|aplicacion\w*|apps?\b|ciberseguridad|hack\w*|inteligencia artificial|freecodecamp|web|nube|redes)\b/i,
  },
  {
    topicId: "arte-cine-diseno",
    pattern:
      /\b(cine|pel[ií]cula\w*|audiovisual\w*|dafo|bellas artes|unabap|fotograf[ií]a|dibuj\w*|ilustraci[oó]n|dise[ñn]o gr[aá]fico|arquitectura|arte|museo\w*|blender|figma)\b/i,
  },
  {
    topicId: "naturaleza-ambiente",
    pattern:
      /\b(naturaleza|biodiversidad|sernanp|guardaparque\w*|bosque\w*|medio ambiente|ambiental|ecolog[ií]a|animales|conservaci[oó]n|sostenib\w*|energ[ií]as? limpias?)\b/i,
  },
  {
    topicId: "maquinas-construccion",
    pattern:
      /\b(m[aá]quina\w*|motor\w*|rob[oó]tica|automatizaci[oó]n|mecatr[oó]nica|mec[aá]nica|electricidad|electr[oó]nica|circuitos?|arduino|construcci[oó]n|puentes?|tinkercad)\b/i,
  },
  {
    topicId: "negocios-emprender",
    pattern:
      /\b(emprend\w*|negocio\w*|empresa\w*|tu empresa|proinn[oó]vate|exportar|comercio exterior|marketing|finanzas|log[ií]stica|econom[ií]a|contabilidad|administraci[oó]n)\b/i,
  },
  {
    topicId: "personas-educacion-cultura",
    pattern:
      /\b(ense[ñn]ar|profesor\w*|docente\w*|educaci[oó]n|eesp|pedag[oó]gic\w*|derecho|leyes|abogad\w*|trabajo social|gastronom[ií]a|cocina|chef|turismo|hoteler[ií]a)\b/i,
  },
];

export function findMatchingCuriosityTopic(text: string): CuriosityTopic | null {
  const normalized = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  for (const { topicId, pattern } of TOPIC_KEYWORD_PATTERNS) {
    if (pattern.test(normalized)) {
      return CURIOSITY_TOPICS.find((t) => t.id === topicId) ?? null;
    }
  }
  return null;
}

export function getEntityScopeLabel(href: string): string {
  return /\.(?:gob\.pe|org\.pe|cultura\.pe|edu\.pe)(?:\/|$)/i.test(href)
    ? "En Perú"
    : "Recurso recomendado";
}

export function buildParentTopicWhatsappUrl(topic: CuriosityTopic): string {
  const firstEntity = topic.ecosistemaPeru[0];
  const lines = [
    `Mira esto sobre *${topic.title}* que encontré para explorar:`,
    ``,
    `${topic.hook}`,
    ``,
    `• *Idea gratuita para probar:* ${topic.ideaGratuita}`,
    firstEntity
      ? `• *${getEntityScopeLabel(firstEntity.href)}:* ${firstEntity.name} (${firstEntity.href})`
      : "",
  ].filter(Boolean);
  return `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
}
