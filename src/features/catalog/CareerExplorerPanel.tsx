"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import type { CatalogExplorerItem } from "@/types/catalog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { CatalogCareerDetail } from "@/features/catalog/CatalogCareerDetail";
import { CatalogCompareGrid } from "@/features/catalog/CatalogCompareGrid";
import { CatalogDirectoryIndex } from "@/features/catalog/CatalogDirectoryIndex";
import { CatalogExploreToolbar } from "@/features/catalog/CatalogExploreToolbar";
import { CatalogStickyCompareBar } from "@/features/catalog/CatalogStickyCompareBar";
import {
  CatalogFilterBar,
  type CatalogDisplayMode,
  type CatalogTypeFilter,
} from "@/features/catalog/CatalogFilterBar";
import {
  CatalogGalleryGrid,
  type CatalogSortBy,
} from "@/features/catalog/CatalogGalleryGrid";
import {
  CatalogModeTabs,
} from "@/features/catalog/CatalogModeTabs";
import { CatalogQuickInspector } from "@/features/catalog/CatalogQuickInspector";
import { CatalogQuickTable } from "@/features/catalog/CatalogQuickTable";
import { CatalogSankeyMap } from "@/features/catalog/CatalogSankeyMap";
import { CuriosityExplorer } from "@/features/catalog/CuriosityExplorer";
import { SETPOINT_INTERESTS } from "@/lib/sjt-content";
import {
  ACTIVITY_DOMAINS,
  getCareerActivityDomain,
  type ActivityDomainId,
} from "@/lib/career-guidance-tags";
import { getCareerSalaryRange } from "@/lib/career-ui-meta";
import { getStudentMemoryChips, hasStudentMemorySignals } from "@/lib/student-memory";
import { normalizeText } from "@/lib/utils";
import { useStudentMemory } from "@/hooks/useStudentMemory";
import { useCareerComparator } from "@/hooks/useCareerComparator";
import { useCatalogTabHistory } from "@/hooks/useCatalogTabHistory";
import { useSavedCareers } from "@/hooks/useSavedCareers";
import type { FamilyCatalogPreset } from "@/features/family/LandingFamilySection";

interface CareerExplorerPanelProps {
  items: CatalogExplorerItem[];
  initialCareerId?: string | null;
  onClearInitialCareer?: () => void;
  initialPreset?: FamilyCatalogPreset | null;
  onClearInitialPreset?: () => void;
  onStartGuided: () => void;
  onEstimateFamilyCost: (id: string) => void;
}

const SEMANTIC_ALIASES: Record<string, string[]> = {
  programacion: ["software", "sistemas", "computacion", "datos", "informatica", "web", "redes"],
  codigo: ["software", "sistemas", "computacion", "datos", "redes"],
  ti: ["software", "sistemas", "redes", "ciberseguridad", "datos"],
  salud: ["medicina", "enfermeria", "psicologia", "nutricion", "farmacia", "laboratorio"],
  dinero: ["finanzas", "contabilidad", "economia", "administracion", "negocios"],
  empresa: ["administracion", "negocios", "marketing", "contabilidad", "comercio"],
  dibujo: ["diseno", "arquitectura", "grafico", "audiovisual", "animacion"],
  maquinas: ["mecanica", "mecatronica", "electricidad", "electronica", "industrial"],
  gratis: ["publica", "estatal", "0"],
  estatal: ["publica", "0"],
};

export function CareerExplorerPanel({
  items,
  initialCareerId = null,
  onClearInitialCareer,
  initialPreset = null,
  onClearInitialPreset,
  onStartGuided,
  onEstimateFamilyCost,
}: CareerExplorerPanelProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [tab, setTab] = useCatalogTabHistory("explorar");
  const [displayMode, setDisplayMode] = useState<CatalogDisplayMode>("galeria");
  const [sortBy, setSortBy] = useState<CatalogSortBy>("sector");
  const [previewItem, setPreviewItem] = useState<CatalogExplorerItem | null>(null);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [mobileDirectoryOpen, setMobileDirectoryOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<CatalogTypeFilter>("todas");
  const [areaFilter, setAreaFilter] = useState<string>("todas");
  const [activityFilter, setActivityFilter] = useState<ActivityDomainId | "todas">("todas");
  const [savedOnly, setSavedOnly] = useState(false);
  const [hideCosts, setHideCosts] = useState(true);
  const [publicOnly, setPublicOnly] = useState(false);
  const [page, setPage] = useState({ key: "", n: 12 });

  function openComparatorTab() {
    setTab("comparar");
    requestAnimationFrame(() => {
      if (!sectionRef.current) return;
      const top =
        sectionRef.current.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    });
  }

  function handleOpenPreview(item: CatalogExplorerItem) {
    setDirectoryOpen(false);
    setPreviewItem(item);
  }

  function handleToggleDirectoryDesktop() {
    setDirectoryOpen((prev) => {
      const next = !prev;
      if (next) setPreviewItem(null);
      return next;
    });
  }

  function applyPresetInternal(preset: FamilyCatalogPreset) {
    if ("area" in preset) {
      setTab("explorar");
      setAreaFilter(preset.area);
      setPublicOnly(false);
      setTypeFilter(preset.type ?? "todas");
      setQuery("");
    } else if ("type" in preset) {
      setTab("explorar");
      setTypeFilter(preset.type === "publica" ? "todas" : preset.type);
      setPublicOnly(preset.type === "publica");
      setAreaFilter("todas");
      setQuery("");
    } else if ("tab" in preset) {
      setTab(preset.tab);
    } else if ("careerId" in preset) {
      const found = items.find((i) => i.career.id === preset.careerId);
      setTab("explorar");
      if (found) openDetail(found);
    }
  }

  const filterKey = `${query}|${typeFilter}|${areaFilter}|${activityFilter}|${savedOnly}|${publicOnly}`;
  const visibleN = page.key === filterKey ? page.n : 12;
  const { memory: studentMemory, recordExploredCareer, removeChip } = useStudentMemory();
  const { savedIds, toggleSaved } = useSavedCareers();
  const { detailItem, setDetailItem, openDetail, compareIds, setCompareIds, clearCompare, compareItems, toggleCompare } =
    useCareerComparator(items, recordExploredCareer);

  useEffect(() => {
    if (!initialCareerId) return;
    const found = items.find((i) => i.career.id === initialCareerId);
    if (found) {
      setTab("explorar");
      openDetail(found);
    }
    onClearInitialCareer?.();
  }, [initialCareerId, items, onClearInitialCareer, openDetail, setTab]);

  useEffect(() => {
    if (!initialPreset) return;
    applyPresetInternal(initialPreset);
    onClearInitialPreset?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPreset]);

  const hasMemoryContext = hasStudentMemorySignals(studentMemory);
  const memoryPreviewChips = useMemo(
    () => getStudentMemoryChips(studentMemory).slice(0, 4),
    [studentMemory]
  );

  function applyMemoryToCatalog() {
    setTab("explorar");
    setTypeFilter(
      studentMemory.preferenciaModalidad === "tecnica"
        ? "tecnica"
        : studentMemory.preferenciaModalidad === "universitaria"
          ? "universitaria"
          : "todas"
    );
    setPublicOnly(
      studentMemory.presupuestoMensual === 0 ||
        studentMemory.preferenciaModalidad === "publica"
    );
    const preferredArea =
      studentMemory.areasExploradas[0] ??
      SETPOINT_INTERESTS.find((i) => i.id === studentMemory.interesesIds[0])?.areasCsv[0];
    if (preferredArea) setAreaFilter(preferredArea);
  }

  function resetFilters() {
    setQuery("");
    setTypeFilter("todas");
    setAreaFilter("todas");
    setActivityFilter("todas");
    setSavedOnly(false);
    setPublicOnly(false);
  }

  const areaCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      const c = item.career;
      if (!map.has(c.area)) map.set(c.area, 0);
      if (typeFilter === "tecnica" && c.tipo !== "Programa técnico") continue;
      if (typeFilter === "universitaria" && c.tipo !== "Carrera universitaria") continue;
      if (publicOnly && c.pension_mensual_min_soles_ref !== 0) continue;
      if (activityFilter !== "todas" && getCareerActivityDomain(c).id !== activityFilter) continue;
      if (savedOnly && !savedIds.includes(c.id)) continue;
      map.set(c.area, (map.get(c.area) ?? 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], "es"));
  }, [items, typeFilter, publicOnly, activityFilter, savedOnly, savedIds]);

  const activityCounts = useMemo(() => {
    const map = new Map<ActivityDomainId, number>();
    for (const d of ACTIVITY_DOMAINS) map.set(d.id, 0);
    for (const item of items) {
      const c = item.career;
      if (typeFilter === "tecnica" && c.tipo !== "Programa técnico") continue;
      if (typeFilter === "universitaria" && c.tipo !== "Carrera universitaria") continue;
      if (publicOnly && c.pension_mensual_min_soles_ref !== 0) continue;
      if (areaFilter !== "todas" && c.area !== areaFilter) continue;
      if (savedOnly && !savedIds.includes(c.id)) continue;
      const domId = getCareerActivityDomain(c).id;
      map.set(domId, (map.get(domId) ?? 0) + 1);
    }
    return map;
  }, [items, typeFilter, publicOnly, areaFilter, savedOnly, savedIds]);

  const filtered = useMemo(() => {
    const normQuery = normalizeText(query.trim());
    const expandedTerms = new Set<string>();
    if (normQuery) {
      for (const word of normQuery.split(/\s+/).filter(Boolean)) {
        expandedTerms.add(word);
        const aliases = SEMANTIC_ALIASES[word];
        if (aliases) aliases.forEach((a) => expandedTerms.add(a));
      }
    }

    const list = items.filter(({ career }) => {
      if (typeFilter === "tecnica" && career.tipo !== "Programa técnico") return false;
      if (typeFilter === "universitaria" && career.tipo !== "Carrera universitaria") return false;
      if (publicOnly && career.pension_mensual_min_soles_ref !== 0) return false;
      if (areaFilter !== "todas" && career.area !== areaFilter) return false;
      if (activityFilter !== "todas" && getCareerActivityDomain(career).id !== activityFilter) return false;
      if (savedOnly && !savedIds.includes(career.id)) return false;

      if (expandedTerms.size > 0) {
        const haystack = normalizeText(
          [
            career.nombre,
            career.area,
            career.tipo,
            career.intereses_afines.join(" "),
            career.salidas_laborales.join(" "),
          ].join(" ")
        );
        if (!Array.from(expandedTerms).some((term) => haystack.includes(term))) {
          return false;
        }
      }
      return true;
    });

    if (displayMode === "galeria") {
      list.sort((a, b) => {
        if (sortBy === "nombre") {
          return a.career.nombre.localeCompare(b.career.nombre, "es");
        }
        if (sortBy === "pension") {
          return (
            a.career.pension_mensual_min_soles_ref -
              b.career.pension_mensual_min_soles_ref ||
            a.career.pension_mensual_max_soles_ref -
              b.career.pension_mensual_max_soles_ref
          );
        }
        if (sortBy === "salario") {
          return (
            getCareerSalaryRange(b.career.id).min -
            getCareerSalaryRange(a.career.id).min
          );
        }
        return (
          a.career.area.localeCompare(b.career.area, "es") ||
          a.career.nombre.localeCompare(b.career.nombre, "es")
        );
      });
    }
    return list;
  }, [items, query, typeFilter, areaFilter, activityFilter, savedOnly, savedIds, publicOnly, displayMode, sortBy]);

  const activeFilterChips = useMemo(() => {
    const chips: Array<{ id: string; label: string; onRemove: () => void }> = [];
    if (query.trim()) {
      chips.push({
        id: "query",
        label: `Búsqueda: “${query.trim()}”`,
        onRemove: () => setQuery(""),
      });
    }
    if (typeFilter !== "todas") {
      chips.push({
        id: "type",
        label: typeFilter === "tecnica" ? "Técnica 3 años" : "Universitaria",
        onRemove: () => setTypeFilter("todas"),
      });
    }
    if (areaFilter !== "todas") {
      chips.push({
        id: "area",
        label: `Área: ${areaFilter}`,
        onRemove: () => setAreaFilter("todas"),
      });
    }
    if (activityFilter !== "todas") {
      const dom = ACTIVITY_DOMAINS.find((d) => d.id === activityFilter);
      chips.push({
        id: "activity",
        label: `Actividad: ${dom?.shortLabel ?? activityFilter}`,
        onRemove: () => setActivityFilter("todas"),
      });
    }
    if (savedOnly) {
      chips.push({
        id: "saved",
        label: "Solo Me llaman",
        onRemove: () => setSavedOnly(false),
      });
    }
    if (publicOnly) {
      chips.push({
        id: "public",
        label: "Con opción estatal",
        onRemove: () => setPublicOnly(false),
      });
    }
    return chips;
  }, [query, typeFilter, areaFilter, activityFilter, savedOnly, publicOnly]);

  const activeItems = displayMode === "tabla" ? filtered : filtered.slice(0, visibleN);

  return (
    <section
      ref={sectionRef}
      id="explorador-carreras"
      aria-label={`Catálogo de ${items.length} carreras en Perú`}
      className="no-print w-full scroll-mt-24 space-y-6 pb-24"
    >
      <CatalogModeTabs
        totalCareers={items.length}
        filteredCount={filtered.length}
        compareCount={compareItems.length}
        activeTab={tab}
        onTabChange={setTab}
        hasMemoryContext={hasMemoryContext}
        memoryChips={memoryPreviewChips}
        onRemoveMemoryChip={removeChip}
        onApplyMemory={applyMemoryToCatalog}
      />

      {/* VISTA 1: EXPLORAR (Índice lateral opcional + Galería / Tabla + Vista rápida) */}
      {tab === "explorar" && (
        <div
          id="catalog-panel-explorar"
          role="tabpanel"
          aria-labelledby="catalog-tab-explorar"
          className="space-y-5"
        >
          <CatalogFilterBar
            query={query}
            onQueryChange={setQuery}
            displayMode={displayMode}
            onDisplayModeChange={setDisplayMode}
            filteredCount={filtered.length}
            typeFilter={typeFilter}
            onTypeFilterChange={setTypeFilter}
            areaFilter={areaFilter}
            onAreaFilterChange={setAreaFilter}
            areaCounts={areaCounts}
            activityFilter={activityFilter}
            onActivityFilterChange={setActivityFilter}
            activityCounts={activityCounts}
            savedOnly={savedOnly}
            savedCount={savedIds.length}
            onToggleSavedOnly={() => setSavedOnly((prev) => !prev)}
            publicOnly={publicOnly}
            onTogglePublicOnly={() => setPublicOnly((prev) => !prev)}
            activeFilterChips={activeFilterChips}
            onResetFilters={resetFilters}
          />

          <CatalogExploreToolbar
            filteredCount={filtered.length}
            directoryOpen={directoryOpen}
            showCostToggle={displayMode === "galeria"}
            hideCosts={hideCosts}
            onToggleDirectoryDesktop={handleToggleDirectoryDesktop}
            onOpenMobileDirectory={() => setMobileDirectoryOpen(true)}
            onOpenMap={() => setTab("mapa")}
            onToggleHideCosts={() => setHideCosts((prev) => !prev)}
          />

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5]/50 p-10 text-center">
              <p className="text-base font-bold text-[#0E1117]">
                {areaFilter !== "todas" && typeFilter !== "todas"
                  ? `${areaFilter} no tiene carreras en modalidad ${typeFilter === "tecnica" ? "Técnica 3 años" : "Universitaria"}.`
                  : "No encontramos carreras con esa combinación de filtros."}
              </p>
              <p className="mt-1 text-sm text-[#4E5563]">
                {areaFilter !== "todas" && typeFilter !== "todas"
                  ? "Puedes ver esta área en todas las modalidades o quitar el filtro de área."
                  : "Quita alguno de los filtros activos arriba o vuelve a ver el catálogo completo."}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                {areaFilter !== "todas" && typeFilter !== "todas" && (
                  <Button variant="primary" onClick={() => setTypeFilter("todas")}>
                    <span>Ver {areaFilter} en todas las modalidades</span>
                  </Button>
                )}
                <Button variant="outline" onClick={resetFilters}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Limpiar todos los filtros</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
              {/* Índice lateral colapsable en xl+ (se oculta si Vista rápida está abierta) */}
              {directoryOpen && !previewItem && (
                <div className="hidden w-[252px] shrink-0 xl:sticky xl:top-24 xl:block">
                  <CatalogDirectoryIndex
                    items={filtered}
                    selectedCareerId={detailItem?.career.id ?? null}
                    onSelectCareer={handleOpenPreview}
                    onOpenSankeyMap={() => {
                      setDirectoryOpen(false);
                      setTab("mapa");
                    }}
                    onClose={() => setDirectoryOpen(false)}
                  />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <h2 className="sr-only">Resultados del catálogo de carreras</h2>
                {displayMode === "tabla" ? (
                  <CatalogQuickTable
                    items={activeItems}
                    compareIds={compareIds}
                    selectedId={previewItem?.career.id ?? null}
                    compact={Boolean(previewItem || directoryOpen)}
                    onSelectPreview={handleOpenPreview}
                    onOpenDetail={openDetail}
                    onToggleCompare={toggleCompare}
                  />
                ) : (
                  <CatalogGalleryGrid
                    items={activeItems}
                    sortBy={sortBy}
                    onSortByChange={(next) => {
                      setSortBy(next);
                      if (next === "pension" || next === "salario") {
                        setHideCosts(false);
                      }
                    }}
                    compareIds={compareIds}
                    savedIds={savedIds}
                    hideCosts={hideCosts}
                    detailCareerId={detailItem?.career.id ?? null}
                    previewCareerId={previewItem?.career.id ?? null}
                    singleColumn={Boolean(previewItem)}
                    onPreview={handleOpenPreview}
                    onOpenDetail={openDetail}
                    onToggleCompare={toggleCompare}
                    onToggleSaved={toggleSaved}
                  />
                )}

                {displayMode === "galeria" && filtered.length > visibleN && (
                  <div className="mt-8 flex justify-center">
                    <Button
                      variant="outline"
                      onClick={() => setPage({ key: filterKey, n: visibleN + 12 })}
                    >
                      Ver más carreras ({filtered.length - visibleN} restantes)
                    </Button>
                  </div>
                )}

                <p className="mt-6 text-xs text-[#71717A]">
                  *En instituciones estatales no se cobra pensión mensual (considera admisión, matrícula y materiales). Convalidable*: sujeto a convenio vigente. Conocimientos y aptitudes: curados desde ESCO (Comisión Europea). Montos referenciales Perú.
                </p>
              </div>

              {previewItem && (
                <div className="hidden w-[340px] shrink-0 xl:sticky xl:top-24 xl:block">
                  <CatalogQuickInspector
                    item={previewItem}
                    isComparing={compareIds.includes(previewItem.career.id)}
                    isSaved={savedIds.includes(previewItem.career.id)}
                    hideCosts={hideCosts}
                    onShowCosts={() => setHideCosts(false)}
                    onOpenDetail={() => openDetail(previewItem)}
                    onToggleCompare={() => toggleCompare(previewItem.career.id)}
                    onToggleSaved={() =>
                      toggleSaved(previewItem.career.id, previewItem.career.nombre)
                    }
                    onClose={() => setPreviewItem(null)}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === "mapa" && (
        <div id="catalog-panel-mapa" role="tabpanel" aria-labelledby="catalog-tab-mapa">
          <CatalogSankeyMap
            items={items}
            savedIds={savedIds}
            compareIds={compareIds}
            memoryCareerIds={studentMemory.carrerasExploradas.map((c) => c.id)}
            memoryAreas={studentMemory.areasExploradas}
            onOpenDetail={openDetail}
            onToggleSaved={toggleSaved}
            onToggleCompare={toggleCompare}
            onApplyPresetToGallery={applyPresetInternal}
            onFilterByActivity={(actId) => {
              resetFilters();
              setActivityFilter(actId);
              setTab("explorar");
            }}
          />
        </div>
      )}

      {tab === "curiosidad" && (
        <div id="catalog-panel-curiosidad" role="tabpanel" aria-labelledby="catalog-tab-curiosidad">
          <CuriosityExplorer items={items} onOpenDetail={openDetail} />
        </div>
      )}

      {tab === "comparar" && (
        <div id="catalog-panel-comparar" role="tabpanel" aria-labelledby="catalog-tab-comparar">
          <CatalogCompareGrid
            items={compareItems} allItems={items} savedIds={savedIds} studentMemory={studentMemory}
            onSelectCompareIds={setCompareIds} onClearCompare={clearCompare} onStartGuided={onStartGuided}
            onRemove={toggleCompare} onOpenDetail={setDetailItem} onBackToExplore={() => setTab("explorar")}
          />
        </div>
      )}

      {tab === "explorar" && (
        <CatalogStickyCompareBar
          items={compareItems}
          onRemove={toggleCompare}
          onOpenComparator={openComparatorTab}
        />
      )}

      {/* Índice en diálogo para tablet/móvil (< xl) */}
      <Dialog open={mobileDirectoryOpen} onOpenChange={setMobileDirectoryOpen}>
        <DialogContent className="max-h-[86vh] w-[94vw] max-w-[420px] overflow-hidden border border-[#E4E4E7] bg-white p-0">
          <DialogTitle className="sr-only">
            Índice rápido de carreras por sector
          </DialogTitle>
          <CatalogDirectoryIndex
            inDialog
            items={filtered}
            selectedCareerId={detailItem?.career.id ?? null}
            onSelectCareer={(item) => {
              setMobileDirectoryOpen(false);
              openDetail(item);
            }}
            onOpenSankeyMap={() => {
              setMobileDirectoryOpen(false);
              setTab("mapa");
            }}
            onClose={() => setMobileDirectoryOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(detailItem)}
        onOpenChange={(open) => {
          if (!open) setDetailItem(null);
        }}
      >
        <DialogContent className="max-h-[94vh] w-full max-w-[860px] overflow-y-auto border-0 bg-transparent p-0 sm:w-[94vw] sm:max-w-[860px] sm:p-0">
          <DialogTitle className="sr-only">
            {detailItem?.career.nombre ?? "Detalle de carrera"}
          </DialogTitle>
          {detailItem && (
            <CatalogCareerDetail
              item={detailItem}
              onEstimateFamilyCost={() => {
                setDetailItem(null);
                onEstimateFamilyCost(detailItem.career.id);
              }}
              isComparing={compareIds.includes(detailItem.career.id)}
              onToggleCompare={toggleCompare}
              onClose={() => setDetailItem(null)}
              onStartGuided={() => {
                setDetailItem(null);
                onStartGuided();
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
