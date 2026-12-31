"use client";

import React, { useMemo, useState } from "react";
import { X } from "lucide-react";
import type { CatalogExplorerItem } from "@/types/catalog";
import type { FamilyCatalogPreset } from "@/features/family/LandingFamilySection";
import { CatalogMapMobileChips } from "@/features/catalog/CatalogMapMobileChips";
import {
  CatalogMapResults,
  type SecondaryMapRow,
} from "@/features/catalog/CatalogMapResults";
import { SankeyLegendHelp } from "@/features/catalog/SankeyLegendHelp";
import { SankeySvgCanvas } from "@/features/catalog/SankeySvgCanvas";
import {
  computeSankeyLayout,
  getCareerModalityGroup,
  rowMatchesNode,
  type LayoutNode,
  type RibbonLink,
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
  const [selected, setSelected] = useState<SelectedNode>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [ignoreMemoryHighlight, setIgnoreMemoryHighlight] = useState(false);

  const enriched = useMemo(
    () =>
      items.map((item) => ({
        item,
        activity: getCareerActivityDomain(item.career),
        area: item.career.area,
        modality: getCareerModalityGroup(item.career),
        secondaryActivities: getCareerEscoSecondaryActivities(item.career.id),
      })),
    [items]
  );

  const { col1, col2, col3, primaryRibbons, secondaryRibbons } = useMemo(
    () => computeSankeyLayout(enriched),
    [enriched]
  );

  const allNodes = useMemo(
    () => [...col1, ...col2, ...col3],
    [col1, col2, col3]
  );

  const effectiveSelected = useMemo(() => {
    if (!selected) return null;
    const stillExists = allNodes.some(
      (n) => n.col === selected.col && n.id === selected.id
    );
    return stillExists ? selected : null;
  }, [selected, allNodes]);

  // Hover solo resalta un nodo cuando no hay selección fija
  const activeKey = effectiveSelected
    ? `${effectiveSelected.col}:${effectiveSelected.id}`
    : hoveredKey;

  const activeNode = useMemo(
    () => (activeKey ? allNodes.find((n) => n.key === activeKey) ?? null : null),
    [activeKey, allNodes]
  );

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

  const activeRows = useMemo(() => {
    if (activeNode) {
      return enriched.filter((row) =>
        rowMatchesNode(row, activeNode.col, activeNode.id)
      );
    }
    if (memoryMatchIds.size > 0) {
      return enriched.filter((row) => memoryMatchIds.has(row.item.career.id));
    }
    return enriched;
  }, [activeNode, enriched, memoryMatchIds]);

  const activeCareerIds = useMemo(() => {
    if (!activeNode && memoryMatchIds.size === 0) return null;
    return new Set<string>(activeRows.map((row) => row.item.career.id));
  }, [activeNode, memoryMatchIds.size, activeRows]);

  const activeModalityBreakdown = useMemo(() => {
    let uni = 0;
    let tec = 0;
    for (const row of activeRows) {
      if (row.modality.id === "tecnica") tec += 1;
      else uni += 1;
    }
    return { uni, tec, total: activeRows.length };
  }, [activeRows]);

  const nodeMatchCounts = useMemo(() => {
    const counts = new Map<string, number>();
    if (!activeCareerIds) return counts;
    for (const row of activeRows) {
      const k1 = `activity:${row.activity.id}`;
      const k2 = `area:${row.area}`;
      const k3 = `modality:${row.modality.id}`;
      counts.set(k1, (counts.get(k1) ?? 0) + 1);
      counts.set(k2, (counts.get(k2) ?? 0) + 1);
      counts.set(k3, (counts.get(k3) ?? 0) + 1);
    }
    return counts;
  }, [activeCareerIds, activeRows]);

  const showMemoryChip = !effectiveSelected && memoryMatchIds.size > 0;
  const usingMemoryHighlight = !activeNode && memoryMatchIds.size > 0;

  const ribbonTiers = useMemo(() => {
    const dimmed: RibbonLink[] = [];
    const idle: RibbonLink[] = [];
    const active: RibbonLink[] = [];
    for (const r of primaryRibbons) {
      const matches =
        !activeCareerIds || r.careerIds.some((id) => activeCareerIds.has(id));
      if (activeNode !== null && matches) active.push(r);
      else if (matches) idle.push(r);
      else dimmed.push(r);
    }
    return { dimmed, idle, active };
  }, [primaryRibbons, activeCareerIds, activeNode]);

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

  const activeSecondaryCareerCount = useMemo(() => {
    if (!activeNode) return 0;
    const ids = new Set<string>();
    for (const r of visibleSecondaryRibbons) {
      for (const id of r.careerIds) ids.add(id);
    }
    return ids.size;
  }, [activeNode, visibleSecondaryRibbons]);

  const matchingRows = useMemo(() => {
    if (!effectiveSelected) return enriched;
    return enriched.filter((row) =>
      rowMatchesNode(row, effectiveSelected.col, effectiveSelected.id)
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

  const activeFilterMode: "all" | "activity" | "area" =
    effectiveSelected?.col === "activity"
      ? "activity"
      : effectiveSelected?.col === "area"
        ? "area"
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
      onApplyPresetToGallery({ area: "todas" });
      return;
    }
    if (effectiveSelected.col === "activity") {
      onFilterByActivity(effectiveSelected.id);
      return;
    }
    if (effectiveSelected.col === "modality") {
      onApplyPresetToGallery({ type: effectiveSelected.id });
      return;
    }
    onApplyPresetToGallery({ area: effectiveSelected.id });
  }

  const totalUni = useMemo(
    () => col3.find((n) => n.id === "universitaria")?.count ?? 0,
    [col3]
  );
  const totalTec = useMemo(
    () => col3.find((n) => n.id === "tecnica")?.count ?? 0,
    [col3]
  );

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_416px] xl:items-stretch 2xl:grid-cols-[minmax(0,1fr)_452px] 3xl:grid-cols-[minmax(0,1fr)_690px]">
      <div className="flex min-w-0 flex-col rounded-2xl border border-[#E4E4E7] bg-white px-3 py-4 sm:px-4 xl:h-[640px]">
        <div className="border-b border-[#E4E4E7]/80 pb-3">
          <h2 className="text-lg font-extrabold tracking-tight text-[#0E1117]">
            Actividad → Sector → Modalidad
          </h2>
          <p className="mt-0.5 text-xs text-[#4E5563] sm:text-sm">
            Toca un bloque para explorar sus cruces y modalidades.
          </p>
        </div>

        <div className="mt-2.5 flex min-h-8 flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {effectiveSelected ? (
              <>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0E1117] bg-[#0E1117] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#27272A]"
                >
                  <span className="tabular-nums">
                    {effectiveSelected.label} · {matchingRows.length}
                    {activeFilterMode === "activity"
                      ? matchingRows.length === 1
                        ? " principal"
                        : " principales"
                      : ""}
                    {secondaryRows.length > 0
                      ? ` + ${secondaryRows.length} afines`
                      : ""}
                  </span>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="text-xs text-[#52525B]">
                  Toca otro bloque o quita el filtro.
                </span>
              </>
            ) : showMemoryChip ? (
              <button
                type="button"
                onClick={() => setIgnoreMemoryHighlight(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#065F46] transition-colors hover:bg-[#D1FAE5]"
              >
                <span className="tabular-nums">
                  Resaltando lo que te interesó ({memoryMatchIds.size})
                </span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <span className="text-xs text-[#4E5563]">
                El color identifica el sector · haz clic en cualquier bloque para fijar su filtro.
              </span>
            )}
          </div>

          <SankeyLegendHelp totalCareers={items.length} />
        </div>

        <SankeySvgCanvas
          col1={col1}
          col2={col2}
          col3={col3}
          ribbonTiers={ribbonTiers}
          visibleSecondaryRibbons={visibleSecondaryRibbons}
          activeSecondaryNodeKeys={activeSecondaryNodeKeys}
          effectiveSelected={effectiveSelected}
          activeNode={activeNode}
          hoveredKey={hoveredKey}
          usingMemoryHighlight={usingMemoryHighlight}
          nodeMatchCounts={nodeMatchCounts}
          onHoverNode={setHoveredKey}
          onSelectNode={handleSelectNode}
        />

        <div className="mt-2 hidden min-h-8 items-center justify-between gap-3 border-t border-[#E4E4E7]/75 pt-2 text-[13px] text-[#4E5563] md:flex">
          {activeNode ? (
            <p className="tabular-nums">
              <strong className="text-[#0E1117]">
                {activeNode.label} ({activeModalityBreakdown.total}):
              </strong>{" "}
              <span className="font-semibold text-[#14181F]">
                {activeModalityBreakdown.uni} Universitaria
              </span>{" "}
              ·{" "}
              <span className="font-semibold text-[#14181F]">
                {activeModalityBreakdown.tec} Técnica 3 años
              </span>
              {activeSecondaryCareerCount > 0
                ? ` · +${activeSecondaryCareerCount} con ruta afín`
                : ""}
            </p>
          ) : usingMemoryHighlight ? (
            <p className="tabular-nums">
              <strong className="text-[#065F46]">
                Tus intereses ({activeModalityBreakdown.total}):
              </strong>{" "}
              {activeModalityBreakdown.uni} Universitaria ·{" "}
              {activeModalityBreakdown.tec} Técnica 3 años
            </p>
          ) : (
            <p className="tabular-nums">
              <strong className="text-[#0E1117]">
                Total ({items.length} carreras):
              </strong>{" "}
              {totalUni} Universitaria · {totalTec} Técnica 3 años
            </p>
          )}
          <span className="shrink-0 text-[#52525B]">
            {effectiveSelected ? "Filtro fijado" : "Pasa el cursor o haz clic"}
          </span>
        </div>

        <CatalogMapMobileChips
          col1={col1}
          col2={col2}
          col3={col3}
          effectiveSelected={effectiveSelected}
          onSelectNode={handleSelectNode}
        />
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
