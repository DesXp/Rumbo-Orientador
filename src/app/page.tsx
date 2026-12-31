import type { Metadata } from "next";
import { loadCatalogExplorerItems } from "@/lib/catalog-items";
import { OrientadorApp } from "@/features/shell/OrientadorApp";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const catalogItems = loadCatalogExplorerItems();
  return <OrientadorApp catalogItems={catalogItems} />;
}
