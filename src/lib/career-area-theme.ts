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
const PAPER_HEADER_TINT = "bg-[#FDFBF7] border-b border-[#E2DBD0]";
const PAPER_ICON_BOX = "bg-[#F6F3EC] text-[#0E1117] border border-[#E2DBD0]";
const ACTIVE_FILTER_OBSIDIAN =
  "border-[#0E1117] border-b-[3px] bg-[#0E1117] text-[#FDFBF7]";

const AREA_THEMES: Record<string, AreaVisualTheme> = {
  Tecnología: {
    accentBar: "bg-[#1B4B9B]",
    hex: "#1B4B9B",
    headerBg: OBSIDIAN_HEADER,
    headerTint: PAPER_HEADER_TINT,
    iconBox: PAPER_ICON_BOX,
    badgeSoft: "bg-[#EFEAE0] text-[#14181F] border border-[#E2DBD0]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#2563EB]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  Salud: {
    accentBar: "bg-[#157A4B]",
    hex: "#157A4B",
    headerBg: OBSIDIAN_HEADER,
    headerTint: PAPER_HEADER_TINT,
    iconBox: PAPER_ICON_BOX,
    badgeSoft: "bg-[#EAF7F0] text-[#0F5936] border border-[#BFE3CE]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#157A4B]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  Ingeniería: {
    accentBar: "bg-[#0369A1]",
    hex: "#0369A1",
    headerBg: OBSIDIAN_HEADER,
    headerTint: PAPER_HEADER_TINT,
    iconBox: PAPER_ICON_BOX,
    badgeSoft: "bg-[#EFEAE0] text-[#14181F] border border-[#E2DBD0]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#0284C7]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  Industria: {
    accentBar: "bg-[#D94B1E]",
    hex: "#D94B1E",
    headerBg: OBSIDIAN_HEADER,
    headerTint: PAPER_HEADER_TINT,
    iconBox: PAPER_ICON_BOX,
    badgeSoft: "bg-[#FFF1EB] text-[#8F2A09] border border-[#F4CBB9]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#D94B1E]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  Negocios: {
    accentBar: "bg-[#B45309]",
    hex: "#B45309",
    headerBg: OBSIDIAN_HEADER,
    headerTint: PAPER_HEADER_TINT,
    iconBox: PAPER_ICON_BOX,
    badgeSoft: "bg-[#EFEAE0] text-[#14181F] border border-[#E2DBD0]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#D97706]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  "Arte y diseño": {
    accentBar: "bg-[#BE123C]",
    hex: "#BE123C",
    headerBg: OBSIDIAN_HEADER,
    headerTint: PAPER_HEADER_TINT,
    iconBox: PAPER_ICON_BOX,
    badgeSoft: "bg-[#EFEAE0] text-[#14181F] border border-[#E2DBD0]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#BE123C]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  "Sociales y comunicación": {
    accentBar: "bg-[#0F766E]",
    hex: "#0F766E",
    headerBg: OBSIDIAN_HEADER,
    headerTint: PAPER_HEADER_TINT,
    iconBox: PAPER_ICON_BOX,
    badgeSoft: "bg-[#EFEAE0] text-[#14181F] border border-[#E2DBD0]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#0F766E]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
  Servicios: {
    accentBar: "bg-[#4D7C0F]",
    hex: "#4D7C0F",
    headerBg: OBSIDIAN_HEADER,
    headerTint: PAPER_HEADER_TINT,
    iconBox: PAPER_ICON_BOX,
    badgeSoft: "bg-[#EFEAE0] text-[#14181F] border border-[#E2DBD0]",
    filterActive: ACTIVE_FILTER_OBSIDIAN,
    dotColor: "bg-[#4D7C0F]",
    cardHoverBorder: "hover:border-[#0E1117]",
    selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
  },
};

const FALLBACK_THEME: AreaVisualTheme = {
  accentBar: "bg-[#0E1117]",
  hex: "#0E1117",
  headerBg: OBSIDIAN_HEADER,
  headerTint: PAPER_HEADER_TINT,
  iconBox: PAPER_ICON_BOX,
  badgeSoft: "bg-[#EFEAE0] text-[#14181F] border border-[#E2DBD0]",
  filterActive: ACTIVE_FILTER_OBSIDIAN,
  dotColor: "bg-[#0E1117]",
  cardHoverBorder: "hover:border-[#0E1117]",
  selectedBorder: "border-[#0E1117] ring-2 ring-[#0E1117]/15",
};

export function getAreaVisualTheme(area: string): AreaVisualTheme {
  return AREA_THEMES[area] ?? FALLBACK_THEME;
}
