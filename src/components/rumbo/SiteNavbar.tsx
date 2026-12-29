"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  ArrowRight,
  Compass,
  Home,
  LayoutGrid,
  ListChecks,
  MessageCircle,
  Trash2,
  Users,
  Waypoints,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SessionManagementPanel } from "@/components/SessionManagementPanel";
import { SiteNavbarMobileSheet } from "@/components/rumbo/SiteNavbarMobileSheet";

export type ViewMode = "landing" | "catalog" | "families" | "focus" | "results" | "chat";
export type LandingSectionId =
  | "inicio"
  | "como-funciona"
  | "para-familias"
  | "evidencia"
  | "preguntas-frecuentes";

interface SiteNavbarProps {
  viewMode: ViewMode;
  activeSection: Exclude<LandingSectionId, "preguntas-frecuentes">;
  totalCareers: number;
  hasResult: boolean;
  compact?: boolean;
  onNavigate: (mode: ViewMode) => void;
  onJumpToSection: (sectionId: LandingSectionId) => void;
  onOpenRecoverCode: () => void;
  onExportJson: () => void;
  onTriggerImport: () => void;
  onClearSession: () => void;
}

const LANDING_NAV_ITEMS: ReadonlyArray<{
  id: Exclude<LandingSectionId, "preguntas-frecuentes">;
  label: string;
  Icon: typeof Home;
}> = [
  { id: "inicio", label: "Inicio", Icon: Home },
  { id: "como-funciona", label: "Cómo funciona", Icon: Waypoints },
  { id: "para-familias", label: "Para familias", Icon: Users },
];

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

type DesktopNavKey =
  | Exclude<LandingSectionId, "preguntas-frecuentes">
  | "catalog"
  | "chat"
  | "results";

interface SlidingIndicatorState {
  left: number;
  width: number;
  visible: boolean;
  ready: boolean;
  animate: boolean;
}

function desktopNavItemClass(
  active: boolean,
  tone: "navy" | "green" = "navy",
  compact = false,
  useFallbackPill = true
) {
  const base = `relative z-10 inline-flex min-h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full font-bold transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] active:duration-100 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94B1E] ${
    compact ? "px-2 py-1.5 text-xs" : "px-2.5 py-1.5 text-xs 2xl:px-3.5 2xl:text-sm"
  }`;

  if (tone === "green") {
    const fallbackBg = useFallbackPill
      ? " bg-[#157A4B] shadow-[0_2px_8px_-2px_rgba(21,122,75,0.32)]"
      : " bg-transparent";
    return active
      ? `${base} text-[#FDFBF7]${fallbackBg}`
      : `${base} text-[#0F5936] hover:bg-[#EAF7F0] hover:text-[#0F5936]`;
  }

  const fallbackBg = useFallbackPill
    ? " bg-[#0E1117] shadow-[0_2px_8px_-2px_rgba(14,17,23,0.28)]"
    : " bg-transparent";
  return active
    ? `${base} text-[#FDFBF7]${fallbackBg}`
    : `${base} text-[#4E5563] hover:bg-[#FDFBF7] hover:text-[#0E1117]`;
}

export function SiteNavbar({
  viewMode,
  activeSection,
  totalCareers,
  hasResult,
  compact = false,
  onNavigate,
  onJumpToSection,
  onOpenRecoverCode,
  onExportJson,
  onTriggerImport,
  onClearSession,
}: SiteNavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const desktopNavRef = useRef<HTMLDivElement>(null);
  const desktopItemRefs = useRef<
    Partial<Record<DesktopNavKey, HTMLButtonElement | null>>
  >({});
  const [indicator, setIndicator] = useState<SlidingIndicatorState>({
    left: 0,
    width: 0,
    visible: false,
    ready: false,
    animate: false,
  });

  const activeDesktopKey: DesktopNavKey | null =
    viewMode === "landing"
      ? activeSection
      : viewMode === "families"
        ? "para-familias"
        : viewMode === "catalog"
          ? "catalog"
          : viewMode === "chat"
            ? "chat"
            : viewMode === "results" && hasResult
              ? "results"
              : null;

  const syncIndicator = useCallback(
    (allowAnimate: boolean) => {
      if (!activeDesktopKey) {
        setIndicator((prev) =>
          prev.visible ? { ...prev, visible: false, animate: false } : prev
        );
        return;
      }

      const activeEl = desktopItemRefs.current[activeDesktopKey];
      if (!activeEl || activeEl.offsetWidth === 0) {
        return;
      }

      const nextLeft = activeEl.offsetLeft;
      const nextWidth = activeEl.offsetWidth;

      setIndicator((prev) => {
        if (
          prev.ready &&
          prev.visible &&
          prev.left === nextLeft &&
          prev.width === nextWidth
        ) {
          return prev;
        }
        return {
          left: nextLeft,
          width: nextWidth,
          visible: true,
          ready: true,
          animate: allowAnimate && prev.ready && prev.visible,
        };
      });
    },
    [activeDesktopKey, compact]
  );

  useIsomorphicLayoutEffect(() => {
    syncIndicator(true);
    const rafId =
      typeof window !== "undefined"
        ? window.requestAnimationFrame(() => syncIndicator(false))
        : 0;
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [syncIndicator, hasResult, totalCareers]);

  useEffect(() => {
    const container = desktopNavRef.current;
    if (!container) return;

    const handleMeasure = () => syncIndicator(false);
    window.addEventListener("resize", handleMeasure, { passive: true });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(handleMeasure);
      observer.observe(container);
      const activeEl = activeDesktopKey
        ? desktopItemRefs.current[activeDesktopKey]
        : null;
      if (activeEl) observer.observe(activeEl);
    }

    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) syncIndicator(false);
      });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("resize", handleMeasure);
      observer?.disconnect();
    };
  }, [syncIndicator, activeDesktopKey]);

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E2DBD0] bg-[#F6F3EC]/88 backdrop-blur-xl">
      <nav
        aria-label="Navegación principal"
        className={`mx-auto flex max-w-[1440px] items-center justify-between py-3 ${
          compact ? "gap-2 px-4 lg:px-5" : "gap-3 px-4 sm:px-6 lg:px-10"
        }`}
      >
        {/* Marca */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => onJumpToSection("inicio")}
            className="group flex min-h-10 cursor-pointer items-center gap-2.5 rounded-xl text-left transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] active:duration-100 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94B1E]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0E1117] text-[#F28C63] transition-transform duration-200 group-hover:rotate-12 motion-reduce:transition-none motion-reduce:group-hover:rotate-0">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-xl font-extrabold tracking-tight text-[#0E1117]">
              Rumbo
            </span>
          </button>
          {!compact && (
            <span className="hidden rounded-full border border-[#157A4B]/25 bg-[#EAF7F0] px-2.5 py-0.5 text-xs font-bold text-[#0F5936] sm:inline-block">
              Perú
            </span>
          )}
        </div>

        {/* Enlaces centrales consistentes en escritorio (>= 1024px) */}
        <div
          ref={desktopNavRef}
          className={`relative hidden items-center rounded-full bg-[#EFEAE0]/90 p-1 ring-1 ring-[#E2DBD0] lg:flex ${
            compact ? "gap-0.5" : "gap-1"
          }`}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-1 left-0 z-0 rounded-full motion-reduce:transition-none ${
              activeDesktopKey === "results"
                ? "bg-[#157A4B] shadow-[0_2px_8px_-2px_rgba(21,122,75,0.32)]"
                : "bg-[#0E1117] shadow-[0_2px_8px_-2px_rgba(14,17,23,0.28)]"
            } ${
              indicator.animate
                ? "transition-[transform,width,opacity,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
                : "transition-[opacity,background-color] duration-150 ease-out"
            } ${indicator.visible && indicator.ready ? "opacity-100" : "opacity-0"}`}
            style={{
              transform: `translate3d(${indicator.left}px, 0, 0)`,
              width: `${indicator.width}px`,
            }}
          />

          {LANDING_NAV_ITEMS.map(({ id, label }) => {
            const isActive =
              id === "para-familias"
                ? viewMode === "families"
                : viewMode === "landing" && activeSection === id;
            return (
              <button
                key={id}
                ref={(el) => {
                  desktopItemRefs.current[id] = el;
                }}
                type="button"
                aria-current={isActive ? "location" : undefined}
                onClick={() => onJumpToSection(id)}
                className={desktopNavItemClass(
                  isActive,
                  "navy",
                  compact,
                  !indicator.ready
                )}
              >
                <span>{label}</span>
              </button>
            );
          })}

          <span
            aria-hidden="true"
            className={`relative z-10 h-4 w-px bg-[#CBC2B3] ${compact ? "mx-1" : "mx-1.5"}`}
          />

          <button
            ref={(el) => {
              desktopItemRefs.current.catalog = el;
            }}
            type="button"
            aria-current={viewMode === "catalog" ? "page" : undefined}
            onClick={() => onNavigate("catalog")}
            className={desktopNavItemClass(
              viewMode === "catalog",
              "navy",
              compact,
              !indicator.ready
            )}
          >
            <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Catálogo ({totalCareers})</span>
          </button>

          <button
            ref={(el) => {
              desktopItemRefs.current.chat = el;
            }}
            type="button"
            aria-current={viewMode === "chat" ? "page" : undefined}
            onClick={() => onNavigate("chat")}
            className={desktopNavItemClass(
              viewMode === "chat",
              "navy",
              compact,
              !indicator.ready
            )}
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Conversar</span>
          </button>

          {hasResult && (
            <button
              ref={(el) => {
                desktopItemRefs.current.results = el;
              }}
              type="button"
              aria-current={viewMode === "results" ? "page" : undefined}
              onClick={() => onNavigate("results")}
              className={desktopNavItemClass(
                viewMode === "results",
                "green",
                compact,
                !indicator.ready
              )}
            >
              <ListChecks className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Mis resultados</span>
            </button>
          )}
        </div>

        {/* Acción principal consistente + menú compacto */}
        <div className="relative flex shrink-0 items-center gap-2">
          <Button
            variant={viewMode === "focus" ? "secondary" : "primary"}
            size="sm"
            aria-current={viewMode === "focus" ? "page" : undefined}
            onClick={() => onNavigate("focus")}
            className={
              viewMode === "focus"
                ? "ring-2 ring-[#D94B1E]/40 ring-offset-2 ring-offset-[#F6F3EC]"
                : "group"
            }
          >
            {viewMode === "focus" ? (
              <>
                <Compass className="h-4 w-4 text-[#F28C63]" aria-hidden="true" />
                <span className="hidden 2xl:inline">Test en curso</span>
                <span className="2xl:hidden">En curso</span>
              </>
            ) : (
              <>
                <span className="hidden 2xl:inline">Empezar (4–5 min)</span>
                <span className="2xl:hidden">Empezar</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  aria-hidden="true"
                />
              </>
            )}
          </Button>

          <div className="hidden items-center gap-1.5 lg:flex">
            <Button
              variant="outline"
              size="icon"
              aria-label="Salir y borrar de esta PC"
              title="Salir y borrar de esta PC"
              onClick={onClearSession}
              className="text-[#8F2A09] hover:border-[#B83B12] hover:bg-[#FFF1EB]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </Button>
            <SessionManagementPanel
              hasResult={hasResult}
              totalCareers={totalCareers}
              onOpenCatalog={() => onNavigate("catalog")}
              onOpenRecoverCode={onOpenRecoverCode}
              onExportJson={onExportJson}
              onTriggerImport={onTriggerImport}
              onClearSession={onClearSession}
            />
          </div>

          <SiteNavbarMobileSheet
            open={mobileMenuOpen}
            onOpenChange={setMobileMenuOpen}
            viewMode={viewMode}
            activeSection={activeSection}
            totalCareers={totalCareers}
            hasResult={hasResult}
            onNavigate={onNavigate}
            onJumpToSection={onJumpToSection}
            onOpenRecoverCode={onOpenRecoverCode}
            onExportJson={onExportJson}
            onTriggerImport={onTriggerImport}
            onClearSession={onClearSession}
          />
        </div>
      </nav>
    </header>
  );
}
