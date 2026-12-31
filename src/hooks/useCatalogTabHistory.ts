"use client";

import { useCallback, useEffect, useState } from "react";
import type { CatalogTab } from "@/features/catalog/CatalogModeTabs";

const VALID_TABS = new Set<CatalogTab>([
  "explorar",
  "mapa",
  "curiosidad",
  "comparar",
]);

function readTabFromUrl(): CatalogTab {
  if (typeof window === "undefined") return "explorar";
  const raw = new URLSearchParams(window.location.search).get("tab");
  if (raw && VALID_TABS.has(raw as CatalogTab)) {
    return raw as CatalogTab;
  }
  return "explorar";
}

function buildCatalogUrl(tab: CatalogTab): string {
  return tab === "explorar" ? "/?vista=catalogo" : `/?vista=catalogo&tab=${tab}`;
}

/**
 * Sincroniza la pestaña activa del Catálogo con `?vista=catalogo&tab=...`
 * para que Atrás/Adelante del navegador y recargar recuerden Mapa, Comparador o Por curiosidad.
 */
export function useCatalogTabHistory(initial: CatalogTab = "explorar") {
  const [tab, setTabState] = useState<CatalogTab>(initial);

  useEffect(() => {
    setTabState(readTabFromUrl());
    function handlePopState() {
      const vista = new URLSearchParams(window.location.search).get("vista");
      if (vista === "catalogo") {
        setTabState(readTabFromUrl());
      }
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const setTab = useCallback((next: CatalogTab, options?: { push?: boolean }) => {
    setTabState(next);
    if (typeof window === "undefined" || options?.push === false) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("vista") !== "catalogo") return;
    const target = buildCatalogUrl(next);
    const current = window.location.pathname + window.location.search;
    if (current !== target) {
      window.history.pushState(null, "", target);
    }
  }, []);

  return [tab, setTab] as const;
}
