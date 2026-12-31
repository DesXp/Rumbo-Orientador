"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  BookOpenCheck,
  Compass,
  HelpCircle,
  KeyRound,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { RumboAtmosphere } from "@/features/shared/RumboAtmosphere";
import type { LandingSectionId } from "@/features/shell/SiteNavbar";

const MethodologyDialog = dynamic(
  () =>
    import("@/features/results/MethodologyDialog").then(
      (mod) => mod.MethodologyDialog
    ),
  { ssr: false }
);

interface SiteFooterProps {
  onJumpToSection: (sectionId: LandingSectionId) => void;
  onOpenRecoverCode: () => void;
  onClearSession: () => void;
}

export function SiteFooter({
  onJumpToSection,
  onOpenRecoverCode,
  onClearSession,
}: SiteFooterProps) {
  const [methodologyOpen, setMethodologyOpen] = useState(false);
  const showDemoLink = process.env.NEXT_PUBLIC_SHOW_DEMO_LINK === "true";

  return (
    <footer className="no-print relative overflow-hidden border-t border-white/10 bg-[#0E1117] text-sm text-[#D4D4D8]">
      <RumboAtmosphere variant="obsidian" />
      {/* Zona derecha reservada (lg:pr-52 xl:pr-56) para evitar choque con el botón flotante Asistente IA */}
      <div className="relative z-10 mx-auto w-full px-4 pt-12 pb-24 sm:px-6 lg:px-10 lg:pr-52 lg:pb-10 xl:px-14 xl:pr-56">
        <div className="grid grid-cols-1 gap-8 pb-8 sm:grid-cols-2 lg:grid-cols-12 lg:items-start">
          {/* Columna 1: Identidad y privacidad */}
          <div className="space-y-3 sm:col-span-2 lg:col-span-7">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#D94B1E] text-white">
                <Compass className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-lg font-extrabold text-white">
                Rumbo Perú
              </span>
              <span className="rounded-full bg-[#157A4B]/30 px-2.5 py-0.5 text-xs font-bold text-[#8FE0B7]">
                Gratis · Sin cuenta
              </span>
            </div>
            <p className="max-w-lg text-sm leading-relaxed text-[#C7CDD6]">
              Orientación vocacional clara para estudiantes y familias en Perú.
              La herramienta orienta con datos comparables; la decisión siempre
              es tuya.
            </p>
            <p className="inline-flex items-center gap-2 text-xs text-[#A1A1AA]">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-[#8FE0B7]"
                aria-hidden="true"
              />
              <span>
                Sin registro ni datos personales · Avance: 24 h · listas guardadas: 7 días.
              </span>
            </p>
          </div>

          {/* Columna 2: Ayuda, metodología y sesión (alejada del botón flotante) */}
          <div className="space-y-3 lg:col-span-5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-white">
              Ayuda y sesión
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onJumpToSection("preguntas-frecuentes")}
                className="inline-flex cursor-pointer items-center gap-2 text-left font-medium text-[#D4D4D8] transition-colors hover:text-white"
              >
                <HelpCircle className="h-4 w-4 shrink-0 text-[#A1A1AA]" aria-hidden="true" />
                <span>Preguntas frecuentes</span>
              </button>

              <button
                type="button"
                onClick={() => setMethodologyOpen(true)}
                className="inline-flex cursor-pointer items-center gap-2 text-left font-semibold text-[#8FE0B7] transition-colors hover:text-white"
              >
                <BookOpenCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Metodología y respaldo</span>
              </button>

              <button
                type="button"
                onClick={onOpenRecoverCode}
                className="inline-flex cursor-pointer items-center gap-2 text-left font-medium text-[#D4D4D8] transition-colors hover:text-white"
              >
                <KeyRound className="h-4 w-4 shrink-0 text-[#8FE0B7]" aria-hidden="true" />
                <span>Recuperar con código</span>
              </button>

              <button
                type="button"
                onClick={onClearSession}
                className="inline-flex cursor-pointer items-center gap-2 text-left font-semibold text-[#F6A583] transition-colors hover:text-white"
              >
                <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Borrar sesión de esta PC</span>
              </button>

              {showDemoLink && (
                <Link
                  href="/demo"
                  className="text-xs font-medium text-[#D4D4D8] transition-colors hover:text-white"
                >
                  Casos de prueba (/demo)
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Barra inferior limpia */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-[#A1A1AA]">
          <p>© Rumbo Perú · Orientación vocacional basada en evidencia.</p>
          <p className="text-[#C7CDD6]">
            Montos y sueldos mostrados son referenciales · Valida siempre en cada institución.
          </p>
        </div>
      </div>

      {methodologyOpen && (
        <MethodologyDialog
          open={methodologyOpen}
          onOpenChange={setMethodologyOpen}
        />
      )}
    </footer>
  );
}
