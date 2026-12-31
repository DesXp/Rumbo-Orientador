import type { CareerCsvRow } from "@/lib/schemas";

export interface CatalogExplorerItem {
  career: CareerCsvRow;
  diaReal: string;
  entornos?: string[];
  nivelTransformacion: "alta" | "media-alta" | "media" | "baja-media";
  automatiza: string[];
  habilidadesHumanas: string[];
  microRetoTitulo: string;
  microRetoDuracion: string;
}