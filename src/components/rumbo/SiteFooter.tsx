"use client";

import React from "react";
import Link from "next/link";
import { Compass, Lock, ShieldCheck, Trash2 } from "lucide-react";
import { RumboAtmosphere } from "@/components/rumbo/RumboAtmosphere";
import type { ViewMode } from "./SiteNavbar";

interface SiteFooterProps {
  totalCareers: number;
  onNavigate: (mode: ViewMode) => void;
  onJumpToFamily: () => void;
  onClearSession: () => void;
}

export function SiteFooter({
  totalCareers,
  onNavigate,
  onJumpToFamily,
  onClearSession,
}: SiteFooterProps) {
  const showDemoLink = process.env.NEXT_PUBLIC_SHOW_DEMO_LINK === "true";

  return (
    <footer className="no-print relative overflow-hidden border-t border-white/10 bg-[#0E1117] text-sm text-[#D6D0C4]">
      <RumboAtmosphere variant="obsidian" />
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 pt-12 pb-28 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-8 pb-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-[#F28C63]">
                <Compass className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-extrabold text-[#FDFBF7]">
                Rumbo Perú
              </span>
              <span className="rounded-full bg-[#157A4B]/30 px-2.5 py-0.5 text-xs font-bold text-[#8FE0B7]">
                100% Gratuito
              </span>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#D6D0C4]">
              Orientación vocacional libre de presión para estudiantes de
              secundaria y sus familias en todo el Perú. Sin registro ni barreras.
            </p>
            <p className="max-w-lg text-xs leading-relaxed text-[#C2BCB0]">
              Catálogo referencial de 40 carreras y contexto laboral de fuentes públicas abiertas (MINEDU, SUNEDU, MTPE y PRONABEC).
            </p>
          </div>

          <div className="space-y-3 md:col-span-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#FDFBF7]">
              Exploración
            </p>
            <div className="flex flex-col items-start gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate("focus")}
                className="cursor-pointer font-medium text-[#D6D0C4] transition-colors hover:text-[#FDFBF7]"
              >
                Orientador Vocacional (4–5 min)
              </button>
              <button
                type="button"
                onClick={() => onNavigate("catalog")}
                className="cursor-pointer font-medium text-[#D6D0C4] transition-colors hover:text-[#FDFBF7]"
              >
                Catálogo {totalCareers} Carreras
              </button>
              <button
                type="button"
                onClick={onJumpToFamily}
                className="cursor-pointer font-medium text-[#D6D0C4] transition-colors hover:text-[#FDFBF7]"
              >
                Modo Familia y Costos
              </button>
              {showDemoLink && (
                <Link
                  href="/demo"
                  className="font-medium text-[#D6D0C4] transition-colors hover:text-[#FDFBF7]"
                >
                  Casos de prueba (/demo)
                </Link>
              )}
            </div>
          </div>

          <div className="space-y-3 md:col-span-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#FDFBF7]">
              Privacidad y Control
            </p>
            <div className="flex flex-col items-start gap-2.5">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#D6D0C4]">
                <ShieldCheck className="h-4 w-4 text-[#8FE0B7]" aria-hidden="true" />
                Sin datos personales · Sin registro
              </span>
              <button
                type="button"
                onClick={onClearSession}
                className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[#F6A583] transition-colors hover:text-[#FDFBF7]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Borrar sesión local
              </button>
              <div className="mt-1 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/6 px-3 py-2 text-xs font-bold text-[#8FE0B7]">
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>El avance se guarda en tu dispositivo</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#C2BCB0]">
          <p>
            © Rumbo Perú · Orientación vocacional basada en evidencia.
          </p>
          <p className="inline-flex items-center gap-1.5 font-semibold text-[#D6D0C4]">
            <span className="h-2 w-2 rounded-full bg-[#198754]" aria-hidden="true" />
            Fuentes públicas Perú (MINEDU / SUNEDU / MTPE)
          </p>
        </div>
      </div>
    </footer>
  );
}
