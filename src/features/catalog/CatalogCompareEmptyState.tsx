"use client";

import React, { useMemo } from "react";
import { ArrowRight, Compass, Heart, Scale } from "lucide-react";
import type { CatalogExplorerItem } from "@/types/catalog";
import type { StudentMemory } from "@/lib/student-memory";
import { SETPOINT_INTERESTS } from "@/lib/sjt-content";
import { Button } from "@/components/ui/button";

interface CatalogCompareEmptyStateProps {
  allItems: CatalogExplorerItem[];
  savedIds: string[];
  studentMemory: StudentMemory;
  onSelectCompareIds: (ids: string[]) => void;
  onStartGuided: () => void;
  onBackToExplore: () => void;
}

export function CatalogCompareEmptyState({
  allItems,
  savedIds,
  studentMemory,
  onSelectCompareIds,
  onStartGuided,
  onBackToExplore,
}: CatalogCompareEmptyStateProps) {
  const savedItems = useMemo(
    () =>
      savedIds
        .map((id) => allItems.find((i) => i.career.id === id))
        .filter((x): x is CatalogExplorerItem => Boolean(x)),
    [allItems, savedIds]
  );

  // Nivel 2: solo sugiere un par si el estudiante ya exploró un área o intereses
  const contextualPair = useMemo(() => {
    const exploredArea =
      studentMemory.areasExploradas[0] ??
      SETPOINT_INTERESTS.find((i) => i.id === studentMemory.interesesIds[0])
        ?.areasCsv[0];
    if (!exploredArea) return null;

    const inArea = allItems.filter((i) => i.career.area === exploredArea);
    const uni = inArea.find((i) => i.career.tipo === "Carrera universitaria");
    const tec = inArea.find((i) => i.career.tipo === "Programa técnico");
    if (uni && tec) {
      return { area: exploredArea, items: [uni, tec] };
    }
    if (inArea.length >= 2) {
      return { area: exploredArea, items: [inArea[0], inArea[1]] };
    }
    return null;
  }, [allItems, studentMemory]);

  const demoPair = useMemo(() => {
    const softUni = allItems.find((i) => i.career.id === "C03");
    const softTec = allItems.find((i) => i.career.id === "C27");
    return softUni && softTec ? [softUni, softTec] : [];
  }, [allItems]);

  return (
    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 text-center sm:p-10">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4F4F5] text-[#0E1117]">
        <Scale className="h-6 w-6" aria-hidden="true" />
      </div>

      {savedItems.length >= 2 ? (
        <>
          <h3 className="mt-4 text-xl font-extrabold text-[#0E1117]">
            Ya guardaste {savedItems.length} carreras que te llaman
          </h3>
          <p className="mx-auto mt-1.5 max-w-lg text-sm text-[#4E5563]">
            Empieza comparando hasta 3 de tus propias elecciones lado a lado (conocimientos ESCO, duración, pensión referencial y tendencias).
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Button
              variant="primary"
              onClick={() =>
                onSelectCompareIds(savedItems.slice(0, 3).map((i) => i.career.id))
              }
            >
              <Heart className="h-4 w-4" aria-hidden="true" />
              <span>
                Comparar mis “Me llama” ({Math.min(3, savedItems.length)})
              </span>
            </Button>
            <Button variant="outline" onClick={onBackToExplore}>
              <span>Seguir explorando</span>
            </Button>
          </div>
        </>
      ) : contextualPair ? (
        <>
          <h3 className="mt-4 text-xl font-extrabold text-[#0E1117]">
            Compara opciones del sector que ya miraste ({contextualPair.area})
          </h3>
          <p className="mx-auto mt-1.5 max-w-lg text-sm text-[#4E5563]">
            Antes de comparar a ciegas, puedes contrastar dos rutas reales de{" "}
            <strong>{contextualPair.area}</strong> o completar el test para afinar tus intereses.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Button
              variant="primary"
              className="h-auto min-h-11 max-w-full whitespace-normal py-2.5 text-center leading-snug"
              onClick={() =>
                onSelectCompareIds(contextualPair.items.map((i) => i.career.id))
              }
            >
              <span className="min-w-0">
                {contextualPair.items[0].career.nombre} vs.{" "}
                {contextualPair.items[1].career.nombre}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              className="h-auto min-h-11 max-w-full whitespace-normal py-2.5 text-center leading-snug"
              onClick={onStartGuided}
            >
              <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Hacer test vocacional (~2 min)</span>
            </Button>
          </div>
        </>
      ) : (
        <>
          <h3 className="mt-4 text-xl font-extrabold text-[#0E1117]">
            Primero descubre qué encaja contigo antes de comparar
          </h3>
          <p className="mx-auto mt-1.5 max-w-lg text-sm text-[#4E5563]">
            Hacer el test breve (~2 min) o marcar carreras con{" "}
            <strong>Me llama</strong> te ayuda a comparar opciones con sentido en lugar de elegir al azar.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Button variant="primary" onClick={onStartGuided}>
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Hacer test vocacional (~2 min)</span>
            </Button>
            <Button variant="outline" onClick={onBackToExplore}>
              <span>Explorar por actividad</span>
            </Button>
          </div>
          {demoPair.length === 2 && (
            <button
              type="button"
              onClick={() =>
                onSelectCompareIds(demoPair.map((i) => i.career.id))
              }
              className="mt-4 inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#52525B] underline decoration-[#D4D4D8] underline-offset-2 transition-colors hover:text-[#0E1117]"
            >
              <span>
                Ver un ejemplo (5 años vs. técnica 3 años en Tecnología)
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </>
      )}

      <p className="mt-6 text-xs text-[#71717A]">
        Tus listas de <strong>Me llama</strong> y <strong>Comparador</strong> se guardan 7 días en este navegador (sin cuenta) y se borran cuando quieras desde <strong>Sesión → Salir y borrar de esta PC</strong>.
      </p>
    </div>
  );
}
