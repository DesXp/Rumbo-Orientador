import { loadCatalogExplorerItems } from "@/lib/catalog-items";
import { OrientadorApp } from "@/components/OrientadorApp";

export default function HomePage() {
  const catalogItems = loadCatalogExplorerItems();
  return <OrientadorApp catalogItems={catalogItems} />;
}
