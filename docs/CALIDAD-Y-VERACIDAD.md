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

## Control manual (trimestral)
- Última verificación de fuentes externas (WEF, INEI, MTPE, MINEDU, SUNEDU): **2026-12-25**.
- Próxima revisión: **2027-03-25**. Registrar cambios aquí con fecha y responsable.
- Si se actualiza un CSV oficial a propósito, actualizar el hash en el test y anotarlo aquí.
