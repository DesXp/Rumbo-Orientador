"use client";

import React, { useEffect, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import type {
  AutoeficaciaScct,
  MineduCourse,
  MineduGrade,
  OrientarInput,
  ValorOcupacional,
} from "@/lib/schemas";
import {
  MINEDU_COURSES,
  VALORES_OCUPACIONALES_OPCIONES,
} from "@/lib/sjt-content";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScctSelfEfficacyMini } from "@/components/rumbo/ScctSelfEfficacyMini";

const GRADE_PILLS: { valor: MineduGrade; label: string }[] = [
  { valor: "AD", label: "AD" },
  { valor: "A", label: "A" },
  { valor: "B", label: "B" },
  { valor: "C", label: "C" },
];

export interface ProfileRefinePatch {
  notas: Partial<Record<MineduCourse, MineduGrade>>;
  valorOcupacional?: ValorOcupacional;
  autoeficaciaScct?: AutoeficaciaScct;
}

interface RefineProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialInput?: OrientarInput | null;
  isLoading?: boolean;
  onApply: (patch: ProfileRefinePatch) => void;
}

export function RefineProfileDialog({
  open,
  onOpenChange,
  initialInput,
  isLoading = false,
  onApply,
}: RefineProfileDialogProps) {
  const [notas, setNotas] = useState<Partial<Record<MineduCourse, MineduGrade>>>({});
  const [valorOcupacional, setValorOcupacional] = useState<ValorOcupacional | undefined>(
    undefined
  );
  const [autoeficaciaScct, setAutoeficaciaScct] = useState<AutoeficaciaScct>({});

  useEffect(() => {
    if (!open) return;
    setNotas(initialInput?.notas ?? {});
    setValorOcupacional(initialInput?.valorOcupacional);
    setAutoeficaciaScct(initialInput?.autoeficaciaScct ?? {});
  }, [open, initialInput]);

  function toggleNota(course: MineduCourse, grade: MineduGrade) {
    setNotas((prev) => {
      if (prev[course] === grade) {
        const next = { ...prev };
        delete next[course];
        return next;
      }
      return { ...prev, [course]: grade };
    });
  }

  function toggleAutoeficacia(key: keyof AutoeficaciaScct, value: number) {
    setAutoeficaciaScct((prev) => {
      if (prev[key] === value) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: value };
    });
  }

  function handleApply() {
    const hasAutoeficacia = Object.keys(autoeficaciaScct).length > 0;
    onApply({
      notas,
      valorOcupacional,
      autoeficaciaScct: hasAutoeficacia ? autoeficaciaScct : undefined,
    });
    onOpenChange(false);
  }

  const gradedCount = Object.keys(notas).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Afinar tus 3 opciones (Opcional)</DialogTitle>
        <DialogDescription>
          Si tienes tu libreta a mano o quieres ajustar qué valoras al trabajar, marca solo lo que desees sumar y recalculamos tus opciones al toque.
        </DialogDescription>

        <div className="mt-4 space-y-5">
          {/* 1. Notas MINEDU */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 sm:p-4">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                  Notas del colegio (MINEDU · Opcional)
                </h3>
                <p className="mt-0.5 text-xs text-[#475569]">
                  Toca otra vez una letra para desmarcarla.
                </p>
              </div>
              {gradedCount > 0 && (
                <span className="rounded-full border border-[#16A34A]/30 bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-[#15803D]">
                  {gradedCount}/7
                </span>
              )}
            </div>

            <div className="space-y-2">
              {MINEDU_COURSES.map((course) => {
                const current = notas[course];
                return (
                  <div
                    key={course}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5"
                  >
                    <span className="text-xs font-bold text-[#0F172A] sm:text-sm">
                      {course}
                    </span>
                    <div
                      role="group"
                      aria-label={`Nota en ${course}`}
                      className="flex shrink-0 items-center gap-1"
                    >
                      {GRADE_PILLS.map((g) => {
                        const active = current === g.valor;
                        return (
                          <button
                            key={g.valor}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleNota(course, g.valor)}
                            className={`h-8 min-w-8 cursor-pointer rounded-lg px-1.5 text-xs font-extrabold transition-all ${
                              active
                                ? g.valor === "AD" || g.valor === "A"
                                  ? "bg-[#16A34A] text-white shadow-xs"
                                  : "bg-[#0B1B3A] text-white shadow-xs"
                                : "border border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:border-[#0B1B3A] hover:bg-white"
                            }`}
                          >
                            {g.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 2. Valor ocupacional */}
          <section>
            <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
              ¿Qué valoras más al trabajar? (Opcional)
            </h3>
            <div
              role="radiogroup"
              aria-label="Valor ocupacional prioritario"
              className="grid grid-cols-1 gap-2 sm:grid-cols-2"
            >
              {VALORES_OCUPACIONALES_OPCIONES.map((op) => {
                const active = valorOcupacional === op.id;
                return (
                  <button
                    key={op.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() =>
                      setValorOcupacional(active ? undefined : op.id)
                    }
                    className={`cursor-pointer rounded-xl border-2 px-3 py-2 text-left transition-all ${
                      active
                        ? "border-[#0B1B3A] bg-[#EEF2F8]/80"
                        : "border-[#E2E8F0] bg-white hover:border-[#0B1B3A]/50"
                    }`}
                  >
                    <p className="text-xs font-extrabold text-[#0B1B3A] sm:text-sm">
                      {op.titulo}
                    </p>
                    <p className="mt-0.5 text-xs text-[#475569]">{op.subtitulo}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Autoeficacia SCCT colapsable */}
          <details className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <summary className="cursor-pointer text-xs font-extrabold text-[#0B1B3A] sm:text-sm">
              Ajustar confianza para aprender nuevas habilidades (Opcional)
            </summary>
            <div className="mt-3">
              <ScctSelfEfficacyMini
                values={autoeficaciaScct}
                onChange={toggleAutoeficacia}
              />
            </div>
          </details>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E2E8F0] pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="default"
              size="sm"
              disabled={isLoading}
              onClick={handleApply}
              className="bg-[#F25C1F] text-white hover:bg-[#D94A12]"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Recalcular mis 3 opciones</span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
