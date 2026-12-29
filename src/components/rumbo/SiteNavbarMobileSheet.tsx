"use client";

import React from "react";
import {
  ArrowRight,
  Compass,
  Download,
  HelpCircle,
  Home,
  KeyRound,
  LayoutGrid,
  ListChecks,
  Menu,
  MessageCircle,
  Trash2,
  Upload,
  Users,
  Waypoints,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { LandingSectionId, ViewMode } from "@/components/rumbo/SiteNavbar";

const LANDING_MOBILE_ITEMS: ReadonlyArray<{
  id: Exclude<LandingSectionId, "preguntas-frecuentes">;
  label: string;
  Icon: typeof Home;
}> = [
  { id: "inicio", label: "Inicio", Icon: Home },
  { id: "como-funciona", label: "Cómo funciona", Icon: Waypoints },
  { id: "para-familias", label: "Para familias", Icon: Users },
];

const MOBILE_ACTION_BASE =
  "flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-[background-color,transform] duration-150 ease-out active:scale-[0.97] active:duration-100 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]";

function mobileNavItemClass(active: boolean, tone: "navy" | "green" = "navy") {
  const base =
    "flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.98] active:duration-100 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]";
  if (tone === "green") {
    return active
      ? `${base} bg-[#15803D] font-bold text-white shadow-[0_2px_8px_-2px_rgba(21,128,61,0.35)]`
      : `${base} bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]`;
  }
  return active
    ? `${base} bg-[#0B1B3A] font-bold text-white shadow-[0_2px_8px_-2px_rgba(11,27,58,0.28)]`
    : `${base} text-[#334155] hover:bg-[#F1F5F9] hover:text-[#0B1B3A]`;
}

interface SiteNavbarMobileSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  viewMode: ViewMode;
  activeSection: Exclude<LandingSectionId, "preguntas-frecuentes">;
  totalCareers: number;
  hasResult: boolean;
  onNavigate: (mode: ViewMode) => void;
  onJumpToSection: (sectionId: LandingSectionId) => void;
  onOpenRecoverCode: () => void;
  onExportJson: () => void;
  onTriggerImport: () => void;
  onClearSession: () => void;
}

export function SiteNavbarMobileSheet({
  open,
  onOpenChange,
  viewMode,
  activeSection,
  totalCareers,
  hasResult,
  onNavigate,
  onJumpToSection,
  onOpenRecoverCode,
  onExportJson,
  onTriggerImport,
  onClearSession,
}: SiteNavbarMobileSheetProps) {
  function handleMobileNav(mode: ViewMode) {
    onOpenChange(false);
    onNavigate(mode);
  }

  function handleMobileSection(sectionId: LandingSectionId) {
    onOpenChange(false);
    onJumpToSection(sectionId);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Abrir menú de navegación"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[#CBD5E1] bg-white text-[#0B1B3A] transition-[background-color,border-color,transform] duration-150 ease-out hover:border-[#0B1B3A] hover:bg-[#F8FAFC] active:scale-[0.97] active:duration-100 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F] lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="overflow-y-auto">
        <SheetTitle className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1B3A] text-[#F25C1F]">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>Rumbo Perú</span>
        </SheetTitle>

        <div className="mt-6 flex flex-col gap-4">
          {/* Grupo 1: Secciones */}
          <div className="space-y-1">
            <p className="px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#475569]">
              Secciones
            </p>
            {LANDING_MOBILE_ITEMS.map(({ id, label, Icon }) => {
              const isActive =
                id === "para-familias"
                  ? viewMode === "families"
                  : viewMode === "landing" && activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={isActive ? "location" : undefined}
                  onClick={() => handleMobileSection(id)}
                  className={mobileNavItemClass(isActive)}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 ${
                        isActive ? "text-[#FDBA74]" : "text-[#475569]"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </span>
                  {isActive && (
                    <span className="h-2 w-2 rounded-full bg-[#F25C1F]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleMobileSection("preguntas-frecuentes")}
              className={mobileNavItemClass(false)}
            >
              <span className="inline-flex items-center gap-2.5">
                <HelpCircle className="h-4 w-4 text-[#475569]" aria-hidden="true" />
                <span>Preguntas frecuentes</span>
              </span>
            </button>
          </div>

          {/* Grupo 2: Herramientas interactivas */}
          <div className="space-y-1 border-t border-[#E2E8F0] pt-3">
            <p className="px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#475569]">
              Herramientas
            </p>
            <button
              type="button"
              aria-current={viewMode === "catalog" ? "page" : undefined}
              onClick={() => handleMobileNav("catalog")}
              className={mobileNavItemClass(viewMode === "catalog")}
            >
              <span className="inline-flex items-center gap-2.5">
                <LayoutGrid
                  className={`h-4 w-4 ${
                    viewMode === "catalog" ? "text-[#FDBA74]" : "text-[#0B1B3A]"
                  }`}
                  aria-hidden="true"
                />
                <span>Catálogo ({totalCareers} carreras)</span>
              </span>
              {viewMode === "catalog" && (
                <span className="h-2 w-2 rounded-full bg-[#F25C1F]" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              aria-current={viewMode === "chat" ? "page" : undefined}
              onClick={() => handleMobileNav("chat")}
              className={mobileNavItemClass(viewMode === "chat")}
            >
              <span className="inline-flex items-center gap-2.5">
                <MessageCircle
                  className={`h-4 w-4 ${
                    viewMode === "chat" ? "text-[#FDBA74]" : "text-[#0F766E]"
                  }`}
                  aria-hidden="true"
                />
                <span>Conversar con Rumbo</span>
              </span>
              {viewMode === "chat" && (
                <span className="h-2 w-2 rounded-full bg-[#F25C1F]" aria-hidden="true" />
              )}
            </button>

            {hasResult && (
              <button
                type="button"
                aria-current={viewMode === "results" ? "page" : undefined}
                onClick={() => handleMobileNav("results")}
                className={mobileNavItemClass(viewMode === "results", "green")}
              >
                <span className="inline-flex items-center gap-2.5">
                  <ListChecks
                    className={`h-4 w-4 ${
                      viewMode === "results" ? "text-[#86EFAC]" : "text-[#16A34A]"
                    }`}
                    aria-hidden="true"
                  />
                  <span>Mis resultados</span>
                </span>
              </button>
            )}

            <button
              type="button"
              aria-current={viewMode === "focus" ? "page" : undefined}
              onClick={() => handleMobileNav("focus")}
              className={mobileNavItemClass(viewMode === "focus")}
            >
              <span className="inline-flex items-center gap-2.5">
                <Compass className="h-4 w-4 text-[#F25C1F]" aria-hidden="true" />
                <span>
                  {viewMode === "focus" ? "Recorrido en curso" : "Empezar exploración (2 min)"}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-[#F25C1F]" aria-hidden="true" />
            </button>
          </div>

          {/* Grupo 3: Sesión y privacidad */}
          <div className="space-y-1 border-t border-[#E2E8F0] pt-3">
            <p className="px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#475569]">
              Mi sesión y privacidad
            </p>
            <button
              type="button"
              onClick={() => {
                onOpenChange(false);
                onOpenRecoverCode();
              }}
              className={`${MOBILE_ACTION_BASE} text-[#0F172A] hover:bg-[#F8FAFC]`}
            >
              <KeyRound className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
              <span>Recuperar con código</span>
            </button>
            {hasResult && (
              <button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  onExportJson();
                }}
                className={`${MOBILE_ACTION_BASE} text-[#0F172A] hover:bg-[#F8FAFC]`}
              >
                <Download className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
                <span>Guardar respaldo local</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onOpenChange(false);
                onTriggerImport();
              }}
              className={`${MOBILE_ACTION_BASE} text-[#0F172A] hover:bg-[#F8FAFC]`}
            >
              <Upload className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
              <span>Importar avance</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenChange(false);
                onClearSession();
              }}
              className={`${MOBILE_ACTION_BASE} text-[#B83B0B] hover:bg-[#FFF4EE]`}
            >
              <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Salir y borrar de esta PC</span>
            </button>
            <p className="px-3.5 pt-1 text-xs text-[#475569]">
              En PC compartida, pulsa salir al terminar. Tu avance local caduca en 24 h.
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
