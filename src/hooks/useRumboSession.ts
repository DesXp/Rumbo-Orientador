"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { OrientarResponseSchema, type OrientarInput, type OrientarResponse } from "@/lib/schemas";
import { clearStoredStudentMemory } from "@/hooks/useStudentMemory";
import {
  clearAllRumboLocalData,
  readLocalWithTtl,
  writeLocalWithTtl,
} from "@/lib/local-storage-ttl";

import { sanitizePii } from "@/lib/security";
import type { ProfileRefinePatch } from "@/features/results/RefineProfileDialog";

const STORAGE_KEY = "rumbo_sesion_local_v2";
const LAST_INPUT_KEY = "rumbo_last_input_v1";
const LEGACY_SESSION_KEY = "rumbo_sesion_efimera_v1";

function sanitizeInputForLocalCache(payload: OrientarInput): OrientarInput {
  return {
    ...payload,
    horizonte2Anios: sanitizePii(payload.horizonte2Anios ?? "").sanitizedText.slice(0, 300),
    contexto: {
      ciudad: sanitizePii(payload.contexto?.ciudad ?? "").sanitizedText.slice(0, 60),
      presupuestoMensual: payload.contexto?.presupuestoMensual,
      preferencia: sanitizePii(
        payload.contexto?.preferencia ?? "comparar opciones"
      ).sanitizedText.slice(0, 120),
      preocupacion: sanitizePii(payload.contexto?.preocupacion ?? "").sanitizedText.slice(0, 220),
      presionFamiliar: Boolean(payload.contexto?.presionFamiliar),
    },
  };
}

export function useRumboSession() {
  const [result, setResult] = useState<OrientarResponse | null>(null);
  const [lastInput, setLastInput] = useState<OrientarInput | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const parsed = readLocalWithTtl<OrientarResponse>(STORAGE_KEY);
    if (parsed && Array.isArray(parsed.rutas) && parsed.rutas.length > 0) {
      setResult(parsed);
    }
    const savedInput = readLocalWithTtl<OrientarInput>(LAST_INPUT_KEY);
    if (savedInput && typeof savedInput === "object") {
      setLastInput(savedInput);
    }
  }, []);

  async function requestGuidance(
    payload: OrientarInput,
    callbacks?: { onStart?: () => void; onSuccess?: () => void; onError?: () => void }
  ) {
    setIsLoading(true);
    setErrorMsg(null);
    callbacks?.onStart?.();

    try {
      const res = await fetch("/api/orientar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as OrientarResponse & {
        error?: string;
        detalles?: string[];
      };
      if (!res.ok) {
        const detail =
          Array.isArray(data.detalles) && data.detalles[0]
            ? ` (${data.detalles[0]})`
            : "";
        throw new Error(
          `${data.error || "No se pudo completar la orientación."}${detail}`
        );
      }

      setResult(data);

      if (data.estado !== "crisis_derivacion") {
        writeLocalWithTtl(STORAGE_KEY, data);
        const safeInput = sanitizeInputForLocalCache(payload);
        setLastInput(safeInput);
        writeLocalWithTtl(LAST_INPUT_KEY, safeInput);
      }
      callbacks?.onSuccess?.();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Hubo un problema de conexión. Intenta nuevamente."
      );
      callbacks?.onError?.();
    } finally {
      setIsLoading(false);
    }
  }

  async function refineGuidance(patch: ProfileRefinePatch) {
    if (!lastInput) return;
    const merged: OrientarInput = {
      ...lastInput,
      notas: patch.notas,
      valorOcupacional: patch.valorOcupacional,
      autoeficaciaScct: patch.autoeficaciaScct,
    };
    await requestGuidance(merged, {
      onSuccess: () => {
        toast.success("Opciones actualizadas con tus ajustes.");
      },
    });
  }

  function clearLastInputCache() {
    setLastInput(null);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(LAST_INPUT_KEY);
      } catch {
        // Ignorar errores de almacenamiento
      }
    }
  }

  function clearSession() {
    clearAllRumboLocalData(LEGACY_SESSION_KEY);
    setResult(null);
    setLastInput(null);
    setErrorMsg(null);
    clearStoredStudentMemory();
    toast.success(
      "Todo tu avance, chat y memoria local fueron borrados de esta computadora."
    );
  }

  function exportSessionJson() {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "rumbo-avance-anonimo.json";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Avance exportado en tu dispositivo.");
  }

  function importSessionJson(file: File, onImported?: () => void) {
    const MAX_IMPORT_BYTES = 64 * 1024;
    if (file.size > MAX_IMPORT_BYTES) {
      toast.error("El archivo excede el tamaño máximo permitido (64 KB).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const raw: unknown = JSON.parse(String(reader.result));
        const validated = OrientarResponseSchema.safeParse(raw);
        if (
          !validated.success ||
          validated.data.estado === "crisis_derivacion" ||
          validated.data.rutas.length === 0
        ) {
          throw new Error("Formato no válido.");
        }
        const candidate = validated.data;
        const fieldsToAudit = [
          candidate.introduccionEmpatica,
          candidate.resumenPerfil.ciudad,
          ...(candidate.modoFamilia ? [candidate.modoFamilia.resumenPadres] : []),
        ];
        if (fieldsToAudit.some((field) => sanitizePii(field).piiDetected)) {
          toast.error(
            "Por privacidad, no se importan archivos que contengan datos personales."
          );
          return;
        }
        clearLastInputCache();
        setResult(candidate);
        writeLocalWithTtl(STORAGE_KEY, candidate);
        onImported?.();
        toast.success("Avance importado correctamente.");
      } catch {
        toast.error("El archivo seleccionado no es un avance válido de Rumbo.");
      }
    };
    reader.readAsText(file);
  }

  function restoreSessionResult(recovered: OrientarResponse) {
    clearLastInputCache();
    setResult(recovered);
    writeLocalWithTtl(STORAGE_KEY, recovered);
  }

  return {
    result,
    lastInput,
    isLoading,
    errorMsg,
    clearError: () => setErrorMsg(null),
    requestGuidance,
    refineGuidance,
    clearSession,
    exportSessionJson,
    importSessionJson,
    restoreSessionResult,
  };
}
