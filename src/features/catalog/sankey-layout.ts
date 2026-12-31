import { getAreaVisualTheme } from "@/lib/career-area-theme";
import type { EscoSecondaryActivity } from "@/lib/career-esco-activities";
import {
  ACTIVITY_DOMAINS,
  type ActivityDomainId,
} from "@/lib/career-guidance-tags";
import type { CatalogExplorerItem } from "@/types/catalog";

export type ModalityToggle = "todas" | "universitaria" | "tecnica";

export type SelectedNode =
  | { col: "activity"; id: ActivityDomainId; label: string }
  | { col: "area"; id: string; label: string }
  | null;

export interface EnrichedMapRow {
  item: CatalogExplorerItem;
  activity: (typeof ACTIVITY_DOMAINS)[number];
  area: string;
  secondaryActivities: readonly EscoSecondaryActivity[];
}

export interface LayoutNode {
  key: string;
  col: "activity" | "area";
  id: string;
  label: string;
  count: number;
  color: string;
  x: number;
  y: number;
  h: number;
}

export interface RibbonLink {
  key: string;
  source: LayoutNode;
  target: LayoutNode;
  y0: number;
  y1: number;
  thickness: number;
  color: string;
  careerIds: string[];
  kind: "primary" | "secondary";
}

// Orden alineado entre Actividad y Sector para minimizar cruces en el centro
const ACTIVITY_ORDER: readonly ActivityDomainId[] = [
  "personas",
  "diseno",
  "codigo",
  "equipos",
  "gestion",
];

const SECTOR_ORDER: readonly string[] = [
  "Salud",
  "Sociales y comunicación",
  "Servicios",
  "Arte y diseño",
  "Tecnología",
  "Industria",
  "Ingeniería",
  "Negocios",
];

export const SVG_W = 680;
export const SVG_H = 420;
export const BAR_W = 14;
const PAD_TOP = 38;
const PAD_BOTTOM = 16;
const USABLE_H = SVG_H - PAD_TOP - PAD_BOTTOM;
const GAP_PX = 10;

function layoutColumn(
  entries: Array<{ id: string; label: string; count: number; color: string }>,
  col: "activity" | "area",
  x: number
): LayoutNode[] {
  const nonEmpty = entries.filter((e) => e.count > 0);
  const totalCount = nonEmpty.reduce((acc, e) => acc + e.count, 0) || 1;
  const totalGap = GAP_PX * Math.max(0, nonEmpty.length - 1);
  const scaleH = Math.max(120, USABLE_H - totalGap);

  let y = PAD_TOP;
  return nonEmpty.map((e) => {
    const h = Math.max(18, (e.count / totalCount) * scaleH);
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

export function computeSankeyLayout(enriched: EnrichedMapRow[]): {
  col1: LayoutNode[];
  col2: LayoutNode[];
  primaryRibbons: RibbonLink[];
  secondaryRibbons: RibbonLink[];
} {
  const actCount = new Map<ActivityDomainId, number>();
  const areaCount = new Map<string, number>();

  for (const row of enriched) {
    actCount.set(row.activity.id, (actCount.get(row.activity.id) ?? 0) + 1);
    areaCount.set(row.area, (areaCount.get(row.area) ?? 0) + 1);
  }

  const orderedActivities = ACTIVITY_ORDER.map((id) =>
    ACTIVITY_DOMAINS.find((d) => d.id === id)
  ).filter((d): d is (typeof ACTIVITY_DOMAINS)[number] => Boolean(d));

  const col1 = layoutColumn(
    orderedActivities.map((d) => ({
      id: d.id,
      label: d.label,
      count: actCount.get(d.id) ?? 0,
      color: "#3F3F46",
    })),
    "activity",
    204
  );

  const extraAreas = Array.from(areaCount.keys()).filter(
    (a) => !SECTOR_ORDER.includes(a)
  );
  const orderedAreas = [...SECTOR_ORDER, ...extraAreas].filter(
    (a) => (areaCount.get(a) ?? 0) > 0
  );

  const col2 = layoutColumn(
    orderedAreas.map((a) => ({
      id: a,
      label: a,
      count: areaCount.get(a) ?? 0,
      color: getAreaVisualTheme(a).hex,
    })),
    "area",
    432
  );

  const byKey = new Map<string, LayoutNode>(
    [...col1, ...col2].map((n) => [n.key, n])
  );

  const primaryPairs = new Map<string, string[]>();
  const secondaryPairs = new Map<string, string[]>();

  for (const row of enriched) {
    const pk = `activity:${row.activity.id}|area:${row.area}`;
    const pIds = primaryPairs.get(pk) ?? [];
    pIds.push(row.item.career.id);
    primaryPairs.set(pk, pIds);

    for (const sec of row.secondaryActivities) {
      if (sec.domain === row.activity.id) continue;
      const sk = `activity:${sec.domain}|area:${row.area}`;
      const sIds = secondaryPairs.get(sk) ?? [];
      sIds.push(row.item.career.id);
      secondaryPairs.set(sk, sIds);
    }
  }

  const srcOffset = new Map<string, number>();
  const tgtOffset = new Map<string, number>();
  const primaryRibbons: RibbonLink[] = [];

  for (const n1 of col1) {
    for (const n2 of col2) {
      const ids = primaryPairs.get(`${n1.key}|${n2.key}`);
      if (!ids || ids.length === 0) continue;
      const t1 = (ids.length / n1.count) * n1.h;
      const t2 = (ids.length / n2.count) * n2.h;
      const thick = Math.max(4, Math.min(t1, t2));
      const y0 = n1.y + (srcOffset.get(n1.key) ?? 0);
      const y1 = n2.y + (tgtOffset.get(n2.key) ?? 0);
      srcOffset.set(n1.key, (srcOffset.get(n1.key) ?? 0) + thick);
      tgtOffset.set(n2.key, (tgtOffset.get(n2.key) ?? 0) + thick);
      primaryRibbons.push({
        key: `p:${n1.key}->${n2.key}`,
        source: byKey.get(n1.key)!,
        target: byKey.get(n2.key)!,
        y0,
        y1,
        thickness: thick,
        color: n2.color,
        careerIds: ids,
        kind: "primary",
      });
    }
  }

  // Bandas secundarias (ESCO S1–S8): solo se muestran al explorar un nodo
  // y evitan encimarse con las principales cuando ya existe el mismo par.
  const secondaryRibbons: RibbonLink[] = [];
  for (const n1 of col1) {
    for (const n2 of col2) {
      const pairKey = `${n1.key}|${n2.key}`;
      const ids = secondaryPairs.get(pairKey);
      if (!ids || ids.length === 0) continue;
      const hasPrimary = primaryPairs.has(pairKey);
      const thick = Math.min(10, Math.max(3.5, 2.5 + ids.length * 1.4));
      const y0 = Math.max(
        n1.y + 1,
        n1.y + n1.h * (hasPrimary ? 0.68 : 0.5) - thick / 2
      );
      const y1 = Math.max(
        n2.y + 1,
        n2.y + n2.h * (hasPrimary ? 0.68 : 0.5) - thick / 2
      );
      secondaryRibbons.push({
        key: `s:${n1.key}->${n2.key}`,
        source: byKey.get(n1.key)!,
        target: byKey.get(n2.key)!,
        y0: Math.min(y0, n1.y + n1.h - thick),
        y1: Math.min(y1, n2.y + n2.h - thick),
        thickness: thick,
        color: n2.color,
        careerIds: ids,
        kind: "secondary",
      });
    }
  }

  return { col1, col2, primaryRibbons, secondaryRibbons };
}

export function buildRibbonPath(r: RibbonLink): string {
  const sx = r.source.x + BAR_W;
  const tx = r.target.x;
  const cx = (sx + tx) / 2;
  const sy1 = r.y0 + r.thickness;
  const ty1 = r.y1 + r.thickness;
  return [
    `M ${sx} ${r.y0}`,
    `C ${cx} ${r.y0}, ${cx} ${r.y1}, ${tx} ${r.y1}`,
    `L ${tx} ${ty1}`,
    `C ${cx} ${ty1}, ${cx} ${sy1}, ${sx} ${sy1}`,
    "Z",
  ].join(" ");
}
