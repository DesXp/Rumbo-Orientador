# Arquitectura Core de UI y Matriz TDD/SDD (`UI-CORE.md`)

> **Metodología:** SDD / TSDD (*Spec-Driven & Test-Driven Development*)  
> **Estado:** v3.0 — Arquitectura frontend real sincronizada con `src/` (actualizada 2026-12-28)  
> **Documentos hermanos:** [`UI-REQUIREMENTS.md`](./UI-REQUIREMENTS.md) · [`DESIGN.md`](../DESIGN.md) · [`SPEC.md`](./SPEC.md)

---

## 1. Frontera Arquitectónica (Qué NO se toca vs. Capa UI)

El sistema mantiene una separación estricta entre el **Core de Dominio/Datos** (inmutable) y la **Capa de Presentación UI**:

| Capa | Archivos | Regla de Gobernanza |
| :--- | :--- | :--- |
| **Core de Datos Oficiales** | `data/raw/manantial-carreras.csv`, `data/raw/manantial-perfiles.csv`, `data/processed/carreras-enriquecimiento.json` | **Inmutable en `data/raw/*`.** Fuente oficial intacta (`C01`–`C40`, `P01`–`P10`). |
| **Capa Curada Complementaria** | `data/curated/curiosity-topics.json`, `src/lib/curiosity-topics.ts`, `src/lib/career-resources.ts`, `src/lib/family-guide-data.ts`, `src/lib/career-simulations.ts` | Datos curados del ecosistema peruano, becas, rutas educativas y simulaciones realistas en capa separada y auditable. |
| **Core de Cálculo y Seguridad** | `src/lib/scoring-engine.ts`, `src/lib/llm-orchestrator.ts`, `src/lib/chat-grounding.ts`, `src/lib/chat-llm.ts`, `src/lib/security.ts`, `src/lib/api-security.ts`, `src/lib/schemas.ts`, `src/app/api/*` | Sin registro, sin BD de usuarios, middleware unificado (`enforceJsonApiGuard`), PII Shield + Circuit-Breaker + TTL local 24 h. |
| **Adaptador de Presentación UI** | `src/lib/career-ui-meta.ts`, `src/lib/family-budget.ts`, `src/lib/catalog-items.ts`, `src/lib/compare-metrics.ts`, `src/lib/related-careers.ts`, `src/lib/utils.ts` | Traduce datos del core a presentación humana: costos claros (`Pública sin pensión`), sueldos referenciales separados, cálculo transparente `10m vs 12m` y limpieza de códigos internos (`cleanUiCopy`). |
| **Sistema de Primitivas (`shadcn/ui`)** | `src/components/ui/*` (`button`, `card`, `badge`, `accordion`, `dialog`, `progress`, `sheet`, `trace`) | Primitivas accesibles sobre Radix UI + CVA + Tailwind v4. |
| **Componentes de Dominio** | `src/components/rumbo/*` (`SiteNavbar`, `SiteNavbarMobileSheet`, `LandingFamilySection`, `LandingFaqCompact`, `CareerSpiderChart`, `CareerResourcesPanel`, `CareerDiscoverySidebar`, `CuriosityExplorer`, `ChatWorkspaceView`, `ChatLiveBoard`, `ChatFamilyBoard`, `ChatSimulationPanel`, `RumboAgentRail`, `RumboChatProvider`, `RouteDetailDialog`, `ResultsGuidanceBlocks`) | Bloques modulares (`< 620` líneas) compartidos entre Portada, Para familias, Catálogo, `/carreras/[id]`, Conversar, Resultados y `/demo`. |
| **Rutas y Orquestación** | `src/app/page.tsx` (Server), `src/app/carreras/[id]/page.tsx` (SSG `C01`–`C40`), `src/app/demo/page.tsx` (Server), `src/components/OrientadorApp.tsx`, `LandingHero.tsx`, `CareerExplorerPanel.tsx`, `GuidedFlow.tsx`, `ResultsView.tsx`, `FamilySimulator.tsx`, `DemoProfilesView.tsx` | Server Components cargan datasets y pre-renderizan páginas estáticas; `"use client"` vive únicamente en islas interactivas. |

---

## 2. Inventario de Módulos Clave (`src/components/`)

### A. Primitivas Reutilizables (`src/components/ui/`)
* **`Button`, `Card`, `Badge`, `Accordion`, `Dialog`, `Sheet`, `Progress`, `Trace`:** Basados en `@radix-ui/react-*` + CVA con accesibilidad por teclado, foco visible y compatibilidad con exportación PNG (`modern-screenshot`).

### B. Vistas Segmentadas y Páginas Dedicadas
* **Portada corta de 4 bandas (`LandingHero.tsx` + `HeroVisualShowcase.tsx` + `LandingFaqCompact.tsx`):** Hero con selector dual, 3 pasos, 3 accesos rápidos y 4 preguntas frecuentes compactas.
* **Vista dedicada `Para familias` (`/?vista=familias` — `LandingFamilySection.tsx`):** Checklists accionables por grado (`3.º`, `4.º`, `5.º`: SISFOH, tercio superior, DNI), 4 caminos válidos en Perú (Universidad, IEST/EEST, EESP pedagógica, arte/oficios/emprendimiento), simulador con desglose transparente `10 meses` vs `12 meses` y envío de temas por WhatsApp.
* **Catálogo + `Por curiosidad` + Páginas `/carreras/[id]` (`CareerExplorerPanel.tsx`, `CuriosityExplorer.tsx`, `CareerPageClient.tsx`):** Catálogo paginado (9 por vista), explorador de 8 temas reales de curiosidad en Perú (CONIDA, IGP, SENAMHI, INS, DAFO, UNABAP, SERNANP, PRODUCE, MINEDU EESP, MINCETUR), fichas estáticas `/carreras/C01`..`C40` con gráfico spider SVG nativo (`CareerSpiderChart`), 4 pestañas de recursos (`CareerResourcesPanel`) y barra lateral de descubrimiento sin sesgos (`CareerDiscoverySidebar`).
* **Espacio `Conversar` + Cajón sincronizado (`RumboChatProvider`, `ChatWorkspaceView`, `ChatLiveBoard`, `ChatFamilyBoard`, `ChatSimulationPanel`, `RumboAgentRail`):** Un solo estado compartido entre el cajón flotante y la vista completa `Conversar`, con pizarra viva adaptable por rol (Estudiante / Familia), mini-comparador de 2 carreras, simulador `"Probar 1 situación real"` y puente directo desde `/carreras/[id]` (`/?vista=conversar&carrera=C01`).

### C. Adaptador de Datos UI (`src/lib/career-ui-meta.ts`)
* **`getCareerCostInfo(min, max)`:** Muestra `"Pública sin pensión"` (aclarando admisión y materiales) junto al tope real en privada, evitando la ambigüedad histórica de `"Pública S/ 0"`.
* **`getCareerSalaryRange(id)`:** Provee estimación referencial en capa separada (contrastar en Mi Carrera · MTPE) para `C01`–`C40` sin modificar `manantial-carreras.csv`.
* **`cleanUiCopy(text)`:** Elimina códigos internos como `(C11)` o menciones a `"CSV oficial"` en la capa visual sin tocar `scoring-engine.ts`.

---

## 3. Estrategia TDD / SDD y Matriz de Trazabilidad

Cada cambio en la UI debe pasar obligatoriamente las **3 puertas de verificación**:

```bash
# 1. Guardián Anti-Slop + TypeScript estricto + Suite Vitest (P01-P10, PII, crisis, chat grounding)
npm run ui:guard

# 2. Compilación de producción Next.js 15 (incluye SSG de /carreras/C01..C40)
npm run build

# 3. Verificación visual e interactiva en navegador real (360px, 768px, 1280px)
#    -> 0 Issues Next.js, 0 ConsoleErrors, 0 HTTP >= 400, 0 desborde horizontal
```

### Matriz Requerimiento → Componente → Verificación

| ID | Requerimiento | Componentes Responsables | Verificación Automatizada / QA | Estado |
| :-: | :--- | :--- | :--- | :---: |
| **RF-01** | Portada corta (4 bandas) + vista dedicada `Para familias` | `LandingHero.tsx`, `HeroVisualShowcase.tsx`, `LandingFaqCompact.tsx`, `LandingFamilySection.tsx` | QA visual `360px` / `1280px` + `ui:guard` + Playwright | ✅ Verificado |
| **RF-02** | Flujo enfocado 6 pasos con `<h1>` y scroll al inicio por paso | `GuidedFlow.tsx`, `SjtScenarioStep.tsx`, `GuidedStepContext.tsx`, `AgentTurnBubble.tsx`, `useGuidedFlowState.ts` | QA interactivo + `e2e.spec.ts` + `ui:guard` | ✅ Verificado |
| **RF-03** | Pantalla de carga amigable sin jerga | `LoadingChecklist.tsx`, `LottieVisual.tsx` | Revisión de copy + `ui:guard` | ✅ Verificado |
| **RF-04** | 3 Rutas protagonistas + banner compacto + micro-retos | `ResultsView.tsx`, `ResultsHeaderBanner.tsx`, `RouteCard.tsx`, `RouteDetailDialog.tsx`, `ResultsWhatIfBar.tsx` | QA visual `360px`/`1280px` + `vitest` + `e2e.spec.ts` | ✅ Verificado |
| **RF-05** | Comparativa clara + Modo Familia + Plan 7 días | `ResultsComparePanel.tsx`, `ResultsCharts.tsx`, `FamilySimulator.tsx`, `PostGuidanceHub.tsx` | QA móvil/desktop + `layout-audit.spec.ts` | ✅ Verificado |
| **RF-06** | Catálogo paginado + `Por curiosidad` + `/carreras/[id]` con Spider SVG y recursos | `CareerExplorerPanel.tsx`, `CuriosityExplorer.tsx`, `CareerPageClient.tsx`, `CareerSpiderChart.tsx`, `CareerResourcesPanel.tsx`, `CareerDiscoverySidebar.tsx` | QA catálogo/fichas + `e2e.spec.ts` + `ui:guard` | ✅ Verificado |
| **RF-07** | Header modular + continuidad local 24 h y borrado completo | `SiteNavbar.tsx`, `SiteNavbarMobileSheet.tsx`, `OrientadorApp.tsx`, `useRumboSession.ts` | QA móvil/desktop + `ui:guard` | ✅ Verificado |
| **RF-08** | Ruta `/demo` separada con perfiles `P01–P10` | `src/app/demo/page.tsx`, `DemoProfilesView.tsx`, `DemoProfileSummaryCard.tsx` | QA `/demo` + `layout-audit.spec.ts` | ✅ Verificado |
| **RF-09** | Chat sincronizado (`Conversar` + cajón) + Pizarra viva Estudiante/Familia + Simulador | `RumboChatProvider.tsx`, `ChatWorkspaceView.tsx`, `ChatLiveBoard.tsx`, `ChatFamilyBoard.tsx`, `ChatSimulationPanel.tsx`, `RumboAgentRail.tsx`, `src/app/api/chat/route.ts` | Vitest (`student-memory.test.ts` + `isChatReplyGrounded`) + QA | ✅ Verificado |

---

## 4. Referencia de Diseño

Todos los ajustes visuales respetan [`DESIGN.md`](../DESIGN.md), [`UI-GOVERNANCE.md`](./UI-GOVERNANCE.md) y [`UI-REQUIREMENTS.md`](./UI-REQUIREMENTS.md) (sin login, cero jerga interna, datos fieles al CSV y `npm run ui:guard` en verde).
