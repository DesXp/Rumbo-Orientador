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

export function buildParentTopicWhatsappUrl(topic: CuriosityTopic): string {
  const firstEntity = topic.ecosistemaPeru[0];
  const lines = [
    `Mira esto sobre *${topic.title}* que encontré para explorar:`,
    ``,
    `${topic.hook}`,
    ``,
    `• *Idea gratuita para probar:* ${topic.ideaGratuita}`,
    firstEntity ? `• *En Perú:* ${firstEntity.name} (${firstEntity.href})` : "",
  ].filter(Boolean);
  return `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
}
