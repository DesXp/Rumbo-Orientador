#!/usr/bin/env node
/**
 * Extracción offline de perfiles de actividad reales (jerarquía ESCO S1–S8)
 * para las 40 carreras oficiales (C01–C40) desde la API pública de ESCO.
 *
 * - NO requiere API key ni registro.
 * - NO modifica data/raw/*.csv ni src/lib/scoring-engine.ts.
 * - Reutiliza las 40 URIs verificadas de scripts/sync-esco-40.mjs.
 * - Cachea cada habilidad ESCO en memoria para evitar consultas duplicadas.
 * - Registra conteos brutos S1–S8 y títulos reales en español por eje Rumbo
 *   para auditar cualquier conexión secundaria antes de mostrarla en la UI.
 *
 * Uso: node scripts/sync-esco-actividades.mjs
 */

import fs from "node:fs";
import path from "node:path";

const ESCO_BASE = "https://ec.europa.eu/esco/api";
const LANGUAGE = "es";
const OUT_PATH = path.resolve(process.cwd(), "data/processed/esco-actividades.json");

const ESCO_MAP = [
  ["C01", "a6a0b60f-08da-4faa-bf54-942987efb471"],
  ["C02", "258e46f9-0075-4a2e-adae-1ff0477e0f30"],
  ["C03", "d0aa0792-4345-474b-9365-686cf4869d2e"],
  ["C04", "0464b062-cea6-4164-b10d-956c61956ae7"],
  ["C05", "4d34a9ee-2653-4da0-bef7-f59294577224"],
  ["C06", "53d2052f-edc0-4f44-8be1-164526412bfe"],
  ["C07", "2a914d26-42aa-46b5-acf3-097d51ba4617"],
  ["C08", "579254cf-6d69-4889-9000-9c79dc568644"],
  ["C09", "ac1fc6a9-70d2-475c-8fa0-82ef83830968"],
  ["C10", "5fd69ee2-2042-4280-85e1-8f1462886987"],
  ["C11", "71f09c8b-a172-408c-b9e7-32e580e39ff6", "9b889f07-c39c-464d-b9d9-b2daa650f9ac"],
  ["C12", "5ee264b2-9bc5-40f6-9db3-c87143af6b2d", "18e14e61-495b-44cc-a7c6-df4c625934ba"],
  ["C13", "52ded7d7-11df-42e3-b90a-d7f4b70fb4b9"],
  ["C14", "e52b5707-7097-4dbc-ac61-054e917da241"],
  ["C15", "8a53f8d3-d995-4c7b-a70d-d79f76bdcb3f"],
  ["C16", "544cd9cf-e2ee-4ac0-8a02-7147af6b97d7"],
  ["C17", "eda0d957-3c3c-4139-b89a-a18bc9e18897"],
  ["C18", "99492920-e5a5-4dba-9e5a-93193147198c"],
  ["C19", "4791e217-d607-40d5-9f84-df1d0a071cbc"],
  ["C20", "b87a7a27-ee74-4e5e-b274-84a3cab27bf4"],
  ["C21", "974d4eab-fbee-4c52-b16e-73bdd8c25b53"],
  ["C22", "a47f82d3-4cf7-4abf-bb36-2c8cbad28234"],
  ["C23", "5efb2c08-ba3a-4659-a2e4-1883f54e77b6"],
  ["C24", "4b05bef2-ded4-4b09-ab94-f4c6a555a775"],
  ["C25", "8c3f536e-ba66-4321-ba40-363dc39f129b"],
  ["C26", "69bcbb0a-8d80-4ecd-b0a4-9adea2a40de2"],
  ["C27", "f2b15a0e-e65a-438a-affb-29b9d50b77d1"],
  ["C28", "81480b40-a318-47f3-9b2c-56b69ed67d95"],
  ["C29", "aaeec9a7-dc57-4485-890c-86b3eef735f9"],
  ["C30", "c40a2919-48a9-40ea-b506-1f34f693496d"],
  ["C31", "5791a961-4717-4230-a245-a4082a675f04"],
  ["C32", "4ad4024e-d1d3-4dea-b6d1-2c7948111dce"],
  ["C33", "5df63943-f1bc-4438-90f1-92768a7a23c8"],
  ["C34", "87d0795a-d41f-47ee-979f-0ab7d73836e7"],
  ["C35", "1009be17-7efd-45f1-a033-566bf179c588"],
  ["C36", "6c999fc7-c6b7-4ef3-a4b9-af124a1783a2"],
  ["C37", "c3aae59e-1441-4b3e-bdd1-6da50dc7cf42"],
  ["C38", "51cd3a7a-eae6-4dc6-9f24-179d7ec6d230"],
  ["C39", "356227b9-2263-4dbd-81e9-7dfc6d3f3af7"],
  ["C40", "53cdd34e-22f2-41bd-b3c7-de22bf9bbcae"],
];

// Mapeo conservador y trazable de subcódigos ESCO S1–S8 a los 5 ejes de Rumbo.
// Excluye subcódigos ruidosos/transversales detectados en la auditoría C01–C40:
// S3.3 (normativa/EPP), S2.8 (inspección/KPIs), S5.6 (CAD/ofimática),
// S1.13 (redacción técnica/contable), S1.2 (actuar como enlace), S1.4/S1.8/S1.9/S1.15.
const EDU_SOCIAL_IDS = new Set(["C23", "C24"]);
const HEALTH_IDS = new Set(["C11", "C12", "C13", "C14", "C15", "C34"]);

function mapEscoCodeToDomain(rawCode, careerId = "") {
  const code = String(rawCode ?? "").trim().toUpperCase();
  if (!code) return null;

  // Regla específica de 3er nivel: analizar operaciones empresariales -> gestión
  if (code === "S2.7.4") return "gestion";

  const parts = code.split(".");
  const l1 = parts[0];
  const l2 = parts.length >= 2 ? `${parts[0]}.${parts[1]}` : code;

  // Exclusiones auditadas para evitar falsos positivos
  if (["S3.3", "S2.8", "S5.6", "S1.13", "S1.2"].includes(l2)) return null;
  if (EDU_SOCIAL_IDS.has(careerId) && l2 === "S4.8") return null;
  if (HEALTH_IDS.has(careerId) && (l2 === "S6.1" || l2 === "S6.3")) return null;

  // S1: comunicación, colaboración y creatividad
  if (l2 === "S1.3" || l2 === "S1.5" || l2 === "S1.7") return "personas";
  if (l2 === "S1.1" || l2 === "S1.6") return "gestion";
  if (l2 === "S1.11" || l2 === "S1.12" || l2 === "S1.14") return "diseno";
  if (l1 === "S1") return null;

  // S2: competencias en materia de información
  if (l2 === "S2.5") return "equipos"; // medir propiedades físicas
  if (l2 === "S2.6") return "gestion"; // calcular y estimar
  if (l2 === "S2.7") return "codigo"; // analizar y evaluar información y datos
  if (l1 === "S2") return null; // S2.1 investigación general, S2.2-S2.4 documentación

  // S3: prestar asistencia y cuidados
  if (l2 === "S3.5") return "diseno"; // preparar y servir alimentos y bebidas (Gastronomía)
  if (l1 === "S3") return "personas";

  // S4: competencias de gestión
  if (l1 === "S4") return "gestion";

  // S5: trabajar con ordenadores
  if (l2 === "S5.7") return "equipos"; // control digital de maquinaria
  if (l1 === "S5") return "codigo";

  // S6: manipular y mover / S7: construir / S8: maquinaria y equipo especializado
  if (l1 === "S6" || l1 === "S7" || l1 === "S8") return "equipos";

  return null;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const skillCache = new Map();

async function fetchJson(url, attempt = 1) {
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(12000),
  });
  if ((res.status >= 500 || res.status === 429) && attempt < 3) {
    await sleep(450 * attempt);
    return fetchJson(url, attempt + 1);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status} en ${url}`);
  return res.json();
}

async function fetchOcc(uuid) {
  const uri = `http://data.europa.eu/esco/occupation/${uuid}`;
  const occ = await fetchJson(
    `${ESCO_BASE}/resource/occupation?uri=${encodeURIComponent(uri)}&language=${LANGUAGE}`
  );
  return { uri, occ };
}

async function fetchSkillCodes(skillHref, skillUri) {
  const key = skillUri || skillHref;
  if (skillCache.has(key)) return skillCache.get(key);

  const url =
    skillHref ||
    `${ESCO_BASE}/resource/skill?uri=${encodeURIComponent(skillUri)}&language=${LANGUAGE}`;
  const d = await fetchJson(url);
  const concepts = d?._links?.broaderHierarchyConcept ?? [];
  const codes = concepts
    .map((c) => ({ code: String(c.code ?? ""), title: String(c.title ?? "") }))
    .filter((c) => c.code);
  skillCache.set(key, codes);
  return codes;
}

async function fetchInBatches(items, size, fn) {
  const out = [];
  for (let i = 0; i < items.length; i += size) {
    const chunk = items.slice(i, i + size);
    const res = await Promise.all(chunk.map(fn));
    out.push(...res);
    if (i + size < items.length) await sleep(60);
  }
  return out;
}

function topSorted(obj) {
  return Object.fromEntries(
    Object.entries(obj).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  );
}

async function main() {
  const carreras = {};
  const failed = [];

  for (const [id, uuid, fallbackUuid] of ESCO_MAP) {
    try {
      const { uri, occ } = await fetchOcc(uuid);
      const isSkill = (x) => String(x.skillType ?? "").endsWith("/skill");
      let pool = (occ?._links?.hasEssentialSkill ?? []).filter(isSkill);
      let origen = "esencial";

      if (pool.length < 5) {
        const opt = (occ?._links?.hasOptionalSkill ?? []).filter(isSkill).slice(0, 12);
        if (opt.length > 0) {
          pool = [...pool, ...opt];
          origen = pool.length === opt.length ? "opcional" : "esencial+opcional";
        }
      }

      if (pool.length === 0 && fallbackUuid) {
        const fb = await fetchOcc(fallbackUuid);
        pool = (fb.occ?._links?.hasEssentialSkill ?? []).filter(isSkill);
        origen = "especialidad_complementaria";
      }

      // Resolver jerarquía ESCO S1–S8 para cada habilidad (cacheado)
      const resolved = await fetchInBatches(pool, 6, async (s) => {
        try {
          const codes = await fetchSkillCodes(s.href, s.uri);
          return { title: String(s.title ?? ""), codes };
        } catch {
          return { title: String(s.title ?? ""), codes: [] };
        }
      });

      const rawL1 = {};
      const rawL2 = {};
      const domainCounts = {};
      const examples = {};
      let mappedSkillTotal = 0;

      for (const skill of resolved) {
        const matchedDomains = new Set();
        const seenL1 = new Set();
        const seenL2 = new Set();

        for (const { code } of skill.codes) {
          const parts = code.split(".");
          const l1 = parts[0];
          const l2 = parts.length >= 2 ? `${parts[0]}.${parts[1]}` : code;
          if (/^S[1-8]$/.test(l1) && !seenL1.has(l1)) {
            rawL1[l1] = (rawL1[l1] ?? 0) + 1;
            seenL1.add(l1);
          }
          if (/^S[1-8]\.\d+/.test(l2) && !seenL2.has(l2)) {
            rawL2[l2] = (rawL2[l2] ?? 0) + 1;
            seenL2.add(l2);
          }
          const dom = mapEscoCodeToDomain(code, id);
          if (dom) matchedDomains.add(dom);
        }

        if (matchedDomains.size > 0) mappedSkillTotal += 1;
        for (const dom of matchedDomains) {
          domainCounts[dom] = (domainCounts[dom] ?? 0) + 1;
          examples[dom] = examples[dom] ?? [];
          if (examples[dom].length < 4 && !examples[dom].includes(skill.title)) {
            examples[dom].push(skill.title);
          }
        }
      }

      const pctByDomain = {};
      for (const [dom, cnt] of Object.entries(domainCounts)) {
        pctByDomain[dom] = mappedSkillTotal > 0 ? Math.round((cnt / mappedSkillTotal) * 100) : 0;
      }

      carreras[id] = {
        escoUri: uri,
        escoTitulo: occ?.title ?? "",
        origen,
        totalHabilidadesAnalizadas: resolved.length,
        totalHabilidadesClasificadas: mappedSkillTotal,
        conteoEscoNivel1: topSorted(rawL1),
        conteoEscoNivel2: topSorted(rawL2),
        ejesConteo: topSorted(domainCounts),
        ejesPorcentaje: topSorted(pctByDomain),
        ejemplosPorEje: examples,
      };

      const summary = Object.entries(topSorted(domainCounts))
        .map(([k, v]) => `${k}:${v}(${pctByDomain[k]}%)`)
        .join(", ");
      console.log(`${id} (${resolved.length} hab, ${origen}) -> ${summary || "sin clasificar"}`);
    } catch (err) {
      failed.push(`${id}: ${err.message}`);
      console.error(`ERR ${id}: ${err.message}`);
    }
    await sleep(100);
  }

  const payload = {
    metadata: {
      fuente: "Comisión Europea — ESCO (jerarquía de habilidades S1–S8)",
      urlApi: "https://ec.europa.eu/esco/api/doc/esco_api_doc.html",
      licencia: "Reutilización abierta citando fuente oficial (Comisión Europea - ESCO)",
      idioma: LANGUAGE,
      generadoEn: new Date().toISOString().slice(0, 10),
      habilidadesUnicasConsultadas: skillCache.size,
      nota: "Capa complementaria offline de afinidades de actividad desde ESCO S1–S8 para C01–C40. NO modifica data/raw/manantial-carreras.csv ni el motor de scoring.",
    },
    carreras,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`\nOK: ${Object.keys(carreras).length}/40 carreras guardadas en ${OUT_PATH}`);
  console.log(`Habilidades únicas cacheadas: ${skillCache.size}`);
  if (failed.length > 0) console.error("FALLOS:", failed);
}

main().catch((err) => {
  console.error("Fallo en sync-esco-actividades:", err);
  process.exit(1);
});
