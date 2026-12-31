# Documentación de Rumbo Vocacional IA

Este índice reúne los documentos técnicos y de contexto del proyecto.

## Contexto y evidencia

| Revisión | Documento |
| --- | --- |
| Qué pide el track y cómo responde Rumbo | [Resumen del reto de Manantial](reglas-y-rubrica.md#12-resumen-del-reto-de-manantial) |
| Bases oficiales, fechas y rúbrica | [Reglas y rúbrica](reglas-y-rubrica.md) |
| Fuentes resumidas para afirmaciones públicas | [Evidencia de investigación](evidencia-investigacion.md) |
| Criterio de veracidad, fuentes primarias y auditoría de enlaces | [Calidad y revisión de fuentes](evidencia-investigacion.md#6-calidad-y-revisión-de-fuentes) |
| Estrategia anti-sesgo ESCO/O\*NET, institutos públicos y beneficios estudiantiles | [Estrategia de valor ESCO/O\*NET y beneficios](estrategia-valor-esco-onet-y-beneficios.md) |
| Modelo de impacto, piloto escolar y cadencia de datos | [Modelo de impacto y piloto](MODELO-IMPACTO-Y-PILOTO.md) |

## Documentación técnica

| Tema | Documento |
| --- | --- |
| Arquitectura, motor de rutas, IA y contratos | [SPEC.md](SPEC.md) |
| Seguridad, privacidad y límites conocidos | [SEGURIDAD.md](SEGURIDAD.md) |
| Requisitos y comportamiento de la interfaz | [UI-REQUIREMENTS.md](UI-REQUIREMENTS.md) |
| Organización técnica de la interfaz | [Arquitectura y trazabilidad](SPEC.md#8-arquitectura-de-interfaz-y-trazabilidad) |
| Gobernanza visual y accesibilidad | [Gobernanza visual](../DESIGN.md#7-reglas-de-gobernanza-visual) |
| Diseño visual | [DESIGN.md](../DESIGN.md) |
| Arquitectura AWS futura y costos referenciales | [AWS-ARQUITECTURA-Y-COSTOS.md](AWS-ARQUITECTURA-Y-COSTOS.md) |

La propuesta AWS no está desplegada. Los costos publicados son escenarios de referencia y requieren recalcularse con precios y volúmenes vigentes antes de cualquier piloto.

## Instrucciones de desarrollo y prompts del producto

`AGENTS.md` y `.agents/rules` contienen reglas para herramientas de desarrollo y contribución. No son instrucciones ejecutadas por el asistente de Rumbo. Los prompts del producto están en el código de las rutas de IA, principalmente en `src/lib/llm-orchestrator.ts` y `src/lib/chat-grounding.ts`. Las claves de proveedor se configuran localmente y no deben publicarse.
