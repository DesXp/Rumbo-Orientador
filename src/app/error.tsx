"use client";

import Link from "next/link";
import { Compass, RotateCcw } from "lucide-react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AppError({ reset }: ErrorPageProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F6F3EC] px-4 text-center">
      <div className="max-w-md rounded-[20px] border border-[#E2DBD0] bg-[#FDFBF7] p-8 shadow-[0_8px_28px_-12px_rgba(14,17,23,0.08)]">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#0E1117] text-[#FDFBF7]">
          <Compass className="h-6 w-6 text-[#D94B1E]" aria-hidden="true" />
        </span>
        <h1 className="font-display mt-4 text-2xl font-extrabold text-[#0E1117]">
          Algo salió mal al cargar esta pantalla
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#4E5563]">
          No perdiste tus datos ni se guardó información personal. Puedes reintentar ahora o volver al inicio para seguir explorando las 40 carreras en Perú.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="btn-tactile-coral inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Intentar de nuevo
          </button>
          <Link
            href="/"
            className="btn-tactile-surface inline-flex min-h-11 items-center justify-center rounded-xl px-5 py-2.5 text-sm font-bold"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </main>
  );
}
