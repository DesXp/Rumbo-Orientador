"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  CAREER_LIST_TTL_MS,
  readLocalWithTtl,
  writeLocalWithTtl,
} from "@/lib/local-storage-ttl";

const SAVED_CAREERS_KEY = "rumbo_saved_careers_v1";

/**
 * Lista local y sin límite de carreras marcadas con "Me llama"
 * (TTL 7 días para continuidad móvil; solo IDs públicos y se borra con "Salir y borrar de esta PC").
 */
export function useSavedCareers() {
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    const stored = readLocalWithTtl<string[]>(SAVED_CAREERS_KEY, {
      ttlMs: CAREER_LIST_TTL_MS,
    });
    if (Array.isArray(stored)) {
      setSavedIds(stored.filter((id): id is string => typeof id === "string"));
    }
  }, []);

  const toggleSaved = useCallback(
    (id: string, name?: string) => {
      const exists = savedIds.includes(id);
      const next = exists
        ? savedIds.filter((x) => x !== id)
        : [...savedIds, id];
      setSavedIds(next);
      writeLocalWithTtl(SAVED_CAREERS_KEY, next);

      toast.success(
        exists
          ? `Quitada de “Me llaman”${name ? `: ${name}` : ""}.`
          : `Guardada en “Me llaman”${name ? `: ${name}` : ""}.`,
        { id: "saved-career-toast" }
      );
    },
    [savedIds]
  );

  return { savedIds, toggleSaved };
}
