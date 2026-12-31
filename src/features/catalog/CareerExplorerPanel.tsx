"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Compass,
  LayoutGrid,
  RotateCcw,
  Scale,
  Search,
  Table2,
  X,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/types/catalog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { CatalogCareerCard } from "@/features/catalog/CatalogCareerCard";
import { CatalogCareerDetail } from "@/features/catalog/CatalogCareerDetail";
import { CatalogCompareGrid } from "@/features/catalog/CatalogCompareGrid";
import { CatalogQuickTable } from "@/features/catalog/CatalogQuickTable";
import { CatalogQuickInspector } from "@/features/catalog/CatalogQuickInspector";
import { CuriosityExplorer } from "@/features/catalog/CuriosityExplorer";
import { SETPOINT_INTERESTS } from "@/lib/sjt-content";
import { getStudentMemoryChips, hasStudentMemorySignals } from "@/lib/student-memory";
import { normalizeText } from "@/lib/utils";
import { useStudentMemory } from "@/hooks/useStudentMemory";
import { useCareerComparator } from "@/hooks/useCareerComparator";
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

type TypeFilter = "todas" | "tecnica" | "universitaria";
type CatalogTab = "explorar" | "curiosidad" | "comparar";
type DisplayMode = "galeria" | "tabla";

const SEMANTIC_ALIASES: Record<string, string[]> = {
  programacion: ["software", "sistemas", "computacion", "datos", "informatica", "web", "redes"],
  codigo: ["software", "sistemas", "computacion", "datos", "redes"],
  ti: ["software", "sistemas", "redes", "ciberseguridad", "datos"],
  salud: ["medicina", "enfermeria", "psicologia", "nutricion", "farmacia", "laboratorio"],
  dinero: ["finanzas", "contabilidad", "economia", "administracion", "negocios"],
  empresa: ["administracion", "negocios", "marketing", "contabilidad", "comercio"],
  dibujo: ["diseno", "arquitectura", "grafico", "audiovisual", "animacion"],
  maquinas: ["mecanica", "mecatronica", "electricidad", "electronica", "industrial"],
  gratis: ["publica", "0"],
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
  const [tab, setTab] = useState<CatalogTab>("explorar");
  const [displayMode, setDisplayMode] = useState<DisplayMode>("galeria");
  const [previewItem, setPreviewItem] = useState<CatalogExplorerItem | null>(null);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("todas");
  const [areaFilter, setAreaFilter] = useState<string>("todas");
  const [publicOnly, setPublicOnly] = useState(false);
  const [page, setPage] = useState({ key: "", n: 9 });

  function openComparatorTab() {
    setTab("comparar");
    requestAnimationFrame(() => {
      if (!sectionRef.current) return;
      const top =
        sectionRef.current.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    });
  }

  const filterKey = `${query}|${typeFilter}|${areaFilter}|${publicOnly}`;
  const visibleN = page.key === filterKey ? page.n : 9;
  const { memory: studentMemory, recordExploredCareer } = useStudentMemory();
  const {
    detailItem,
    setDetailItem,
    openDetail,
    compareIds,
    compareItems,
    toggleCompare,
  } = useCareerComparator(items, recordExploredCareer);

  useEffect(() => {
    if (!initialCareerId) return;
    const found = items.find((i) => i.career.id === initialCareerId);
    if (found) {
      setTab("explorar");
      openDetail(found);
    }
    onClearInitialCareer?.();
  }, [initialCareerId, items, onClearInitialCareer, openDetail]);

  useEffect(() => {
    if (!initialPreset) return;
    if ("area" in initialPreset) {
      setTab("explorar");
      setAreaFilter(initialPreset.area);
      setPublicOnly(false);
      setTypeFilter(initialPreset.type ?? "todas");
      setQuery("");
    } else if ("type" in initialPreset) {
      setTab("explorar");
      setTypeFilter(initialPreset.type === "publica" ? "todas" : initialPreset.type);
      setPublicOnly(initialPreset.type === "publica");
      setAreaFilter("todas");
      setQuery("");
    } else if ("tab" in initialPreset) {
      setTab(initialPreset.tab);
    } else if ("careerId" in initialPreset) {
      const found = items.find((i) => i.career.id === initialPreset.careerId);
      setTab("explorar");
      if (found) openDetail(found);
    }
    onClearInitialPreset?.();
  }, [initialPreset, items, onClearInitialPreset, openDetail]);

  const hasMemoryContext = hasStudentMemorySignals(studentMemory);
  const memoryPreviewChips = useMemo(
    () => getStudentMemoryChips(studentMemory).slice(0, 4),
    [studentMemory]
  );

  function applyMemoryToCatalog() {
    setTab("explorar");
    setTypeFilter(studentMemory.preferenciaModalidad === "tecnica" ? "tecnica" : studentMemory.preferenciaModalidad === "universitaria" ? "universitaria" : "todas");
    setPublicOnly(studentMemory.presupuestoMensual === 0 || studentMemory.preferenciaModalidad === "publica");
    const preferredArea =
      studentMemory.areasExploradas[0] ??
      SETPOINT_INTERESTS.find((i) => i.id === studentMemory.interesesIds[0])?.areasCsv[0];
    if (preferredArea) setAreaFilter(preferredArea);
  }

  const hasActiveFilters =
    query.trim().length > 0 || typeFilter !== "todas" || areaFilter !== "todas" || publicOnly;

  function resetFilters() {
    setQuery("");
    setTypeFilter("todas");
    setAreaFilter("todas");
    setPublicOnly(false);
  }

  const areaCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      map.set(item.career.area, (map.get(item.career.area) ?? 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], "es"));
  }, [items]);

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

    return items.filter(({ career }) => {
      if (typeFilter === "tecnica" && career.tipo !== "Programa técnico") return false;
      if (typeFilter === "universitaria" && career.tipo !== "Carrera universitaria") return false;
      if (publicOnly && career.pension_mensual_min_soles_ref !== 0) return false;
      if (areaFilter !== "todas" && career.area !== areaFilter) return false;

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
  }, [items, query, typeFilter, areaFilter, publicOnly]);

  const activeItems = displayMode === "tabla" ? filtered : filtered.slice(0, visibleN);

  return (
    <section
      ref={sectionRef}
      id="explorador-carreras"
      aria-label="Catálogo oficial de 40 carreras en Perú"
      className="no-print mx-auto max-w-[1440px] scroll-mt-24 space-y-6 pb-24"
    >
      {hasMemoryContext && memoryPreviewChips.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#157A4B]/25 bg-[#EAF7F0] px-4 py-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-extrabold text-[#0F5936]">
              De tu conversación con Rumbo:
            </span>
            {memoryPreviewChips.map((chip) => (
              <span
                key={chip.key}
                className="rounded-full border border-[#157A4B]/20 bg-[#FDFBF7] px-2.5 py-0.5 text-xs font-bold text-[#0F5936]"
              >
                {chip.label}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={applyMemoryToCatalog}
            className="inline-flex min-h-10 shrink-0 cursor-pointer items-center rounded-xl bg-[#157A4B] px-3.5 py-1.5 text-xs font-extrabold text-[#FDFBF7] transition-colors hover:bg-[#0F5936]"
          >
            Filtrar con tus datos
          </button>
        </div>
      )}

      {/* Cabecera editorial con tabs */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2DBD0] pb-5">
        <div>
          <span className="font-data mb-2 inline-block text-xs font-bold uppercase tracking-wider text-[#D94B1E]">
            Catálogo oficial Perú
          </span>
          <h1 className="font-display text-3xl font-extrabold text-[#0E1117] sm:text-4xl">
            Explora y compara {items.length} carreras en Perú
          </h1>
          <p className="mt-1 text-sm text-[#4E5563]">
            Filtra por tipo, costo o área, ordena en tabla de soles o inspecciona lado a lado.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Modo del catálogo"
          className="inline-flex flex-wrap gap-1 rounded-full border border-[#E2DBD0] bg-[#EFEAE0]/90 p-1"
        >
          {(
            [
              { id: "explorar", label: `Explorar (${filtered.length})`, Icon: LayoutGrid, activeCls: "bg-[#0E1117] text-[#FDFBF7]" },
              { id: "curiosidad", label: "Por curiosidad", Icon: Compass, activeCls: "bg-[#157A4B] text-[#FDFBF7]" },
              { id: "comparar", label: `Comparador (${compareItems.length}/3)`, Icon: Scale, activeCls: "bg-[#D94B1E] text-[#FDFBF7]" },
            ] as const
          ).map(({ id, label, Icon, activeCls }) => (
            <button
              key={id}
              id={`catalog-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={tab === id}
              aria-controls={`catalog-panel-${id}`}
              onClick={() => setTab(id)}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-bold transition-colors ${
                tab === id ? activeCls : "text-[#4E5563] hover:text-[#0E1117]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* VISTA 1: EXPLORAR (Galería / Tabla en Soles + Split-Pane Inspector) */}
      {tab === "explorar" && (
        <div id="catalog-panel-explorar" role="tabpanel" aria-labelledby="catalog-tab-explorar" className="space-y-6">
          <div className="space-y-4 rounded-[20px] border border-[#E2DBD0] bg-[#FDFBF7] p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <label htmlFor="career-search-input" className="sr-only">
                  Buscar carrera, área o interés
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#4E5563]"
                  aria-hidden="true"
                />
                <input
                  id="career-search-input"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Busca carrera o interés (ej. software, salud, diseño, negocios)..."
                  className="min-h-11 w-full rounded-xl border border-[#CBC2B3] bg-[#F6F3EC] py-2 pr-10 pl-11 text-base text-[#14181F] placeholder:text-[#4E5563] focus:border-[#0E1117] focus:bg-[#FDFBF7] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Limpiar búsqueda"
                    onClick={() => setQuery("")}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-[#4E5563] hover:bg-[#EFEAE0]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label="Formato de vista del catálogo"
                  className="inline-flex rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] p-0.5"
                >
                  <button
                    type="button"
                    aria-pressed={displayMode === "galeria"}
                    onClick={() => setDisplayMode("galeria")}
                    className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                      displayMode === "galeria"
                        ? "bg-[#0E1117] text-[#FDFBF7]"
                        : "text-[#4E5563] hover:text-[#0E1117]"
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Galería</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={displayMode === "tabla"}
                    onClick={() => setDisplayMode("tabla")}
                    className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                      displayMode === "tabla"
                        ? "bg-[#0E1117] text-[#FDFBF7]"
                        : "text-[#4E5563] hover:text-[#0E1117]"
                    }`}
                  >
                    <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tabla en Soles</span>
                  </button>
                </div>

                <span className="font-data text-xs font-bold text-[#4E5563]">
                  {filtered.length} carreras
                </span>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-xl border border-[#CBC2B3] bg-[#F6F3EC] px-2.5 py-1 text-xs font-bold text-[#0E1117] hover:border-[#0E1117]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Limpiar</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-4 border-t border-[#DED7C9] pt-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
              <div>
                <p className="mb-2 text-sm font-bold text-[#4E5563]">Tipo de formación</p>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Tipo de formación">
                  {([ ["todas", "Todas"], ["tecnica", "Técnica"], ["universitaria", "Universitaria"] ] as const).map(([id, label]) => (
                    <button key={id} type="button" aria-pressed={typeFilter === id} onClick={() => setTypeFilter(id)}
                      className={`min-h-11 rounded-xl border px-3 text-sm font-bold ${typeFilter === id ? "border-[#17201D] bg-[#17201D] text-white" : "border-[#CBC2B3] bg-[#F5F1E8] text-[#17201D]"}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="catalog-area" className="mb-2 block text-sm font-bold text-[#4E5563]">Área profesional</label>
                <select id="catalog-area" value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-[#CBC2B3] bg-[#F5F1E8] px-3 text-base text-[#17201D]">
                  <option value="todas">Todas las áreas</option>
                  {areaCounts.map(([area, count]) => <option key={area} value={area}>{area} ({count})</option>)}
                </select>
              </div>
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#CBC2B3] bg-[#F5F1E8] px-3 text-sm font-bold text-[#17201D]">
                <input type="checkbox" checked={publicOnly} onChange={(e) => setPublicOnly(e.target.checked)} className="h-5 w-5 accent-[#216747]" />
                Con opción pública
              </label>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-[20px] border border-[#E2DBD0] bg-[#FDFBF7] p-10 text-center">
              <p className="text-base font-bold text-[#0E1117]">
                No encontramos carreras con esos filtros.
              </p>
              <div className="mt-4">
                <Button variant="outline" onClick={resetFilters}>
                  Restablecer filtros
                </Button>
              </div>
            </div>
          ) : (
            <div className={previewItem ? "grid grid-cols-1 gap-6 xl:grid-cols-12" : ""}>
              <div className={previewItem ? "min-w-0 xl:col-span-8" : "min-w-0"}>
                <h2 className="sr-only">Resultados del catálogo de carreras</h2>
                {displayMode === "tabla" ? (
                  <CatalogQuickTable
                    items={activeItems}
                    compareIds={compareIds}
                    selectedId={previewItem?.career.id ?? null}
                    compact={Boolean(previewItem)}
                    onSelectPreview={(item) => setPreviewItem(item)}
                    onOpenDetail={(item) => openDetail(item)}
                    onToggleCompare={toggleCompare}
                  />
                ) : (
                  <div
                    className={`grid grid-cols-1 gap-4 md:grid-cols-2 ${
                      previewItem ? "xl:grid-cols-2" : "xl:grid-cols-3"
                    }`}
                  >
                    {activeItems.map((item) => (
                      <CatalogCareerCard
                        key={item.career.id}
                        item={item}
                        isComparing={compareIds.includes(item.career.id)}
                        isSelected={
                          detailItem?.career.id === item.career.id ||
                          previewItem?.career.id === item.career.id
                        }
                        onPreview={() => setPreviewItem(item)}
                        onOpenDetail={() => openDetail(item)}
                        onToggleCompare={() => toggleCompare(item.career.id)}
                      />
                    ))}
                  </div>
                )}

                {displayMode === "galeria" && filtered.length > visibleN && (
                  <div className="mt-6 flex justify-center">
                    <Button
                      variant="outline"
                      onClick={() => setPage({ key: filterKey, n: visibleN + 9 })}
                    >
                      Ver más carreras (faltan {filtered.length - visibleN})
                    </Button>
                  </div>
                )}
              </div>

              {previewItem && (
                <div className="xl:col-span-4">
                  <CatalogQuickInspector
                    item={previewItem}
                    isComparing={compareIds.includes(previewItem.career.id)}
                    onOpenDetail={() => openDetail(previewItem)}
                    onToggleCompare={() => toggleCompare(previewItem.career.id)}
                    onClose={() => setPreviewItem(null)}
                  />
                </div>
              )}
            </div>
          )}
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
            items={compareItems}
            onRemove={toggleCompare}
            onOpenDetail={setDetailItem}
            onBackToExplore={() => setTab("explorar")}
          />
        </div>
      )}

      {tab === "explorar" && compareItems.length > 0 && (
        <div className="sticky bottom-4 z-30 mr-16 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0E1117] px-5 py-3.5 text-[#FDFBF7] shadow-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-data text-sm font-bold text-[#8FE0B7]">
              Comparador ({compareItems.length}/3):
            </span>
            {compareItems.map((item) => (
              <span
                key={item.career.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-bold"
              >
                {item.career.nombre}
                <button
                  type="button"
                  aria-label={`Quitar ${item.career.nombre}`}
                  onClick={() => toggleCompare(item.career.id)}
                  className="cursor-pointer hover:text-[#F28C63]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>

          <Button variant="primary" size="sm" onClick={openComparatorTab}>
            <Scale className="h-4 w-4" aria-hidden="true" />
            <span>Ver lado a lado</span>
          </Button>
        </div>
      )}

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
              onEstimateFamilyCost={() => { setDetailItem(null); onEstimateFamilyCost(detailItem.career.id); }}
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
