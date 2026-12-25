import { cleanUiCopy } from "./career-ui-meta";
import type { RutaRecomendada } from "./schemas";

export interface InterviewScript {
  careerName: string;
  area: string;
  adultTip: string;
  questions: string[];
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildInterviewScript(ruta: RutaRecomendada): InterviewScript {
  const c = ruta.datosOficialesCsv;
  const aiTask = cleanUiCopy(
    ruta.radarIa.automatiza[0] ?? "tareas repetitivas"
  ).toLowerCase();
  const humanAdvantage = cleanUiCopy(
    ruta.radarIa.habilidadesHumanas[0] ?? "el criterio humano"
  ).toLowerCase();

  return {
    careerName: c.nombre,
    area: c.area,
    adultTip:
      "Conversa 15 minutos con un adulto de confianza real (familiar, exalumno del colegio, vecino o conocido recomendado por tus padres). No necesitas contactar desconocidos en internet.",
    questions: [
      `¿Cómo es una tarde común trabajando en ${c.nombre} y qué parte te resulta más aburrida o cansada?`,
      `¿Cómo conseguiste tu primer trabajo en ${c.area} y qué pesó más al inicio (notas, prácticas, portafolio o contactos)?`,
      `Hoy la IA ya apoya con ${aiTask}. ¿Cómo cambió tu trabajo diario y qué tanto pesa ${humanAdvantage}?`,
      `Si hoy tuvieras 16 años en Perú, ¿qué mirarías antes de elegir institución (licenciamiento, talleres, costos ocultos o convalidación)?`,
      `¿Qué señal te haría pensar que a alguien NO le gustaría dedicarse a ${c.nombre}?`,
    ],
  };
}

export function buildInterviewWhatsappUrl(ruta: RutaRecomendada): string {
  const script = buildInterviewScript(ruta);
  const text =
    `*Guion de entrevista corta (15 min) — ${script.careerName}*\n` +
    `Para conversar con un adulto de confianza del rubro:\n\n` +
    script.questions.map((q, idx) => `${idx + 1}. ${q}`).join("\n") +
    `\n\nLuego anota 3 aprendizajes propios en tu Pasaporte de Rumbo.`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function buildInterviewPracticePrompt(
  ruta: RutaRecomendada,
  question: string
): string {
  const c = ruta.datosOficialesCsv;
  return `PRÁCTICA SIMULADA (sé que eres una IA, no una persona real): Estoy ensayando una entrevista de 15 min sobre ${c.nombre} (${c.area}). Responde brevemente usando solo datos verificables y realidad típica del rubro esta pregunta: "${question}" Luego dime 1 seguimiento útil que podría hacerle a un adulto de confianza real.`;
}

export function buildPrintableInterviewHtml(ruta: RutaRecomendada): string {
  const script = buildInterviewScript(ruta);
  const rows = script.questions
    .map(
      (q, i) => `
      <div class="q-card">
        <p class="q-title">${i + 1}. ${escapeHtml(q)}</p>
        <div class="notes-box">Anota lo que te sorprendió o te hizo dudar:</div>
      </div>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Guion Entrevista 15 min — ${escapeHtml(script.careerName)}</title>
  <style>
    body { font-family: Inter, system-ui, sans-serif; color: #0F172A; background: #F8FAFC; margin: 0; padding: 24px; line-height: 1.5; }
    .wrap { max-width: 780px; margin: 0 auto; background: #fff; border: 1px solid #CBD5E1; border-radius: 16px; padding: 24px; }
    h1 { margin: 0 0 6px; color: #0B1B3A; font-size: 22px; }
    .sub { margin: 0 0 14px; color: #475569; font-size: 13px; }
    .tip { background: #F0FDF4; border: 1px solid #86EFAC; color: #166534; padding: 12px 14px; border-radius: 12px; font-size: 13px; margin-bottom: 18px; }
    .q-card { border: 1px solid #E2E8F0; border-radius: 12px; padding: 12px 14px; margin-bottom: 12px; break-inside: avoid; }
    .q-title { margin: 0 0 8px; font-size: 14px; font-weight: 700; color: #0B1B3A; }
    .notes-box { min-height: 44px; border-top: 1px dashed #CBD5E1; padding-top: 6px; color: #475569; font-size: 12px; }
    footer { margin-top: 16px; font-size: 12px; color: #475569; }
    @media print { body { background: #fff; padding: 0; } .wrap { border: none; padding: 0; } }
  </style>
</head>
<body>
  <main class="wrap">
    <h1>Guion de entrevista exploratoria (15 min)</h1>
    <p class="sub">${escapeHtml(script.careerName)} · ${escapeHtml(script.area)} · Sin datos personales</p>
    <div class="tip"><strong>Recomendación de seguridad:</strong> ${escapeHtml(script.adultTip)}</div>
    ${rows}
    <footer>Generado por Rumbo Vocacional IA (Perú). No escribas nombres completos, teléfonos ni DNI en esta hoja si la vas a compartir.</footer>
  </main>
</body>
</html>`;
}

export function downloadInterviewGuideHtml(ruta: RutaRecomendada): void {
  const html = buildPrintableInterviewHtml(ruta);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `guion-entrevista-${ruta.carreraId.toLowerCase()}-rumbo.html`;
  a.click();
  URL.revokeObjectURL(url);
}
