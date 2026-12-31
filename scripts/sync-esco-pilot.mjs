#!/usr/bin/env node
/**
 * Piloto offline de consulta a la API pública ESCO (Comisión Europea) en español.
 * - NO requiere API key ni registro.
 * - NO modifica data/raw/*.csv ni src/lib/scoring-engine.ts.
 * - Usa URIs oficiales verificadas manualmente para evitar ambigüedades léxicas
 *   (ej. "contador" en ESCO devuelve "lector de contadores eléctricos").
 * - Guarda data/processed/esco-pilot.json para auditar la calidad antes de escalar a 40 carreras.
 *
 * Uso: node scripts/sync-esco-pilot.mjs
 */

import fs from "node:fs";
import path from "node:path";

const ESCO_BASE = "https://ec.europa.eu/esco/api";
const LANGUAGE = "es";
const OUT_PATH = path.resolve(process.cwd(), "data/processed/esco-pilot.json");

const PILOT_CAREERS = [
  {
    id: "C01",
    nombreCsv: "Ingeniería de Sistemas",
    area: "Tecnología",
    tipo: "Carrera universitaria",
    escoUri: "http://data.europa.eu/esco/occupation/a6a0b60f-08da-4faa-bf54-942987efb471",
    notaMapeo: "Equivalente principal: analista de sistemas de TIC (ISCO 2511).",
  },
  {
    id: "C11",
    nombreCsv: "Medicina Humana",
    area: "Salud",
    tipo: "Carrera universitaria",
    escoUri: "http://data.europa.eu/esco/occupation/71f09c8b-a172-408c-b9e7-32e580e39ff6",
    notaMapeo: "ESCO agrupa médico generalista en una competencia paraguas; conviene complementar con O*NET (29-1215) y medicina especializada (ISCO 2212).",
    fallbackOptionalUri: "http://data.europa.eu/esco/occupation/9b889f07-c39c-464d-b9d9-b2daa650f9ac",
  },
  {
    id: "C17",
    nombreCsv: "Contabilidad",
    area: "Negocios",
    tipo: "Carrera universitaria",
    escoUri: "http://data.europa.eu/esco/occupation/eda0d957-3c3c-4139-b89a-a18bc9e18897",
    notaMapeo: "Se fija URI de 'contable' (ISCO 2411); evita 'contador' (lector de medidores) y 'administrativo contable' (ISCO 3313).",
  },
  {
    id: "C25",
    nombreCsv: "Arquitectura",
    area: "Arte y diseño",
    tipo: "Carrera universitaria",
    escoUri: "http://data.europa.eu/esco/occupation/8c3f536e-ba66-4321-ba40-363dc39f129b",
    notaMapeo: "Coincidencia exacta: arquitecto/arquitecta (ISCO 2161).",
  },
  {
    id: "C27",
    nombreCsv: "Desarrollo de Software",
    area: "Tecnología",
    tipo: "Programa técnico",
    escoUri: "http://data.europa.eu/esco/occupation/f2b15a0e-e65a-438a-affb-29b9d50b77d1",
    notaMapeo: "Coincidencia exacta: desarrollador de software (ISCO 2512).",
  },
  {
    id: "C31",
    nombreCsv: "Electrónica y Automatización Industrial",
    area: "Industria",
    tipo: "Programa técnico",
    escoUri: "http://data.europa.eu/esco/occupation/5791a961-4717-4230-a245-a4082a675f04",
    notaMapeo: "Equivalente técnico: ingeniero técnico de automatización (ISCO 3119).",
  },
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} al consultar ${url}`);
  }
  return res.json();
}

function splitByType(list = []) {
  return {
    conocimientos: list
      .filter((item) => String(item.skillType ?? "").endsWith("/knowledge"))
      .map((item) => item.title)
      .filter(Boolean),
    aptitudes: list
      .filter((item) => String(item.skillType ?? "").endsWith("/skill"))
      .map((item) => item.title)
      .filter(Boolean),
  };
}

async function fetchPilotOccupation(entry) {
  const detailUrl = `${ESCO_BASE}/resource/occupation?uri=${encodeURIComponent(entry.escoUri)}&language=${LANGUAGE}`;
  const occ = await fetchJson(detailUrl);

  const essential = splitByType(occ?._links?.hasEssentialSkill);
  const optional = splitByType(occ?._links?.hasOptionalSkill);

  let conocimientosComplementarios = [];
  if (essential.conocimientos.length === 0 && entry.fallbackOptionalUri) {
    await sleep(180);
    const fb = await fetchJson(
      `${ESCO_BASE}/resource/occupation?uri=${encodeURIComponent(entry.fallbackOptionalUri)}&language=${LANGUAGE}`
    );
    conocimientosComplementarios = splitByType(fb?._links?.hasOptionalSkill).conocimientos.slice(0, 8);
  }

  const descriptionEs =
    occ?.description?.es?.literal ??
    occ?.description?.[LANGUAGE]?.literal ??
    "";

  return {
    id: entry.id,
    nombreCsv: entry.nombreCsv,
    area: entry.area,
    tipo: entry.tipo,
    escoUri: entry.escoUri,
    escoTitulo: occ?.title ?? "",
    iscoCode: occ?._links?.broaderIscoGroup?.[0]?.code ?? null,
    notaMapeo: entry.notaMapeo,
    descripcionResumen: descriptionEs.slice(0, 260),
    totalConocimientosEsenciales: essential.conocimientos.length,
    totalAptitudesEsenciales: essential.aptitudes.length,
    totalConocimientosOpcionales: optional.conocimientos.length,
    conocimientosEsenciales: essential.conocimientos.slice(0, 8),
    aptitudesEsenciales: essential.aptitudes.slice(0, 8),
    ...(conocimientosComplementarios.length > 0
      ? { conocimientosComplementariosEspecialidad: conocimientosComplementarios }
      : {}),
  };
}

async function main() {
  const results = {};
  for (const entry of PILOT_CAREERS) {
    process.stdout.write(`Consultando ESCO [${entry.id}] ${entry.nombreCsv}... `);
    const item = await fetchPilotOccupation(entry);
    results[entry.id] = item;
    console.log(
      `OK -> ${item.escoTitulo} (ISCO ${item.iscoCode ?? "n/d"}, ${item.totalConocimientosEsenciales} conoc. / ${item.totalAptitudesEsenciales} apt.${item.conocimientosComplementariosEspecialidad ? ` + ${item.conocimientosComplementariosEspecialidad.length} compl.` : ""})`
    );
    await sleep(220);
  }

  const payload = {
    metadata: {
      fuente: "Comisión Europea — ESCO (European Skills, Competences, Qualifications and Occupations)",
      urlApi: "https://ec.europa.eu/esco/api/doc/esco_api_doc.html",
      licencia: "Reutilización abierta citando fuente oficial (Comisión Europea - ESCO)",
      idioma: LANGUAGE,
      generadoEn: new Date().toISOString().slice(0, 10),
      nota: "Piloto de 6 carreras con URIs verificadas para validar calidad semántica en español antes de escalar a las 40 carreras oficiales. NO reemplaza ni modifica data/raw/manantial-carreras.csv.",
    },
    carreras: results,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`\nGuardado piloto en ${OUT_PATH}`);
}

main().catch((err) => {
  console.error("Fallo en sync-esco-pilot:", err);
  process.exit(1);
});
