# Estrategia de Valor Real: ESCO/O\*NET, Rutas Accesibles y Beneficios Estudiantiles

> **Estado:** Documento vivo de producto y arquitectura de datos (SSOT complementario)  
> **Documentos hermanos:** [evidencia-investigacion.md](evidencia-investigacion.md) · [UI-REQUIREMENTS.md](UI-REQUIREMENTS.md) · [SPEC.md](SPEC.md) · [DESIGN.md](../DESIGN.md)  
> **Regla innegociable:** Ninguna API ni fuente externa modifica `data/raw/manantial-carreras.csv` ni reemplaza montos, licenciamiento o demanda del Perú (MTPE *Mi Carrera*, MINEDU, SUNEDU, PRONABEC, INEI).

---

## 1. Tesis Central: Por Qué Esto Es el Mayor Diferenciador de Rumbo

Los tests vocacionales tradicionales en Perú se limitan a devolver nombres de carreras junto a materias escolares genéricas (*Arte y Cultura*, *Matemática*) o montos que sesgan antes de explorar. **El verdadero valor de Rumbo no está solo en el cuestionario, sino en cómo muestra la información sin estereotipos, con rigor internacional adaptado a Perú y revelando oportunidades reales que la mayoría descubre demasiado tarde.**

Un estudiante de 15–17 años (o una familia sin educación superior previa) suele desconocer:
1. Qué **conocimientos técnicos reales, aptitudes y entornos** implica una carrera más allá del estereotipo de un puesto único.
2. Qué **rutas reales y accesibles** existen cuando el presupuesto familiar es ajustado (por ejemplo, empezar en un **instituto público licenciado** sin pensión mensual).
3. Qué **beneficios, licencias, descuentos, becas e intercambios** se activan por el simple hecho de ser estudiante — ventajas que muchos recién conocen al terminar la carrera.

---

## 2. Rutas Accesibles y "Lo Que Nadie Te Avisa Siendo Estudiante" (Contexto Perú)

> **Regla de honestidad:** Todo beneficio, beca o descuento depende de convocatorias, elegibilidad, licenciamiento o convenios vigentes. Rumbo **informa y enlaza a fuentes oficiales**, nunca promete acceso automático.

### A. La ruta realista de menor barrera económica: Instituto Público Licenciado (IEST)
* Cuando el presupuesto es muy ajustado y el ingreso a universidad pública resulta competitivo o inviable en el corto plazo, un **IEST público licenciado por MINEDU** permite:
  * Estudiar **sin pensión mensual** (considerando examen de admisión, matrícula y materiales/uniforme según carrera).
  * Acceder igualmente a **beneficios y descuentos de estudiante** (transporte, software educativo o capacitación según requisitos del emisor).
  * **Sumar experiencia práctica temprana** en 3 años e ingresar al mercado laboral antes.
  * **Mantener abierta la convalidación** hacia una carrera universitaria posterior *(verificando siempre licenciamiento vigente y convenio escrito entre instituciones)*.

### B. Beneficios, licencias y apoyos por etapa educativa

| Etapa | Qué suele desconocerse | Ejemplos concretos para curar con enlaces oficiales |
| :--- | :--- | :--- |
| **Colegio (4.º–5.º sec.)** | Preparación y prueba vocacional sin pagar | Cursos abiertos (`freeCodeCamp`, `Khan Academy`, `PerúEduca`, `Capacítate para el Empleo`, `Empleos Perú`), simuladores (`Tinkercad`, `Blender`), ferias (`CONCYTEC`, `PRONABEC`). |
| **Inicio y cursado (Pregrado / Técnico)** | Beneficios digitales por correo institucional (`.edu.pe`) y carné | `GitHub Student Developer Pack` (tecnología), `Autodesk Education` (AutoCAD/Revit/Fusion en Arquitectura e Ingeniería), `Figma Education`, `Canva Education`, `JetBrains`, `Microsoft 365 / Notion Education`, créditos educativos en nube (Azure/GCP). |
| **Descuentos y bienestar local (Perú)** | Derechos y alivios del día a día estudiantil | Medio pasaje universitario/técnico (carné vigente en transporte público), bibliotecas digitales y laboratorios, talleres y bolsas de trabajo internas. |
| **Becas y financiamiento (Perú)** | Más allá de Beca 18 | `Beca 18` (integral, PRONABEC), `Beca Permanencia`, `Beca Continuidad`, `Crédito Talento` y **becas internas de cada universidad/instituto** (tercio/quinto superior, situación socioeconómica, deporte o talento). |
| **Avance y egreso (Intercambio y posgrado)** | Proyección internacional y especialización financiada | Movilidad e intercambio (`Alianza del Pacífico`, `Erasmus+`, convenios institucionales) y becas de posgrado (`Beca Generación del Bicentenario` — PRONABEC, `Fulbright`, `Chevening`, `DAAD`). |

*(Nota: En los Bloques 2 y 3 se auditarán y verificarán por HTTP 200 las URLs exactas antes de publicarlas en la interfaz.)*

---

## 3. Arquitectura de Datos ESCO + O\*NET (Offline, Sin Riesgo en Producción)

### A. Fuentes internacionales y acceso real verificado

| Fuente | Acceso oficial | Costo / Key | Idioma y valor principal |
| :--- | :--- | :--- | :--- |
| **ESCO** *(Comisión Europea, vinculada a **ISCO-08**)* | **API REST:** `https://ec.europa.eu/esco/api/doc/esco_api_doc.html` · **Descarga masiva:** `https://ec.europa.eu/esco/portal/download` | **Gratis, sin API key ni registro** (reutilización abierta citando fuente). | **Español nativo (`language=es`)**. Separa explícitamente `skill` vs. `knowledge` específicos (ej. *Arquitectura* → normativa de construcción, relación entre edificios/personas/ambiente, proyecto arquitectónico). |
| **O\*NET Web Services v2 / Bulk** *(U.S. Dept. of Labor)* | **API REST:** `https://services.onetcenter.org/` · **Descarga masiva:** `https://www.onetcenter.org/database.html` | Descarga masiva **gratis sin API key**; API v2 requiere registro gratuito (opcional). | Inglés. Puntajes cuantitativos de *Knowledge*, *Skills*, *Abilities*, *Work Activities*, *Work Context* y *Hot Technologies* (herramientas y software más pedidos). |

### B. Por qué **NO** consultar APIs externas en vivo desde la app
1. Para solo **40 carreras**, un script offline en `scripts/` evita latencia, caídas de terceros y límites de tasa durante el uso escolar.
2. Evita mostrar terminología europea/estadounidense sin curación o mezclar regulaciones/salarios ajenos al Perú.
3. Permite guardar **trazabilidad verificable** (URI/código ESCO + código ISCO-08 / O\*NET-SOC) en capa separada (`data/processed/`), manteniendo intactos `data/raw/*.csv`.

### C. Regla de traducción "Down-to-Earth" para Perú
* **Sí adoptar:** estructura taxonómica (**Actividades**, **Conocimientos técnicos**, **Aptitudes clave**, **Entorno**), herramientas digitales base y distinción `knowledge` vs. `skill`.
* **Sí adaptar:** lenguaje simple para un estudiante de 15–17 años (ej. traducir títulos largos burocráticos a frases de 2–4 palabras separadas por comas).
* **Nunca mezclar:** salarios en USD/EUR, tasas de crecimiento del BLS ni requisitos de licencias extranjeras. En Perú, montos, licenciamiento y demanda salen exclusivamente de `manantial-carreras.csv`, MTPE *Mi Carrera*, MINEDU, SUNEDU, PRONABEC e INEI.

---

## 4. Estrategia Visual y Editorial en las Tarjetas (Galería)

Para que las tarjetas no cansen la vista ni parezcan un bloque de negritas ni se queden en materias escolares genéricas (*Arte y Cultura, Matemática*):

1. **Nivel 1 — Único foco en negrita:** Nombre de la carrera.
2. **Nivel 2 — Entorno sutil (1 línea gris):** `Dominio de actividad · Entorno real` (+ badge discreto **`Convalidable*`** en técnicas de 3 años).
3. **Nivel 3 — Actividades centrales (máx. 2 líneas, texto normal):** `diaReal` en verbos concretos.
4. **Nivel 4 — Dos micro-líneas separadas por comas (sin saturar de pills):**
   * `Conocimientos:` *2–3 conocimientos técnicos reales curados desde ESCO/O\*NET (no solo cursos escolares).*
   * `Aptitudes:` *2 aptitudes humanas clave.*
   * *(Los cursos escolares del colegio MINEDU pasan a `Vista rápida` / `Ficha completa` como puente con 4.º–5.º de secundaria.)*
5. **Divulgación progresiva de soles y apoyos:**
   * `Galería` arranca con **montos ocultos por defecto** (`Mostrar montos (S/)` en 1 clic, auto-revelado al ordenar por pensión/ingreso).
   * Los beneficios estudiantiles (`.edu.pe`, software gratis, becas internas, medio pasaje, intercambio y posgrado) y las especialidades completas viven en `Vista rápida`, `/carreras/[id]` y en un bloque claro dentro del **Inicio (`/`)**.

---

## 5. Plan de Ejecución en 3 Bloques

* **Bloque 1 — Piloto ESCO (`language=es`, sin API key) + Escala a 40 carreras:**
  * [x] Probar conectividad real contra `https://ec.europa.eu/esco/api/` en español (`HTTP 200`, `skill` vs. `knowledge` verificados).
  * [ ] Crear `scripts/sync-esco-pilot.mjs` y generar `data/processed/esco-pilot.json` con **6 carreras representativas** de distintos sectores.
  * [ ] Revisar calidad y tono en español antes de mapear las **40 carreras** y reemplazar en `CatalogCareerCard` el texto genérico escolar por conocimientos curados separados por **comas**.
  * *(Opcional)* Descargar CSV/JSON masivo de O\*NET para añadir *Hot Technologies* / software en demanda sin necesidad de registrar API key.
* **Bloque 2 — Capa "Beneficios de ser estudiante, becas y apoyos (Perú)":**
  * [x] **Decisión de precisión (`2026-12-31`):** se retiró la asignación genérica de software por *área amplia* (evitaba mostrar *Autodesk* en *Marketing Digital* o *Diseño Gráfico*). De momento las cartas, `Vista rápida`, `Beneficios estudiante` y WhatsApp muestran únicamente el beneficio transversal confirmado (**`Medio pasaje` / `Medio pasaje IEST`, Ley N.º 26271**).
  * [ ] **Pendiente — Curación 1 a 1 por carrera (`C01`–`C40`):** asignar cada licencia/beneficio solo a las carreras exactas donde sí aplica. URLs verificadas `HTTP 200` listas para reutilizar: `https://education.github.com/pack`, `https://www.jetbrains.com/academy/student-pack/`, `https://azure.microsoft.com/es-es/free/students/`, `https://www.autodesk.com/education/edu-software/overview`, `https://www.figma.com/education/`, `https://www.notion.com/product/notion-for-education`, `https://cloud.google.com/edu/students`.
  * [x] Pestaña **`Becas y posgrado`** activa con 8 programas verificados `HTTP 200` (`Beca 18`, `Beca Permanencia`, `Crédito Talento`, `Alianza del Pacífico`, `Erasmus+`, `Beca Generación del Bicentenario`, `Fulbright Perú`, `Chevening`) y aviso de becas internas.
  * *Enlaces descartados en auditoría `2026-12-31`:* `pronabec.gob.pe/beca-continuidad/` (`404`), `daad.pe` (error de red), `canva.com/education/` y `microsoft.com/.../office` (`403` antibot).
* **Bloque 3 — Bloque de valor práctico en Portada / Inicio (`/`):**
  * Elevar la portada con una guía directa ("Lo que conviene saber antes de postular: institutos públicos, licencias gratis, becas y rutas reversibles") conectando sin fricción hacia el **Test vocacional** y el **Catálogo**.
