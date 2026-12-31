import { getAreaVisualTheme } from "@/lib/career-area-theme";
import type { EscoSecondaryActivity } from "@/lib/career-esco-activities";
import {
  ACTIVITY_DOMAINS,
  type ActivityDomainId,
} from "@/lib/career-guidance-tags";
import type { CatalogExplorerItem } from "@/types/catalog";

export type ModalityGroupId = "universitaria" | "tecnica";

export interface ModalityGroupMeta {
  id: ModalityGroupId;
  label: string;
  color: string;
}

// Barras laterales en gris pizarra para no competir con los colores de cada sector
export const ACTIVITY_BAR_COLOR = "#52525B";
export const MODALITY_GROUPS: readonly ModalityGroupMeta[] = [
  { id: "universitaria", label: "Universitaria", color: "#3F3F46" },
  { id: "tecnica", label: "Técnica 3 años", color: "#52525B" },
] as const;

const MOD_BY_ID = new Map(MODALITY_GROUPS.map((g) => [g.id, g]));

export function getCareerModalityGroup(
  career: CatalogExplorerItem["career"]
): ModalityGroupMeta {
  return career.tipo === "Programa técnico"
    ? MOD_BY_ID.get("tecnica")!
    : MOD_BY_ID.get("universitaria")!;
}

export type SankeyColKind = "activity" | "area" | "modality";

export type SelectedNode =
  | { col: "activity"; id: ActivityDomainId; label: string }
  | { col: "area"; id: string; label: string }
  | { col: "modality"; id: ModalityGroupId; label: string }
  | null;

export interface EnrichedMapRow {
  item: CatalogExplorerItem;
  activity: (typeof ACTIVITY_DOMAINS)[number];
  area: string;
  modality: ModalityGroupMeta;
  secondaryActivities: readonly EscoSecondaryActivity[];
}

export interface LayoutNode {
  key: string;
  col: SankeyColKind;
  id: string;
  label: string;
  shortLabel: string;
  count: number;
  color: string;
  x: number;
  y: number;
  h: number;
}

export interface RibbonLink {
  key: string;
  stage: "in" | "out";
  source: LayoutNode;
  target: LayoutNode;
  sx: number;
  tx: number;
  y0: number;
  y1: number;
  thickness: number;
  color: string;
  careerIds: string[];
  kind: "primary" | "secondary";
}

// Orden semántico: 100% Universitaria arriba -> mixtas al centro -> 100% Técnica abajo
// Minimiza cruces en la etapa Sector -> Modalidad y mantiene lectura intuitiva
const ACTIVITY_ORDER: readonly ActivityDomainId[] = [
  "personas",
  "equipos",
  "gestion",
  "codigo",
  "diseno",
];

const SECTOR_ORDER: readonly string[] = [
  "Sociales y comunicación",
  "Ingeniería",
  "Salud",
  "Negocios",
  "Tecnología",
  "Arte y diseño",
  "Industria",
  "Servicios",
];

// Geometría simétrica edge-to-edge con margen seguro de 8px para sombras y anillo de foco
export const SVG_W = 1040;
export const SVG_H = 500;
export const BAR_W = 10;
export const LEFT_PILL_X = 8;
export const LEFT_PILL_W = 212;
export const ACT_BAR_X = 226;
export const MID_CENTER_X = 527;
export const MID_BAR_X = MID_CENTER_X - BAR_W / 2;
export const MOD_BAR_X = 818;
export const RIGHT_PILL_X = 834;
export const RIGHT_PILL_W = 198;

const PAD_TOP = 38;
const PAD_BOTTOM = 16;
const USABLE_H = SVG_H - PAD_TOP - PAD_BOTTOM;
const COL2_GAP = 16;
const COL3_GAP = 54;

function layoutColumnUniform(
  entries: Array<{
    id: string;
    label: string;
    shortLabel?: string;
    count: number;
    color: string;
  }>,
  col: SankeyColKind,
  x: number,
  pxPerCareer: number,
  gap: number,
  startY = PAD_TOP
): LayoutNode[] {
  const nonEmpty = entries.filter((e) => e.count > 0);
  let y = startY;
  return nonEmpty.map((e) => {
    const h = e.count * pxPerCareer;
    const node: LayoutNode = {
      key: `${col}:${e.id}`,
      col,
      id: e.id,
      label: e.label,
      shortLabel: e.shortLabel ?? e.label,
      count: e.count,
      color: e.color,
      x,
      y,
      h,
    };
    y += h + gap;
    return node;
  });
}

function buildStageRibbons(
  leftNodes: LayoutNode[],
  rightNodes: LayoutNode[],
  pairs: Map<string, string[]>,
  sx: number,
  tx: number,
  pxPerCareer: number,
  colorFrom: "left" | "right",
  stage: "in" | "out",
  prefix: string
): RibbonLink[] {
  interface RawEdge {
    n1: LayoutNode;
    n2: LayoutNode;
    ids: string[];
    thickness: number;
    y0: number;
    y1: number;
  }

  const edges: RawEdge[] = [];
  const outgoing = new Map<string, RawEdge[]>();
  const incoming = new Map<string, RawEdge[]>();

  for (const n1 of leftNodes) {
    for (const n2 of rightNodes) {
      const ids = pairs.get(`${n1.key}|${n2.key}`);
      if (!ids || ids.length === 0) continue;
      // Escala global exacta: conservación total de flujo (0 huecos blancos en las barras)
      const edge: RawEdge = {
        n1,
        n2,
        ids,
        thickness: ids.length * pxPerCareer,
        y0: 0,
        y1: 0,
      };
      edges.push(edge);
      outgoing.set(n1.key, [...(outgoing.get(n1.key) ?? []), edge]);
      incoming.set(n2.key, [...(incoming.get(n2.key) ?? []), edge]);
    }
  }

  // Ordenamiento por baricentro en ambos extremos para evitar torsiones internas
  for (const n1 of leftNodes) {
    const list = outgoing.get(n1.key) ?? [];
    list.sort(
      (a, b) => a.n2.y + a.n2.h / 2 - (b.n2.y + b.n2.h / 2)
    );
    let y = n1.y;
    for (const edge of list) {
      edge.y0 = y;
      y += edge.thickness;
    }
  }

  for (const n2 of rightNodes) {
    const list = incoming.get(n2.key) ?? [];
    list.sort(
      (a, b) => a.n1.y + a.n1.h / 2 - (b.n1.y + b.n1.h / 2)
    );
    let y = n2.y;
    for (const edge of list) {
      edge.y1 = y;
      y += edge.thickness;
    }
  }

  return edges.map((e) => ({
    key: `${prefix}:${e.n1.key}->${e.n2.key}`,
    stage,
    source: e.n1,
    target: e.n2,
    sx,
    tx,
    y0: e.y0,
    y1: e.y1,
    thickness: e.thickness,
    color: colorFrom === "left" ? e.n1.color : e.n2.color,
    careerIds: e.ids,
    kind: "primary",
  }));
}

export function computeSankeyLayout(enriched: EnrichedMapRow[]): {
  col1: LayoutNode[];
  col2: LayoutNode[];
  col3: LayoutNode[];
  primaryRibbons: RibbonLink[];
  secondaryRibbons: RibbonLink[];
} {
  const actCount = new Map<ActivityDomainId, number>();
  const areaCount = new Map<string, number>();
  const modCount = new Map<ModalityGroupId, number>();

  for (const row of enriched) {
    actCount.set(row.activity.id, (actCount.get(row.activity.id) ?? 0) + 1);
    areaCount.set(row.area, (areaCount.get(row.area) ?? 0) + 1);
    modCount.set(row.modality.id, (modCount.get(row.modality.id) ?? 0) + 1);
  }

  const orderedActs = ACTIVITY_ORDER.map((id) =>
    ACTIVITY_DOMAINS.find((d) => d.id === id)
  ).filter((d): d is (typeof ACTIVITY_DOMAINS)[number] => Boolean(d));
  const nonEmptyActs = orderedActs.filter((d) => (actCount.get(d.id) ?? 0) > 0);

  const extraAreas = Array.from(areaCount.keys()).filter(
    (a) => !SECTOR_ORDER.includes(a)
  );
  const orderedAreas = [...SECTOR_ORDER, ...extraAreas].filter(
    (a) => (areaCount.get(a) ?? 0) > 0
  );

  const nonEmptyMods = MODALITY_GROUPS.filter(
    (g) => (modCount.get(g.id) ?? 0) > 0
  );

  const totalCount = enriched.length || 1;
  const col2TotalGap = COL2_GAP * Math.max(0, orderedAreas.length - 1);
  // Escala única compartida entre las 3 columnas (100% proporcional y sin espacios vacíos)
  const pxPerCareer = Math.max(
    4,
    (USABLE_H - col2TotalGap) / totalCount
  );
  const totalFlowH = totalCount * pxPerCareer;
  const remainingH = Math.max(0, USABLE_H - totalFlowH);

  // Col 1: distribuye el aire sobrante de forma uniforme entre los 5 bloques
  const col1Gap =
    nonEmptyActs.length > 1
      ? remainingH / (nonEmptyActs.length - 1)
      : 0;
  const col1StartY =
    nonEmptyActs.length > 1 ? PAD_TOP : PAD_TOP + remainingH / 2;

  const col1 = layoutColumnUniform(
    orderedActs.map((d) => ({
      id: d.id,
      label: d.label,
      count: actCount.get(d.id) ?? 0,
      color: ACTIVITY_BAR_COLOR,
    })),
    "activity",
    ACT_BAR_X,
    pxPerCareer,
    col1Gap,
    col1StartY
  );

  // Col 2: llena verticalmente con separaciones uniformes para despejar píldoras
  const col2 = layoutColumnUniform(
    orderedAreas.map((a) => ({
      id: a,
      label: a,
      count: areaCount.get(a) ?? 0,
      color: getAreaVisualTheme(a).hex,
    })),
    "area",
    MID_BAR_X,
    pxPerCareer,
    COL2_GAP,
    PAD_TOP
  );

  // Col 3: centrada verticalmente con separación equilibrada para crear curvas S orgánicas
  const col3Gap =
    nonEmptyMods.length > 1 ? Math.min(COL3_GAP, remainingH) : 0;
  const col3UsedH = totalFlowH + col3Gap * Math.max(0, nonEmptyMods.length - 1);
  const col3StartY = PAD_TOP + Math.max(0, (USABLE_H - col3UsedH) / 2);

  const col3 = layoutColumnUniform(
    MODALITY_GROUPS.map((g) => ({
      id: g.id,
      label: g.label,
      count: modCount.get(g.id) ?? 0,
      color: g.color,
    })),
    "modality",
    MOD_BAR_X,
    pxPerCareer,
    col3Gap,
    col3StartY
  );

  const pairActArea = new Map<string, string[]>();
  const pairAreaMod = new Map<string, string[]>();
  const secondaryPairs = new Map<string, string[]>();

  for (const row of enriched) {
    const k12 = `activity:${row.activity.id}|area:${row.area}`;
    pairActArea.set(k12, [...(pairActArea.get(k12) ?? []), row.item.career.id]);

    const k23 = `area:${row.area}|modality:${row.modality.id}`;
    pairAreaMod.set(k23, [...(pairAreaMod.get(k23) ?? []), row.item.career.id]);

    for (const sec of row.secondaryActivities) {
      if (sec.domain === row.activity.id) continue;
      const sk = `activity:${sec.domain}|area:${row.area}`;
      secondaryPairs.set(sk, [
        ...(secondaryPairs.get(sk) ?? []),
        row.item.career.id,
      ]);
    }
  }

  // Las barras reales de Sector separan limpiamente las dos etapas sin requerir solapamientos
  const r12 = buildStageRibbons(
    col1,
    col2,
    pairActArea,
    ACT_BAR_X + BAR_W,
    MID_BAR_X,
    pxPerCareer,
    "right",
    "in",
    "p12"
  );
  const r23 = buildStageRibbons(
    col2,
    col3,
    pairAreaMod,
    MID_BAR_X + BAR_W,
    MOD_BAR_X,
    pxPerCareer,
    "left",
    "out",
    "p23"
  );

  // Bandas secundarias (rutas afines): solo visibles al explorar o fijar un nodo
  const secondaryRibbons: RibbonLink[] = [];
  for (const n1 of col1) {
    for (const n2 of col2) {
      const pairKey = `${n1.key}|${n2.key}`;
      const ids = secondaryPairs.get(pairKey);
      if (!ids || ids.length === 0) continue;
      const hasPrimary = pairActArea.has(pairKey);
      const thick = Math.min(9.5, Math.max(3.5, 2.5 + ids.length * 1.35));
      const y0 = Math.max(
        n1.y + 1,
        n1.y + n1.h * (hasPrimary ? 0.72 : 0.5) - thick / 2
      );
      const y1 = Math.max(
        n2.y + 1,
        n2.y + n2.h * (hasPrimary ? 0.72 : 0.5) - thick / 2
      );
      secondaryRibbons.push({
        key: `s:${n1.key}->${n2.key}`,
        stage: "in",
        source: n1,
        target: n2,
        sx: ACT_BAR_X + BAR_W,
        tx: MID_BAR_X,
        y0: Math.min(y0, n1.y + Math.max(0, n1.h - thick)),
        y1: Math.min(y1, n2.y + Math.max(0, n2.h - thick)),
        thickness: Math.min(thick, n1.h, n2.h),
        color: n2.color,
        careerIds: ids,
        kind: "secondary",
      });
    }
  }

  return {
    col1,
    col2,
    col3,
    primaryRibbons: [...r12, ...r23],
    secondaryRibbons,
  };
}

export function buildRibbonPath(r: RibbonLink): string {
  const dx = r.tx - r.sx;
  const cx1 = r.sx + dx * 0.48;
  const cx2 = r.tx - dx * 0.48;
  const sy1 = r.y0 + r.thickness;
  const ty1 = r.y1 + r.thickness;
  return [
    `M ${r.sx} ${r.y0}`,
    `C ${cx1} ${r.y0}, ${cx2} ${r.y1}, ${r.tx} ${r.y1}`,
    `L ${r.tx} ${ty1}`,
    `C ${cx2} ${ty1}, ${cx1} ${sy1}, ${r.sx} ${sy1}`,
    "Z",
  ].join(" ");
}

export function rowMatchesNode(
  row: EnrichedMapRow,
  col: string,
  id: string
): boolean {
  if (col === "activity") return row.activity.id === id;
  if (col === "area") return row.area === id;
  return row.modality.id === id;
}

/** Ancho ajustado al texto (12.5px) para que la píldora sea nítida sin tapar de más las curvas. */
export function getSnugSectorPillWidth(text: string): number {
  return Math.min(238, Math.max(100, Math.round(text.length * 6.9 + 36)));
}
