import type { OrientarResponse } from "./schemas";
import type { ExplorationPassport } from "./exploration-passport";
import { getCareerCostInfo, getCareerSalaryRange } from "./career-ui-meta";

const APP_PUBLIC_URL = "https://rumbo-vocacional.vercel.app";

const MOOD_LABELS = {
  subio: "Subió mi interés",
  igual: "Se mantuvo igual",
  bajo: "Bajó (me sirvió descartar)",
} as const;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Construye enlace directo de WhatsApp sin pedir ni incluir números telefónicos en la URL.
 */
export function buildWhatsappShareUrl(result: OrientarResponse): string {
  const summary =
    result.modoFamilia?.mensajeWhatsapp ??
    `Mis 3 caminos en Rumbo Perú (${result.resumenPerfil.ciudad}):\n` +
      result.rutas
        .map(
          (r) =>
            `• ${r.datosOficialesCsv.nombre} (${r.datosOficialesCsv.duracion_anios} años)`
        )
        .join("\n");

  return `https://wa.me/?text=${encodeURIComponent(summary)}`;
}

export function buildHtmlReportString(
  result: OrientarResponse,
  passport?: ExplorationPassport | null
): string {
  const fecha = new Date().toLocaleDateString("es-PE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const routeRows = result.rutas
    .map((r) => {
      const c = r.datosOficialesCsv;
      const cost = getCareerCostInfo(
        c.pension_mensual_min_soles_ref,
        c.pension_mensual_max_soles_ref
      );
      const salary = getCareerSalaryRange(r.carreraId);
      const modularText = r.rutaModular.carreraRelacionadaNombre
        ? `${r.rutaModular.tipo.replace(/_/g, " ")} -> ${r.rutaModular.carreraRelacionadaNombre}. ${r.rutaModular.notaHonesta}`
        : `${r.rutaModular.tipo.replace(/_/g, " ")}. ${r.rutaModular.notaHonesta}`;
      return `
        <article class="card">
          <div class="pill">${escapeHtml(r.rol)}</div>
          <h2>${escapeHtml(c.nombre)}</h2>
          <p class="meta">${c.duracion_anios} años · ${escapeHtml(c.tipo)} · ${escapeHtml(c.area)}</p>
          <div class="grid">
            <div><span>Costo ref.:</span><strong>${escapeHtml(cost.tableText)}</strong></div>
            <div><span>Sueldo inicial ref.*:</span><strong>${escapeHtml(salary.label)}</strong></div>
          </div>
          <p>${escapeHtml(r.porQueEncaja)}</p>
          <p class="note"><strong>Qué implica:</strong> ${escapeHtml(r.alertaRealidad)}</p>
          <p class="note"><strong>Ruta modular / puente:</strong> ${escapeHtml(modularText)}</p>
          <div class="ai-box">
            <p><strong>Impacto IA (${escapeHtml(r.radarIa.nivelTransformacion)}):</strong></p>
            <p><strong>Qué automatiza:</strong> ${escapeHtml(r.radarIa.automatiza.slice(0, 2).join(" · "))}</p>
            <p><strong>Ventaja humana:</strong> ${escapeHtml(r.radarIa.habilidadesHumanas.slice(0, 2).join(" · "))}</p>
            <p><strong>Prueba de criterio frente a IA:</strong> ${escapeHtml(r.radarIa.microReto7Dias.pruebaCriterioIa)}</p>
          </div>
          <p class="step"><strong>Micro-reto 7 días (gratis):</strong> ${escapeHtml(r.pasoWoop)}</p>
        </article>`;
    })
    .join("");

  const alivioHtml = result.alivioPreocupacion
    ? `
      <section class="card">
        <div class="pill">Para tu preocupación principal</div>
        <h2>${escapeHtml(result.alivioPreocupacion.titulo)}</h2>
        <p>${escapeHtml(result.alivioPreocupacion.validacion)}</p>
        <p class="note"><strong>Datos verificados:</strong> ${escapeHtml(result.alivioPreocupacion.datosVerificados)}</p>
        <p class="meta">Fuentes: ${escapeHtml(result.alivioPreocupacion.fuente)}</p>
        <p class="step"><strong>Acción concreta esta semana:</strong> ${escapeHtml(result.alivioPreocupacion.accionConcreta)}</p>
      </section>`
    : "";

  const passportEntries = passport
    ? result.rutas
        .map((r) => {
          const entry = passport.routes[r.carreraId];
          if (!entry) return "";
          const done = Object.values(entry.milestones).filter(Boolean).length;
          const hasNotes = entry.interviewNotes.some((n) => n.trim().length > 0);
          if (done === 0 && !entry.interestShift && !entry.reflection && !hasNotes) {
            return "";
          }
          const moodText = entry.interestShift
            ? MOOD_LABELS[entry.interestShift]
            : "Sin marcar todavía";
          const notesHtml = hasNotes
            ? `<ul>${entry.interviewNotes
                .filter((n) => n.trim().length > 0)
                .map((n) => `<li>${escapeHtml(n)}</li>`)
                .join("")}</ul>`
            : "";
          return `
            <div class="passport-row">
              <p><strong>${escapeHtml(r.datosOficialesCsv.nombre)}</strong> · ${done}/4 hitos · Termómetro: ${escapeHtml(moodText)}</p>
              ${entry.reflection ? `<p class="note"><strong>Reflexión:</strong> ${escapeHtml(entry.reflection)}</p>` : ""}
              ${notesHtml}
            </div>`;
        })
        .filter(Boolean)
        .join("")
    : "";

  const passportHtml = passportEntries
    ? `
      <section class="card">
        <div class="pill">Pasaporte de Exploración · Sin datos personales</div>
        <h2>Tus avances y reflexiones (para llevar a tutoría o SOVIO)</h2>
        ${passportEntries}
      </section>`
    : "";

  const familiaHtml = result.modoFamilia
    ? `
      <section class="card">
        <div class="pill">Modo Familia · Guía de 1 página</div>
        <h2>Para conversar juntos en casa</h2>
        <p>${escapeHtml(result.modoFamilia.resumenPadres)}</p>
        <p class="note"><strong>Gastos reales a considerar:</strong> ${escapeHtml(result.modoFamilia.alertaCostosOcultos)}</p>
        <h3>Dinámica de 15 minutos</h3>
        <ul>
          ${result.modoFamilia.dinamica15Min
            .map(
              (d) =>
                `<li><strong>${escapeHtml(d.titulo)}:</strong> ${escapeHtml(d.instruccion)}</li>`
            )
            .join("")}
        </ul>
        <p class="step"><strong>Acuerdo de revisión temprana sin culpa:</strong> ${escapeHtml(result.modoFamilia.clausulaRevision)}</p>
        <h3>5 preguntas para entrevistar a alguien del rubro</h3>
        <ol>
          ${result.modoFamilia.preguntasEntrevista
            .map((q) => `<li>${escapeHtml(q)}</li>`)
            .join("")}
        </ol>
      </section>`
    : "";

  const puenteHumanoHtml = `
      <section class="card">
        <div class="pill">Orientación humana gratuita en Perú</div>
        <h2>Hoja lista para tutoría escolar o SOVIO (MTPE)</h2>
        <ul>
          ${result.puenteHumano.recursos
            .map((rec) => `<li>${escapeHtml(rec)}</li>`)
            .join("")}
        </ul>
        <h3>3 preguntas útiles para llevar a tu sesión</h3>
        <ol>
          <li>Con mis recursos actuales en ${escapeHtml(result.resumenPerfil.ciudad)}, ¿qué instituciones licenciadas conviene priorizar para estas 3 opciones?</li>
          <li>¿Qué beca, modalidad técnica de 3 años o convenio de convalidación real se adapta mejor a mi situación?</li>
          <li>¿Qué experiencia práctica o entrevista local me recomiendan hacer antes de decidir postular?</li>
        </ol>
      </section>`;

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Rumbo Perú — Mi Orientación Vocacional</title>
  <style>
    body { font-family: Inter, system-ui, -apple-system, sans-serif; background: #F8FAFC; color: #0F172A; margin: 0; padding: 24px; line-height: 1.55; }
    .wrap { max-width: 900px; margin: 0 auto; }
    .hero { background: #0B1B3A; color: #fff; padding: 28px; border-radius: 18px; margin-bottom: 24px; }
    .hero h1 { margin: 0 0 8px; font-size: 26px; }
    .hero p { margin: 0; color: #E2E8F0; font-size: 14px; }
    .card { background: #fff; border: 1px solid #E2E8F0; border-radius: 16px; padding: 20px; margin-bottom: 16px; break-inside: avoid; }
    .pill { display: inline-block; background: #EEF2F8; color: #0B1B3A; font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 999px; }
    .card h2 { margin: 10px 0 4px; font-size: 20px; color: #0B1B3A; }
    .card h3 { margin: 14px 0 6px; font-size: 15px; color: #0B1B3A; }
    .meta { margin: 0 0 12px; color: #475569; font-size: 13px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; background: #F8FAFC; padding: 12px; border-radius: 10px; margin-bottom: 12px; font-size: 13px; }
    .grid span { display: block; color: #475569; }
    .note { font-size: 13px; color: #475569; }
    .passport-row { border-top: 1px solid #E2E8F0; padding-top: 10px; margin-top: 10px; font-size: 13px; }
    .passport-row p { margin: 4px 0; }
    .ai-box { font-size: 13px; background: #EEF2F8; color: #0F172A; padding: 10px 12px; border-radius: 10px; margin: 10px 0; }
    .ai-box p { margin: 4px 0; }
    .step { font-size: 13px; background: #F0FDF4; color: #15803D; padding: 10px 12px; border-radius: 10px; }
    footer { font-size: 12px; color: #475569; margin-top: 24px; border-top: 1px solid #E2E8F0; padding-top: 14px; }
    @media print {
      body { background: #fff; padding: 0; font-size: 11pt; }
      .hero { background: #fff; color: #0F172A; border: 1px solid #CBD5E1; }
      .hero p { color: #475569; }
      .card { border-color: #CBD5E1; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="hero">
      <h1>Rumbo Perú · Tus 3 caminos para explorar</h1>
      <p>Generado el ${escapeHtml(fecha)} · Ciudad: ${escapeHtml(result.resumenPerfil.ciudad)} · Sin registro ni datos personales</p>
    </header>
    ${routeRows}
    ${alivioHtml}
    ${passportHtml}
    ${familiaHtml}
    ${puenteHumanoHtml}
    <footer>
      <p>${escapeHtml(result.avisoEtico)}</p>
      <p>*Sueldos iniciales: estimación referencial (contrastar en Mi Carrera · MTPE). Pensiones referenciales del catálogo base Manantial (40 carreras). Verifica siempre licenciamiento vigente en MINEDU y SUNEDU.</p>
      <p>Rumbo Vocacional IA Perú (sin registro ni datos personales) · <a href="${APP_PUBLIC_URL}" style="color:#0B1B3A;">${APP_PUBLIC_URL}</a></p>
    </footer>
  </div>
</body>
</html>`;
}

/**
 * Descarga un reporte HTML autónomo (funciona offline en celular/PC e imprimible a PDF).
 */
export function downloadHtmlReport(
  result: OrientarResponse,
  passport?: ExplorationPassport | null
): void {
  const html = buildHtmlReportString(result, passport);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "rumbo-mi-orientacion.html";
  a.click();
  URL.revokeObjectURL(url);
}
