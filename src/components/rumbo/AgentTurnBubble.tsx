"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Compass } from "lucide-react";

export interface AgentDiscovery {
  notoSrc: string;
  notoAlt: string;
  text: string;
}

interface AgentTurnBubbleProps {
  turnKey: string | number;
  message: React.ReactNode;
  discovery?: AgentDiscovery | null;
  asHeading?: boolean;
}

export function AgentTurnBubble({
  turnKey,
  message,
  discovery,
  asHeading = false,
}: AgentTurnBubbleProps) {
  const reduceMotion = useReducedMotion();
  const [imgError, setImgError] = useState(false);

  return (
    <div className="mb-5 space-y-2.5">
      <AnimatePresence mode="wait">
        <motion.div
          key={turnKey}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          className="flex items-start gap-3.5"
        >
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E2DBD0] bg-[#FDFBF7] p-1.5 text-[#0E1117]">
            {imgError ? (
              <Compass className="h-5 w-5 text-[#0E1117]" aria-hidden="true" />
            ) : (
              <img
                src="/images/noto/target.webp"
                alt="Guía Rumbo"
                width={28}
                height={28}
                loading="eager"
                decoding="async"
                onError={() => setImgError(true)}
                className="h-7 w-7 object-contain"
              />
            )}
          </span>
          {asHeading ? (
            <h1 className="max-w-3xl font-display text-2xl font-extrabold leading-[1.15] tracking-tight text-[#0E1117] sm:text-3xl">
              {message}
            </h1>
          ) : (
            <div className="max-w-3xl font-display text-xl font-extrabold leading-snug text-[#0E1117] sm:text-2xl">
              {message}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {discovery && (
          <motion.div
            key={`d-${discovery.text}`}
            initial={reduceMotion ? false : { opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ type: "spring", stiffness: 380, damping: 26 }}
            className="ml-13 inline-flex items-center gap-2 rounded-full border border-[#157A4B]/25 bg-[#EAF7F0] px-3.5 py-1 text-sm font-bold text-[#0F5936]"
          >
            <img
              src={discovery.notoSrc}
              alt={discovery.notoAlt}
              className="h-5 w-5 shrink-0 object-contain"
            />
            <span>{discovery.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function TurnDots({
  step,
  total = 5,
  onStepClick,
}: {
  step: number;
  total?: number;
  onStepClick?: (targetStep: number) => void;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className="flex flex-1 items-center gap-2"
      role="progressbar"
      aria-valuenow={step}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-label={`Paso ${step} de ${total}`}
    >
      {Array.from({ length: total }, (_, i) => {
        const target = i + 1;
        const isDone = target < step;
        const isCurrent = target === step;
        const canJumpBack = Boolean(onStepClick && target < step);

        if (canJumpBack) {
          return (
            <button
              key={target}
              type="button"
              onClick={() => onStepClick?.(target)}
              title={`Volver al paso ${target}`}
              aria-label={`Volver al paso ${target}`}
              className="relative h-2.5 flex-1 cursor-pointer overflow-hidden rounded-full bg-[#E2DBD0] transition-transform duration-150 hover:scale-y-125"
            >
              <span className="block h-full w-full rounded-full bg-[#157A4B] hover:bg-[#0F5936]" />
            </button>
          );
        }

        return (
          <span
            key={target}
            className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-[#E2DBD0]"
          >
            {(isDone || isCurrent) && (
              <motion.span
                initial={reduceMotion ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
                style={{ transformOrigin: "left center" }}
                className={`block h-full w-full rounded-full ${
                  isCurrent ? "bg-[#D94B1E]" : "bg-[#157A4B]"
                }`}
              />
            )}
          </span>
        );
      })}
    </div>
  );
}
