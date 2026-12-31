"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BookOpenCheck, Info, Plus } from "lucide-react";

const MethodologyDialog = dynamic(
  () =>
    import("@/features/results/MethodologyDialog").then(
      (mod) => mod.MethodologyDialog
    ),
  { ssr: false }
);

interface FaqItem {
  num: string;
  tag: string;
  question: string;
  answer: React.ReactNode;
}

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    num: "01",
    tag: "Enfoque",
    question: "¿Rumbo decide qué carrera estudiar?",
    answer:
      "No. Rumbo organiza información real y muestra tres opciones comparables para ayudarte a investigar y conversar con tu familia. La decisión siempre es tuya.",
  },
  {
    num: "02",
    tag: "Salarios",
    question: "¿Los sueldos iniciales mostrados son exactos o garantizados?",
    answer: (
      <>
        No son exactos ni garantizados: son <strong>rangos referenciales</strong> para orientar expectativas, ya que el ingreso real cambia según ciudad, institución, prácticas preprofesionales y sector. Te recomendamos contrastar siempre los promedios oficiales actualizados en{" "}
        <a
          href="https://micarrera.trabajo.gob.pe/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#0E1117] underline decoration-[#D4D4D8] underline-offset-2 hover:text-[#D94B1E]"
        >
          Mi Carrera (MTPE)
        </a>
        .
      </>
    ),
  },
  {
    num: "03",
    tag: "Modalidades",
    question: "¿Conviene evaluar una carrera técnica de 3 años frente a la universidad?",
    answer: (
      <>
        Depende de tu meta y presupuesto, pero vale la pena comparar ambas en igualdad de condiciones. Una carrera técnica licenciada permite ingresar antes al mercado laboral, tiene fuerte demanda en áreas como gestión, tecnología e industria según{" "}
        <a
          href="https://micarrera.trabajo.gob.pe/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#0E1117] underline decoration-[#D4D4D8] underline-offset-2 hover:text-[#D94B1E]"
        >
          MTPE
        </a>
        , y muchas instituciones permiten convalidar después hacia la universidad.
      </>
    ),
  },
  {
    num: "04",
    tag: "Costos",
    question: "¿Estudiar en una institución estatal significa costo cero?",
    answer: (
      <>
        No. Aunque las universidades e institutos estatales no cobran pensión mensual, siempre conviene presupuestar examen de admisión, matrícula, materiales, pasajes y —si estudias fuera de tu ciudad— alojamiento y alimentación. También puedes revisar becas integrales en{" "}
        <a
          href="https://www.pronabec.gob.pe/beca-18/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#0E1117] underline decoration-[#D4D4D8] underline-offset-2 hover:text-[#D94B1E]"
        >
          PRONABEC (Beca 18)
        </a>
        .
      </>
    ),
  },
  {
    num: "05",
    tag: "Fuentes",
    question: "¿De dónde salen las carreras y cómo verifico si una institución es formal?",
    answer: (
      <>
        El catálogo reúne 40 carreras en Perú con duraciones y pensiones referenciales. Antes de postular o pagar matrícula, valida siempre el licenciamiento vigente en{" "}
        <a
          href="https://www.tuni.pe/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#0E1117] underline decoration-[#D4D4D8] underline-offset-2 hover:text-[#D94B1E]"
        >
          TUNI.PE (SUNEDU)
        </a>{" "}
        para universidades y en{" "}
        <a
          href="https://www.minedu.gob.pe/superior-tecnologica/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#0E1117] underline decoration-[#D4D4D8] underline-offset-2 hover:text-[#D94B1E]"
        >
          MINEDU
        </a>{" "}
        para institutos y escuelas tecnológicas.
      </>
    ),
  },
  {
    num: "06",
    tag: "Decisión",
    question: "¿Qué pasa si empiezo una carrera y luego cambio de opinión?",
    answer:
      "Cambiar de opinión es mucho más común de lo que parece y no significa empezar de cero: competencias como comunicación, análisis, inglés o herramientas digitales se transfieren entre carreras. Comparar 3 rutas y hablar con egresados antes de matricularte reduce mucho esa incertidumbre.",
  },
  {
    num: "07",
    tag: "Privacidad",
    question: "¿Necesito crear cuenta o se guardan mis datos personales?",
    answer:
      "No. Funciona sin registro, sin correo y sin pedir nombre ni DNI. Tu avance vive únicamente en tu navegador por 24 horas y puedes borrarlo en cualquier momento desde Sesión o el pie de página.",
  },
];

export function LandingFaqCompact() {
  const reduceMotion = useReducedMotion();
  const [methodologyOpen, setMethodologyOpen] = useState(false);
  const [openIndices, setOpenIndices] = useState<Set<number>>(() => new Set());

  function toggleItem(index: number) {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }

  return (
    <section
      id="preguntas-frecuentes"
      aria-labelledby="faq-heading"
      className="scroll-mt-24 bg-[#F4F4F5]/65 py-16 sm:py-20"
    >
      <div className="mx-auto grid w-full grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-10 xl:px-14">
        <div className="space-y-5 lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#D94B1E]">
              Dudas clave y transparencia
            </p>
            <h2
              id="faq-heading"
              className="mt-2 text-3xl font-extrabold tracking-tight text-[#0E1117] sm:text-4xl"
            >
              Preguntas frecuentes
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4E5563]">
              Respuestas claras sobre salarios referenciales, educación técnica, costos reales en estatales, cambios de opinión y privacidad. Puedes dejar varias abiertas a la vez.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4">
            <p className="inline-flex items-center gap-2 text-xs font-extrabold text-[#0E1117]">
              <Info className="h-4 w-4 shrink-0 text-[#D94B1E]" aria-hidden="true" />
              <span>Nota importante sobre salarios y costos</span>
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4E5563]">
              Todos los montos en soles son referenciales para orientar tu análisis. Contrasta siempre pensiones vigentes en cada institución y sueldos formales en{" "}
              <a
                href="https://micarrera.trabajo.gob.pe/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#0E1117] underline decoration-[#D4D4D8] underline-offset-2 hover:text-[#D94B1E]"
              >
                Mi Carrera (MTPE)
              </a>
              .
            </p>
            <button
              type="button"
              onClick={() => setMethodologyOpen(true)}
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#0E1117] underline decoration-[#D4D4D8] underline-offset-2 transition-colors hover:text-[#D94B1E]"
            >
              <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ver metodología y detalle de fuentes</span>
            </button>
          </div>
        </div>

        <div className="space-y-3 lg:col-span-8">
          {FAQ_ITEMS.map((faq, idx) => {
            const isOpen = openIndices.has(idx);
            const panelId = `faq-panel-${faq.num}`;

            return (
              <div
                key={faq.num}
                className={`overflow-hidden rounded-2xl border bg-white transition-[border-color,box-shadow] duration-200 ${
                  isOpen
                    ? "border-[#0E1117]/30 shadow-[0_12px_28px_-18px_rgba(14,17,23,0.18)]"
                    : "border-[#E4E4E7] hover:border-[#A1A1AA]"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(idx)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span
                      className={`font-data text-xs font-extrabold transition-colors ${
                        isOpen ? "text-[#D94B1E]" : "text-[#71717A]"
                      }`}
                    >
                      {faq.num}
                    </span>
                    <span className="rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-xs font-bold text-[#4E5563]">
                      {faq.tag}
                    </span>
                    <span className="text-base font-bold text-[#0E1117]">
                      {faq.question}
                    </span>
                  </div>

                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,color] duration-200 ${
                      isOpen
                        ? "border-[#0E1117] bg-[#0E1117] text-white"
                        : "border-[#E4E4E7] bg-[#F4F4F5] text-[#4E5563]"
                    }`}
                  >
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                      className="flex items-center justify-center"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </motion.span>
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={
                        reduceMotion
                          ? { opacity: 0 }
                          : { height: 0, opacity: 0 }
                      }
                      animate={
                        reduceMotion
                          ? { opacity: 1 }
                          : { height: "auto", opacity: 1 }
                      }
                      exit={
                        reduceMotion
                          ? { opacity: 0 }
                          : { height: 0, opacity: 0 }
                      }
                      transition={{
                        duration: 0.24,
                        ease: [0.23, 1, 0.32, 1],
                      }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-[#F4F4F5] px-5 pt-3 pb-5 pl-12 text-sm leading-relaxed text-[#4E5563] sm:px-6 sm:pl-14">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {methodologyOpen && (
        <MethodologyDialog
          open={methodologyOpen}
          onOpenChange={setMethodologyOpen}
        />
      )}
    </section>
  );
}
