# Calidad y veracidad — criterio y controles internos

## Criterio de evidencia en pantalla
- **Mostrar fuente** solo junto a cifras que puedan cambiar una decisión: costos en S/, sueldos, duración, licenciamiento, empleabilidad. Fuente corta (p. ej. "referencial MTPE").
- **No mostrar** fuentes en textos explicativos, pasos de "cómo funciona" ni tarjetas genéricas.
- El detalle completo vive en un solo lugar: "Metodología y fuentes" y la sección de estudios/FAQ.
- La confianza viene del diseño: sin registro, sin venta, datos complementarios etiquetados como referenciales, sin promesas absolutas.

## Controles internos (automáticos)
| Control | Dónde |
|---|---|
| Hash SHA-256 de `data/raw/*.csv` (datos oficiales intocables) | `tests/data-integrity.test.ts` |
| Cifras del copy (40 carreras, 10 perfiles) = filas reales | `tests/data-integrity.test.ts` |
| Capa complementaria separada, con fuentes declaradas | `tests/data-integrity.test.ts` |
| Tendencias 2030 con fuente y cifra | `tests/data-integrity.test.ts` |
| Lenguaje prescriptivo y promesas absolutas prohibidos | `scripts/ui-guard.mjs` |
| Motor determinista, la IA no inventa carreras | `src/lib/scoring-engine.ts` + tests P01–P10 |

## Registro verificable de fuentes externas (revisado 2026-12-25)

| Fuente | Dato / Uso en la app | URL primaria verificada | Estado |
|---|---|---|---|
| **INEI · Empleo Nacional (II Trim. 2026, Ago 2026)** | `69,3%` informalidad nacional, `63,7%` urbana, `94,3%` rural, `84,0%` jóvenes 14–24; tasa de actividad `78,4%` sup. no univ., `75,4%` univ., `63,7%` secundaria | https://www.inei.gob.pe/media/MenuRecursivo/boletines/empleo-nacional.pdf | Verificado en fuente primaria |
| **MINEDU · DIGESUTPA (Jul 2026)** | `246` institutos licenciados (`51` públicos y `195` privados) | https://www.gob.pe/institucion/minedu/informes-publicaciones/4718331-lista-de-237-institutos-de-educacion-superior-licenciadas-por-minedu | Verificado en fuente primaria |
| **MINEDU (Jun 2025)** | `343` IEST públicos y más de `48 000` vacantes sin pensión en `2025` | https://www.gob.pe/institucion/minedu/noticias/1194670-educacion-tecnica-con-futuro-minedu-brinda-48-000-vacantes-gratuitas-en-carreras-con-alta-empleabilidad | Verificado en fuente primaria |
| **MTPE · Mi Carrera / EDO 2025 (Oct 2025)** | Top 10 demanda técnica y universitaria (`5 226` Sistemas univ.; Top 5 técnico: Gestión `6 044`, Mecánica `5 738`, Marketing `4 296`, Contabilidad `3 541`, Sistemas `2 132`) | https://www.gob.pe/institucion/mtpe/noticias/1262584-mi-carrera-es-clave-descubre-el-ranking-top-10-de-carreras-universitarias-y-tecnicas-con-mas-demanda | Verificado en fuente primaria |
| **OCDE · *Education and Skills in Peru* (Feb 2026)** | `61%` del gasto en educación superior financiado por fuentes privadas (principalmente hogares) | https://www.oecd.org/en/publications/2026/02/education-and-skills-in-peru_ed96bd36/full-report/tertiary-education-assuring-quality-and-relevance-to-support-national-priorities_bc80fe01.html | Verificado en fuente primaria |
| **PRONABEC · *Panorama de Estudios Sociales Vol. I* (Sep 2026)** | `45.6%` tasa acumulada de migración regional en Beca 18 (`2012–2025`) | https://www.pronabec.gob.pe/wp-content/uploads/2026/09/Panorama-de-Estudios-Sociales-del-Pronabec-Volumen-01-2025.pdf | Verificado en fuente primaria |
| **INEI (`Lib1743`) / CEPLAN (*Perú 2050*)** | Cruce demográfico 60+ vs `<15` hacia `2040–2045` y `24,1%` de población 60+ al `2050` | https://www.inei.gob.pe/media/MenuRecursivo/publicaciones_digitales/Est/Lib1743/Libro.pdf · https://geo.ceplan.gob.pe/uploads/2020_CEPLAN-Peru_2050_tendencias_nacionales.pdf | Verificado en fuente primaria |
| **Banco Mundial · *The Fast Track to New Skills* (2021)** | `57%` graduación programas cortos vs `46%` pregrado en ALC | https://www.worldbank.org/en/news/press-release/2021/09/28/short-cycle-programs-latin-america | Verificado en fuente primaria |
| **WEF · *Future of Jobs Report 2025*** | Contexto global (`39%` cambio de habilidades, `+78M` netos; no predicción Perú) | https://www.weforum.org/publications/the-future-of-jobs-report-2025/ | Verificado en fuente primaria — alcance global |
| **Capa de estimaciones del equipo** | `SALARY_REF_PERU` (`src/lib/career-ui-meta.ts`), `RELOCATION_MONTHLY_REF = 1260` (`src/lib/family-budget.ts`) y supuesto privado `50%` del tope cuando se desactiva pública | https://micarrera.trabajo.gob.pe/ (contraste oficial MTPE) · https://www.pronabec.gob.pe/beca-18/ | Estimación referencial del equipo — contrastar en Mi Carrera (MTPE) / PRONABEC / institución |
| **Política de modelos IA (`src/lib/gemini-model-policy.ts`)** | `gemini-3.5-flash-lite` y `gemini-3.1-flash-lite` activos y oficiales en Google AI Studio | https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite · https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-lite · https://ai.google.dev/gemini-api/docs/deprecations | Verificado en documentación oficial (2026-12-25) |

## Control manual (trimestral)
- Última verificación de cifras primarias: **2026-12-25**.
- Última auditoría de enlaces externos curados (`career-resources.ts`, `family-guide-data.ts`, `curiosity-topics.json`): **2026-12-28** (`29/36` directos `200 OK`; corregido `grow.google/intl/es-419/` [404] → `https://crece.withgoogle.com/` [200 OK] y `minedu.gob.pe/superiorpedagogica/escuelas-licenciadas/` → `https://www.minedu.gob.pe/superiorpedagogica/instituciones/` [200 OK]; `micarrera.trabajo.gob.pe`, `empleosperu.gob.pe` y `spij.minjus.gob.pe` confirmados como dominios oficiales vigentes en Perú).
- Citas retiradas en revisión previa por falta de respaldo primario verificable en abierto: `Reporte N.º 004 (2024)` / promedios `S/ 2,052`, `S/ 2,134`, `S/ 2,109`; atribución de `~2.4%` específicamente a Beca 18; `30%` global atribuido a UNESCO (2020/2022).
- Próxima revisión: **2027-03-25**. Registrar cambios aquí con fecha y responsable.
- Si se actualiza un CSV oficial a propósito, actualizar el hash en `tests/data-integrity.test.ts` y anotarlo aquí.
