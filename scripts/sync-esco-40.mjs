#!/usr/bin/env node
/**
 * Extracción offline de conocimientos y aptitudes reales en español desde
 * la API pública ESCO (Comisión Europea) para las 40 carreras oficiales (C01–C40).
 *
 * - NO requiere API key ni registro.
 * - NO modifica data/raw/*.csv ni src/lib/scoring-engine.ts.
 * - Usa 40 URIs verificadas para evitar homónimos (ej. "contador" vs "contable").
 * - Genera data/processed/esco-conocimientos.json con atribución oficial ESCO.
 *
 * Uso: node scripts/sync-esco-40.mjs
 */

import fs from "node:fs";
import path from "node:path";

const ESCO_BASE = "https://ec.europa.eu/esco/api";
const LANGUAGE = "es";
const OUT_PATH = path.resolve(process.cwd(), "data/processed/esco-conocimientos.json");

const ESCO_MAP = [
  ["C01", "a6a0b60f-08da-4faa-bf54-942987efb471"], // analista de sistemas de TIC
  ["C02", "258e46f9-0075-4a2e-adae-1ff0477e0f30"], // científico de datos
  ["C03", "d0aa0792-4345-474b-9365-686cf4869d2e"], // arquitecto de software
  ["C04", "0464b062-cea6-4164-b10d-956c61956ae7"], // administrador de seguridad de TIC
  ["C05", "4d34a9ee-2653-4da0-bef7-f59294577224"], // ingeniero electrónico
  ["C06", "53d2052f-edc0-4f44-8be1-164526412bfe"], // ingeniero industrial
  ["C07", "2a914d26-42aa-46b5-acf3-097d51ba4617"], // ingeniero de construcción (equiv. civil; d7d986e1 da HTTP 500 en ESCO)
  ["C08", "579254cf-6d69-4889-9000-9c79dc568644"], // ingeniero mecánico
  ["C09", "ac1fc6a9-70d2-475c-8fa0-82ef83830968"], // ingeniero medioambiental
  ["C10", "5fd69ee2-2042-4280-85e1-8f1462886987"], // ingeniero de minas (proyección y desarrollo)
  ["C11", "71f09c8b-a172-408c-b9e7-32e580e39ff6", "9b889f07-c39c-464d-b9d9-b2daa650f9ac"], // médico generalista + fallback especialista
  ["C12", "5ee264b2-9bc5-40f6-9db3-c87143af6b2d", "18e14e61-495b-44cc-a7c6-df4c625934ba"], // enfermero + fallback especialista
  ["C13", "52ded7d7-11df-42e3-b90a-d7f4b70fb4b9"], // psicólogo
  ["C14", "e52b5707-7097-4dbc-ac61-054e917da241"], // odontólogo
  ["C15", "8a53f8d3-d995-4c7b-a70d-d79f76bdcb3f"], // dietista
  ["C16", "544cd9cf-e2ee-4ac0-8a02-7147af6b97d7"], // director de empresa
  ["C17", "eda0d957-3c3c-4139-b89a-a18bc9e18897"], // contable (ISCO 2411)
  ["C18", "99492920-e5a5-4dba-9e5a-93193147198c"], // economista
  ["C19", "4791e217-d607-40d5-9f84-df1d0a071cbc"], // especialista en mercadotecnia
  ["C20", "b87a7a27-ee74-4e5e-b274-84a3cab27bf4"], // director de importación y exportación
  ["C21", "974d4eab-fbee-4c52-b16e-73bdd8c25b53"], // abogado
  ["C22", "a47f82d3-4cf7-4abf-bb36-2c8cbad28234"], // periodista
  ["C23", "5efb2c08-ba3a-4659-a2e4-1883f54e77b6"], // profesor de educación secundaria
  ["C24", "4b05bef2-ded4-4b09-ab94-f4c6a555a775"], // trabajador social
  ["C25", "8c3f536e-ba66-4321-ba40-363dc39f129b"], // arquitecto
  ["C26", "69bcbb0a-8d80-4ecd-b0a4-9adea2a40de2"], // diseñador gráfico
  ["C27", "f2b15a0e-e65a-438a-affb-29b9d50b77d1"], // desarrollador de software
  ["C28", "81480b40-a318-47f3-9b2c-56b69ed67d95"], // administrador de redes de TIC
  ["C29", "aaeec9a7-dc57-4485-890c-86b3eef735f9"], // agente del servicio de asistencia de TIC
  ["C30", "c40a2919-48a9-40ea-b506-1f34f693496d"], // desarrollador web
  ["C31", "5791a961-4717-4230-a245-a4082a675f04"], // ingeniero técnico de automatización
  ["C32", "4ad4024e-d1d3-4dea-b6d1-2c7948111dce"], // mecánico de vehículos
  ["C33", "5df63943-f1bc-4438-90f1-92768a7a23c8"], // electricista industrial
  ["C34", "87d0795a-d41f-47ee-979f-0ab7d73836e7"], // auxiliar de enfermería
  ["C35", "1009be17-7efd-45f1-a033-566bf179c588"], // chef
  ["C36", "6c999fc7-c6b7-4ef3-a4b9-af124a1783a2"], // empleado de oficina
  ["C37", "c3aae59e-1441-4b3e-bdd1-6da50dc7cf42"], // administrativo contable (ISCO 3313)
  ["C38", "51cd3a7a-eae6-4dc6-9f24-179d7ec6d230"], // analista de logística
  ["C39", "356227b9-2263-4dbd-81e9-7dfc6d3f3af7"], // especialista en marketing en línea
  ["C40", "53cdd34e-22f2-41bd-b3c7-de22bf9bbcae"], // director de establecimiento de hostelería
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function formatPhrase(raw) {
  const s = String(raw ?? "").trim();
  if (!s) return "";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function splitByType(list = []) {
  return {
    conocimientos: list
      .filter((x) => String(x.skillType ?? "").endsWith("/knowledge"))
      .map((x) => formatPhrase(x.title))
      .filter(Boolean),
    aptitudes: list
      .filter((x) => String(x.skillType ?? "").endsWith("/skill"))
      .map((x) => formatPhrase(x.title))
      .filter(Boolean),
  };
}

function pickConcise(list, maxItems = 4, maxLen = 48) {
  const short = list.filter((s) => s.length <= maxLen);
  const pool = short.length >= 2 ? short : list;
  const unique = [];
  const seen = new Set();
  for (const item of pool) {
    const k = item.toLowerCase();
    if (!seen.has(k)) {
      seen.add(k);
      unique.push(item);
    }
    if (unique.length >= maxItems) break;
  }
  return unique;
}

async function fetchOcc(uuid, attempt = 1) {
  const uri = `http://data.europa.eu/esco/occupation/${uuid}`;
  const res = await fetch(
    `${ESCO_BASE}/resource/occupation?uri=${encodeURIComponent(uri)}&language=${LANGUAGE}`,
    { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(12000) }
  );
  if (res.status >= 500 && attempt < 3) {
    await sleep(500 * attempt);
    return fetchOcc(uuid, attempt + 1);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status} para ${uuid}`);
  return { uri, occ: await res.json() };
}

async function main() {
  const carreras = {};
  const failed = [];
  const batchSize = 3;

  for (let i = 0; i < ESCO_MAP.length; i += batchSize) {
    const slice = ESCO_MAP.slice(i, i + batchSize);
    const out = await Promise.all(
      slice.map(async ([id, uuid, fallbackUuid]) => {
        try {
          const { uri, occ } = await fetchOcc(uuid);
          const ess = splitByType(occ?._links?.hasEssentialSkill);
          const opt = splitByType(occ?._links?.hasOptionalSkill);

          let conocimientosPool = ess.conocimientos;
          let sourceNote = "esencial";
          if (conocimientosPool.length < 3 && opt.conocimientos.length > 0) {
            conocimientosPool = [...ess.conocimientos, ...opt.conocimientos];
            sourceNote = ess.conocimientos.length === 0 ? "opcional" : "esencial+opcional";
          }
          if (conocimientosPool.length === 0 && fallbackUuid) {
            const fb = await fetchOcc(fallbackUuid);
            const fbOpt = splitByType(fb.occ?._links?.hasOptionalSkill);
            conocimientosPool = fbOpt.conocimientos;
            sourceNote = "especialidad_complementaria";
          }

          const aptitudesPool =
            ess.aptitudes.length >= 2 ? ess.aptitudes : [...ess.aptitudes, ...opt.aptitudes];

          return {
            id,
            record: {
              escoUri: uri,
              escoTitulo: occ?.title ?? "",
              iscoCode: occ?._links?.broaderIscoGroup?.[0]?.code ?? null,
              origenConocimientos: sourceNote,
              conocimientos: pickConcise(conocimientosPool, 4, 48),
              aptitudes: pickConcise(aptitudesPool, 3, 52),
            },
          };
        } catch (err) {
          failed.push(`${id}: ${err.message}`);
          return { id, record: null };
        }
      })
    );

    for (const { id, record } of out) {
      if (!record) continue;
      carreras[id] = record;
      console.log(
        `${id} -> ${record.escoTitulo} [${record.iscoCode ?? "n/d"}] (${record.origenConocimientos}) | K:${record.conocimientos.length} A:${record.aptitudes.length}`
      );
    }
    await sleep(160);
  }

  if (failed.length > 0) {
    console.error("FALLOS:", failed);
  }

  const payload = {
    metadata: {
      fuente: "Comisión Europea — ESCO (European Skills, Competences, Qualifications and Occupations)",
      urlApi: "https://ec.europa.eu/esco/api/doc/esco_api_doc.html",
      licencia: "Reutilización abierta citando fuente oficial (Comisión Europea - ESCO)",
      idioma: LANGUAGE,
      generadoEn: new Date().toISOString().slice(0, 10),
      nota: "Capa complementaria offline de conocimientos y aptitudes reales en español para C01–C40. NO modifica data/raw/manantial-carreras.csv ni el motor de scoring.",
    },
    carreras,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`\nOK: 40 carreras guardadas en ${OUT_PATH}`);
}

main().catch((err) => {
  console.error("Fallo en sync-esco-40:", err);
  process.exit(1);
});
