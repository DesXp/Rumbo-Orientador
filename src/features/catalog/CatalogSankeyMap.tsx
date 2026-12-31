"use client";

import React, { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import type { CatalogExplorerItem } from "@/types/catalog";
import type { FamilyCatalogPreset } from "@/features/family/LandingFamilySection";
import { CatalogMapResults } from "@/features/catalog/CatalogMapResults";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import {
  ACTIVITY_DOMAINS,
  getCareerActivityDomain,
  type ActivityDomainId,
} from "@/lib/career-guidance-tags";

interface CatalogSankeyMapProps {
  items: CatalogExplorerItem[];
  savedIds: string[];
  compareIds: string[];
  onOpenDetail: (item: CatalogExplorerItem) => void;
  onToggleSaved: (id: string, name: string) => void;
  onToggleCompare: (id: string) => void;
  onApplyPresetToGallery: (preset: FamilyCatalogPreset) => void;
  onFilterByActivity: (activityId: ActivityDomainId) => void;
}

type SelectedNode =
  | { col: "activity"; id: ActivityDomainId; label: string }
  | { col: "area"; id: string; label: string }
  | { col: "modality"; id: "universitaria" | "tecnica"; label: string }
  | null;

interface LayoutNode {
  key: string;
  col: "activity" | "area" | "modality";
  id: string;
  label: string;
  count: number;
  color: string;
  x: number;
  y: number;
  h: number;
}

interface RibbonLink {
  key: string;
  source: LayoutNode;
  target: LayoutNode;
  y0: number;
  y1: number;
  thickness: number;
  color: string;
  careerIds: string[];
}

const MODALITIES = [
  { id: "universitaria" as const, label: "Universitaria", color: "#0E1117" },
  { id: "tecnica" as const, label: "Técnica 3 años", color: "#059669" },
] as const;

const SVG_W = 740;
const SVG_H = 472;
const NODE_W = 10;
const PAD_TOP = 48;
const PAD_BOTTOM = 16;
const USABLE_H = SVG_H - PAD_TOP - PAD_BOTTOM;
const GAP_PX = 12;

function layoutColumn(
  entries: Array<{ id: string; label: string; count: number; color: string }>,
  col: "activity" | "area" | "modality",
  x: number
): LayoutNode[] {
  const nonEmpty = entries.filter((e) => e.count > 0);
  const totalCount = nonEmpty.reduce((acc, e) => acc + e.count, 0) || 1;
  const totalGap = GAP_PX * Math.max(0, nonEmpty.length - 1);
  const scaleH = Math.max(120, USABLE_H - totalGap);

  let y = PAD_TOP;
  return nonEmpty.map((e) => {
    const h = Math.max(16, (e.count / totalCount) * scaleH);
    const node: LayoutNode = {
      key: `${col}:${e.id}`,
      col,
      id: e.id,
      label: e.label,
      count: e.count,
      color: e.color,
      x,
      y,
      h,
    };
    y += h + GAP_PX;
    return node;
  });
}

function buildRibbonPath(r: RibbonLink): string {
  const sx = r.source.x + NODE_W;
  const tx = r.target.x;
  const cx = (sx + tx) / 2;
  const t = r.thickness;
  return [
    `M ${sx} ${r.y0}`,
    `C ${cx} ${r.y0}, ${cx} ${r.y1}, ${tx} ${r.y1}`,
    `L ${tx} ${r.y1 + t}`,
    `C ${cx} ${r.y1 + t}, ${cx} ${r.y0 + t}, ${sx} ${r.y0 + t}`,
    "Z",
  ].join(" ");
}

export function CatalogSankeyMap({
  items,
  savedIds,
  compareIds,
  onOpenDetail,
  onToggleSaved,
  onToggleCompare,
  onApplyPresetToGallery,
  onFilterByActivity,
}: CatalogSankeyMapProps) {
  const [selected, setSelected] = useState<SelectedNode>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const enriched = useMemo(
    () =>
      items.map((item) => ({
        item,
        activity: getCareerActivityDomain(item.career),
        area: item.career.area,
        modality:
          item.career.tipo === "Programa técnico"
            ? ("tecnica" as const)
            : ("universitaria" as const),
      })),
    [items]
  );

  const { col1, col2, col3, ribbons } = useMemo(() => {
    const actCount = new Map<string, number>();
    const areaCount = new Map<string, number>();
    const modCount = new Map<string, number>();

    for (const row of enriched) {
      actCount.set(row.activity.id, (actCount.get(row.activity.id) ?? 0) + 1);
      areaCount.set(row.area, (areaCount.get(row.area) ?? 0) + 1);
      modCount.set(row.modality, (modCount.get(row.modality) ?? 0) + 1);
    }

    const c1 = layoutColumn(
      ACTIVITY_DOMAINS.map((d) => ({
        id: d.id,
        label: d.label,
        count: actCount.get(d.id) ?? 0,
        color: "#3F3F46",
      })),
      "activity",
      206
    );

    const areaNames = Array.from(areaCount.keys()).sort((a, b) =>
      a.localeCompare(b, "es")
    );
    const c2 = layoutColumn(
      areaNames.map((a) => ({
        id: a,
        label: a,
        count: areaCount.get(a) ?? 0,
        color: getAreaVisualTheme(a).hex,
      })),
      "area",
      378
    );

    const c3 = layoutColumn(
      MODALITIES.map((m) => ({
        id: m.id,
        label: m.label,
        count: modCount.get(m.id) ?? 0,
        color: m.color,
      })),
      "modality",
      564
    );

    const byKey = new Map<string, LayoutNode>(
      [...c1, ...c2, ...c3].map((n) => [n.key, n])
    );

    const srcOffset = new Map<string, number>();
    const tgtOffset = new Map<string, number>();
    const links: RibbonLink[] = [];

    // 1. Actividad -> Sector
    const pair12 = new Map<string, string[]>();
    for (const row of enriched) {
      const k = `activity:${row.activity.id}|area:${row.area}`;
      const ids = pair12.get(k) ?? [];
      ids.push(row.item.career.id);
      pair12.set(k, ids);
    }
    for (const n1 of c1) {
      for (const n2 of c2) {
        const ids = pair12.get(`${n1.key}|${n2.key}`);
        if (!ids || ids.length === 0) continue;
        const t = Math.max(4, (ids.length / n1.count) * n1.h);
        const y0 = n1.y + (srcOffset.get(n1.key) ?? 0);
        const t2 = Math.max(4, (ids.length / n2.count) * n2.h);
        const y1 = n2.y + (tgtOffset.get(n2.key) ?? 0);
        const thick = Math.min(t, t2);
        srcOffset.set(n1.key, (srcOffset.get(n1.key) ?? 0) + thick);
        tgtOffset.set(n2.key, (tgtOffset.get(n2.key) ?? 0) + thick);
        links.push({
          key: `${n1.key}->${n2.key}`,
          source: byKey.get(n1.key)!,
          target: byKey.get(n2.key)!,
          y0,
          y1,
          thickness: thick,
          color: n2.color,
          careerIds: ids,
        });
      }
    }

    // 2. Sector -> Modalidad
    const pair23 = new Map<string, string[]>();
    for (const row of enriched) {
      const k = `area:${row.area}|modality:${row.modality}`;
      const ids = pair23.get(k) ?? [];
      ids.push(row.item.career.id);
      pair23.set(k, ids);
    }
    for (const n2 of c2) {
      for (const n3 of c3) {
        const ids = pair23.get(`${n2.key}|${n3.key}`);
        if (!ids || ids.length === 0) continue;
        const t = Math.max(4, (ids.length / n2.count) * n2.h);
        const y0 = n2.y + (srcOffset.get(n2.key) ?? 0);
        const t2 = Math.max(4, (ids.length / n3.count) * n3.h);
        const y1 = n3.y + (tgtOffset.get(n3.key) ?? 0);
        const thick = Math.min(t, t2);
        srcOffset.set(n2.key, (srcOffset.get(n2.key) ?? 0) + thick);
        tgtOffset.set(n3.key, (tgtOffset.get(n3.key) ?? 0) + thick);
        links.push({
          key: `${n2.key}->${n3.key}`,
          source: byKey.get(n2.key)!,
          target: byKey.get(n3.key)!,
          y0,
          y1,
          thickness: thick,
          color: n2.color,
          careerIds: ids,
        });
      }
    }

    return { col1: c1, col2: c2, col3: c3, ribbons: links };
  }, [enriched]);

  const activeKey = selected ? `${selected.col}:${selected.id}` : hoveredKey;

  const matchingRows = useMemo(() => {
    if (!selected) return enriched;
    return enriched.filter((row) => {
      if (selected.col === "activity") return row.activity.id === selected.id;
      if (selected.col === "area") return row.area === selected.id;
      return row.modality === selected.id;
    });
  }, [enriched, selected]);

  const activeCareerIds = useMemo(() => {
    if (!activeKey) return null;
    const [col, id] = activeKey.split(":");
    return new Set<string>(
      enriched
        .filter((row) =>
          col === "activity"
            ? row.activity.id === id
            : col === "area"
              ? row.area === id
              : row.modality === id
        )
        .map((row) => row.item.career.id)
    );
  }, [activeKey, enriched]);

  function handleSelectNode(node: LayoutNode) {
    setSelected((prev) =>
      prev && prev.col === node.col && prev.id === node.id
        ? null
        : ({ col: node.col, id: node.id, label: node.label } as SelectedNode)
    );
  }

  function handleOpenInGallery() {
    if (!selected) {
      onApplyPresetToGallery({ area: "todas" });
      return;
    }
    if (selected.col === "activity") {
      onFilterByActivity(selected.id);
      return;
    }
    if (selected.col === "area") {
      onApplyPresetToGallery({ area: selected.id });
    } else if (selected.col === "modality") {
      onApplyPresetToGallery({ type: selected.id });
    }
  }

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.58fr)_minmax(340px,1fr)] xl:items-stretch">
      <div className="flex min-w-0 flex-col rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6 xl:h-[620px]">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F4F4F5] pb-4">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#0E1117]">
              Actividad, sector y modalidad
            </h2>
            <p className="mt-1 text-xs text-[#52525B] sm:text-sm">
              El color marca el <strong>sector</strong>; haz clic en cualquier bloque para fijar sus rutas.
            </p>
          </div>
          {selected && (
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D4D4D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0E1117] transition-colors hover:border-[#0E1117]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mostrar todo</span>
            </button>
          )}
        </div>

        {/* SVG Sankey en tablet/desktop */}
        <div className="mt-5 hidden flex-1 items-center overflow-x-auto md:flex">
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="mx-auto h-auto max-h-[495px] w-full"
            style={{ fontFamily: "inherit" }}
            role="img"
            aria-label="Diagrama Sankey conectando perfil de actividad, sectores y modalidad de formación"
          >
            <text x={102} y={20} textAnchor="middle" fontSize={12.5} fontWeight={700} letterSpacing="0.06em" fill="#71717A">
              ACTIVIDAD
            </text>
            <text x={383} y={20} textAnchor="middle" fontSize={12.5} fontWeight={700} letterSpacing="0.06em" fill="#71717A">
              SECTOR
            </text>
            <text x={584} y={20} textAnchor="start" fontSize={12.5} fontWeight={700} letterSpacing="0.06em" fill="#71717A">
              MODALIDAD
            </text>

            {/* Bandas fluidas translúcidas (color único del Sector) */}
            {ribbons.map((r) => {
              const matches =
                !activeCareerIds ||
                r.careerIds.some((id) => activeCareerIds.has(id));
              return (
                <path
                  key={r.key}
                  d={buildRibbonPath(r)}
                  fill={r.color}
                  fillOpacity={matches ? (activeCareerIds ? 0.38 : 0.12) : 0.035}
                  className="transition-[fill-opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
                />
              );
            })}

            {/* Nodos de las 3 columnas */}
            {[...col1, ...col2, ...col3].map((node) => {
              const isDimmed =
                activeKey !== null &&
                activeKey !== node.key &&
                !ribbons.some(
                  (r) =>
                    (r.source.key === node.key || r.target.key === node.key) &&
                    activeCareerIds &&
                    r.careerIds.some((id) => activeCareerIds.has(id))
                );
              const textX =
                node.col === "activity"
                  ? node.x - 10
                  : node.col === "modality"
                    ? node.x + NODE_W + 10
                    : node.x + NODE_W / 2;
              const anchor =
                node.col === "activity"
                  ? "end"
                  : node.col === "modality"
                    ? "start"
                    : "middle";
              const textY =
                node.col === "area"
                  ? node.y + node.h / 2 + 4
                  : node.y + node.h / 2 + 4;

              return (
                <g
                  key={node.key}
                  role="button"
                  tabIndex={0}
                  aria-label={`${node.label} (${node.count} carreras)`}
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
                  style={{ opacity: isDimmed ? 0.28 : 1 }}
                >
                  <rect
                    x={node.x}
                    y={node.y}
                    width={NODE_W}
                    height={node.h}
                    rx={node.col === "activity" ? 2 : 4}
                    fill={
                      node.col === "activity" && activeKey === node.key
                        ? "#0E1117"
                        : node.color
                    }
                  />
                  {node.col === "area" ? (
                    <g>
                      <rect
                        x={node.x - 113}
                        y={node.y + node.h / 2 - 14}
                        width={236}
                        height={28}
                        rx={14}
                        fill="#FFFFFF"
                        fillOpacity={0.98}
                        stroke={
                          activeKey === node.key || hoveredKey === node.key
                            ? node.color
                            : "#E4E4E7"
                        }
                        strokeWidth={activeKey === node.key ? 1.75 : 1}
                      />
                      <circle
                        cx={node.x - 99}
                        cy={node.y + node.h / 2}
                        r={4}
                        fill={node.color}
                      />
                      <text
                        x={textX + 7}
                        y={textY + 1}
                        textAnchor={anchor}
                        fontSize={12.5}
                        fontWeight={activeKey === node.key ? 700 : 600}
                        fill="#0E1117"
                      >
                        {node.label} ({node.count})
                      </text>
                    </g>
                  ) : node.col === "activity" ? (
                    <g>
                      <rect
                        x={4}
                        y={node.y + node.h / 2 - 15}
                        width={196}
                        height={30}
                        rx={15}
                        fill={
                          activeKey === node.key
                            ? "#0E1117"
                            : hoveredKey === node.key
                              ? "#F4F4F5"
                              : "#FFFFFF"
                        }
                        stroke={
                          activeKey === node.key
                            ? "#0E1117"
                            : hoveredKey === node.key
                              ? "#A1A1AA"
                              : "#E4E4E7"
                        }
                        strokeWidth={1}
                      />
                      <rect
                        x={15}
                        y={node.y + node.h / 2 - 3.5}
                        width={7}
                        height={7}
                        rx={2}
                        fill={activeKey === node.key ? "#FFFFFF" : "#52525B"}
                      />
                      <text
                        x={29}
                        y={textY + 1}
                        textAnchor="start"
                        fontSize={12.5}
                        fontWeight={activeKey === node.key ? 700 : 600}
                        fill={activeKey === node.key ? "#FFFFFF" : "#18181B"}
                      >
                        {node.label} ({node.count})
                      </text>
                    </g>
                  ) : (
                    <text
                      x={textX}
                      y={textY + 1}
                      textAnchor={anchor}
                      fontSize={13}
                      fontWeight={activeKey === node.key ? 700 : 600}
                      fill="#0E1117"
                    >
                      {node.label} ({node.count})
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Vista compacta en bloques verticales para móvil (< md) */}
        <div className="mt-5 space-y-4 md:hidden">
          {(
            [
              ["Actividad", col1],
              ["Sector", col2],
              ["Modalidad", col3],
            ] as const
          ).map(([title, list]) => (
            <div key={title}>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#71717A]">
                {title}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {list.map((node) => {
                  const active = selected?.col === node.col && selected.id === node.id;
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
                          node.col === "activity" ? "rounded-[2px]" : "rounded-full"
                        }`}
                        style={{ backgroundColor: active ? "#FFFFFF" : node.color }}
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
        selectedLabel={selected?.label ?? null}
        rows={matchingRows}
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
