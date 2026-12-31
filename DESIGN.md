# Sistema de Diseño y Arquitectura Visual — Rumbo Vocacional IA (`DESIGN.md`)

> **Producto:** Rumbo Vocacional IA — Orientación vocacional libre, sin registro y sin fines de lucro para escolares de 4.º y 5.º de secundaria en Perú (15–17 años) y sus familias.  
> **Estado:** v4.0 (*Rumbo Editorial Atlas*) — Fuente Única de Verdad (SSOT) de Diseño y Experiencia de Usuario.  
> **Documentos complementarios** · [SPEC.md](docs/SPEC.md) · [UI-REQUIREMENTS.md](docs/UI-REQUIREMENTS.md) · [evidencia-investigacion.md](docs/evidencia-investigacion.md)

---

## 1. Identidad del Producto y Norte Visual — *Rumbo Editorial Atlas*

Rumbo resuelve la crisis de orientación vocacional en el Perú con un contraste editorial cálido y táctil que evita la estética genérica de SaaS o dashboards fríos:

1. **Bandas Oscuras en Obsidian Ink (`#0E1117`) y Lienzos en Warm Cotton Paper (`#F6F3EC` / `#FDFBF7`):**
   * Hero fotográfico *full-bleed* (`HeroVisualShowcase`) con desvanecido progresivo (`.progressive-blur-bottom`) sobre tinta obsidiana.
   * Atmósfera ambiental reactiva (`RumboAtmosphere`): malla topográfica SVG sutil y halos radiales que responden al contexto (`obsidian` / `paper` / `explore`) y a las señales RIASEC.
   * Narrativa *split-sticky* en 3 capítulos (`LandingScrollytelling`) con artefactos interactivos en vivo (micro-escenario SJT, ruta modular 3 → 5 años, ajuste de presupuesto en Soles).
2. **Flujos Internos de Interacción (Energía Táctil & Claridad Editorial):**
   * En preguntas, pantalla de carga, resultados y catálogo: micro-decisiones táctiles sin sobrecarga mental.
   * Botones redondeados con labio inferior táctil sólido (`border-b-4`), barra de progreso animada en Andean Forest, microcopias breves en lenguaje cercano y tarjetas con 1 solo nivel de borde cálido (`#E2DBD0`).
3. **Presentación Asimétrica de Información:**
   * **Resultados:** Franja ejecutiva *bento* de lectura en 10 segundos (`ResultsBentoOverview`) + tarjetas asimétricas `Plan A / B / C`.
   * **Catálogo dual (40 carreras):** Alternancia entre tarjetas y tabla rápida ordenable (`CatalogQuickTable`) con inspector lateral *sticky* en escritorio (`CatalogQuickInspector`).
   * **Chat unificado:** Lienzo conversacional con tablero interactivo en vivo (incluyendo `#board-budget-slider`).

### Libertad Creativa y Cinética (`emil-design-eng` + `motion/react`)
* **Curvas y micro-interacciones (`src/app/globals.css`):** `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`.
* **Gating táctil real:** Efectos `:hover` encapsulados con `@media (hover: hover) and (pointer: fine)` para evitar estados pegados en móviles.
* **Respeto de accesibilidad:** Animaciones respetan `prefers-reduced-motion` y vistas de impresión respetan `@media print`.

### Guardrails Innegociables (Seguridad, Ética y Accesibilidad)
* Cero lenguaje prescriptivo (*"tu carrera ideal es"*, *"debes estudiar"*), cero datos personales de menores (sin registro / sin login), protocolo de crisis intacto (**Línea 113 op. 5 / Línea 100**), cero XSS (`dangerouslySetInnerHTML`) y contraste legible WCAG AA/AAA en móvil y escritorio.

---

## 2. Sistema de Color (Disciplina Semántica Estricta)

Toda la aplicación utiliza exclusivamente tres roles de color semántico más una escala cálida de papel y tinta con alto contraste (WCAG AA/AAA). Se eliminan azules marinos fríos (`#0B1B3A`), grises slate (`#F8FAFC`/`#E2E8F0`/`#475569`) y teales clínicos aislados (`#0F766E`).

### A. Paleta Canónica y Tokens CSS (`src/app/globals.css`)

| Rol | Token CSS | Hex | Uso Autorizado |
| :--- | :--- | :--- | :--- |
| **Primario (Obsidian Ink / Estructura)** | `--color-brand-950`<br>`--color-obsidian` / `--color-brand-900`<br>`--color-obsidian-soft`<br>`--color-brand-800`<br>`--color-brand-50` | `#090C11`<br>**`#0E1117`**<br>`#171C26`<br>`#1B2A4A`<br>`#EEF2F7` | Bandas oscuras del hero, botones IA/chat, navegación activa, encabezados editoriales y **Plan A**. |
| **Acento Único de Acción (Terracotta Coral)** | `--color-accent-700`<br>`--color-accent-600`<br>`--color-accent-500`<br>`--color-accent-50` | `#8F2A09`<br>`#B83B12`<br>**`#D94B1E`**<br>`#FFF1EB` | **Botones principales de acción** (`Empezar`, `Continuar`, `Ver ruta`, `Explorar`), hover editorial y **Plan C**. |
| **Éxito y Oferta Pública S/ 0 (Andean Forest)** | `--color-success-700`<br>`--color-success-600`<br>`--color-success-500`<br>`--color-success-50` | `#0F5936`<br>**`#157A4B`**<br>`#198754`<br>`#EAF7F0` | Barra de avance, estados completados, badge de **"Opción pública gratuita disponible"**, WhatsApp y **Plan B**. |
| **Superficies Papel Editorial y Tinta** | `--color-surface`<br>`--color-paper` / `--color-canvas`<br>`--color-subtle`<br>`--color-border`<br>`--color-border-strong`<br>`--color-ink`<br>`--color-muted` | `#FDFBF7`<br>`#F6F3EC`<br>`#EFEAE0`<br>`#E2DBD0`<br>`#CBC2B3`<br>`#14181F`<br>`#4E5563` | Tarjetas cálidas, lienzos de página, chips, bordes sutiles y textos de alto contraste (nunca menor a `#4E5563` sobre claro ni `#D6D0C4` sobre `#0E1117`). |

*(Nota: Las alertas preventivas conservan tonos ámbar semánticos `#FFFBEB` / `#D97706` / `#92400E` / `#78350F`, y el tema categórico de área ocupacional `src/lib/career-area-theme.ts` conserva un hex distintivo solo para codificación visual de datos.)*

### B. Color Fijo y Semántico por Ruta (Consistente en Tarjetas, Chips y Tablas)

| Ruta | Color Sólido | Fondo Suave | Tinta | Significado Psicométrico y Práctico |
| :--- | :--- | :--- | :--- | :--- |
| **Plan A** | `#0E1117` | `#EFEAE0` | `#0E1117` | **Mayor afinidad global:** coincidencia óptima entre intereses RIASEC y fortalezas académicas. |
| **Plan B** | `#157A4B` | `#EAF7F0` | `#0F5936` | **Puente práctico / alternativa ágil:** programa técnico (3 años) o menor barrera económica para inserción temprana. |
| **Plan C** | `#D94B1E` | `#FFF1EB` | `#B83B12` | **Opción exploratoria:** amplía el horizonte vocacional hacia áreas adyacentes o desatendidas por falta de exposición. |

---

## 3. Tipografía (3 Voces Auto-Hospedadas), Escala y Geometría

### A. Sistema Tipográfico Offline-First (`src/app/layout.tsx`)
Todas las familias están auto-hospedadas vía `@fontsource/*` (sin dependencia de CDNs externos ni fallos de red en colegios o auditorios):
1. **Display (`--font-display` / `.font-display`):** `Bricolage Grotesque` (pesos `600–800`, `letter-spacing: -0.025em`, `text-wrap: balance`) para titulares `h1`–`h4` y nombres de carrera.
2. **UI y Lectura (`--font-sans`):** `Plus Jakarta Sans` (pesos `400–800`, base `16px`, `line-height: 1.60`) para cuerpo de texto, preguntas y controles.
3. **Datos y Cifras Oficiales (`--font-mono` / `.font-data`):** `JetBrains Mono` (pesos `500–700`, `font-variant-numeric: tabular-nums`) para montos en Soles (`S/`), porcentajes, contadores (`1/3`) y años de duración.

### B. Escala Tipográfica
* **H1 (Display de Hero):** `40px` móvil → `60px` escritorio (peso `800`, interlineado `1.08`, tracking `-0.025em`).
* **H2 (Sección / Paso del test):** `24px` → `32px` (peso `800`, interlineado `1.18`).
* **H3 (Nombre de carrera en tarjetas y diálogos):** `22–24px` (peso `800`, interlineado `1.25`).
* **Cuerpo de texto base:** **`16px` mínimo** (`text-base` en `<body>`).
* **Texto auxiliar, chips y metadatos:** **`14px` / `12px` mínimo** (`text-xs`). Prohibido texto menor a `12px`.

### C. Radios y Sombras Cálidas
* **Tarjetas y paneles:** `20px` (`rounded-[20px]`), sombra cálida `0 8px 28px -12px rgba(14, 17, 23, 0.08)`, máximo 1 nivel de borde (`border-[#E2DBD0]`).
* **Botones táctiles:** `12px` (`rounded-xl`), labio inferior táctil sólido `border-b-4` (ej. `.btn-tactile-coral` con borde `#8F2A09`), altura mínima de toque `44–48px`.
* **Chips, píldoras y barras de progreso:** `9999px` (`rounded-full`).

---

## 4. Reglas de UX Writing y Contexto Peruano

1. **Tono humano, respetuoso y no prescriptivo:**
   * Hablar de tú (tuteo respetuoso), frases breves y directas, sin slang forzado.
   * Prohibido el lenguaje determinista: *"Explora 3 caminos para evaluar en casa"*, nunca *"Tu carrera ideal es..."* ni *"Tienes 98% de compatibilidad"*.
2. **Cero jerga técnica en la interfaz pública:**
   * Prohibido mostrar en pantallas públicas: `motor determinista`, `neuro-simbólico`, `Zero-PII`, `circuit-breaker`, `P01–P10`, `C01–C40` o `100% CSV`.
   * En su lugar usar copy claro: *"Sin registro, tus datos no se guardan"*, *"Basado en datos oficiales de 40 carreras en Perú"*.
3. **Transparencia económica en Soles (`S/`):**
   * Distinguir siempre con precisión `"Opción pública gratuita disponible · En privada: hasta S/ X/mes"` o `"Sin opción pública · Pensión: S/ X – S/ Y/mes"`.
   * Referencia de mudanza regional (~`S/ 1,260/mes` ref. Beca 18) en el simulador familiar.

---

## 5. Arquitectura de Pantallas Core

```mermaid
flowchart TD
    NAV["Navbar: Logo + Catálogo + Conversar + Familias + Empezar + Sesión/Salir"]
    LANDING["1. Landing Editorial Atlas (/)\nHero full-bleed con switch Estudiante/Familia -> Scrollytelling 3 capítulos -> Familias -> FAQ"]
    TEST["2. Exploración Guiada Exprés en 5 Pasos (/)\n1 decisión por pantalla -> Barra Andean Forest + Pulso Vivo -> Escenarios SJT -> Intereses y fortalezas -> Realidad S/ (y afinado opcional con notas en resultados)"]
    LOAD["3. Checklist de Síntesis\nChecklist dinámico de 5 pasos -> Cero spinner genérico"]
    RESULTS["4. Panel Bento + 3 Rutas Reversibles (/)\nResumen 10s (ResultsBentoOverview) -> Tarjetas Plan A/B/C -> Comparativa -> Modo Familia & ROI"]
    CATALOG["5. Explorador Dual (40 Carreras)\nTarjetas o Tabla Rápida (CatalogQuickTable) + Inspector Sticky (CatalogQuickInspector) + Página /carreras/[id]"]
    CHAT["6. Chat Unificado + Tablero en Vivo\nConversación grounded + simulador presupuesto (#board-budget-slider) + retos 45s + pizarra familias"]
    DEMO["7. Vista de Casos de Evaluación (/demo)\n10 perfiles oficiales P01-P10 + 3 perfiles sintéticos S01-S03"]

    NAV --> LANDING
    LANDING -->|CTA Principal| TEST
    LANDING -->|Catálogo| CATALOG
    LANDING -->|Conversar| CHAT
    LANDING -.->|Footer discreto| DEMO
    TEST --> LOAD --> RESULTS
    DEMO --> RESULTS
```

---

## 6. Verificación y Mantenimiento
* Ejecutar **`npm run lint`** y **`npm run ui:guard`** antes de cerrar cambios (audita tamaño `< 620` líneas por componente UI, reglas anti-slop, contraste, `tsc --noEmit` y suite Vitest completa).
* Ejecutar **`npm run build`** para validar generación estática (incluyendo `/carreras/[id]`, `/demo`, `sitemap.xml`, `robots.txt` y `opengraph-image`).
* Cualquier dato complementario (sueldos iniciales MTPE / Mi Carrera) vive separado de `data/raw/` y etiquetado como referencial.

## 7. Reglas de gobernanza visual

- Mantener componentes pequeños y cambios acotados. Respetar la separación entre componentes de servidor e interacción en cliente.
- Evitar texto con gradientes, fondos neón, íconos decorativos sin función, exceso de pastillas y tarjetas anidadas. Reservar los indicadores de color para señales útiles como oferta pública, duración y Radar IA.
- En chat, usar respuestas breves y trasladar comparaciones y simulaciones a la pizarra. Acompañar las visualizaciones con explicaciones comprensibles.
- Mostrar el progreso con una lista clara durante la espera. Respetar la preferencia de movimiento reducido y mantener objetivos táctiles de al menos 44 px.
- Usar cifras tabulares en soles y años. Aclarar que una opción pública sin pensión puede tener otros costos. Presentar estimaciones y referencias como tales.
- Mantener el idioma español, un encabezado principal por vista, etiquetas para los controles y foco visible. Comprobar el diseño en 360, 768 y 1280 px.

### Recursos y visualizaciones

- Preferir gráficos SVG nativos con etiquetas comprensibles. Las cifras deben acompañarse de contexto.
- Para exportar imágenes, usar la herramienta compatible con los colores CSS del proyecto. Mantener las vistas de impresión para PDF.
- Usar los componentes compartidos de interfaz y las animaciones de motion/react para interacciones breves.

### Verificación de cambios visuales

Ejecutar npm run lint y npm run ui:guard. Para cambios de distribución, revisar los recorridos de Playwright y comprobar que no haya desbordamientos ni errores de consola. Los requisitos y la matriz de verificación están en [UI-REQUIREMENTS.md](docs/UI-REQUIREMENTS.md) y [SPEC.md](docs/SPEC.md#8-arquitectura-de-interfaz-y-trazabilidad).
