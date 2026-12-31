"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  GraduationCap,
  Layers,
  LayoutGrid,
  MoveHorizontal,
  Wrench,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import type { FamilyCatalogPreset } from "@/components/rumbo/LandingFamilySection";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";
import { SectorShowcaseCard } from "@/components/rumbo/SectorShowcaseCard";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import { useMouseDragScroll } from "@/hooks/useMouseDragScroll";

interface SectorShowcaseRailProps {
  catalogItems: CatalogExplorerItem[];
  onInspectCareer: (item: CatalogExplorerItem) => void;
  onOpenCatalogPreset?: (preset: FamilyCatalogPreset) => void;
  onOpenExplorer: () => void;
}

type ModalityFilter = "todas" | "universitaria" | "tecnica";

function matchesModality(
  tipo: CatalogExplorerItem["career"]["tipo"],
  modality: ModalityFilter
): boolean {
  if (modality === "tecnica") return tipo === "Programa técnico";
  if (modality === "universitaria") return tipo === "Carrera universitaria";
  return true;
}

export function SectorShowcaseRail({
  catalogItems,
  onInspectCareer,
  onOpenCatalogPreset,
  onOpenExplorer,
}: SectorShowcaseRailProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const pillsRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [selectedSector, setSelectedSector] = useState<string>("todos");
  const [modality, setModality] = useState<ModalityFilter>("todas");
  const [scrollState, setScrollState] = useState({
    canPrev: false,
    canNext: true,
    progress: 0,
  });

  const syncScrollState = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const left = el.scrollLeft;
    setScrollState({
      canPrev: left > 8,
      canNext: maxScroll - left > 8,
      progress: maxScroll > 0 ? Math.min(1, Math.max(0, left / maxScroll)) : 1,
    });
  }, []);

  const { measureOverflow: measurePillsOverflow, ...pillsDrag } =
    useMouseDragScroll(pillsRef);
  const { measureOverflow: measureCardsOverflow, ...cardsDrag } =
    useMouseDragScroll(railRef, {
      onScrollSync: syncScrollState,
      enableRubberBand: true,
      enableMomentum: true,
      reducedMotion: reduceMotion,
    });

  const modalityItems = useMemo(
    () => catalogItems.filter(({ career }) => matchesModality(career.tipo, modality)),
    [catalogItems, modality]
  );

  const sectors = useMemo(() => {
    const counts = new Map<string, number>();
    for (const { career } of modalityItems) {
      counts.set(career.area, (counts.get(career.area) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [modalityItems]);

  const effectiveSector =
    selectedSector === "todos" ||
    sectors.some((sector) => sector.name === selectedSector)
      ? selectedSector
      : "todos";

  function handleModalityChange(nextModality: ModalityFilter) {
    setModality(nextModality);
    if (selectedSector !== "todos") {
      const stillHasCareers = catalogItems.some(
        ({ career }) =>
          career.area === selectedSector &&
          matchesModality(career.tipo, nextModality)
      );
      if (!stillHasCareers) {
        setSelectedSector("todos");
      }
    }
  }

  const filteredItems = useMemo(() => {
    const matches = modalityItems.filter(({ career }) =>
      effectiveSector === "todos" ? true : career.area === effectiveSector
    );

    if (effectiveSector === "todos") {
      const byArea = new Map<string, CatalogExplorerItem[]>();
      for (const item of matches) {
        const list = byArea.get(item.career.area) ?? [];
        list.push(item);
        byArea.set(item.career.area, list);
      }
      const queues = Array.from(byArea.values());
      const interleaved: CatalogExplorerItem[] = [];
      let remaining = true;
      let round = 0;
      while (remaining) {
        remaining = false;
        for (const q of queues) {
          if (round < q.length) {
            interleaved.push(q[round]);
            remaining = true;
          }
        }
        round++;
      }
      return interleaved;
    }

    return [...matches].sort((a, b) => {
      if (a.career.tipo !== b.career.tipo) {
        return a.career.tipo === "Carrera universitaria" ? -1 : 1;
      }
      return a.career.duracion_anios - b.career.duracion_anios;
    });
  }, [modalityItems, effectiveSector]);

  const activeTheme =
    effectiveSector === "todos"
      ? { hex: "#0E1117", dotColor: "bg-[#0E1117]" }
      : getAreaVisualTheme(effectiveSector);

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    el.scrollLeft = 0;
    const raf1 = window.requestAnimationFrame(() => {
      if (railRef.current) railRef.current.scrollLeft = 0;
      syncScrollState();
      measureCardsOverflow();
      measurePillsOverflow();
    });
    const timer = window.setTimeout(() => {
      if (railRef.current) railRef.current.scrollLeft = 0;
      syncScrollState();
      measureCardsOverflow();
      measurePillsOverflow();
    }, 240);
    return () => {
      window.cancelAnimationFrame(raf1);
      window.clearTimeout(timer);
    };
  }, [
    effectiveSector,
    modality,
    syncScrollState,
    measureCardsOverflow,
    measurePillsOverflow,
  ]);

  useEffect(() => {
    window.addEventListener("resize", syncScrollState, { passive: true });
    return () => window.removeEventListener("resize", syncScrollState);
  }, [syncScrollState]);

  function scrollRail(direction: "prev" | "next") {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(320, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  function handleOpenSectorInCatalog() {
    if (effectiveSector !== "todos" && onOpenCatalogPreset) {
      onOpenCatalogPreset({ area: effectiveSector, type: modality });
      return;
    }
    if (modality !== "todas" && onOpenCatalogPreset) {
      onOpenCatalogPreset({ type: modality });
      return;
    }
    onOpenExplorer();
  }

  const modalitySuffix =
    modality === "tecnica"
      ? " (Técnica)"
      : modality === "universitaria"
        ? " (Universitaria)"
        : "";

  const catalogCalloutTitle =
    effectiveSector === "todos"
      ? `Catálogo completo · ${filteredItems.length} carreras${modalitySuffix}`
      : `${effectiveSector} · ${filteredItems.length} opciones${modalitySuffix}`;

  const catalogButtonText =
    effectiveSector === "todos"
      ? "Abrir catálogo"
      : `Ver ${effectiveSector} en Catálogo`;

  const showCarouselControls = cardsDrag.hasOverflow;

  return (
    <section
      id="sectores"
      aria-label="Explorar carreras por sector"
      className="relative overflow-hidden border-b border-[#E4E4E7] bg-[#F4F4F5]/75 py-14 sm:py-18"
    >
      {/* Barra superior con color del sector activo */}
      <motion.div
        aria-hidden="true"
        animate={{ backgroundColor: activeTheme.hex }}
        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
        className="absolute inset-x-0 top-0 h-[3px]"
      />

      {/* Cabecera y controles a ancho completo */}
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#4E5563]">
              <motion.span
                aria-hidden="true"
                animate={{ backgroundColor: activeTheme.hex }}
                transition={{ duration: 0.3 }}
                className="h-2.5 w-2.5 rounded-full"
              />
              <span>Mapa por sectores en Perú</span>
            </div>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0E1117] sm:text-4xl">
              Explora por área y desliza las opciones
            </h2>
            <p className="mt-2 text-base text-[#4E5563]">
              Elige modalidad y sector para revisar ingresos referenciales y abrir la ficha completa sin salir de aquí.
            </p>
          </div>

          {/* Cilindro destacado de modalidad + flechas solo si existe desplazamiento */}
          <div className="flex max-w-full shrink-0 flex-wrap items-center gap-3 lg:flex-nowrap">
            <div
              role="tablist"
              aria-label="Filtrar por modalidad"
              className="no-scrollbar inline-flex max-w-full items-center overflow-x-auto rounded-full border border-[#D4D4D8] bg-white p-1 shadow-[0_8px_24px_-12px_rgba(14,17,23,0.18)] sm:p-1.5"
            >
              {(
                [
                  { id: "todas" as const, label: "Todas", Icon: Layers },
                  {
                    id: "universitaria" as const,
                    label: "Universitaria",
                    Icon: GraduationCap,
                  },
                  {
                    id: "tecnica" as const,
                    label: "Técnica 3 años",
                    Icon: Wrench,
                  },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = modality === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleModalityChange(id)}
                    className={`relative inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-bold transition-colors sm:gap-2 sm:px-5 sm:py-2 sm:text-sm ${
                      active
                        ? "text-white"
                        : "text-[#4E5563] hover:text-[#0E1117]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="sector-modality-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-[#0E1117] shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                    <Icon
                      className={`relative z-10 hidden h-4 w-4 shrink-0 sm:block ${
                        active ? "text-[#F28C63]" : "text-[#71717A]"
                      }`}
                      aria-hidden="true"
                    />
                    <span className="relative z-10 whitespace-nowrap">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              aria-hidden={!showCarouselControls}
              className={`flex items-center gap-2 transition-opacity duration-200 ${
                showCarouselControls
                  ? "opacity-100"
                  : "pointer-events-none opacity-0"
              }`}
            >
              <button
                type="button"
                tabIndex={showCarouselControls ? 0 : -1}
                aria-label="Deslizar carreras hacia la izquierda"
                disabled={!scrollState.canPrev || !showCarouselControls}
                onClick={() => scrollRail("prev")}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#D4D4D8] bg-white text-[#0E1117] shadow-sm transition-[background-color,border-color,opacity,transform] duration-150 hover:border-[#0E1117] hover:bg-[#0E1117] hover:text-white active:scale-[0.95] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                tabIndex={showCarouselControls ? 0 : -1}
                aria-label="Deslizar carreras hacia la derecha"
                disabled={!scrollState.canNext || !showCarouselControls}
                onClick={() => scrollRail("next")}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#D4D4D8] bg-white text-[#0E1117] shadow-sm transition-[background-color,border-color,opacity,transform] duration-150 hover:border-[#0E1117] hover:bg-[#0E1117] hover:text-white active:scale-[0.95] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Selector directo de sectores */}
        <div
          ref={pillsRef}
          {...pillsDrag.handlers}
          role="tablist"
          aria-label="Sectores profesionales"
          className={`no-scrollbar mt-7 flex items-center gap-2 overflow-x-auto pb-2 ${
            pillsDrag.hasOverflow
              ? pillsDrag.isDragging
                ? "cursor-grabbing select-none"
                : "cursor-grab"
              : ""
          }`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={effectiveSector === "todos"}
            onClick={() => setSelectedSector("todos")}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition-[background-color,color,border-color,transform] duration-180 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] ${
              effectiveSector === "todos"
                ? "border-[#0E1117] bg-[#0E1117] text-white shadow-sm"
                : "border-[#D4D4D8] bg-white text-[#4E5563] hover:border-[#0E1117] hover:text-[#0E1117]"
            }`}
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Todos</span>
            <span className="font-data text-xs opacity-80">
              {modalityItems.length}
            </span>
          </button>

          {sectors.map((sector) => {
            const active = effectiveSector === sector.name;
            const theme = getAreaVisualTheme(sector.name);
            return (
              <button
                key={sector.name}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedSector(sector.name)}
                style={
                  active
                    ? {
                        backgroundColor: theme.hex,
                        borderColor: theme.hex,
                        color: "#FFFFFF",
                      }
                    : undefined
                }
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition-[background-color,color,border-color,transform] duration-180 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] ${
                  active
                    ? "shadow-sm"
                    : "border-[#D4D4D8] bg-white text-[#4E5563] hover:border-[#0E1117] hover:text-[#0E1117]"
                }`}
              >
                <span
                  className="flex items-center transition-colors duration-180"
                  style={{ color: active ? "#FFFFFF" : theme.hex }}
                >
                  <CareerAreaIcon area={sector.name} className="h-4 w-4" />
                </span>
                <span className="whitespace-nowrap">{sector.name}</span>
                <span className="font-data text-xs opacity-80">
                  {sector.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Barra superior de altura fija (cero saltos verticales entre sectores largos y cortos) */}
        <div className="mt-4 flex min-h-[34px] flex-wrap items-center justify-between gap-3">
          {showCarouselControls ? (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-3 py-1 text-xs font-semibold text-[#4E5563]">
                <MoveHorizontal className="h-3.5 w-3.5 text-[#D94B1E]" aria-hidden="true" />
                <span>Arrastra las tarjetas o usa las flechas</span>
              </span>

              <div className="h-1.5 w-32 shrink-0 overflow-hidden rounded-full bg-[#E4E4E7] sm:w-44">
                <motion.div
                  animate={{
                    scaleX: Math.max(0.14, scrollState.progress),
                    backgroundColor: activeTheme.hex,
                  }}
                  transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                  style={{ transformOrigin: "left center" }}
                  className="h-full w-full rounded-full"
                />
              </div>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-3 py-1 text-xs font-semibold text-[#4E5563]">
              <span>
                Mostrando {filteredItems.length}{" "}
                {filteredItems.length === 1
                  ? "opción disponible"
                  : "opciones disponibles"}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Carrusel de tamaño y altura uniformes en todos los sectores (sin deformar tarjetas cortas) */}
      <div className="relative mt-4">
        <div
          ref={railRef}
          onScroll={syncScrollState}
          {...cardsDrag.handlers}
          className={`no-scrollbar overflow-x-auto px-4 pt-2 pb-5 sm:px-6 lg:px-10 xl:px-14 ${
            cardsDrag.hasOverflow
              ? cardsDrag.isDragging
                ? "cursor-grabbing select-none scroll-auto"
                : "cursor-grab scroll-smooth"
              : "cursor-default"
          }`}
        >
          <div
            style={{
              transform:
                cardsDrag.overscrollX !== 0
                  ? `translate3d(${cardsDrag.overscrollX}px, 0, 0)`
                  : "translate3d(0px, 0, 0)",
            }}
            className={
              cardsDrag.isDragging
                ? "transition-none"
                : "transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)]"
            }
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${effectiveSector}-${modality}`}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                onAnimationComplete={() => {
                  syncScrollState();
                  measureCardsOverflow();
                }}
                className={`flex gap-6 pr-12 ${
                  cardsDrag.isDragging
                    ? "snap-none"
                    : "snap-x snap-mandatory"
                }`}
              >
                {filteredItems.map((item, idx) => (
                  <SectorShowcaseCard
                    key={item.career.id}
                    item={item}
                    index={idx}
                    reduceMotion={reduceMotion}
                    onSelect={() => onInspectCareer(item)}
                  />
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Fades dinámicos solo cuando realmente hay contenido fuera en cada lado */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 left-0 hidden h-full w-14 bg-gradient-to-r from-[#F4F4F5] to-transparent transition-opacity duration-200 sm:block ${
            cardsDrag.hasOverflow && scrollState.canPrev
              ? "opacity-100"
              : "opacity-0"
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 right-0 hidden h-full w-16 bg-gradient-to-l from-[#F4F4F5] to-transparent transition-opacity duration-200 sm:block ${
            cardsDrag.hasOverflow && scrollState.canNext
              ? "opacity-100"
              : "opacity-0"
          }`}
        />
      </div>

      {/* Callout distintivo hacia el Catálogo completo */}
      <div className="mx-auto mt-3 w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-[0_6px_24px_-16px_rgba(14,17,23,0.16)] sm:flex-row sm:items-center sm:px-6 sm:py-5">
          <div className="flex items-start gap-3.5 sm:items-center">
            <span
              style={{ backgroundColor: activeTheme.hex }}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white transition-colors duration-250"
            >
              <LayoutGrid className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-[#0E1117]">
                {catalogCalloutTitle}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#4E5563]">
                Compara hasta 3 carreras lado a lado, revisa costos de pensión en soles y contrasta sueldos en Mi Carrera (MTPE).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenSectorInCatalog}
            className="group inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0E1117] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-[background-color,transform] duration-150 hover:bg-[#D94B1E] active:scale-[0.98]"
          >
            <span>{catalogButtonText}</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </section>
  );
}
