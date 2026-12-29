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
      className="scroll-mt-24 border-t border-[#E2DBD0] bg-[#F6F3EC] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2
            id="faq-heading"
            className="font-display text-3xl font-extrabold tracking-tight text-[#0E1117]"
          >
            Preguntas frecuentes
          </h2>
          <button
            type="button"
            onClick={() => setMethodologyOpen(true)}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#CBC2B3] bg-[#FDFBF7] px-3.5 py-1.5 text-xs font-bold text-[#0E1117] transition-colors hover:border-[#0E1117] hover:bg-[#EFEAE0]"
          >
            <BookOpenCheck className="h-4 w-4 text-[#4E5563]" aria-hidden="true" />
            <span>Fuentes y metodología</span>
          </button>
        </div>

        <div className="mt-6 divide-y divide-[#E2DBD0] overflow-hidden rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7]">
          {FAQ_ITEMS.map((faq) => (
            <details
              key={faq.question}
              name="rumbo-faq"
              className="group px-5 py-4 transition-colors open:bg-[#F6F3EC]/70 sm:px-7"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-base font-bold text-[#0E1117]">
                <span>{faq.question}</span>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E2DBD0] bg-[#FDFBF7] text-[#4E5563] transition-colors group-open:border-[#0E1117] group-open:bg-[#0E1117] group-open:text-[#FDFBF7]">
                  <ChevronDown
                    className="h-4 w-4 transition-transform duration-150 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </span>
              </summary>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#4E5563]">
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
