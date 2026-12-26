import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadOfficialCareers } from "@/lib/data-loader";
import { loadCatalogItemById } from "@/lib/catalog-items";
import { getRelatedCareers } from "@/lib/related-careers";
import { CareerPageClient } from "@/components/rumbo/CareerPageClient";

interface CareerPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return loadOfficialCareers().map((c) => ({ id: c.id }));
}

export async function generateMetadata({
  params,
}: CareerPageProps): Promise<Metadata> {
  const { id } = await params;
  const item = loadCatalogItemById(id);
  if (!item) {
    return { title: "Carrera no encontrada | Rumbo Vocacional Perú" };
  }
  return {
    title: `${item.career.nombre} | Rumbo Vocacional Perú`,
    description: `${item.career.area} · ${item.career.tipo} (${item.career.duracion_anios} años). Realidad laboral, costos referenciales en soles, recursos gratuitos y becas en Perú.`,
  };
}

export default async function CareerDetailPage({ params }: CareerPageProps) {
  const { id } = await params;
  const item = loadCatalogItemById(id);
  if (!item) notFound();

  const related = getRelatedCareers(item.career, loadOfficialCareers(), 4);

  return <CareerPageClient item={item} related={related} />;
}
