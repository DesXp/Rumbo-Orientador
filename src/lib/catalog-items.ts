import type { CatalogExplorerItem } from "@/types/catalog";
import {
  loadCareerEnrichment,
  loadOfficialCareers,
} from "@/lib/data-loader";

export function loadCatalogExplorerItems(): CatalogExplorerItem[] {
  const careers = loadOfficialCareers();
  const enrichmentFile = loadCareerEnrichment();

  return careers.map((career) => {
    const enr = enrichmentFile.carreras[career.id];
    return {
      career,
      diaReal: enr?.diaReal ?? "",
      entornos: enr?.entornos ?? [],
      nivelTransformacion: enr?.radarIa.nivelTransformacion ?? "media",
      automatiza: enr?.radarIa.automatiza ?? [],
      habilidadesHumanas: enr?.radarIa.habilidadesHumanas ?? [],
      microRetoTitulo: enr?.radarIa.microReto7Dias.titulo ?? "",
      microRetoDuracion: enr?.radarIa.microReto7Dias.duracionHoras ?? "",
    };
  });
}

export function loadCatalogItemById(id: string): CatalogExplorerItem | null {
  const normalized = id.trim().toUpperCase();
  if (!/^C\d{2}$/.test(normalized)) return null;
  const items = loadCatalogExplorerItems();
  return items.find((item) => item.career.id === normalized) ?? null;
}
