"use client";

import React from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import { getCareerSalaryRange } from "@/lib/career-ui-meta";

const SECTOR_IMAGES: Record<string, string> = {
  Tecnología: "/images/stitch/sjt-tech-lab.png",
  Salud: "/images/stitch/sjt-community-health.png",
  Negocios: "/images/stitch/sjt-finance-data.png",
  Ingeniería: "/images/stitch/sjt-science-lab.png",
  "Arte y diseño": "/images/stitch/sjt-creative-studio.png",
  "Sociales y comunicación": "/images/stitch/sjt-library-collab.png",
  Industria: "/images/stitch/modality-workshop.png",
  Servicios: "/images/stitch/modality-workshop.png",
};

function formatCompactSalary(min: number, max: number): string {
  return `S/ ${min.toLocaleString("es-PE")} – ${max.toLocaleString("es-PE")}/mes`;
}

interface SectorShowcaseCardProps {
  item: CatalogExplorerItem;
  index: number;
  reduceMotion: boolean;
  onSelect: () => void;
}

export function SectorShowcaseCard({
  item,
  index,
  reduceMotion,
  onSelect,
}: SectorShowcaseCardProps) {
  const { career } = item;
  const theme = getAreaVisualTheme(career.area);
  const salaryRef = getCareerSalaryRange(career.id);
  const imgSrc =
    SECTOR_IMAGES[career.area] ?? "/images/stitch/modality-workshop.png";
  const degreePill = `${career.duracion_anios} años · ${
    career.tipo === "Programa técnico" ? "Técnica" : "Universitaria"
  }`;

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.975 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.26,
        delay: reduceMotion ? 0 : Math.min(index, 5) * 0.03,
        ease: [0.23, 1, 0.32, 1],
      }}
      className="group relative flex w-[290px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-[0_4px_18px_-10px_rgba(14,17,23,0.12)] transition-[border-color,box-shadow,transform] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-1.5 hover:border-[#A1A1AA] hover:shadow-[0_22px_40px_-18px_rgba(14,17,23,0.22)] active:scale-[0.99] sm:w-[312px]"
    >
      <button
        type="button"
        onClick={onSelect}
        className="flex h-full w-full cursor-pointer flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94B1E]"
      >
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#F4F4F5]">
          <img
            src={imgSrc}
            alt={`Referencia visual del sector ${career.area}`}
            draggable={false}
            className="pointer-events-none h-full w-full select-none object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0E1117]/70 to-transparent"
          />
          <span className="absolute bottom-3 left-4 inline-flex items-center rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#14181F] shadow-sm backdrop-blur-sm">
            {degreePill}
          </span>
        </div>

        {/* Altura interna uniforme independientemente de 1 o 2 líneas en título/descripción */}
        <div className="flex flex-1 flex-col justify-between gap-4 p-5">
          <div>
            <span
              style={{ color: theme.hex }}
              className="block text-xs font-extrabold uppercase tracking-wider"
            >
              {career.area}
            </span>
            <h3 className="mt-1 line-clamp-2 min-h-[3rem] text-lg font-extrabold leading-snug text-[#0E1117] transition-colors duration-200 group-hover:text-[#D94B1E]">
              {career.nombre}
            </h3>
            <p className="mt-1.5 line-clamp-2 min-h-[2.625rem] text-sm leading-relaxed text-[#4E5563]">
              {item.diaReal}
            </p>
          </div>

          <div className="flex items-end justify-between gap-3 border-t border-[#F4F4F5] pt-3.5">
            <div className="min-w-0">
              <span className="block text-xs font-medium text-[#71717A]">
                Ingreso inicial (ref.)
              </span>
              <span className="font-data block whitespace-nowrap text-sm font-bold text-[#157A4B]">
                {formatCompactSalary(salaryRef.min, salaryRef.max)}
              </span>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#0E1117] transition-colors duration-150 group-hover:text-[#D94B1E]">
              <span>Ver ficha</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-1 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </span>
          </div>
        </div>
      </button>
    </motion.article>
  );
}
