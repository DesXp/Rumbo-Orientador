"use client";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-[#F6F3EC] font-sans text-base text-[#14181F] antialiased">
        <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
          <div className="max-w-md rounded-[20px] border border-[#E2DBD0] bg-[#FDFBF7] p-8">
            <h1 className="text-2xl font-extrabold text-[#0E1117]">
              Ocurrió un error inesperado
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#4E5563]">
              Recarga la vista para continuar explorando Rumbo de forma gratuita y sin registro.
            </p>
            <button
              type="button"
              onClick={() => reset()}
              className="mt-6 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border-b-4 border-[#8F2A09] bg-[#D94B1E] px-5 py-2.5 text-sm font-bold text-[#FDFBF7]"
            >
              Recargar pantalla
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
