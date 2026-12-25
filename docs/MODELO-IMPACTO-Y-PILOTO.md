# Modelo de Impacto, Piloto Escolar y Actualización de Datos

Este documento define cómo Rumbo Vocacional IA puede sostenerse, medirse y mantenerse actualizado después del prototipo inicial, preservando **cero registro obligatorio**, **cero recolección de datos personales de menores (Ley N.º 29733)** y el principio ético de que la herramienta **orienta, no decide**.

---

## 1. Canal de adopción escolar y comunitaria

En lugar de competir por atención diaria o depender de redes sociales abiertas para adolescentes, el canal principal de adopción propuesto es institucional y acompañado por adultos de confianza:

- **Tutoría y Orientación Educativa (TOE) en 4.º y 5.º de secundaria:** sesiones guiadas de 45 minutos donde el estudiante completa la exploración, juega una tarde simulada de 3 minutos y descarga su hoja de 1 página para conversar en casa o con su tutor.
- **Jornadas de Manantial Tecnológico y aliados educativos:** uso en sala de cómputo escolar bajo el modo por defecto **PC compartida (TTL 24 horas)** y botón visible **"Salir y borrar de esta PC"**.
- **Puente con orientadores humanos gratuitos en Perú:** la hoja descargable e imprimible integra el progreso del Pasaporte de Exploración y preguntas concretas para aprovechar mejor una sesión en tutoría escolar o **SOVIO / Mi Carrera (MTPE)**.

---

## 2. Métricas de impacto sin datos personales (agregadas y anónimas)

Para evaluar valor real sin almacenar identidades, nombres, correos, teléfonos ni historiales individuales en servidor, un piloto escolar puede medir únicamente conteos agregados de uso o encuestas breves en papel/formulario anónimo al cierre de la jornada:

| Indicador | Qué mide | Cómo se obtiene sin PII | Meta exploratoria de piloto |
| --- | --- | --- | --- |
| Tasa de finalización del flujo guiado | Claridad y fricción del recorrido inicial | Conteo agregado de sesiones iniciadas vs. completadas | >= 75 % |
| Tardes simuladas completadas | Participación activa posterior al cuestionario | Conteo agregado por evento anónimo sin ID de persona | >= 1 simulación en >= 60 % de sesiones |
| Descarte informado | Madurez exploratoria (*"descartar también es avanzar"*) | Encuesta anónima post-taller: *"¿Identificaste al menos 1 opción que NO encaja contigo?"* | >= 40 % |
| Descarga de hoja / conversación familiar | Puente real fuera de pantalla | Conteo agregado de clics en descarga HTML/impresión y respuesta anónima del tutor | >= 50 % comparte guía con familia o tutor |
| Comprensión de costos y rutas técnicas | Reducción de sesgo frente a carreras técnicas y gastos ocultos | Pregunta breve antes/después del taller (agregada por aula) | Mejora medible en comprensión de pensiones/becas |
| Latencia y costo operativo por sesión | Viabilidad técnica y sostenibilidad | Métricas de infraestructura sin cuerpo de mensajes ni texto libre | Latencia P95 acotada y presupuesto mensual predecible |

---

## 3. Cadencia semestral de actualización de datos (marzo y septiembre)

Para evitar que las cifras educativas o laborales queden obsoletas, el equipo debe ejecutar una revisión **dos veces al año** (antes del inicio escolar en **marzo** y previo a campañas de postulación/becas en **septiembre**):

1. **Separación estricta de capas:**
   - `data/raw/`: archivos base oficiales recibidos de Manantial Tecnológico (`manantial-carreras.csv`, `manantial-perfiles.csv`). **No se alteran manualmente.**
   - `data/processed/`: capa complementaria y enriquecimiento referencial (rangos salariales, rutas modulares, notas de contexto, fuentes verificables) etiquetada siempre como referencial y con fecha de corte.
2. **Fuentes primarias peruanas a contrastar en cada ciclo:**
   - **SUNEDU / TUNI.PE:** licenciamiento universitario vigente y oferta académica.
   - **MINEDU:** institutos de educación superior tecnológica (IEST) licenciados y cambios normativos de convalidación técnica.
   - **PRONABEC:** convocatorias vigentes, requisitos y modalidades de **Beca 18**.
   - **MTPE — Mi Carrera / SOVIO:** ingresos referenciales por familia de carreras, empleabilidad y canales gratuitos de orientación vocacional.
   - **INEI:** indicadores contextuales de empleo juvenil, subempleo y brechas regionales.
3. **Verificación previa al despliegue:**
   - Actualizar la fecha de revisión en `docs/evidencia-investigacion.md` y los metadatos de la capa procesada.
   - Ejecutar `npm run ui:guard` (auditoría anti-slop, tipos TypeScript y suite Vitest `P01–P10` + seguridad + evolución post-orientación) y `npm run build` antes de publicar cambios.

---

## 4. Hoja de ruta institucional pospuesta (requiere moderación humana)

Por protección de menores y para mantener el alcance controlable sin depender de voluntarios externos en la etapa actual, las siguientes ideas **quedan explícitamente pospuestas** hasta contar con una alianza educativa formal, moderación adulta y presupuesto dedicado:

- **Cápsulas grabadas por profesionales validados (`EVO-05`):** videos cortos curados sobre un día real de trabajo, costos reales y uso de IA en el sector, revisados previamente por el equipo educativo.
- **Pulso anónimo y sesiones grupales moderadas (`EVO-06`):** dinámicas de aula o sesiones abiertas *ask-me-anything* moderadas por tutores o psicólogos escolares.
- **Descarte explícito:** Rumbo **no** implementa ni planea chat libre 1 a 1 entre adolescentes y desconocidos/voluntarios por riesgos de seguridad infantil, moderación y cumplimiento de la Ley N.º 29733.

---

## 5. Documentos relacionados

- [Evidencia de investigación y fuentes primarias](evidencia-investigacion.md)
- [Seguridad, privacidad y límites conocidos](SEGURIDAD.md)
- [Arquitectura AWS futura y costos referenciales](AWS-ARQUITECTURA-Y-COSTOS.md)
- [Especificación técnica core](SPEC.md)
