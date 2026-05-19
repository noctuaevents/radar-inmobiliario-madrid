# Errores detectados — Prompt 1 (barrios-detalle)

Revisar todos al final antes de publicar.

---

## Lote 20 — Barajas

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| todos (5) | `variacion_anual_pct` / `tendencia` | null | Todo el lote sin variación anual ni tendencia; mismo patrón que Lote 19 — sin datos históricos disponibles en Fotocasa por barrio |
| todos (5) | `precio_m2_hace_1_anio` / `precio_m2_hace_5_anios` | null | Sin datos históricos en todo el lote |
| todos (5) | `precio_m2_alquiler` | 21,0 (idéntico en los 5) | Dato de alquiler de distrito, no barrio-específico |
| `aeropuerto`, `casco-historico-de-barajas`, `timon` | `precio_m2_actual` | 5.093 (idéntico en 3 de 5) | Probable dato de distrito compartido; sin índice barrio-específico en Fotocasa para estos tres barrios |
| todos (5) | `fuentes[].url` (precio_m2_actual) | `https://www.fotocasa.es/indice-precio-vivienda/madrid-capital/barajas` | URL de distrito en todos los barrios; ninguno tiene slug barrio-específico en Fotocasa |

---

## Lote 19 — San Blas-Canillejas

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| todos (8) | `variacion_anual_pct` / `tendencia` | null | Todo el lote sin variación anual ni tendencia; imposible calcular ni verificar dinámica de precios |
| todos (8) | `precio_m2_hace_1_anio` / `precio_m2_hace_5_anios` | null | Sin datos históricos en todo el lote |
| `hellin`, `amposta`, `arcos`, `rosas`, `rejas`, `canillejas` | `precio_m2_alquiler` | 19,0 (idéntico en 6 de 8) | Probable dato de distrito, no barrio-específico |
| `el-salvador` | `precio_m2_actual` / `rentabilidad_bruta_pct` | 6.521 / 3,68 % | Precio muy superior al resto del lote (>45 % sobre la media); barrio de chalés con mercado nicho — verificar si muestra suficiente en Fotocasa |

---

## Lote 18 — Vicálvaro

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| todos (4) | `variacion_anual_pct` | 4,6 % (idéntico) | Tasa uniforme aplicada a los 4 barrios con `precio_m2_hace_1_anio: null` — dato de distrito sin precio base verificable (patrón orphan var) |
| `valdebernardo`, `valderrivas` | `precio_m2_actual` / `precio_m2_alquiler` | 4.199 / 20 (idéntico) | Fotocasa usa slug único `valdebernardo-valderribas` para ambos barrios; no existe índice barrio-específico para cada uno |
| todos (4) | `precio_m2_alquiler` | 20,0 (idéntico) | Dato de alquiler de distrito, no barrio-específico |
| todos (4) | `precio_m2_hace_1_anio` / `precio_m2_hace_5_anios` | null | Sin datos históricos en todo el lote |

---

## Lote 17 — Villa de Vallecas

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| `santa-eugenia` | `variacion_anual_pct` | 37,71 % | Variación YoY muy alta (2.856→3.933 €/m²); matemáticamente correcta pero inusual para barrio envejecido con demanda moderada — posible muestra pequeña en Idealista |
| `santa-eugenia` | `precio_m2_alquiler` / `rentabilidad_bruta_pct` | null | Sin datos de alquiler ni rentabilidad |
| `casco-historico-de-vallecas` | `fuentes[].url` (obras_previstas) | URL del paso inferior de Santa Eugenia | La fuente de `obras_previstas` del Casco Histórico apunta a la nota de prensa del paso inferior de Santa Eugenia, no a la remodelación del paseo Federico García Lorca |

---

## Lote 16 — Villaverde

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| `villaverde-alto-casco-historico-de-villaverde` | `variacion_anual_pct` / `precio_m2_hace_1_anio` | 18,5 % / null | `variacion_anual_pct` definida sin `precio_m2_hace_1_anio`; fuente Idealista informa la variación % sin preservar el precio base (mismo patrón que Lote 15: canillas, pinar-del-rey) |
| `san-cristobal`, `angeles` | `precio_m2_alquiler` / `rentabilidad_bruta_pct` | null | Sin datos de alquiler ni rentabilidad; fichas incompletas |
| todos (5) | `precio_m2_hace_1_anio` / `precio_m2_hace_5_anios` | null | Sin datos históricos en todo el lote |
| todos (5) | fuente principal | Idealista | Primer lote con Idealista como fuente primaria en lugar de Fotocasa; los barrios `butarque`, `los-rosales` usan informes de alquiler a nivel distrito |

---

## Lote 15 — Hortaleza

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| `canillas` | `variacion_anual_pct` / `precio_m2_hace_1_anio` | 2,86 % / null | `variacion_anual_pct` definida pero `precio_m2_hace_1_anio` es null — imposible verificar la fórmula; el dato de variación parece extraído de Fotocasa directamente sin contar con el precio histórico |
| `pinar-del-rey` | `variacion_anual_pct` / `precio_m2_hace_1_anio` | −10,62 % / null | Mismo patrón: variación negativa (bajista) declarada sin `precio_m2_hace_1_anio`. Implica `hace_1_anio` implícito ≈ 5 124 €/m²; verificar si el dato de variación proviene de Fotocasa |
| `palomas`, `piovera` | `precio_m2_actual` / `precio_m2_alquiler` | 5 274 / 21 €/m² (idéntico en ambos) | Probable dato de distrito compartido; Fotocasa usa slug `conde-orgaz-piovera` para ambos sin índice barrio-específico para Palomas |
| `apostol-santiago` | `tendencia` | null | Sin tendencia definida (segundo barrio null tras entrevias en Lote 12) |
| todos (6) | `precio_m2_hace_1_anio` / `precio_m2_hace_5_anios` | null | Sin datos históricos en todo el lote |

---

## Lote 14 — Ciudad Lineal

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| `san-juan-bautista` | `variacion_anual_pct` / `tendencia` | −12,07 % / bajista | Único barrio bajista del lote; `precio_m2_hace_1_anio` (7 886) > `actual` (6 934). Caída del 12 % en zona de alto standing en un año es inusual; posible muestra pequeña en Fotocasa |
| `costillares` | `precio_m2_hace_5_anios` | 2 828 (vs actual 6 170) | Implica +118 % en 5 años. Muy elevado; la descripción habla de "precio quintuplicado" (incorrecto: es ×2,18). Verificar si el dato de 2021 es barrio-específico |
| `quintana`, `la-concepcion` | `variacion_anual_pct` | 30,8 % / 32,63 % | Variaciones YoY muy altas para un año; verificar si los precios de hace_1_anio son barrio-específicos o estimados del distrito |

---

## Lote 13 — Moratalaz

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| todos (6) | `variacion_anual_pct` | 19,81 % (idéntico en los 6) | Tasa de crecimiento YoY uniforme aplicada a todo el lote; los `precio_m2_hace_1_anio` parecen calculados como `actual / 1,1981` en lugar de datos barrio-específicos |
| `pavones`, `horcajo` | `precio_m2_actual` / `precio_m2_hace_1_anio` | 4 421 / 3 690 (idéntico en ambos) | Probable dato de distrito usado para ambos barrios; no hay índice Fotocasa barrio-específico para pavones ni horcajo |
| todos (6) | `precio_m2_alquiler` | 19,0 €/m² (idéntico en los 6) | Dato de alquiler de distrito, no barrio-específico |
| todos (6) | `precio_m2_hace_5_anios` | null | Sin datos históricos a 5 años en todo el lote |

---

## Lote 12 — Puente de Vallecas

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| `entrevias` | `precio_m2_hace_1_anio` / `precio_m2_hace_5_anios` / `tendencia` | null | Sin datos históricos; tendencia null (único barrio del lote sin tendencia definida) |
| `palomeras-bajas` | `variacion_anual_pct` | 51,2 % | Variación YoY más alta del lote. Matemáticamente correcta (2091→3162), pero muy elevada; verificar si hace_1_anio (2 091) es barrio-específico o estimado |
| `portazgo` | `fuentes[].url` (infraest.) | `comunidad.madrid/noticias/2018/04/24/...` | URL de 2018 para los ascensores de la estación de Portazgo; probablemente obra ya ejecutada, no futura |

---

## Lote 11 — Usera

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| todos (7) | `precio_m2_hace_1_anio` / `precio_m2_hace_5_anios` | null | Sin datos históricos en todo el lote; no es posible calcular variación anual ni tendencia |
| `orcasur` | `rentabilidad_bruta_pct` | 10,16 % | Inusualmente alta; surge de precio bajo (2 480 €/m²) con alquiler 21 €/m². Verificar si precio y alquiler son barrio-específicos o estimados |
| `san-fermin`, `almendrales`, `pradolongo` | `fuentes[].url` (obras/infraest) | `https://diario.madrid.es` | URL genérica (homepage). Patrón idéntico al Lote 01 |

---

## Lote 10 — Carabanchel

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| `comillas` | `precio_m2_hace_5_anios` | 4 134 (> hace_1_anio 3 883) | Implica caída −6,1 % de 2021 a 2025 antes del rebote +33,7 %. Patrón V-shape; hace_5_anios probablemente sobreestimado |
| `buenavista` | `precio_m2_hace_5_anios` | 3 498 (> actual 3 456 y >> hace_1_anio 2 238) | Extremadamente implausible: implica caída −36 % de 2021 a 2025 seguida de rebote +54,4 %. Dato histórico casi con certeza erróneo |
| `san-isidro` | `precio_m2_hace_1_anio` / `precio_m2_hace_5_anios` / `variacion_anual_pct` / `tendencia` | null | Sin datos históricos; precio_m2_actual usa URL de distrito, no de barrio |

---

## Lote 09 — Latina

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| `lucero` | `precio_m2_hace_5_anios` | 3 513 (> hace_1_anio 2 992) | Implica caída −14,8 % de 2021 a 2025 antes del rebote +24,8 %. Mismo patrón V-shape que otros lotes; 5yr probablemente sobreestimado |
| `cuatro-vientos` | `precio_m2_actual` / `hace_1_anio` / `hace_5_anios` | 3 911 / 3 097 / 2 730 (idéntico a campamento) | Sin cobertura barrio-específica en Fotocasa; dato de distrito usado. Barrio muy pequeño (~1.300 hab.) con mercado mínimo |
| todos (7) | `fuentes[].url` (precio_m2_actual) | `https://www.fotocasa.es/indice-precio-vivienda/madrid-capital/latina` | URL de distrito, no de barrio individual. Patrón de todo el lote |

---

## Lote 08 — Moncloa-Aravaca

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| `arguelles` | `precio_m2_hace_5_anios` | 8 792 (> hace_1_anio 7 015) | Implica caída −20 % de 2021 a 2025 antes del rebote +30 %. Implausible para zona prime; hace_5_anios parece sobreestimado |
| `el-plantio` | `precio_m2_hace_5_anios` | 6 878 (> hace_1_anio 5 942) | Implica caída −13,6 % de 2021 a 2025 antes del rebote +23,8 %. Sospechoso para urbanización de lujo suburbana |
| `aravaca` | `precio_m2_hace_5_anios` | 6 685 (> actual 6 098) | Implica −8,8 % en 5 años con actual tendencia alcista. Posible corrección post-COVID pero verificar coherencia |

---

## Lote 07 — Fuencarral-El Pardo

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| `el-pardo`, `fuentelarreina`, `mirasierra` | `precio_m2_actual` | 5 642 (idéntico en los 3) | Probable dato de distrito usado para barrios sin cobertura individual en Fotocasa. Verificar si cada barrio tiene índice propio |
| `el-goloso` | `precio_m2_actual` / `precio_m2_alquiler` / `rentabilidad_bruta_pct` / `variacion_anual_pct` / `tendencia` | null | Sin datos: base militar con casi nulo mercado residencial. Ficha incompleta aceptada |

---

## Lote 06 — Chamberí

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| `trafalgar` | `precio_m2_hace_5_anios` | 3 868 | Implausible: implica +146 % en 5 años. Chamberí ya estaba en 5 500–6 500 €/m² en 2021; 3 868 es demasiado bajo |
| `rios-rosas` | `precio_m2_hace_5_anios` | 4 344 | Implausible: implica +112 % en 5 años. Igual que trafalgar, precio de 2021 demasiado bajo para Chamberí |

---

## Lote 04 — Salamanca

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| `recoletos` | `precio_m2_hace_5_anios` | 17 728 | Implausible: implicaría −37 % en 5 años en zona prime. Madrid prime ha subido, no bajado ese % |
| `guindalera` | `precio_m2_hace_5_anios` | 3 115 | Implausible: Salamanca nunca tuvo precios tan bajos hace 5 años. Probable confusión de dataset |

---

## Lote 02 — Arganzuela

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| `atocha` | `precio_m2_actual` / `precio_m2_alquiler` / `rentabilidad_bruta_pct` | null | Sin datos de precio disponibles para este barrio; ficha incompleta |
| todos (7) | `precio_m2_hace_1_anio` / `precio_m2_hace_5_anios` | null | Sin datos históricos en todo el lote; no es posible calcular variación anual ni tendencia |
| todos (7) | `fuentes[].url` (precio_m2_actual/alquiler) | `https://www.fotocasa.es` | URL genérica (solo homepage Fotocasa). Patrón de todo el lote |

---

## Lote 01 — Centro

| Barrio | Campo | Valor reportado | Problema |
|--------|-------|-----------------|----------|
| `embajadores` | `precio_m2_hace_5_anios` | 6 367 | Ligeramente > actual (6 249), implica −1,8 % en 5 años. Posible (Lavapiés tuvo volatilidad post-COVID), pero verificar |
| todos | `fuentes[].url` (obras/infraest) | `https://diario.madrid.es/` / `https://www.comunidad.madrid/` | URLs genéricas (solo homepage). Las obras son específicas con importes y fechas, pero no hay enlace al artículo concreto. Patrón de todo el lote |

---
