"use client";

import React, { useMemo, useState } from "react";
import { X } from "lucide-react";
import type { CatalogExplorerItem } from "@/types/catalog";
import type { FamilyCatalogPreset } from "@/features/family/LandingFamilySection";
import {
  CatalogMapResults,
  type SecondaryMapRow,
} from "@/features/catalog/CatalogMapResults";
import {
  BAR_W,
  SVG_H,
  SVG_W,
  buildRibbonPath,
  computeSankeyLayout,
  type LayoutNode,
  type ModalityToggle,
  type SelectedNode,
} from "@/features/catalog/sankey-layout";
import { getCareerEscoSecondaryActivities } from "@/lib/career-esco-activities";
import {
  ACTIVITY_DOMAINS,
  getCareerActivityDomain,
  type ActivityDomainId,
} from "@/lib/career-guidance-tags";

interface CatalogSankeyMapProps {
  items: CatalogExplorerItem[];
  savedIds: string[];
  compareIds: string[];
  memoryCareerIds?: string[];
  memoryAreas?: string[];
  onOpenDetail: (item: CatalogExplorerItem) => void;
  onToggleSaved: (id: string, name: string) => void;
  onToggleCompare: (id: string) => void;
  onApplyPresetToGallery: (preset: FamilyCatalogPreset) => void;
  onFilterByActivity: (activityId: ActivityDomainId) => void;
}

const DOMAIN_LABEL_BY_ID = new Map(
  ACTIVITY_DOMAINS.map((d) => [d.id, d.shortLabel])
);

export function CatalogSankeyMap({
  items,
  savedIds,
  compareIds,
  memoryCareerIds = [],
  memoryAreas = [],
  onOpenDetail,
  onToggleSaved,
  onToggleCompare,
  onApplyPresetToGallery,
  onFilterByActivity,
}: CatalogSankeyMapProps) {
  const [modality, setModality] = useState<ModalityToggle>("todas");
  const [selected, setSelected] = useState<SelectedNode>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [ignoreMemoryHighlight, setIgnoreMemoryHighlight] = useState(false);

  const modalityCounts = useMemo(() => {
    let uni = 0;
    let tec = 0;
    for (const item of items) {
      if (item.career.tipo === "Programa técnico") tec += 1;
      else uni += 1;
    }
    return { todas: items.length, universitaria: uni, tecnica: tec };
  }, [items]);

  const scopedItems = useMemo(() => {
    if (modality === "tecnica") {
      return items.filter((i) => i.career.tipo === "Programa técnico");
    }
    if (modality === "universitaria") {
      return items.filter((i) => i.career.tipo === "Carrera universitaria");
    }
    return items;
  }, [items, modality]);

  const enriched = useMemo(
    () =>
      scopedItems.map((item) => ({
        item,
        activity: getCareerActivityDomain(item.career),
        area: item.career.area,
        secondaryActivities: getCareerEscoSecondaryActivities(item.career.id),
      })),
    [scopedItems]
  );

  const { col1, col2, primaryRibbons, secondaryRibbons } = useMemo(
    () => computeSankeyLayout(enriched),
    [enriched]
  );

  const effectiveSelected = useMemo(() => {
    if (!selected) return null;
    const stillExists = [...col1, ...col2].some(
      (n) => n.col === selected.col && n.id === selected.id
    );
    return stillExists ? selected : null;
  }, [selected, col1, col2]);

  const activeKey = effectiveSelected
    ? `${effectiveSelected.col}:${effectiveSelected.id}`
    : hoveredKey;

  const memoryMatchIds = useMemo(() => {
    if (ignoreMemoryHighlight) return new Set<string>();
    const ids = new Set<string>();
    for (const row of enriched) {
      if (
        memoryCareerIds.includes(row.item.career.id) ||
        memoryAreas.includes(row.area)
      ) {
        ids.add(row.item.career.id);
      }
    }
    return ids;
  }, [enriched, memoryCareerIds, memoryAreas, ignoreMemoryHighlight]);

  const activeCareerIds = useMemo(() => {
    if (activeKey) {
      const [col, ...rest] = activeKey.split(":");
      const id = rest.join(":");
      const matched = enriched.filter((row) =>
        col === "activity" ? row.activity.id === id : row.area === id
      );
      return new Set<string>(matched.map((m) => m.item.career.id));
    }
    if (memoryMatchIds.size > 0) return memoryMatchIds;
    return null;
  }, [activeKey, enriched, memoryMatchIds]);

  const usingMemoryHighlight = !activeKey && memoryMatchIds.size > 0;
  const showSecondaryLayer = activeKey !== null;

  // Bandas secundarias ESCO conectadas al nodo actualmente fijado o hovered
  const visibleSecondaryRibbons = useMemo(() => {
    if (!activeKey) return [];
    return secondaryRibbons.filter(
      (r) => r.source.key === activeKey || r.target.key === activeKey
    );
  }, [activeKey, secondaryRibbons]);

  const activeSecondaryNodeKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const r of visibleSecondaryRibbons) {
      keys.add(r.source.key);
      keys.add(r.target.key);
    }
    return keys;
  }, [visibleSecondaryRibbons]);

  const matchingRows = useMemo(() => {
    if (!effectiveSelected) return enriched;
    return enriched.filter((row) =>
      effectiveSelected.col === "activity"
        ? row.activity.id === effectiveSelected.id
        : row.area === effectiveSelected.id
    );
  }, [effectiveSelected, enriched]);

  const secondaryRows = useMemo<SecondaryMapRow[]>(() => {
    if (!effectiveSelected || effectiveSelected.col !== "activity") return [];
    const targetDomain = effectiveSelected.id;
    const out: SecondaryMapRow[] = [];
    for (const row of enriched) {
      if (row.activity.id === targetDomain) continue;
      const match = row.secondaryActivities.find(
        (s) => s.domain === targetDomain
      );
      if (match) {
        out.push({
          item: row.item,
          area: row.area,
          secondaryReason: match.reason,
        });
      }
    }
    return out;
  }, [effectiveSelected, enriched]);

  const activeFilterMode: "all" | "activity" | "area" = effectiveSelected
    ? effectiveSelected.col
    : "all";

  function handleSelectNode(node: LayoutNode) {
    setSelected((prev) =>
      prev && prev.col === node.col && prev.id === node.id
        ? null
        : ({ col: node.col, id: node.id, label: node.label } as SelectedNode)
    );
  }

  function handleOpenInGallery() {
    if (!effectiveSelected) {
      onApplyPresetToGallery(
        modality === "todas" ? { area: "todas" } : { type: modality }
      );
      return;
    }
    if (effectiveSelected.col === "activity") {
      onFilterByActivity(effectiveSelected.id);
      return;
    }
    onApplyPresetToGallery({
      area: effectiveSelected.id,
      ...(modality !== "todas" ? { type: modality } : {}),
    });
  }

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.58fr)_minmax(340px,1fr)] xl:items-stretch">
      <div className="flex min-w-0 flex-col rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6 xl:h-[580px]">
        {/* Cabecera + toggle de Institución (reemplaza la 3.ª columna redundante) */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4E4E7]/80 pb-4">
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold tracking-tight text-[#0E1117]">
              Actividad → Sector
            </h2>
            <p className="mt-0.5 text-xs text-[#52525B] sm:text-sm">
              En reposo ves la ruta principal. Toca un bloque para revelar{" "}
              <strong>cruces reales de ESCO</strong>.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filtrar mapa por institución"
            className="inline-flex flex-wrap gap-1 rounded-full border border-[#E4E4E7] bg-[#F4F4F5] p-1"
          >
            {(
              [
                ["todas", `Todas (${modalityCounts.todas})`],
                ["universitaria", `Universidad (${modalityCounts.universitaria})`],
                ["tecnica", `Instituto técnico (${modalityCounts.tecnica})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={modality === id}
                onClick={() => setModality(id)}
                className={`min-h-8 cursor-pointer whitespace-nowrap rounded-full px-3 text-xs font-semibold transition-colors ${
                  modality === id
                    ? "bg-[#0E1117] text-white shadow-xs"
                    : "text-[#3F3F46] hover:text-[#0E1117]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Estado activo + leyenda minimalista principal vs. secundaria ESCO */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {effectiveSelected ? (
              <>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0E1117] bg-[#0E1117] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#27272A]"
                >
                  <span>
                    {effectiveSelected.label} · {matchingRows.length}{" "}
                    {matchingRows.length === 1 ? "principal" : "principales"}
                    {secondaryRows.length > 0
                      ? ` + ${secondaryRows.length} ESCO`
                      : ""}
                  </span>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="text-xs text-[#52525B]">
                  Toca otro bloque o quita el filtro.
                </span>
              </>
            ) : usingMemoryHighlight ? (
              <button
                type="button"
                onClick={() => setIgnoreMemoryHighlight(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#6EE7B7] bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#065F46] transition-colors hover:bg-[#D1FAE5]"
              >
                <span>Resaltando lo que te interesó ({memoryMatchIds.size})</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div
            className={`hidden items-center gap-3 text-xs md:flex ${
              showSecondaryLayer ? "text-[#18181B]" : "text-[#52525B]"
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-4 rounded-xs bg-[#52525B]/55"
                aria-hidden="true"
              />
              <span>Principal (40)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-0 w-4 border-t-2 border-dashed border-[#52525B]"
                aria-hidden="true"
              />
              <span>Secundaria (ESCO)</span>
            </span>
          </div>
        </div>

        {/* SVG Sankey de 2 columnas SIN scroll interno */}
        <div className="mt-3 hidden min-h-0 flex-1 items-center overflow-hidden md:flex">
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            preserveAspectRatio="xMidYMid meet"
            className="block h-full w-full"
            style={{ fontFamily: "inherit" }}
            role="img"
            aria-label="Diagrama Sankey conectando actividad principal y afinidades secundarias ESCO con sectores en Perú"
          >
            <text
              x={102}
              y={18}
              textAnchor="middle"
              fontSize={12}
              fontWeight={700}
              letterSpacing="0.06em"
              fill="#52525B"
            >
              ACTIVIDAD
            </text>
            <text
              x={448}
              y={18}
              textAnchor="start"
              fontSize={12}
              fontWeight={700}
              letterSpacing="0.06em"
              fill="#52525B"
            >
              SECTOR
            </text>

            {/* Bandas principales sólidas */}
            {primaryRibbons.map((r) => {
              const matches =
                !activeCareerIds ||
                r.careerIds.some((id) => activeCareerIds.has(id));
              const isDirectlyFocused =
                activeKey !== null &&
                (r.source.key === activeKey || r.target.key === activeKey);
              return (
                <path
                  key={r.key}
                  d={buildRibbonPath(r)}
                  fill={r.color}
                  fillOpacity={
                    isDirectlyFocused
                      ? 0.72
                      : matches
                        ? activeCareerIds
                          ? usingMemoryHighlight
                            ? 0.48
                            : 0.62
                          : 0.28
                        : 0.06
                  }
                  className="transition-[fill-opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
                />
              );
            })}

            {/* Bandas secundarias ESCO (punteadas, visibles al explorar un nodo) */}
            {visibleSecondaryRibbons.map((r) => (
              <path
                key={r.key}
                d={buildRibbonPath(r)}
                fill={r.color}
                fillOpacity={0.18}
                stroke={r.color}
                strokeWidth={1.1}
                strokeDasharray="5 3"
                strokeOpacity={0.82}
                className="pointer-events-none transition-opacity duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
              />
            ))}

            {/* Nodos y etiquetas AL COSTADO — nodo activo en negro sólido #0E1117 */}
            {[...col1, ...col2].map((node) => {
              const isSelectedNode =
                effectiveSelected?.col === node.col &&
                effectiveSelected.id === node.id;
              const isHoveredNode = hoveredKey === node.key;
              const isActiveNode = isSelectedNode || isHoveredNode;
              const hasPrimaryMatch =
                activeCareerIds !== null &&
                primaryRibbons.some(
                  (r) =>
                    (r.source.key === node.key || r.target.key === node.key) &&
                    r.careerIds.some((id) => activeCareerIds.has(id))
                );
              const hasSecondaryMatch = activeSecondaryNodeKeys.has(node.key);
              const isDimmed =
                activeCareerIds !== null &&
                activeKey !== node.key &&
                !hasPrimaryMatch &&
                !hasSecondaryMatch;

              return (
                <g
                  key={node.key}
                  role="button"
                  tabIndex={0}
                  aria-label={`${node.label} (${node.count} carreras principales)`}
                  onMouseEnter={() => setHoveredKey(node.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  onClick={() => handleSelectNode(node)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelectNode(node);
                    }
                  }}
                  className="cursor-pointer transition-opacity duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] focus:outline-none"
                  style={{ opacity: isDimmed ? 0.34 : 1 }}
                >
                  <rect
                    x={node.x}
                    y={node.y}
                    width={BAR_W}
                    height={node.h}
                    rx={node.col === "activity" ? 3 : 4}
                    fill={
                      node.col === "activity" && isActiveNode
                        ? "#0E1117"
                        : node.color
                    }
                  />

                  {node.col === "activity" ? (
                    <g>
                      <rect
                        x={4}
                        y={node.y + node.h / 2 - 15}
                        width={190}
                        height={30}
                        rx={15}
                        fill={isActiveNode ? "#0E1117" : "#FFFFFF"}
                        stroke={
                          isActiveNode
                            ? "#0E1117"
                            : hasSecondaryMatch && !hasPrimaryMatch
                              ? "#52525B"
                              : "#E4E4E7"
                        }
                        strokeDasharray={
                          !isActiveNode && hasSecondaryMatch && !hasPrimaryMatch
                            ? "4 2"
                            : undefined
                        }
                        strokeWidth={isActiveNode ? 1.5 : 1}
                      />
                      <rect
                        x={15}
                        y={node.y + node.h / 2 - 3.5}
                        width={7}
                        height={7}
                        rx={2}
                        fill={isActiveNode ? "#FFFFFF" : "#52525B"}
                      />
                      <text
                        x={29}
                        y={node.y + node.h / 2 + 4.5}
                        textAnchor="start"
                        fontSize={12.5}
                        fontWeight={isActiveNode ? 700 : 600}
                        fill={isActiveNode ? "#FFFFFF" : "#18181B"}
                      >
                        {node.label} ({node.count})
                      </text>
                    </g>
                  ) : (
                    <g>
                      <rect
                        x={node.x + BAR_W + 10}
                        y={node.y + node.h / 2 - 14}
                        width={218}
                        height={28}
                        rx={14}
                        fill={isActiveNode ? "#0E1117" : "#FFFFFF"}
                        stroke={
                          isActiveNode
                            ? "#0E1117"
                            : hasSecondaryMatch && !hasPrimaryMatch
                              ? node.color
                              : "#E4E4E7"
                        }
                        strokeDasharray={
                          !isActiveNode && hasSecondaryMatch && !hasPrimaryMatch
                            ? "4 2"
                            : undefined
                        }
                        strokeWidth={isActiveNode ? 1.5 : 1}
                      />
                      <circle
                        cx={node.x + BAR_W + 23}
                        cy={node.y + node.h / 2}
                        r={4}
                        fill={node.color}
                      />
                      <text
                        x={node.x + BAR_W + 34}
                        y={node.y + node.h / 2 + 4.5}
                        textAnchor="start"
                        fontSize={12.5}
                        fontWeight={isActiveNode ? 700 : 600}
                        fill={isActiveNode ? "#FFFFFF" : "#0E1117"}
                      >
                        {node.label} ({node.count})
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Vista móvil (< md): solo chips de Actividad y Sector (sin Sankey apretado) */}
        <div className="mt-4 space-y-4 md:hidden">
          {(
            [
              ["Actividad", col1],
              ["Sector", col2],
            ] as const
          ).map(([title, list]) => (
            <div key={title}>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#52525B]">
                {title}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {list.map((node) => {
                  const active =
                    effectiveSelected?.col === node.col &&
                    effectiveSelected.id === node.id;
                  return (
                    <button
                      key={node.key}
                      type="button"
                      onClick={() => handleSelectNode(node)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                        active
                          ? "border-[#0E1117] bg-[#0E1117] text-white"
                          : "border-[#E4E4E7] bg-white text-[#18181B]"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 shrink-0 ${
                          node.col === "activity"
                            ? "rounded-[2px]"
                            : "rounded-full"
                        }`}
                        style={{
                          backgroundColor: active ? "#FFFFFF" : node.color,
                        }}
                        aria-hidden="true"
                      />
                      <span>
                        {node.label} ({node.count})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <CatalogMapResults
        selectedLabel={effectiveSelected?.label ?? null}
        activeFilterMode={activeFilterMode}
        domainLabels={DOMAIN_LABEL_BY_ID}
        rows={matchingRows}
        secondaryRows={secondaryRows}
        savedIds={savedIds}
        compareIds={compareIds}
        onOpenDetail={onOpenDetail}
        onToggleSaved={onToggleSaved}
        onToggleCompare={onToggleCompare}
        onOpenInGallery={handleOpenInGallery}
      />
    </div>
  );
}
