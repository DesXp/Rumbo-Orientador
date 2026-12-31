"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  MessageCircle,
} from "lucide-react";
import type { AudienceMode } from "@/components/LandingHero";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import type { FamilyCatalogPreset } from "@/components/rumbo/LandingFamilySection";
import { HomeStudentCoursesPanel } from "@/components/rumbo/HomeStudentCoursesPanel";
import { HomeFamilyBudgetPanel } from "@/components/rumbo/HomeFamilyBudgetPanel";
import { dispatchAskCareer } from "@/hooks/useChatCareerAsk";

interface HomeValueShowcaseProps {
  audience: AudienceMode;
  catalogItems: CatalogExplorerItem[];
  onStartExploration: () => void;
  onOpenFamilies: () => void;
  onOpenChat: () => void;
  onInspectCareer?: (item: CatalogExplorerItem) => void;
  onOpenCatalogPreset?: (preset: FamilyCatalogPreset) => void;
  onOpenExplorer: () => void;
}

const STUDENT_PROMPTS = [
  {
    label: "¿Técnica de 3 años o universidad primero?",
    prompt:
      "¿Cuándo conviene empezar por una carrera técnica de 3 años frente a ir directo a la universidad en Perú?",
  },
  {
    label: "¿Qué becas puedo obtener con buenas notas?",
    prompt:
      "¿Qué becas u oportunidades existen en Perú para estudiantes con buen rendimiento académico en secundaria o institutos?",
  },
  {
    label: "¿Cómo saber si una carrera va conmigo?",
    prompt:
      "¿Qué señales prácticas me ayudan a saber si una carrera realmente va conmigo antes de matricularme?",
  },
] as const;

const FAMILY_PROMPTS = [
  {
    label: "¿Cómo postular a Beca 18 y qué es el SISFOH?",
    prompt:
      "¿Qué requisitos básicos y pasos previos debemos considerar en casa para postular a Beca 18 y verificar el SISFOH?",
  },
  {
    label: "¿Qué gastos extra hay en una institución estatal?",
    prompt:
      "Además de no tener pensión mensual, ¿qué gastos reales debemos presupuestar en una universidad o instituto estatal en Perú?",
  },
  {
    label: "¿Cómo conversar si pensamos distinto en casa?",
    prompt:
      "¿Cómo podemos conversar en familia sobre la elección de carrera sin presionar y tomando decisiones realistas?",
  },
] as const;

export function HomeValueShowcase({
  audience,
  catalogItems,
  onStartExploration,
  onOpenFamilies,
  onOpenChat,
  onInspectCareer,
  onOpenCatalogPreset,
  onOpenExplorer,
}: HomeValueShowcaseProps) {
  const reduceMotion = useReducedMotion();
  const isStudent = audience === "estudiante";
  const [quickQuestion, setQuickQuestion] = useState<string>("");

  function handleAskSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const cleaned = quickQuestion.trim();
    if (!cleaned) return;
    dispatchAskCareer({
      careerName: isStudent ? "Consulta estudiante" : "Consulta familiar",
      prompt: cleaned,
    });
    setQuickQuestion("");
  }

  const activePrompts = isStudent ? STUDENT_PROMPTS : FAMILY_PROMPTS;

  return (
    <section
      id="como-funciona"
      aria-label={
        isStudent
          ? "Guía de caminos educativos y becas en Perú"
          : "Simulador de presupuesto familiar, instituciones y becas"
      }
      className="scroll-mt-24 border-b border-[#E4E4E7] bg-white py-14 sm:py-18"
    >
      <div className="mx-auto grid w-full grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:px-10 xl:px-14">
        {/* IZQUIERDA (7 cols): Terracota cálido para Estudiante, Verde esmeralda vivo para Familia */}
        <div
          className={`flex flex-col justify-between rounded-[24px] border p-6 transition-[background-color,border-color] duration-200 sm:p-8 lg:col-span-7 ${
            isStudent
              ? "border-[#D94B1E]/25 bg-[#FFF7F3]"
              : "border-[#10B981]/30 bg-[#ECFDF5]/45"
          }`}
        >
          <AnimatePresence mode="wait">
            {isStudent ? (
              <motion.div
                key="student-courses-panel"
                initial={reduceMotion ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
                className="h-full"
              >
                <HomeStudentCoursesPanel
                  catalogItems={catalogItems}
                  onStartExploration={onStartExploration}
                  onInspectCareer={onInspectCareer}
                  onOpenCatalogPreset={onOpenCatalogPreset}
                  onOpenExplorer={onOpenExplorer}
                />
              </motion.div>
            ) : (
              <motion.div
                key="family-value-panel"
                initial={reduceMotion ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
                className="h-full"
              >
                <HomeFamilyBudgetPanel
                  catalogItems={catalogItems}
                  onOpenFamilies={onOpenFamilies}
                  onOpenCatalogPreset={onOpenCatalogPreset}
                  onOpenExplorer={onOpenExplorer}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* DERECHA (5 cols): Asistente IA con acento contrastado por rol (naranja vs verde vivo) */}
        <div className="flex flex-col justify-between rounded-[24px] bg-[#0E1117] p-6 text-white sm:p-8 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-extrabold transition-colors ${
                  isStudent ? "text-[#F28C63]" : "text-[#34D399]"
                }`}
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Asistente IA</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#34D399]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Responde al instante</span>
              </span>
            </div>

            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-white">
              {isStudent
                ? "Resuelve cualquier duda sobre carreras"
                : "Consulta sobre costos, becas o trámites"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#C7CDD6]">
              {isStudent
                ? "Pregunta qué se estudia, cómo aprovechar tus cursos o qué becas y alternativas existen en Perú."
                : "Resuelve dudas sobre presupuesto mensual, licenciamiento, Beca 18 o cómo conversar sobre el futuro en casa."}
            </p>

            <form onSubmit={handleAskSubmit} className="mt-5">
              <label htmlFor="home-ai-quick-input" className="sr-only">
                Escribe tu consulta para el Asistente IA
              </label>
              <div
                className={`flex items-center gap-2 rounded-2xl border border-white/20 bg-white/8 p-1.5 transition-colors focus-within:bg-white/12 ${
                  isStudent
                    ? "focus-within:border-[#F28C63]"
                    : "focus-within:border-[#34D399]"
                }`}
              >
                <input
                  id="home-ai-quick-input"
                  type="text"
                  value={quickQuestion}
                  onChange={(e) => setQuickQuestion(e.target.value)}
                  maxLength={220}
                  placeholder={
                    isStudent
                      ? "Ej. ¿Qué carrera combina Arte y Tecnología?"
                      : "Ej. ¿Qué gastos considerar en una estatal?"
                  }
                  className="min-h-10 flex-1 bg-transparent px-3 text-sm text-white placeholder:text-[#A1A1AA] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Enviar consulta al Asistente IA"
                  disabled={!quickQuestion.trim()}
                  className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-white transition-colors disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-[#A1A1AA] ${
                    isStudent
                      ? "bg-[#D94B1E] hover:bg-[#B83B12]"
                      : "bg-[#059669] hover:bg-[#047857]"
                  }`}
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>

            <div className="mt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#A1A1AA]">
                O prueba una consulta frecuente
              </p>
              <div className="mt-2.5 flex flex-col gap-2">
                {activePrompts.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() =>
                      dispatchAskCareer({
                        careerName: isStudent
                          ? "Consulta estudiante"
                          : "Consulta familiar",
                        prompt: item.prompt,
                      })
                    }
                    className={`group flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-white/12 bg-white/5 px-3.5 py-2.5 text-left text-xs font-bold text-[#E4E4E7] transition-colors hover:bg-white/10 hover:text-white ${
                      isStudent
                        ? "hover:border-[#F28C63]"
                        : "hover:border-[#34D399]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowRight
                      className={`h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                        isStudent ? "text-[#F28C63]" : "text-[#34D399]"
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-white/12 pt-4">
            <button
              type="button"
              onClick={onOpenChat}
              className={`inline-flex cursor-pointer items-center gap-1.5 text-sm font-bold transition-colors hover:text-white ${
                isStudent ? "text-[#F28C63]" : "text-[#34D399]"
              }`}
            >
              <span>Abrir vista completa del Asistente IA</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
