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
    accentBar: "bg-[#1D4ED8]",
    hex: "#1D4ED8",
    headerBg: OBSIDIAN_HEADER,
    headerTint: WHITE_HEADER_TINT,
    iconBox: NEUTRAL_ICON_BOX,
    badgeSoft: "bg-[#EFF6FF] text-[#1E3A8A] border border-[#BFDBFE]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#1D4ED8]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  Salud: {
    accentBar: "bg-[#047857]",
    hex: "#047857",
    headerBg: OBSIDIAN_HEADER,
    headerTint: WHITE_HEADER_TINT,
    iconBox: NEUTRAL_ICON_BOX,
    badgeSoft: "bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#047857]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  Ingeniería: {
    accentBar: "bg-[#0F766E]",
    hex: "#0F766E",
    headerBg: OBSIDIAN_HEADER,
    headerTint: WHITE_HEADER_TINT,
    iconBox: NEUTRAL_ICON_BOX,
    badgeSoft: "bg-[#F0FDFA] text-[#115E59] border border-[#99F6E4]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#0F766E]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  Industria: {
    accentBar: "bg-[#C2410C]",
    hex: "#C2410C",
    headerBg: OBSIDIAN_HEADER,
    headerTint: WHITE_HEADER_TINT,
    iconBox: NEUTRAL_ICON_BOX,
    badgeSoft: "bg-[#FFF1EB] text-[#9A2F0C] border border-[#F5C5B2]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#C2410C]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  Negocios: {
    accentBar: "bg-[#CA8A04]",
    hex: "#CA8A04",
    headerBg: OBSIDIAN_HEADER,
    headerTint: WHITE_HEADER_TINT,
    iconBox: NEUTRAL_ICON_BOX,
    badgeSoft: "bg-[#FEFCE8] text-[#854D0E] border border-[#FDE047]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#CA8A04]",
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
    accentBar: "bg-[#0284C7]",
    hex: "#0284C7",
    headerBg: OBSIDIAN_HEADER,
    headerTint: WHITE_HEADER_TINT,
    iconBox: NEUTRAL_ICON_BOX,
    badgeSoft: "bg-[#F0F9FF] text-[#075985] border border-[#BAE6FD]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#0284C7]",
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
