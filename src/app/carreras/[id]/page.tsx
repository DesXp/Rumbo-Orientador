import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadOfficialCareers } from "@/lib/data-loader";
import { loadCatalogItemById } from "@/lib/catalog-items";
import { getRelatedCareers } from "@/lib/related-careers";
import { CareerPageClient } from "@/features/catalog/CareerPageClient";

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
  const title = `${item.career.nombre} | Rumbo Vocacional Perú`;
  const description = `${item.career.area} · ${item.career.tipo} (${item.career.duracion_anios} años). Realidad laboral, costos referenciales en soles, recursos gratuitos y becas en Perú.`;
  const canonicalPath = `/carreras/${item.career.id}`;
  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title,
      description,
      url: canonicalPath,
      siteName: "Rumbo Perú",
      locale: "es_PE",
      type: "article",
    },
  };
}

export default async function CareerDetailPage({ params }: CareerPageProps) {
  const { id } = await params;
  const officialCareers = loadOfficialCareers();
  const item = loadCatalogItemById(id);
  if (!item) notFound();

  const related = getRelatedCareers(item.career, officialCareers, 4);

  return (
    <CareerPageClient
      item={item}
      related={related}
      totalCareers={officialCareers.length}
    />
  );
}
