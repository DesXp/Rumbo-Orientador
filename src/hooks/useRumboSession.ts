"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { OrientarInput, OrientarResponse } from "@/lib/schemas";
import { clearStoredStudentMemory } from "@/hooks/useStudentMemory";
import {
  clearAllRumboLocalData,
  readLocalWithTtl,
  writeLocalWithTtl,
} from "@/lib/local-storage-ttl";

const STORAGE_KEY = "rumbo_sesion_local_v2";
const LEGACY_SESSION_KEY = "rumbo_sesion_efimera_v1";

export function useRumboSession() {
  const [result, setResult] = useState<OrientarResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const parsed = readLocalWithTtl<OrientarResponse>(STORAGE_KEY);
    if (parsed && Array.isArray(parsed.rutas) && parsed.rutas.length > 0) {
      setResult(parsed);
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

  function clearSession() {
    clearAllRumboLocalData(LEGACY_SESSION_KEY);
    setResult(null);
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
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as OrientarResponse;
        if (!parsed || !Array.isArray(parsed.rutas) || parsed.rutas.length === 0) {
          throw new Error("Formato no válido.");
        }
        setResult(parsed);
        writeLocalWithTtl(STORAGE_KEY, parsed);
        onImported?.();
        toast.success("Avance importado correctamente.");
      } catch {
        toast.error("El archivo seleccionado no es un avance válido de Rumbo.");
      }
    };
    reader.readAsText(file);
  }

  function restoreSessionResult(recovered: OrientarResponse) {
    setResult(recovered);
    writeLocalWithTtl(STORAGE_KEY, recovered);
  }

  return {
    result,
    isLoading,
    errorMsg,
    clearError: () => setErrorMsg(null),
    requestGuidance,
    clearSession,
    exportSessionJson,
    importSessionJson,
    restoreSessionResult,
  };
}
