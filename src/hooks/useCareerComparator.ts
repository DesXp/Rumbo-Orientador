"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { CatalogExplorerItem } from "@/types/catalog";
import {
  CAREER_LIST_TTL_MS,
  readLocalWithTtl,
  writeLocalWithTtl,
} from "@/lib/local-storage-ttl";

const COMPARE_CAREERS_KEY = "rumbo_compare_careers_v1";

interface RecordExploredCareerFn {
  (career: { id: string; nombre: string; area: string }): void;
}

export function useCareerComparator(
  items: CatalogExplorerItem[],
  recordExploredCareer: RecordExploredCareerFn,
  maxCompare = 3
) {
  const [detailItem, setDetailItem] = useState<CatalogExplorerItem | null>(null);
  const [compareIds, setCompareIdsState] = useState<string[]>([]);

  useEffect(() => {
    const validIds = new Set<string>(items.map((i) => i.career.id));
    const stored = readLocalWithTtl<string[]>(COMPARE_CAREERS_KEY, {
      ttlMs: CAREER_LIST_TTL_MS,
    });
    if (Array.isArray(stored)) {
      const cleaned = stored
        .filter((id): id is string => typeof id === "string" && validIds.has(id))
        .slice(0, maxCompare);
      setCompareIdsState(cleaned);
    }
  }, [items, maxCompare]);

  const persistCompareIds = useCallback((next: string[]) => {
    setCompareIdsState(next);
    writeLocalWithTtl(COMPARE_CAREERS_KEY, next);
  }, []);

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
      const isAlreadyComparing = compareIds.includes(id);

      if (!isAlreadyComparing && compareIds.length >= maxCompare) {
        toast.info(
          `Máximo ${maxCompare} carreras en el comparador. Quita una para agregar otra.`,
          { id: "compare-limit-toast" }
        );
        return;
      }

      if (!isAlreadyComparing) {
        const found = items.find((i) => i.career.id === id);
        if (found) {
          recordExploredCareer({
            id: found.career.id,
            nombre: found.career.nombre,
            area: found.career.area,
          });
        }
      }

      const next = isAlreadyComparing
        ? compareIds.filter((x) => x !== id)
        : [...compareIds, id].slice(0, maxCompare);
      persistCompareIds(next);
    },
    [compareIds, items, maxCompare, persistCompareIds, recordExploredCareer]
  );

  const setCompareIds = useCallback(
    (ids: string[]) => {
      const validIds = new Set<string>(items.map((i) => i.career.id));
      const unique = Array.from(new Set(ids)).filter((id) => validIds.has(id)).slice(0, maxCompare);
      persistCompareIds(unique);
    },
    [items, maxCompare, persistCompareIds]
  );

  const clearCompare = useCallback(() => {
    persistCompareIds([]);
  }, [persistCompareIds]);

  return {
    detailItem,
    setDetailItem,
    openDetail,
    compareIds,
    setCompareIds,
    clearCompare,
    compareItems,
    toggleCompare,
  };
}
