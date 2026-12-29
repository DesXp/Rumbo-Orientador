"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckSquare,
  Download,
  Gamepad2,
  ShieldCheck,
  Square,
  TrendingDown,
  TrendingUp,
  Minus,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import type { RutaRecomendada } from "@/lib/schemas";
import type { InterestShift } from "@/lib/career-simulator";
import {
  parsePassportBackup,
  serializePassportBackup,
  setPassportStorageScope,
  setPassportThermometer,
  summarizePassportProgress,
  togglePassportMilestone,
  type ExplorationPassport,
  type PassportMilestoneId,
  type PassportStorageScope,
} from "@/lib/exploration-passport";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ExplorationPassportPanelProps {
  rutas: RutaRecomendada[];
  passport: ExplorationPassport;
  onUpdatePassport: (next: ExplorationPassport) => void;
  onPlaySimulator: (ruta: RutaRecomendada) => void;
}

const MILESTONE_ITEMS: { id: PassportMilestoneId; label: string }[] = [
  { id: "simulador", label: "Jugué la tarde simulada" },
  { id: "costos", label: "Revisé costos y becas reales" },
  { id: "familia", label: "Lo conversé en casa o tutoría" },
  { id: "entrevista", label: "Anoté una charla con alguien del rubro" },
];

const MOOD_OPTIONS: {
  id: InterestShift;
  label: string;
  activeClass: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "subio",
    label: "Subió",
    activeClass: "border-[#0F5936] bg-[#EAF7F0] text-[#0F5936]",
    icon: <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  {
    id: "igual",
    label: "Se mantuvo",
    activeClass: "border-[#0E1117] bg-[#EFEAE0] text-[#0E1117]",
    icon: <Minus className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  {
    id: "bajo",
    label: "Bajó / descartar",
    activeClass: "border-[#B45309] bg-[#FFFBEB] text-[#92400E]",
    icon: <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />,
  },
];

export function ExplorationPassportPanel({
  rutas,
  passport,
  onUpdatePassport,
  onPlaySimulator,
}: ExplorationPassportPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [draftReflections, setDraftReflections] = useState<Record<string, string>>({});

  useEffect(() => {
    const nextDrafts: Record<string, string> = {};
    for (const r of rutas) {
      nextDrafts[r.carreraId] = passport.routes[r.carreraId]?.reflection ?? "";
    }
    setDraftReflections(nextDrafts);
  }, [passport.routes, rutas]);

  const summary = summarizePassportProgress(passport, rutas);
  const progressPct =
    summary.totalMilestones > 0
      ? Math.round((summary.completedMilestones / summary.totalMilestones) * 100)
      : 0;

  function handleScopeChange(scope: PassportStorageScope) {
    if (passport.storageScope === scope) return;
    onUpdatePassport(setPassportStorageScope(passport, scope));
    toast.success(
      scope === "personal_14d"
        ? "Tu avance se conservará hasta 14 días en este dispositivo personal."
        : "Modo PC compartida activo: se borra automáticamente a las 24 horas."
    );
  }

  function handleExportBackup() {
    const content = serializePassportBackup(passport);
    const blob = new Blob([content], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rumbo-pasaporte-exploracion.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Pasaporte exportado sin datos personales.");
  }

  function handleImportFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 64 * 1024) {
      toast.error("El archivo supera el tamaño máximo permitido (64 KB).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const parsed = parsePassportBackup(text, rutas);
      if (!parsed) {
        toast.error("El archivo no corresponde a un pasaporte válido para estas rutas.");
        return;
      }
      onUpdatePassport(parsed);
      toast.success("Pasaporte restaurado en este dispositivo.");
    };
    reader.onerror = () => {
      toast.error("No se pudo leer el archivo seleccionado.");
    };
    reader.readAsText(file);
  }

  function commitReflection(ruta: RutaRecomendada, shift: InterestShift | null) {
    const draft = draftReflections[ruta.carreraId] ?? "";
    onUpdatePassport(setPassportThermometer(passport, ruta.carreraId, shift, draft));
  }

  return (
    <Card className="border-[#E2DBD0] bg-[#FDFBF7]">
      <CardContent className="space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F5936]">
              Pasaporte de exploración
            </p>
            <h2 className="text-lg font-extrabold text-[#0E1117] sm:text-xl">
              Convierte tus dudas en pruebas reales ({summary.completedMilestones}/
              {summary.totalMilestones})
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[#4E5563]">
              {summary.summaryLine}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={handleExportBackup}>
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Exportar pasaporte</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Importar pasaporte</span>
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="sr-only"
              aria-label="Importar archivo de pasaporte de exploración"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div
            className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFEAE0]"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progreso del pasaporte de exploración"
          >
            <div
              className="h-full rounded-full bg-[#0F5936] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F6F3EC] px-3.5 py-2.5">
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#14181F]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#0F5936]" aria-hidden="true" />
              <span>Sin registro ni nube: se guarda solo en este navegador.</span>
            </p>
            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Tiempo de guardado en este dispositivo"
            >
              <button
                type="button"
                aria-pressed={passport.storageScope === "shared_24h"}
                onClick={() => handleScopeChange("shared_24h")}
                className={`min-h-11 cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                  passport.storageScope === "shared_24h"
                    ? "border-[#0E1117] bg-[#0E1117] text-white"
                    : "border-[#CBC2B3] bg-[#FDFBF7] text-[#14181F] hover:bg-[#EFEAE0]"
                }`}
              >
                PC compartida (24 h)
              </button>
              <button
                type="button"
                aria-pressed={passport.storageScope === "personal_14d"}
                onClick={() => handleScopeChange("personal_14d")}
                className={`min-h-11 cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                  passport.storageScope === "personal_14d"
                    ? "border-[#0E1117] bg-[#0E1117] text-white"
                    : "border-[#CBC2B3] bg-[#FDFBF7] text-[#14181F] hover:bg-[#EFEAE0]"
                }`}
              >
                Mi dispositivo personal (14 días)
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          {rutas.map((ruta) => {
            const entry = passport.routes[ruta.carreraId];
            const milestones = entry?.milestones ?? {
              simulador: false,
              costos: false,
              familia: false,
              entrevista: false,
            };
            const routeDone = MILESTONE_ITEMS.filter((m) => milestones[m.id]).length;
            const currentShift = entry?.interestShift ?? null;
            const reflectionId = `passport-reflection-${ruta.carreraId}`;

            return (
              <div
                key={ruta.carreraId}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2DBD0] bg-[#F6F3EC] p-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[#4E5563]">
                        {ruta.rol}
                      </p>
                      <h3 className="text-sm font-extrabold text-[#0E1117]">
                        {ruta.datosOficialesCsv.nombre}
                      </h3>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#FDFBF7] px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-[#0E1117] ring-1 ring-[#E2DBD0]">
                      {routeDone}/4
                    </span>
                  </div>

                  <ul className="space-y-1.5">
                    {MILESTONE_ITEMS.map((item) => {
                      const done = milestones[item.id];
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            aria-pressed={done}
                            onClick={() =>
                              onUpdatePassport(
                                togglePassportMilestone(passport, ruta.carreraId, item.id)
                              )
                            }
                            className={`flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                              done
                                ? "border-[#157A4B]/35 bg-[#EAF7F0] text-[#0F5936]"
                                : "border-[#E2DBD0] bg-[#FDFBF7] text-[#14181F] hover:bg-[#EFEAE0]"
                            }`}
                          >
                            {done ? (
                              <CheckSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                            ) : (
                              <Square className="h-4 w-4 shrink-0 text-[#4E5563]" aria-hidden="true" />
                            )}
                            <span>{item.label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {!milestones.simulador && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="w-full"
                      onClick={() => onPlaySimulator(ruta)}
                    >
                      <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                      <span>Jugar ahora</span>
                    </Button>
                  )}
                </div>

                <div className="space-y-2.5 border-t border-[#E2DBD0] pt-3">
                  <p className="text-xs font-extrabold text-[#0E1117]">
                    Termómetro: antes vs. después
                  </p>
                  <div
                    className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 xl:grid-cols-1"
                    role="group"
                    aria-label={`Cómo cambió tu interés en ${ruta.datosOficialesCsv.nombre}`}
                  >
                    {MOOD_OPTIONS.map((opt) => {
                      const active = currentShift === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            const nextShift = active ? null : opt.id;
                            commitReflection(ruta, nextShift);
                          }}
                          className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                            active
                              ? opt.activeClass
                              : "border-[#CBC2B3] bg-[#FDFBF7] text-[#14181F] hover:bg-[#EFEAE0]"
                          }`}
                        >
                          {opt.icon}
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor={reflectionId}
                      className="block text-xs font-semibold text-[#4E5563]"
                    >
                      Mi reflexión en 1 línea (sin nombres ni teléfonos)
                    </label>
                    <input
                      id={reflectionId}
                      type="text"
                      maxLength={140}
                      value={draftReflections[ruta.carreraId] ?? ""}
                      onChange={(e) =>
                        setDraftReflections((prev) => ({
                          ...prev,
                          [ruta.carreraId]: e.target.value,
                        }))
                      }
                      onBlur={() => commitReflection(ruta, currentShift)}
                      placeholder="Ej.: Me gustó investigar datos, pero no tanto el trato diario."
                      className="min-h-11 w-full rounded-xl border border-[#CBC2B3] bg-[#FDFBF7] px-3 py-2 text-xs text-[#14181F] placeholder:text-[#4E5563]/70 focus:border-[#0E1117] focus:outline-none focus:ring-2 focus:ring-[#0E1117]/15"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
