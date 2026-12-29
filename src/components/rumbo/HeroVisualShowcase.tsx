"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  CheckCircle2,
  Home,
  ShieldCheck,
  Wallet,
  Waypoints,
} from "lucide-react";
import type { AudienceMode } from "@/components/LandingHero";

interface HeroVisualShowcaseProps {
  audience: AudienceMode;
  isAgentOpen?: boolean;
  publicCareersCount: number;
  totalCareers: number;
}

export function HeroVisualShowcase({
  audience,
  isAgentOpen = false,
  publicCareersCount,
  totalCareers,
}: HeroVisualShowcaseProps) {
  const isStudent = audience === "estudiante";
  const reduceMotion = useReducedMotion();

  return (
    <div
      className={`relative flex flex-col items-center ${
        isAgentOpen ? "min-[1400px]:col-span-5" : "lg:col-span-5"
      }`}
    >
      {/* Escena full-bleed única con progressive blur integrado (sin caja colgada afuera) */}
      <div className="relative h-[470px] w-full max-w-[440px] overflow-hidden rounded-[24px] border border-white/15 bg-[#0E1117] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] sm:h-[520px]">
        <img
          src="/images/stitch/hero-student-portrait.png"
          alt="Estudiante peruana de secundaria explorando opciones vocacionales en un campus moderno"
          aria-hidden={!isStudent}
          className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ${
            isStudent ? "opacity-100" : "opacity-0"
          }`}
        />
        <img
          src="/images/stitch/family-table.png"
          alt="Familia peruana conversando en la mesa sobre opciones de estudio y presupuesto en soles"
          aria-hidden={isStudent}
          className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ${
            isStudent ? "opacity-0" : "opacity-100"
          }`}
        />

        {/* Scrim de lectura + Progressive Blur en la mitad inferior */}
        <div
          aria-hidden="true"
          className="progressive-blur-bottom absolute inset-x-0 bottom-0 h-[62%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0E1117] via-[#0E1117]/72 to-transparent"
        />

        <div className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0E1117]/80 px-3 py-1 text-xs font-bold text-[#FDFBF7] backdrop-blur-md">
          <span
            className={`h-2 w-2 rounded-full ${
              isStudent ? "bg-[#198754]" : "bg-[#D94B1E]"
            }`}
          />
          <span>
            {isStudent ? "15 a 17 años · Perú" : "Conversación en casa · S/"}
          </span>
        </div>

        {/* Dock de vista previa integrado sobre el progressive blur */}
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
          <motion.div
            key={audience}
            initial={reduceMotion ? false : { opacity: 0.4, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="space-y-3"
          >
            {isStudent ? (
              <>
                <div className="flex items-center justify-between border-b border-white/15 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Waypoints className="h-4 w-4 text-[#8FE0B7]" aria-hidden="true" />
                    <span className="font-display text-sm font-extrabold text-[#FDFBF7]">
                      Tus 3 rutas reversibles
                    </span>
                  </div>
                  <span className="font-data text-xs font-semibold text-[#8FE0B7]">
                    Ejemplo
                  </span>
                </div>

                <div className="divide-y divide-white/12">
                  <div className="flex items-center justify-between gap-2 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#FDFBF7]">
                        Plan A · Ingeniería de Sistemas
                      </p>
                      <p className="text-xs text-[#D6D0C4]">Universitaria · 5 años</p>
                    </div>
                    <span className="font-data shrink-0 text-xs font-bold text-[#8FE0B7]">
                      Sin pensión (pública)
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#FDFBF7]">
                        Plan B · Desarrollo de Software
                      </p>
                      <p className="text-xs text-[#D6D0C4]">Técnica · 3 años</p>
                    </div>
                    <span className="font-data shrink-0 text-xs font-bold text-[#8FE0B7]">
                      Sin pensión (pública)
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#FDFBF7]">
                        Plan C · Diseño y Desarrollo Web
                      </p>
                      <p className="text-xs text-[#D6D0C4]">Exploratoria · 3 años</p>
                    </div>
                    <span className="font-data shrink-0 text-xs font-bold text-[#F6A583]">
                      S/ 350–900/mes
                    </span>
                  </div>
                </div>
                <p className="text-xs leading-snug text-[#D6D0C4]/85">
                  Ref. mensualidad · En pública considera admisión, matrícula y materiales.
                </p>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between border-b border-white/15 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-[#F28C63]" aria-hidden="true" />
                    <span className="font-display text-sm font-extrabold text-[#FDFBF7]">
                      Presupuesto real en Soles
                    </span>
                  </div>
                  <span className="font-data text-xs font-semibold text-[#F6A583]">
                    Modo Familia
                  </span>
                </div>

                <div className="divide-y divide-white/12">
                  <div className="flex items-center justify-between gap-2 py-2.5">
                    <span className="flex items-center gap-2 text-xs font-semibold text-[#FDFBF7]">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#8FE0B7]" aria-hidden="true" />
                      Opción pública sin pensión
                    </span>
                    <span className="font-data shrink-0 text-xs font-bold text-[#8FE0B7]">
                      {publicCareersCount} de {totalCareers}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-2.5">
                    <span className="flex items-center gap-2 text-xs font-semibold text-[#FDFBF7]">
                      <Home className="h-4 w-4 shrink-0 text-[#F6A583]" aria-hidden="true" />
                      Alerta de mudanza regional
                    </span>
                    <span className="font-data shrink-0 text-xs font-bold text-[#F6A583]">
                      ~S/ 1,260/mes
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-2.5">
                    <span className="flex items-center gap-2 text-xs font-semibold text-[#FDFBF7]">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[#D6D0C4]" aria-hidden="true" />
                      Licenciamiento SUNEDU / MINEDU
                    </span>
                    <span className="font-data shrink-0 text-xs font-bold text-[#FDFBF7]">
                      PDF / WA
                    </span>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
