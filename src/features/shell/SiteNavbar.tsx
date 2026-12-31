"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { ArrowRight, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SessionManagementPanel } from "@/features/session/SessionManagementPanel";
import { SiteNavbarMobileSheet } from "@/features/shell/SiteNavbarMobileSheet";

export type ViewMode =
  | "landing"
  | "catalog"
  | "families"
  | "focus"
  | "results"
  | "chat";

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

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

type DesktopNavKey = "landing" | "catalog" | "chat" | "families" | "results";

interface UnderlineState {
  left: number;
  width: number;
  visible: boolean;
  ready: boolean;
  animate: boolean;
}

function navLinkClass(active: boolean, tone: "ink" | "green" = "ink", compact = false) {
  const spacing = compact ? "px-2.5 text-xs" : "px-3 text-sm";
  const base = `relative inline-flex min-h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg py-2 font-bold transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94B1E] ${spacing}`;

  if (tone === "green") {
    return active
      ? `${base} text-[#8FE0B7]`
      : `${base} text-[#8FE0B7]/85 hover:bg-white/10 hover:text-[#8FE0B7]`;
  }
  return active
    ? `${base} text-white`
    : `${base} text-[#C7CDD6] hover:bg-white/8 hover:text-white`;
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
  const [underline, setUnderline] = useState<UnderlineState>({
    left: 0,
    width: 0,
    visible: false,
    ready: false,
    animate: false,
  });

  const activeDesktopKey: DesktopNavKey | null =
    viewMode === "landing"
      ? "landing"
      : viewMode === "catalog"
        ? "catalog"
        : viewMode === "chat"
          ? "chat"
          : viewMode === "families"
            ? "families"
            : viewMode === "results" && hasResult
              ? "results"
              : null;

  const syncUnderline = useCallback(
    (allowAnimate: boolean) => {
      if (!activeDesktopKey) {
        setUnderline((prev) =>
          prev.visible ? { ...prev, visible: false, animate: false } : prev
        );
        return;
      }

      const activeEl = desktopItemRefs.current[activeDesktopKey];
      if (!activeEl || activeEl.offsetWidth === 0) return;

      const nextLeft = activeEl.offsetLeft + 10;
      const nextWidth = Math.max(16, activeEl.offsetWidth - 20);

      setUnderline((prev) => {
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
    [activeDesktopKey]
  );

  useIsomorphicLayoutEffect(() => {
    syncUnderline(true);
    const rafId =
      typeof window !== "undefined"
        ? window.requestAnimationFrame(() => syncUnderline(false))
        : 0;
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [syncUnderline, hasResult, totalCareers, compact]);

  useEffect(() => {
    const container = desktopNavRef.current;
    if (!container) return;

    const handleMeasure = () => syncUnderline(false);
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
        if (!cancelled) syncUnderline(false);
      });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("resize", handleMeasure);
      observer?.disconnect();
    };
  }, [syncUnderline, activeDesktopKey]);

  return (
    <header className="no-print sticky top-0 z-30 border-b border-white/10 bg-[#0E1117]/96 backdrop-blur-xl">
      <nav
        aria-label="Navegación principal"
        className={`mx-auto flex w-full items-center justify-between py-2.5 ${
          compact ? "gap-3 px-4 lg:px-6" : "gap-4 px-4 sm:px-6 lg:px-10 xl:px-14"
        }`}
      >
        {/* Marca — siempre vuelve al inicio */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            aria-label="Rumbo Perú — Ir al inicio"
            aria-current={viewMode === "landing" ? "page" : undefined}
            onClick={() => onJumpToSection("inicio")}
            className="group flex min-h-10 cursor-pointer items-center gap-2.5 rounded-xl text-left transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94B1E]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D94B1E] text-white transition-transform duration-200 group-hover:rotate-12 motion-reduce:transition-none motion-reduce:group-hover:rotate-0">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-white">
              Rumbo
            </span>
          </button>
          {!compact && (
            <span className="hidden rounded-full border border-white/15 bg-white/8 px-2.5 py-0.5 text-xs font-bold text-[#8FE0B7] sm:inline-block">
              Perú
            </span>
          )}
        </div>

        {/* Destinos principales de producto (>= 1024px) */}
        <div
          ref={desktopNavRef}
          className={`relative hidden items-center lg:flex ${
            compact ? "gap-1" : "gap-2"
          }`}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-0 left-0 h-[2.5px] rounded-full motion-reduce:transition-none ${
              activeDesktopKey === "results" ? "bg-[#8FE0B7]" : "bg-[#F28C63]"
            } ${
              underline.animate
                ? "transition-[transform,width,opacity,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
                : "transition-[opacity,background-color] duration-150 ease-out"
            } ${underline.visible && underline.ready ? "opacity-100" : "opacity-0"}`}
            style={{
              transform: `translate3d(${underline.left}px, 0, 0)`,
              width: `${underline.width}px`,
            }}
          />

          <button
            ref={(el) => {
              desktopItemRefs.current.landing = el;
            }}
            type="button"
            aria-current={viewMode === "landing" ? "page" : undefined}
            onClick={() => onNavigate("landing")}
            className={navLinkClass(viewMode === "landing", "ink", compact)}
          >
            <span>Inicio</span>
          </button>

          <button
            ref={(el) => {
              desktopItemRefs.current.catalog = el;
            }}
            type="button"
            aria-current={viewMode === "catalog" ? "page" : undefined}
            onClick={() => onNavigate("catalog")}
            className={navLinkClass(viewMode === "catalog", "ink", compact)}
          >
            <span>Catálogo</span>
            <span
              className={`font-data rounded-md px-1.5 py-0.5 text-xs font-bold transition-colors ${
                viewMode === "catalog"
                  ? "bg-[#D94B1E] text-white"
                  : "bg-white/10 text-[#E4E4E7]"
              }`}
            >
              {totalCareers}
            </span>
          </button>

          <button
            ref={(el) => {
              desktopItemRefs.current.chat = el;
            }}
            type="button"
            aria-current={viewMode === "chat" ? "page" : undefined}
            onClick={() => onNavigate("chat")}
            className={navLinkClass(viewMode === "chat", "ink", compact)}
          >
            <span>Asistente IA</span>
          </button>

          <button
            ref={(el) => {
              desktopItemRefs.current.families = el;
            }}
            type="button"
            aria-current={viewMode === "families" ? "page" : undefined}
            onClick={() => onJumpToSection("para-familias")}
            className={navLinkClass(viewMode === "families", "ink", compact)}
          >
            <span>Para familias</span>
          </button>

          {hasResult && (
            <button
              ref={(el) => {
                desktopItemRefs.current.results = el;
              }}
              type="button"
              aria-current={viewMode === "results" ? "page" : undefined}
              onClick={() => onNavigate("results")}
              className={navLinkClass(viewMode === "results", "green", compact)}
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-[#157A4B]"
                aria-hidden="true"
              />
              <span>Mis resultados</span>
            </button>
          )}
        </div>

        {/* Acción principal + menú Sesión unificado */}
        <div className="relative flex shrink-0 items-center gap-2">
          <Button
            variant={viewMode === "focus" ? "secondary" : "primary"}
            size="sm"
            aria-current={viewMode === "focus" ? "page" : undefined}
            onClick={() => onNavigate("focus")}
            className={
              viewMode === "focus"
                ? "ring-2 ring-[#F28C63] ring-offset-2 ring-offset-[#0E1117]"
                : "group"
            }
          >
            {viewMode === "focus" ? (
              <>
                <Compass className="h-4 w-4 text-[#F28C63]" aria-hidden="true" />
                <span className="hidden xl:inline">Test en curso</span>
                <span className="xl:hidden">En curso</span>
              </>
            ) : (
              <>
                <span className="hidden sm:inline">Test vocacional</span>
                <span className="sm:hidden">Test</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  aria-hidden="true"
                />
              </>
            )}
          </Button>

          <div className="hidden items-center lg:flex">
            <SessionManagementPanel
              tone="dark"
              hasResult={hasResult}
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
