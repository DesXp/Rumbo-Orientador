# Requerimientos de UI — Rumbo Vocacional IA (`UI-REQUIREMENTS.md`)

> **Metodología:** SDD / TSDD (*Spec-Driven & Test-Driven Development*)  
> **Estado:** v2.0 — Fase 2 implementada y verificada · Base viva editable en GitHub  
> **Documentos hermanos:** [`DESIGN.md`](../DESIGN.md) · [arquitectura de interfaz](SPEC.md#8-arquitectura-de-interfaz-y-trazabilidad) · [`SPEC.md`](./SPEC.md)

---

## 1. Propósito y Audiencia

**Rumbo Vocacional IA** orienta a estudiantes peruanos de **4.º y 5.º de secundaria (15–17 años)** y a sus **madres, padres o tutores** para explorar **3 rutas reversibles** (universitaria, técnica de 3 años y exploratoria) basadas en datos oficiales de 40 carreras en Perú.

* **Usuario primario:** Adolescente peruano navegando principalmente desde **celular (`360px`–`390px`)**, con posible ansiedad vocacional o dudas económicas.
* **Usuario secundario:** Padre, madre o tutor que busca claridad financiera en soles (`S/`), respaldo oficial (**MINEDU / SUNEDU**) y una guía respetuosa para conversar en casa.
* **Principio innegociable:** La app **nunca decide** por el estudiante, **nunca exige registro** y **nunca recolecta datos personales (PII)**.

---

## 2. Requerimientos Funcionales (RF) con Criterios de Aceptación (Given / When / Then)

### RF-01 · Portada Corta (4 Bandas) + Vista Dedicada `Para familias`
* **Descripción:** La portada comunica la propuesta en menos de 5 segundos sin scroll excesivo ni perfiles `P01–P10`, segmentando la guía familiar en su propia vista (`/?vista=familias`).
* **Criterios de aceptación (TDD/BDD):**
  * **Given** un visitante abre `/` en `360px` o `1280px`
  * **When** carga la página inicial
  * **Then** visualiza un único `<h1>`, selector `Soy estudiante` / `Padre, madre o tutor`, CTA primario (`Empezar gratis (2 min)`) y CTA secundario (`Explorar 40 carreras`), seguido del scrollytelling de 3 capítulos, accesos rápidos y 4 preguntas frecuentes compactas.
  * **And** abrir `Para familias` (`/?vista=familias`) reinicia el scroll arriba y muestra checklists por grado (`3.º`, `4.º`, `5.º`), 4 rutas educativas válidas en Perú (Universidad, IEST/EEST, EESP pedagógica y formación artística/oficios), simulador de presupuesto transparente (`10 meses` pensión vs. `12 meses` manutención) y temas de curiosidad listos para compartir por WhatsApp.

### RF-02 · Flujo de Exploración Exprés en 5 Pasos (~2 min) + Pulso Vivo + Afinar con Notas
* **Descripción:** El diagnóstico debe sentirse ligero y libre de distracciones (~2 min), combinando 2 escenarios SJT de elección forzada con Pulso Vivo en vivo, intereses SETPOINT + fortalezas aplicadas compactas (Paso 4) y realidad en Perú + horizonte a 2 años (Paso 5), dejando las notas escolares y preferencias finas como diálogo opcional `"Afinar con notas"` en Resultados.
* **Criterios de aceptación (TDD/BDD):**
  * **Given** el estudiante inicia la exploración guiada
  * **When** avanza por los pasos 1 a 5
  * **Then** ve un encabezado `<h1>` por paso, barra de progreso interactiva clicable, Pulso Vivo desde la primera escena, scroll automático al inicio de cada paso, opciones táctiles (`>= 44px`), atajos de teclado `[1]`–`[3]` y selección visible de intereses y fortalezas.
  * **And** si escribe texto libre en el paso 5 con un posible dato personal (correo, `@usuario`, DNI o nombre), recibe un aviso preventivo amable antes del envío.

### RF-03 · Pantalla de Carga Amigable (Cero Jerga)
* **Descripción:** Mientras se procesan las 3 rutas, la interfaz tranquiliza al usuario con lenguaje cotidiano.
* **Criterios de aceptación (TDD/BDD):**
  * **Given** el usuario envía el paso 5 o selecciona un caso en `/demo`
  * **When** espera la respuesta de `/api/orientar`
  * **Then** visualiza una lista progresiva clara y sin términos técnicos internos (`motor determinista`, `Zero-PII`, `circuit-breaker`).

### RF-04 · Jerarquía de Resultados: Las 3 Rutas Primero
* **Descripción:** Al llegar a resultados, el encabezado se mantiene compacto para que las 3 rutas (`Plan A`, `Plan B`, `Plan C`) sean protagonistas de inmediato.
* **Criterios de aceptación (TDD/BDD):**
  * **Given** el servidor devuelve 3 rutas válidas
  * **When** se renderiza la vista de Resultados
  * **Then** se muestran 3 tarjetas con color fijo por plan (`Plan A #0E1117`, `Plan B #157A4B`, `Plan C #D94B1E`), ícono de área, duración, costo claro (`Pública sin pensión` + tope privado cuando aplique), sueldo referencial con nota MTPE, botón `"Ver ruta"` y botón opcional `"Afinar con notas"`.
  * **And** pulsar `"Ver ruta"` abre el diálogo con explicación, un día típico, salidas laborales, impacto de la IA y micro-reto de 7 días.
  * **And** si el presupuesto no fue confirmado en el paso 5, el resumen muestra `"Presupuesto por definir"` sin fabricar un monto por defecto.

### RF-05 · Comparativa Clara, Modo Familia y Plan 7 Días
* **Descripción:** Presentar comparación directa, simulador familiar y plan accionable en pestañas separadas sin sobrecargar una sola pantalla.
* **Criterios de aceptación (TDD/BDD):**
  * **Given** el usuario está en Resultados
  * **When** navega entre `Tus 3 caminos`, `Futuro 2030`, `Comparar`, `Modo Familia` y `Mi plan 7 días`
  * **Then** visualiza comparativa en tarjetas (móvil `< 768px`) o tabla (escritorio), simulador de presupuesto con desglose en soles, guía exportable (WhatsApp / HTML / PNG / PDF) y pasaporte de exploración de 7 días.

### RF-06 · Catálogo Anti-Sesgo (O\*NET/ESCO), Mapa de Conexiones, `Por curiosidad` y `/carreras/[id]`
* **Descripción:** Permitir explorar las 40 carreras sin sesgo financiero inicial ni estereotipos de puesto único, conectar actividad cotidiana → sector → modalidad en un mapa interactivo y abrir fichas dedicadas con valor accionable.
* **Criterios de aceptación (TDD/BDD):**
  * **Given** el usuario entra al Catálogo (`/?vista=catalogo`)
  * **When** explora `Explorar (40)`, `Mapa`, `Por curiosidad` o `Comparador`
  * **Then** en `Galería` las tarjetas se agrupan por sector con los **4 pilares neutros O\*NET/ESCO** (Actividades reales `diaReal`, Conocimientos base del CSV, Aptitudes humanas clave y Entorno de trabajo), con **montos ocultos por defecto** (`Mostrar montos (S/)` disponible en 1 clic y revelado automático al ordenar por pensión/ingreso), botón sin presión **`Me llama`** (TTL 24 h), filtro directo por **`Actividad`**, etiqueta **`Convalidable*`** en técnicas de 3 años e **`Índice`** colapsable de las 40 carreras; sin mostrar códigos internos `C01–C40` ni puntajes opacos `X/5`.
  * **And** `Vista rápida`, `Tabla` y `Ficha completa` (`/carreras/[id]`) complementan la exploración con especialidades/salidas laborales completas, montos referenciales en soles (Perú), barreras de ingreso reales del CSV + aviso de mudanza referencial (`~S/ 1,260/mes`), micro-reto de 7 días, mapa visual spider SVG interactivo, recursos verificados y botón para compartir por WhatsApp (`wa.me/?text=`).

### RF-07 · Header Modular y Continuidad Local Sin Cuenta
* **Descripción:** Mantener navegación clara en escritorio y hoja móvil modular (`SiteNavbarMobileSheet`), con control total de privacidad en PC compartidas.
* **Criterios de aceptación (TDD/BDD):**
  * **Given** el usuario navega cualquier pantalla
  * **When** observa el header
  * **Then** visualiza los accesos principales, el botón `Salir y borrar de esta PC` y el menú de sesión (`Recuperar con código`, `Guardar respaldo local`, `Importar avance`).
  * **And** los datos locales (`rumbo_*`) expiran automáticamente después de **24 horas**; pulsar `Salir y borrar de esta PC` limpia `localStorage` y `sessionStorage` de inmediato.

### RF-08 · Ruta Dedicada de Evaluación (`/demo`)
* **Descripción:** Mantener los 10 perfiles ficticios oficiales accesibles para jurado/QA sin contaminar la experiencia estudiantil.
* **Criterios de aceptación (TDD/BDD):**
  * **Given** un evaluador navega a `/demo`
  * **When** selecciona cualquiera de los 10 casos de ejemplo
  * **Then** la app ejecuta `/api/orientar` con ese perfil ficticio y muestra los resultados completos.

### RF-09 · Espacio `Conversar` Sincronizado, Pizarra Viva y Grounding Estricto
* **Descripción:** Unificar el cajón flotante (`RumboAgentRail`) y la vista completa `Conversar` (`/?vista=conversar`) mediante `RumboChatProvider`, combinando conversación natural con una pizarra interactiva útil.
* **Criterios de aceptación (TDD/BDD):**
  * **Given** el usuario conversa desde el cajón derecho o desde `/?vista=conversar`
  * **When** cambia entre ambos o abre el chat desde `/carreras/[id]` (`/?vista=conversar&carrera=C01`)
  * **Then** el historial y las señales locales se mantienen sincronizados en tiempo real (TTL 24 h, PII redactada, hasta 20 mensajes) y el botón `Estudiante | Familia` funciona tanto en escritorio como en móvil.
  * **And** la pizarra viva adapta su contenido según el rol (`ChatLiveBoard` con mini-comparador de 2 carreras, foco de curiosidad y simulador `"Probar 1 situación real"` para estudiantes; `ChatFamilyBoard` con trámites SISFOH/EESP y atajos en soles para familias).
  * **And** el validador de respuestas (`isChatReplyGrounded`) mantiene bloqueo estricto contra carreras o montos inventados y respuestas prescriptivas, permitiendo menciones legítimas a entidades oficiales (EESP/MINEDU) y tendencias globales citadas en el contexto.
  * **And** el micrófono (`Dictar por voz`) solo se activa tras clic explícito (`Permissions-Policy: microphone=(self)`), con manejo claro de errores.

---

## 3. Requerimientos No Funcionales (RNF)

| Categoría | Requerimiento Verificable | Umbral de Aceptación |
| :--- | :--- | :--- |
| **Lenguaje UX (Zero Jerga)** | Prohibido mostrar en UI pública: `motor determinista`, `neuro-simbólico`, `Zero-PII`, `circuit-breaker`, `perfil demo P0X`, `100% CSV`, códigos `C01–C40` o puntajes crudos `X/5`. | `0` ocurrencias visibles en DOM. |
| **Legibilidad y Tipografía** | Cuerpo base `>= 16px`, nada menor a `12px`. Fuentes auto-hospedadas Bricolage Grotesque, Plus Jakarta Sans y JetBrains Mono según DESIGN.md con `tabular-nums`. | Verificado por `ui:guard` y navegador real. |
| **Accesibilidad (WCAG AA)** | Contraste principal `>= 7:1`, secundario `>= 4.5:1` (`#475569` mín.), foco visible, `<html lang="es">`, 1 `<h1>` por vista. | `0` violaciones críticas; `prefers-reduced-motion` respetado. |
| **Responsive Mobile-First** | Sin desborde horizontal ni textos recortados en `360px`, `768px` y `1280px`. | `scrollWidth <= innerWidth` en todas las vistas. |
| **Salud Técnica Next.js** | `0` Issues Next.js, `0` errores de consola, `0` HTTP `>= 400`, `0` violaciones en `npm run ui:guard`. | `ui:guard`, `next build` y Playwright 100% en verde. |
| **Integridad de Datos** | No alterar `data/raw/manantial-carreras.csv` ni `data/raw/manantial-perfiles.csv`. Datos complementarios en capa separada y etiquetados como referenciales. | Suite Vitest completa en verde (`data-integrity`, `P01–P10`, `security`, `student-memory`). |

---

## 4. Registro de Evolución (Fases 1 a 5 Completadas)

* [x] **Fases 1–4:** Sistema de diseño, Landing inicial, Flujo de 6 pasos, Resultados, Catálogo, `/demo` y suite automatizada `ui:guard` + Playwright.
* [x] **Fase 5 (v3 — Segmentación, Fichas `/carreras/[id]` y Espacio `Conversar`):** Portada corta de 4 bandas, vista dedicada `Para familias` de acción inmediata, fichas estáticas `/carreras/[id]` con Spider SVG nativo y recursos verificados, explorador `Por curiosidad` (8 temas), sincronización unificada de chat (`RumboChatProvider` + `ChatLiveBoard` + `ChatFamilyBoard` + `ChatSimulationPanel`), limpieza de componentes huérfanos, modularización de `SiteNavbar` y auditoría móvil/desktop completa.
