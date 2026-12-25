"use client";

import React from "react";
import { Maximize2, Trash2, X } from "lucide-react";
import type { AudienceMode } from "@/components/LandingHero";

interface ChatHeaderBarProps {
  audience: AudienceMode;
  hasMessages: boolean;
  onAudienceChange?: (mode: AudienceMode) => void;
  onExpandToWorkspace?: () => void;
  onClearChat: () => void;
  onClose: () => void;
}

export function ChatHeaderBar({
  audience,
  hasMessages,
  onAudienceChange,
  onExpandToWorkspace,
  onClearChat,
  onClose,
}: ChatHeaderBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0D4F4B] bg-[#0F5E59] px-3.5 py-2.5 text-white md:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <p className="flex items-center gap-1.5 text-sm font-extrabold tracking-tight text-white">
          <span>Rumbo</span>
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#4ADE80]" aria-hidden="true" />
        </p>
        <div
          role="group"
          aria-label="Cambiar rol del chat"
          className="inline-flex rounded-full border border-white/25 bg-white/10 p-0.5"
        >
          <button
            type="button"
            onClick={() => onAudienceChange?.("estudiante")}
            aria-pressed={audience === "estudiante"}
            className={`cursor-pointer rounded-full px-2 py-0.5 text-xs font-bold transition-colors ${
              audience === "estudiante"
                ? "bg-white text-[#0F5E59]"
                : "text-[#CCFBF1] hover:bg-white/15"
            }`}
          >
            Estudiante
          </button>
          <button
            type="button"
            onClick={() => onAudienceChange?.("familia")}
            aria-pressed={audience === "familia"}
            className={`cursor-pointer rounded-full px-2 py-0.5 text-xs font-bold transition-colors ${
              audience === "familia"
                ? "bg-white text-[#0F5E59]"
                : "text-[#CCFBF1] hover:bg-white/15"
            }`}
          >
            Familia
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {onExpandToWorkspace && (
          <button
            type="button"
            aria-label="Abrir vista completa con pizarra interactiva"
            title="Expandir con pizarra interactiva"
            onClick={onExpandToWorkspace}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        {hasMessages && (
          <button
            type="button"
            aria-label="Borrar historial del chat"
            title="Borrar historial"
            onClick={onClearChat}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          aria-label="Cerrar asistente Rumbo"
          title="Cerrar"
          onClick={onClose}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
