"use client";

import React, { useState } from "react";
import { BookOpenCheck, ChevronDown } from "lucide-react";
import { MethodologyDialog } from "@/components/rumbo/MethodologyDialog";

const FAQ_ITEMS = [
  {
    question: "¿Rumbo decide qué carrera estudiar?",
    answer:
      "No. Muestra tres opciones comparables a partir de tus respuestas para ayudarte a explorar y conversar. La decisión siempre es tuya.",
  },
  {
    question: "¿De dónde salen las carreras y costos?",
    answer:
      "Las 40 carreras, duraciones y pensiones referenciales provienen del catálogo base del proyecto en Perú. Conviene validar costos vigentes y licenciamiento en cada institución.",
  },
  {
    question: "¿Necesito crear cuenta o dar datos personales?",
    answer:
      "No. Funciona sin registro ni correo. Tu avance se guarda solo en tu navegador y puedes borrarlo en cualquier momento.",
  },
  {
    question: "¿Los sueldos iniciales son exactos?",
    answer:
      "Son rangos referenciales para orientar la conversación y pueden variar según ciudad, experiencia e institución. Puedes contrastarlos en Mi Carrera (MTPE).",
  },
] as const;

export function LandingFaqCompact() {
  const [methodologyOpen, setMethodologyOpen] = useState(false);

  return (
    <section
      id="preguntas-frecuentes"
      aria-labelledby="faq-heading"
      className="scroll-mt-24 border-t border-[#E2E8F0] bg-white py-12 sm:py-14"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2
            id="faq-heading"
            className="text-2xl font-extrabold tracking-tight text-[#0B1B3A] sm:text-3xl"
          >
            Preguntas frecuentes
          </h2>
          <button
            type="button"
            onClick={() => setMethodologyOpen(true)}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-1.5 text-xs font-bold text-[#0B1B3A] transition-colors hover:border-[#0B1B3A] hover:bg-white"
          >
            <BookOpenCheck className="h-4 w-4 text-[#475569]" aria-hidden="true" />
            <span>Fuentes y metodología</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {FAQ_ITEMS.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 open:border-[#0B1B3A]/25 open:bg-white"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-extrabold text-[#0B1B3A] sm:text-base">
                <span>{faq.question}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-[#475569] transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-2.5 border-t border-[#E2E8F0] pt-2.5 text-sm leading-relaxed text-[#475569]">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>

      <MethodologyDialog
        open={methodologyOpen}
        onOpenChange={setMethodologyOpen}
      />
    </section>
  );
}
