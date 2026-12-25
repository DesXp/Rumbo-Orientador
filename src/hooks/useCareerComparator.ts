"use client";

import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";

interface RecordExploredCareerFn {
  (career: { id: string; nombre: string; area: string }): void;
}

export function useCareerComparator(
  items: CatalogExplorerItem[],
  recordExploredCareer: RecordExploredCareerFn,
  maxCompare = 3
) {
  const [detailItem, setDetailItem] = useState<CatalogExplorerItem | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const compareItems = useMemo(
    () =>
      compareIds
        .map((id) => items.find((i) => i.career.id === id))
        .filter((x): x is CatalogExplorerItem => Boolean(x)),
    [compareIds, items]
  );

  const openDetail = useCallback(
    (item: CatalogExplorerItem) => {
      recordExploredCareer({
        id: item.career.id,
        nombre: item.career.nombre,
        area: item.career.area,
      });
      setDetailItem(item);
    },
    [recordExploredCareer]
  );

  const toggleCompare = useCallback(
    (id: string) => {
      const found = items.find((i) => i.career.id === id);
      if (found && !compareIds.includes(id)) {
        recordExploredCareer({
          id: found.career.id,
          nombre: found.career.nombre,
          area: found.career.area,
        });
      }
      setCompareIds((prev) => {
        if (prev.includes(id)) return prev.filter((x) => x !== id);
        if (prev.length >= maxCompare) {
          toast.info(
            `Máximo ${maxCompare} carreras en el comparador. Quita una para agregar otra.`
          );
          return prev;
        }
        return [...prev, id];
      });
    },
    [compareIds, items, maxCompare, recordExploredCareer]
  );

  return {
    detailItem,
    setDetailItem,
    openDetail,
    compareIds,
    setCompareIds,
    compareItems,
    toggleCompare,
  };
}
