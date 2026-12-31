export interface AreaVisualTheme {
  accentBar: string;
  hex: string;
  headerBg: string;
  headerTint: string;
  iconBox: string;
  badgeSoft: string;
  filterActive: string;
  dotColor: string;
  cardHoverBorder: string;
  selectedBorder: string;
}

const OBSIDIAN_HEADER = "bg-[#0E1117]";
const WHITE_HEADER_TINT = "bg-white border-b border-[#E4E4E7]";
const NEUTRAL_ICON_BOX = "bg-[#F4F4F5] text-[#0E1117] border border-[#E4E4E7]";
const ACTIVE_FILTER_OBSIDIAN =
  "border-[#0E1117] bg-[#0E1117] text-white";

const AREA_THEMES: Record<string, AreaVisualTheme> = {
  Tecnología: {
    accentBar: "bg-[#1B4B9B]",
    hex: "#1B4B9B",
    headerBg: OBSIDIAN_HEADER,
    headerTint: WHITE_HEADER_TINT,
    iconBox: NEUTRAL_ICON_BOX,
    badgeSoft: "bg-[#EFF6FF] text-[#1E3A8A] border border-[#BFDBFE]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#2563EB]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  Salud: {
    accentBar: "bg-[#157A4B]",
    hex: "#157A4B",
    headerBg: OBSIDIAN_HEADER,
    headerTint: WHITE_HEADER_TINT,
    iconBox: NEUTRAL_ICON_BOX,
    badgeSoft: "bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#157A4B]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  Ingeniería: {
    accentBar: "bg-[#0369A1]",
    hex: "#0369A1",
    headerBg: OBSIDIAN_HEADER,
    headerTint: WHITE_HEADER_TINT,
    iconBox: NEUTRAL_ICON_BOX,
    badgeSoft: "bg-[#F0F9FF] text-[#075985] border border-[#BAE6FD]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#0284C7]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  Industria: {
    accentBar: "bg-[#D94B1E]",
    hex: "#D94B1E",
    headerBg: OBSIDIAN_HEADER,
    headerTint: WHITE_HEADER_TINT,
    iconBox: NEUTRAL_ICON_BOX,
    badgeSoft: "bg-[#FFF1EB] text-[#9A2F0C] border border-[#F5C5B2]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#D94B1E]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  Negocios: {
    accentBar: "bg-[#B45309]",
    hex: "#B45309",
    headerBg: OBSIDIAN_HEADER,
    headerTint: WHITE_HEADER_TINT,
    iconBox: NEUTRAL_ICON_BOX,
    badgeSoft: "bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#D97706]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  "Arte y diseño": {
    accentBar: "bg-[#BE123C]",
    hex: "#BE123C",
    headerBg: OBSIDIAN_HEADER,
    headerTint: WHITE_HEADER_TINT,
    iconBox: NEUTRAL_ICON_BOX,
    badgeSoft: "bg-[#FFF1F2] text-[#9F1239] border border-[#FECDD3]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#BE123C]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  "Sociales y comunicación": {
    accentBar: "bg-[#0891B2]",
    hex: "#0891B2",
    headerBg: OBSIDIAN_HEADER,
    headerTint: WHITE_HEADER_TINT,
    iconBox: NEUTRAL_ICON_BOX,
    badgeSoft: "bg-[#ECFEFF] text-[#155E75] border border-[#A5F3FC]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#0891B2]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  Servicios: {
    accentBar: "bg-[#78716C]",
    hex: "#78716C",
    headerBg: OBSIDIAN_HEADER,
    headerTint: WHITE_HEADER_TINT,
    iconBox: NEUTRAL_ICON_BOX,
    badgeSoft: "bg-[#F5F5F4] text-[#44403C] border border-[#D6D3D1]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#78716C]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
};

const FALLBACK_THEME: AreaVisualTheme = {
  accentBar: "bg-[#0E1117]",
  hex: "#0E1117",
  headerBg: OBSIDIAN_HEADER,
  headerTint: WHITE_HEADER_TINT,
  iconBox: NEUTRAL_ICON_BOX,
  badgeSoft: "bg-[#F4F4F5] text-[#14181F] border border-[#E4E4E7]",
  filterActive: ACTIVE_FILTER_OBSIDIAN,
  dotColor: "bg-[#0E1117]",
  cardHoverBorder: "hover:border-[#0E1117]",
  selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
};

export function getAreaVisualTheme(area: string): AreaVisualTheme {
  return AREA_THEMES[area] ?? FALLBACK_THEME;
}
