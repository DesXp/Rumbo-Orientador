import type { CareerCsvRow } from "@/lib/schemas";

export interface RelatedCareerItem {
  career: CareerCsvRow;
  reason: string;
}

function normalizeToken(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function getRelatedCareers(
  current: CareerCsvRow,
  allCareers: CareerCsvRow[],
  limit = 4
): RelatedCareerItem[] {
  const currentInterests = new Set(current.intereses_afines.map(normalizeToken));
  const currentCourses = new Set(current.cursos_relacionados.map(normalizeToken));

  const scored = allCareers
    .filter((candidate) => candidate.id !== current.id)
    .map((candidate) => {
      const sharedInterests = candidate.intereses_afines.filter((i) =>
        currentInterests.has(normalizeToken(i))
      );
      const sharedCourses = candidate.cursos_relacionados.filter((c) =>
        currentCourses.has(normalizeToken(c))
      );
      const sameArea = candidate.area === current.area;
      const isComplementaryTech =
        current.tipo !== "Programa técnico" &&
        candidate.tipo === "Programa técnico";
      const isPublicAlt =
        current.pension_mensual_min_soles_ref > 0 &&
        candidate.pension_mensual_min_soles_ref === 0;

      const score =
        sharedInterests.length * 3 +
        sharedCourses.length * 2 +
        (sameArea ? 2 : 0) +
        (isComplementaryTech ? 1 : 0) +
        (isPublicAlt ? 1 : 0);

      let reason = `Área ${candidate.area}`;
      if (sharedInterests.length > 0) {
        reason = `Afín en ${sharedInterests.slice(0, 2).join(" y ")}`;
      } else if (sharedCourses.length > 0) {
        reason = `Comparte ${sharedCourses[0]}`;
      } else if (sameArea && isComplementaryTech) {
        reason = `Misma área · Opción técnica (${candidate.duracion_anios} años)`;
      } else if (sameArea && isPublicAlt) {
        reason = `Misma área · Pública sin pensión`;
      }

      return { career: candidate, reason, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map(({ career, reason }) => ({
    career,
    reason,
  }));
}
