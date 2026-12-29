"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Download,
  MessageCircle,
  MessageSquareText,
  Save,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import type { RutaRecomendada } from "@/lib/schemas";
import { dispatchAskCareer } from "@/hooks/useChatCareerAsk";
import {
  setPassportInterviewNotes,
  type ExplorationPassport,
} from "@/lib/exploration-passport";
import {
  buildInterviewPracticePrompt,
  buildInterviewScript,
  buildInterviewWhatsappUrl,
  downloadInterviewGuideHtml,
} from "@/lib/interview-mission";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface InterviewMissionCardProps {
  rutas: RutaRecomendada[];
  passport: ExplorationPassport;
  onUpdatePassport: (next: ExplorationPassport) => void;
}

export function InterviewMissionCard({
  rutas,
  passport,
  onUpdatePassport,
}: InterviewMissionCardProps) {
  const [selectedId, setSelectedId] = useState<string>(rutas[0]?.carreraId ?? "");
  const [copied, setCopied] = useState(false);
  const [notesDraft, setNotesDraft] = useState<[string, string, string]>(["", "", ""]);

  const selectedRoute =
    rutas.find((r) => r.carreraId === selectedId) ?? rutas[0] ?? null;

  useEffect(() => {
    if (!selectedRoute) return;
    const existing = passport.routes[selectedRoute.carreraId]?.interviewNotes ?? [];
    setNotesDraft([existing[0] ?? "", existing[1] ?? "", existing[2] ?? ""]);
  }, [passport.routes, selectedRoute]);

  if (!selectedRoute) return null;

  const script = buildInterviewScript(selectedRoute);
  const whatsappUrl = buildInterviewWhatsappUrl(selectedRoute);

  async function handleCopyScript() {
    const text = [
      `Guion de entrevista corta (15 min) — ${script.careerName}`,
      script.adultTip,
      "",
      ...script.questions.map((q, idx) => `${idx + 1}. ${q}`),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Guion copiado para compartir con un adulto de confianza.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("No se pudo copiar automáticamente. Puedes descargar la guía imprimible.");
    }
  }

  function handleSaveNotes(targetRoute: RutaRecomendada) {
    const next = setPassportInterviewNotes(
      passport,
      targetRoute.carreraId,
      notesDraft
    );
    onUpdatePassport(next);
    if (notesDraft.some((n) => n.trim().length > 0)) {
      toast.success("Aprendizajes guardados y hito de entrevista marcado.");
    } else {
      toast.success("Notas actualizadas en tu pasaporte local.");
    }
  }

  function handlePracticeWithAi() {
    if (!selectedRoute) return;
    const firstQuestion = script.questions[0] ?? "";
    dispatchAskCareer({
      careerId: selectedRoute.carreraId,
      careerName: selectedRoute.datosOficialesCsv.nombre,
      careerArea: selectedRoute.datosOficialesCsv.area,
      prompt: buildInterviewPracticePrompt(selectedRoute, firstQuestion),
    });
  }

  return (
    <Card className="border-[#E2DBD0] bg-[#FDFBF7]">
      <CardContent className="space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFEAE0] text-[#0E1117]">
              <MessageSquareText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F5936]">
                Misión fuera de pantalla (15 min)
              </p>
              <h2 className="mt-0.5 text-lg font-extrabold text-[#0E1117] sm:text-xl">
                Guion para entrevistar a alguien del rubro
              </h2>
            </div>
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Elegir ruta para el guion de entrevista"
          >
            {rutas.map((ruta) => {
              const active = ruta.carreraId === selectedRoute.carreraId;
              return (
                <button
                  key={ruta.carreraId}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedId(ruta.carreraId)}
                  className={`min-h-11 cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "border-[#0E1117] bg-[#0E1117] text-white"
                      : "border-[#CBC2B3] bg-[#FDFBF7] text-[#14181F] hover:bg-[#EFEAE0]"
                  }`}
                >
                  {ruta.rol}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl border border-[#157A4B]/25 bg-[#EAF7F0] p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0F5936]" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-[#14181F]">
            <strong>Seguridad primero:</strong> {script.adultTip}
          </p>
        </div>

        <div className="space-y-2.5">
          <p className="text-sm font-extrabold text-[#0E1117]">
            5 preguntas para conversar sobre {script.careerName}
          </p>
          <ol className="space-y-2">
            {script.questions.map((question, idx) => (
              <li
                key={question}
                className="flex items-start gap-3 rounded-xl bg-[#F6F3EC] px-3.5 py-2.5 text-sm leading-relaxed text-[#14181F]"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFEAE0] text-xs font-extrabold text-[#0E1117]">
                  {idx + 1}
                </span>
                <span>{question}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button type="button" variant="outline" size="sm" onClick={handleCopyScript}>
            {copied ? (
              <Check className="h-4 w-4 text-[#0F5936]" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{copied ? "Guion copiado" : "Copiar guion"}</span>
          </Button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#CBC2B3] bg-[#FDFBF7] px-4 py-2 text-sm font-bold text-[#0E1117] transition-colors hover:border-[#0E1117] hover:bg-[#EFEAE0]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Enviar por WhatsApp</span>
          </a>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              downloadInterviewGuideHtml(selectedRoute);
              toast.success("Guía imprimible descargada.");
            }}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Descargar hoja imprimible</span>
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handlePracticeWithAi}
          >
            <MessageSquareText className="h-4 w-4" aria-hidden="true" />
            <span>Ensayar entrevista con Rumbo IA (práctica simulada)</span>
          </Button>
        </div>

        <div className="space-y-3 border-t border-[#E2DBD0] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#0E1117]">
                Mis 3 aprendizajes de la entrevista
              </h3>
              <p className="text-xs text-[#4E5563]">
                Sin nombres completos, teléfonos ni DNI. Al guardar se marca este hito en tu pasaporte.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleSaveNotes(selectedRoute)}
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Guardar aprendizajes</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {[0, 1, 2].map((index) => {
              const inputId = `interview-note-${selectedRoute.carreraId}-${index}`;
              return (
                <div key={inputId} className="space-y-1">
                  <label
                    htmlFor={inputId}
                    className="block text-xs font-semibold text-[#4E5563]"
                  >
                    Aprendizaje {index + 1}
                  </label>
                  <input
                    id={inputId}
                    type="text"
                    maxLength={160}
                    value={notesDraft[index]}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNotesDraft((prev) => {
                        const updated: [string, string, string] = [...prev];
                        updated[index] = val;
                        return updated;
                      });
                    }}
                    onBlur={() =>
                      onUpdatePassport(
                        setPassportInterviewNotes(
                          passport,
                          selectedRoute.carreraId,
                          notesDraft
                        )
                      )
                    }
                    placeholder={
                      index === 0
                        ? "Algo real que me sorprendió..."
                        : index === 1
                          ? "Algo que no me convenció tanto..."
                          : "Una pregunta nueva para investigar..."
                    }
                    className="min-h-11 w-full rounded-xl border border-[#CBC2B3] bg-[#F6F3EC] px-3 py-2 text-xs text-[#14181F] placeholder:text-[#4E5563]/70 focus:border-[#0E1117] focus:bg-[#FDFBF7] focus:outline-none focus:ring-2 focus:ring-[#0E1117]/15"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
