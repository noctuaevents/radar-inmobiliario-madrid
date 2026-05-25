# Artículos de fondo — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Crear 8 artículos de análisis en `content/articulos/` que amplíen la cobertura editorial del portal.

**Architecture:** Cada artículo es un archivo MDX independiente con frontmatter YAML + cuerpo markdown. Los datos provienen de `data/distritos.json` (ya verificados). No hay lógica de código; solo contenido editorial.

**Tech Stack:** MDX, YAML frontmatter, Next.js (compilación estática). Sin validador específico de artículos — la prueba es `npm run build` limpio.

---

## Datos de referencia (extraídos de data/distritos.json)

| Distrito | precioMedio | variacionAnual | alquilerM2 | rentabilidadBrutaPct | transacciones |
|---|---|---|---|---|---|
| Villaverde | 3.002 | +29,64% | 18,0 | 7,21% | 1.643 |
| Puente de Vallecas | 3.325 | +18,26% | 22,8 | 8,24% | 2.977 |
| Usera | 3.609 | +20,52% | 22,4 | 7,49% | 1.821 |
| Villa de Vallecas | 3.717 | +11,86% | 17,5 | 5,66% | 1.103 |
| Carabanchel | 3.718 | +15,37% | 20,2 | 6,56% | 2.693 |
| Vicálvaro | 3.903 | +20,72% | 19,5 | 6,02% | 847 |
| San Blas-Canillejas | 4.051 | +32,80% | 18,2 | 5,39% | 1.412 |
| Moratalaz | 4.533 | +26,06% | 19,2 | 5,10% | 891 |
| Latina | 3.916 | +20,99% | 17,9 | 5,49% | 2.522 |
| Ciudad Lineal | 5.096 | +23,47% | 17,4 | 4,11% | 2.566 |
| Fuencarral-El Pardo | 5.423 | +17,60% | 18,6 | 4,12% | 1.987 |
| Hortaleza | 5.411 | +14,99% | 20,3 | 4,50% | 1.654 |
| Tetuán | 6.034 | +15,20% | 23,2 | 4,20% | 3.912 |
| Moncloa-Aravaca | 6.376 | +13,97% | 22,5 | 4,24% | 1.243 |
| Arganzuela | 6.129 | +16,87% | 21,8 | 4,27% | 1.876 |
| Barajas | 5.187 | +12,43% | 18,9 | 4,37% | 623 |
| Centro | 7.566 | +13,60% | 27,0 | 3,62% | 2.731 |
| Retiro | 7.758 | +21,43% | 24,1 | 3,24% | 1.345 |
| Chamartín | 8.187 | +13,44% | 23,3 | 3,30% | 1.789 |
| Chamberí | 8.992 | +11,16% | 26,4 | 3,15% | 1.567 |
| Salamanca | 10.189 | +16,15% | 28,1 | 2,80% | 2.357 |

---

## Task 1: Artículo A1 — Distritos más baratos

**Files:**
- Create: `content/articulos/distritos-mas-baratos-madrid-2026.mdx`

- [ ] **Step 1: Crear el archivo**

```mdx
---
title: "Los distritos más accesibles de Madrid en 2026: dónde comprar por menos de 4.000 €/m²"
fecha: "2026-05-26"
resumen: "Villaverde lidera con 3.002 €/m² y una rentabilidad del 7,21%. Seis distritos permiten entrar al mercado por menos de 4.000 €/m², con revalorizaciones del 12% al 30%."
autor: "Redacción"
tags: ["análisis", "precios", "accesibilidad", "distritos", "inversión"]
---

El precio medio del metro cuadrado en Madrid supera los 6.000 euros en muchos de sus distritos, pero seis zonas de la capital siguen ofreciendo precios de entrada por debajo de los 4.000 €/m². Lejos de ser el descuento de la consolación, estos distritos acumulan algunas de las mayores revalorizaciones del mercado madrileño en 2026.

## Los seis distritos por debajo de 4.000 €/m²

**Villaverde** encabeza la lista con 3.002 €/m², el precio más bajo de Madrid. Su variación interanual del +29,64% lo convierte también en el segundo distrito con mayor subida de la capital. La rentabilidad bruta por alquiler alcanza el 7,21%, muy por encima de la media de la ciudad.

**Puente de Vallecas** ofrece el mejor rendimiento de alquiler de toda Madrid: un 8,24% de rentabilidad bruta con un precio medio de 3.325 €/m² y una revalorización del +18,26% en doce meses.

**Usera** (3.609 €/m²) y **Carabanchel** (3.718 €/m²) combinan accesibilidad con alta demanda de alquiler, reflejada en rentabilidades del 7,49% y 6,56% respectivamente. Ambos registran subidas superiores al 15% interanual.

**Villa de Vallecas** (3.717 €/m²) crece a un ritmo más moderado (+11,86%) pero mantiene una rentabilidad del 5,66%, por encima de los distritos prime de la capital.

**Vicálvaro** cierra el grupo con 3.903 €/m² y una revalorización del +20,72%, impulsada por el desarrollo urbanístico del corredor del Henares y la mejora de conexiones de metro.

## Qué perfil encaja en estos distritos

El inversor de rentabilidad encuentra aquí su mejor argumento: ningún distrito prime de Madrid —Salamanca, Chamberí, Chamartín— supera el 3,3% de rentabilidad bruta. La diferencia con Puente de Vallecas (8,24%) o Villaverde (7,21%) es estructural, no coyuntural.

El comprador de primera vivienda también se beneficia: el esfuerzo económico para acceder a un piso de 80 m² en Villaverde (240.160 €) es tres veces menor que en Salamanca (815.120 €).

El riesgo principal es la mayor volatilidad: estos distritos han subido mucho, y pueden corregir con igual rapidez si cambia el ciclo. La liquidez también es inferior a la de zonas más consolidadas, lo que complica la salida en plazos cortos.

Fuente: Idealista (precios de venta y alquiler, abril 2026), Fotocasa (variación interanual, mayo 2026), Ayuntamiento de Madrid (transacciones registrales 2026).
```

- [ ] **Step 2: Verificar build**

```bash
npm run build
```
Expected: compilación limpia, sin errores de TypeScript ni MDX.

- [ ] **Step 3: Commit**

```bash
git add content/articulos/distritos-mas-baratos-madrid-2026.mdx
git commit -m "feat(articulos): distritos mas baratos madrid 2026"
```

---

## Task 2: Artículo A2 — Alquiler por distrito

**Files:**
- Create: `content/articulos/alquiler-por-distrito-madrid-2026.mdx`

- [ ] **Step 1: Crear el archivo**

```mdx
---
title: "El mapa del alquiler en Madrid por distrito: precios y rentabilidad en 2026"
fecha: "2026-05-26"
resumen: "Salamanca supera los 28 €/m²/mes y Puente de Vallecas ofrece la mayor rentabilidad bruta: 8,24%. El precio de alquiler por metro cuadrado varía hasta cuatro veces entre distritos."
autor: "Redacción"
tags: ["análisis", "alquiler", "distritos", "rentabilidad", "precios"]
---

El mercado de alquiler en Madrid presenta una geografía propia, distinta a la del precio de compra. Salamanca lidera el alquiler más caro, pero los distritos del sur ofrecen las rentas más rentables para el propietario que alquila. Este análisis recorre los 21 distritos con datos de Idealista de abril de 2026.

> **Nota metodológica:** los precios de alquiler reflejan anuncios activos en Idealista (mercado libre). Pueden ser superiores a la media del Ayuntamiento de Madrid, que incluye contratos en vigor —muchos firmados antes de las subidas recientes— y vivienda protegida.

## Los distritos con el alquiler más caro

**Salamanca** encabeza el ranking con 28,1 €/m²/mes, seguido de **Centro** (27,0 €/m²/mes) y **Chamberí** (26,4 €/m²/mes). Estos tres distritos concentran el alquiler de lujo y la demanda de perfiles internacionales y de alta renta. Un piso de 70 m² en Salamanca supera los 1.960 €/mes.

**Retiro** (24,1 €/m²/mes) y **Chamartín** (23,3 €/m²/mes) completan el top 5, con alquileres que duplican la media de los distritos del sur.

## Dónde conviene más alquilar al propietario

La rentabilidad bruta invierte el ranking. **Puente de Vallecas** lidera con un 8,24%: un inversor que compra a 3.325 €/m² y alquila a 22,8 €/m²/mes obtiene el mayor rendimiento de la capital.

Le siguen **Usera** (7,49%), **Villaverde** (7,21%) y **Carabanchel** (6,56%). En todos estos casos, el precio de compra relativamente bajo frente a una demanda de alquiler sostenida genera un diferencial favorable.

En el extremo contrario, **Salamanca** ofrece apenas un 2,80% de rentabilidad bruta, y **Chamberí** un 3,15%. El alquiler sube, pero el precio de compra ha escalado mucho más rápido.

## Qué significa para el inversor

Un propietario que busca rendimiento anual debe mirar al sur y al sureste de Madrid. Un propietario que busca preservación de capital y activo líquido mirará al centro y norte. Las dos estrategias son racionales, pero responden a objetivos distintos: rentabilidad corriente frente a revalorización patrimonial a largo plazo.

Fuente: Idealista (precios de alquiler y venta por distrito, abril 2026). Rentabilidad bruta calculada como (alquilerM2 × 12 / precioMedio) × 100.
```

- [ ] **Step 2: Verificar build**

```bash
npm run build
```
Expected: compilación limpia.

- [ ] **Step 3: Commit**

```bash
git add content/articulos/alquiler-por-distrito-madrid-2026.mdx
git commit -m "feat(articulos): alquiler por distrito madrid 2026"
```

---

## Task 3: Artículo A3 — Liquidez inmobiliaria

**Files:**
- Create: `content/articulos/liquidez-inmobiliaria-madrid-2026.mdx`

- [ ] **Step 1: Crear el archivo**

```mdx
---
title: "Liquidez inmobiliaria en Madrid: cuántas viviendas se venden en cada distrito"
fecha: "2026-05-26"
resumen: "Tetuán lidera con 3.912 transacciones anuales. El volumen de compraventas determina la facilidad para entrar y salir del mercado: un dato clave que los rankings de precio ignoran."
autor: "Redacción"
tags: ["análisis", "transacciones", "liquidez", "mercado", "distritos"]
---

El precio por metro cuadrado acapara titulares, pero hay un dato igualmente relevante para el inversor que raramente aparece en los rankings: cuántas viviendas se compran y venden cada año en cada distrito. La liquidez del mercado determina la facilidad para entrar, y sobre todo para salir, de una inversión inmobiliaria.

## Los distritos más activos

**Tetuán** es el mercado más líquido de Madrid con 3.912 transacciones registradas en el último año, muy por encima del resto. Con un precio medio de 6.034 €/m², combina un nivel intermedio-alto de precios con un volumen de operaciones que garantiza compradores disponibles en cualquier momento.

**Puente de Vallecas** (2.977 transacciones) y **Centro** (2.731) ocupan el segundo y tercer puesto. Ambos son mercados profundos: hay suficiente rotación para que el inversor no quede atrapado si necesita liquidez.

**Carabanchel** (2.693) y **Ciudad Lineal** (2.566) cierran un top 5 que combina zonas del sur con precios accesibles y distritos del eje este con demanda consolidada.

## Los mercados menos líquidos

En el extremo contrario, **Barajas** (623 transacciones) y **Vicálvaro** (847) son mercados reducidos donde la salida puede ser lenta. Moratalaz (891) y Villa de Vallecas (1.103) también presentan volúmenes bajos relativos a su tamaño poblacional.

La baja liquidez no implica necesariamente un peor precio: Barajas tiene un precio medio de 5.187 €/m² y ha crecido un +12,43% interanual. Pero el inversor que necesite desinvertir en un plazo concreto asume un riesgo mayor en estos mercados estrechos.

## Liquidez y precio: la combinación óptima

El inversor más conservador buscará alta liquidez y precio sostenible: Tetuán, Puente de Vallecas y Ciudad Lineal presentan la mejor combinación de volumen de operaciones y precio por metro cuadrado todavía por debajo de la media de los distritos prime.

El inversor más agresivo puede asumir menor liquidez si el diferencial de rentabilidad lo justifica. Vicálvaro (+20,72% interanual, 6,02% de rentabilidad bruta) ilustra este caso: mercado estrecho, pero con retornos que compensan el riesgo de salida más lenta.

Fuente: Ayuntamiento de Madrid, Estadística del Mercado de Vivienda (transacciones registrales 2026). Precios: Idealista (abril 2026).
```

- [ ] **Step 2: Verificar build**

```bash
npm run build
```
Expected: compilación limpia.

- [ ] **Step 3: Commit**

```bash
git add content/articulos/liquidez-inmobiliaria-madrid-2026.mdx
git commit -m "feat(articulos): liquidez inmobiliaria madrid 2026"
```

---

## Task 4: Artículo B1 — Guía del inversor

**Files:**
- Create: `content/articulos/guia-inversor-elegir-distrito-madrid.mdx`

- [ ] **Step 1: Crear el archivo**

```mdx
---
title: "Guía del inversor: cómo elegir distrito en Madrid según tu presupuesto y objetivo"
fecha: "2026-05-26"
resumen: "Tres perfiles, tres estrategias, 21 distritos. Una guía práctica para decidir en qué zona de Madrid invertir en 2026 según lo que buscas: rentabilidad, revalorización o valor refugio."
autor: "Redacción"
tags: ["análisis", "inversión", "guía", "distritos", "rentabilidad"]
---

No existe el «mejor distrito» para invertir en Madrid. Existe el mejor distrito para tu objetivo, tu presupuesto y tu horizonte temporal. Este análisis divide el mercado madrileño en tres perfiles de inversor y asigna a cada uno los distritos más adecuados con datos de 2026.

## Perfil 1: Inversor de rentabilidad (objetivo: ingreso por alquiler)

**Qué mirar:** rentabilidadBrutaPct alto, alquilerM2 sostenido, precio de entrada razonable.

**Distritos recomendados:**
- **Puente de Vallecas** — 8,24% de rentabilidad bruta, 3.325 €/m², mercado activo con 2.977 transacciones anuales. La mejor relación precio-renta de Madrid.
- **Usera** — 7,49%, 3.609 €/m². Alta demanda de alquiler por perfil demográfico joven y diverso.
- **Carabanchel** — 6,56%, 3.718 €/m². Infraestructuras consolidadas, buena conexión en metro, mercado líquido (2.693 transacciones).

**Lo que debes asumir:** mayor volatilidad de precios, menor liquidez que los distritos prime, y un perfil de arrendatario con menor poder adquisitivo que puede elevar la rotación y los periodos de vacancia.

## Perfil 2: Inversor de revalorización (objetivo: plusvalía a medio plazo)

**Qué mirar:** variacionAnual alta con precio todavía asequible, catalizadores urbanísticos identificables.

**Distritos recomendados:**
- **San Blas-Canillejas** — +32,80% interanual, 4.051 €/m². Líder absoluto en revalorización 2026. El desarrollo del corredor tecnológico del este impulsa la demanda.
- **Villaverde** — +29,64%, 3.002 €/m². El precio más bajo de Madrid combinado con la segunda mayor subida. Riesgo: punto de partida muy bajo que puede generar volatilidad.
- **Moratalaz** — +26,06%, 4.533 €/m². Mercado más consolidado que los anteriores, con menor riesgo de corrección brusca.

**Lo que debes asumir:** la revalorización pasada no garantiza la futura. Estos distritos han subido mucho; el margen de continuación depende de que los catalizadores estructurales se mantengan.

## Perfil 3: Inversor patrimonial (objetivo: preservación de capital y activo prime)

**Qué mirar:** precioMedio alto, baja volatilidad, demanda estructural internacional, rentabilidad secundaria.

**Distritos recomendados:**
- **Salamanca** — 10.189 €/m², rentabilidad 2,80%, +16,15%. El activo de referencia para la inversión patrimonial en Madrid. Baja rotación, comprador internacional, activo de baja correlación con ciclos locales.
- **Chamberí** — 8.992 €/m², rentabilidad 3,15%, +11,16%. Perfil similar con precio de entrada algo inferior y mayor oferta residencial de calidad.
- **Retiro** — 7.758 €/m², rentabilidad 3,24%, +21,43%. El más rentable de los tres prime en 2026, con mayor variación anual que sus comparables.

**Lo que debes asumir:** la rentabilidad por alquiler es baja. La inversión se justifica por preservación de valor, no por flujo de caja. El horizonte debe ser largo (mínimo 7-10 años).

## Resumen ejecutivo

| Objetivo | Distrito ancla | Rentabilidad | Precio entrada |
|---|---|---|---|
| Ingreso por alquiler | Puente de Vallecas | 8,24% | 3.325 €/m² |
| Plusvalía a medio plazo | San Blas-Canillejas | 5,39% | 4.051 €/m² |
| Valor refugio / patrimonio | Salamanca | 2,80% | 10.189 €/m² |

Fuente: Idealista (precios venta y alquiler, abril 2026), Fotocasa (variación interanual, mayo 2026), Ayuntamiento de Madrid (transacciones registrales 2026).
```

- [ ] **Step 2: Verificar build**

```bash
npm run build
```

- [ ] **Step 3: Commit**

```bash
git add content/articulos/guia-inversor-elegir-distrito-madrid.mdx
git commit -m "feat(articulos): guia inversor elegir distrito madrid"
```

---

## Task 5: Artículo B2 — Emergentes vs prime

**Files:**
- Create: `content/articulos/emergentes-vs-prime-madrid-2026.mdx`

- [ ] **Step 1: Crear el archivo**

```mdx
---
title: "Emergentes vs prime en Madrid: dónde pone el dinero el inversor inteligente en 2026"
fecha: "2026-05-26"
resumen: "San Blas-Canillejas sube un 32,8% con apenas 4.051 €/m². Salamanca sube un 16,15% con 10.189 €/m². El debate entre distritos emergentes y zonas prime tiene ahora datos concretos."
autor: "Redacción"
tags: ["análisis", "inversión", "distritos", "tendencias", "prime"]
---

La eterna discusión del mercado inmobiliario madrileño tiene en 2026 números concretos para resolver el debate: ¿dónde obtiene mejores resultados el inversor, en los distritos emergentes del sur y el este, o en las zonas prime del centro y el norte?

## El argumento de los distritos emergentes

Los cuatro distritos con mayor variación interanual en 2026 son todos emergentes: **San Blas-Canillejas** (+32,80%), **Villaverde** (+29,64%), **Moratalaz** (+26,06%) y **Ciudad Lineal** (+23,47%). Ninguno supera los 5.100 €/m², y todos ofrecen rentabilidades brutas por alquiler superiores al 4%.

San Blas-Canillejas ejemplifica la tesis emergente: entra a 4.051 €/m², obtienes una revalorización del 32,80% en doce meses y un 5,39% de rentabilidad por alquiler. El mismo capital invertido en Salamanca generaría un 16,15% de revalorización y apenas un 2,80% de rentabilidad. El diferencial en términos absolutos es significativo.

El riesgo de esta tesis: la volatilidad. Distritos que suben mucho también pueden corregir con rapidez. El precio de entrada bajo hace que una corrección del 10% sea más tolerable en términos absolutos, pero el perfil de riesgo es mayor.

## El argumento prime

**Salamanca** (10.189 €/m²), **Chamberí** (8.992 €/m²) y **Chamartín** (8.187 €/m²) no lideran en rentabilidad ni en revalorización porcentual. Pero tampoco lo pretenden.

Su argumento es la estabilidad: demanda internacional que amortigua los ciclos locales, oferta muy restringida de suelo, activos de alta calidad que mantienen valor en escenarios de estrés. Salamanca no ha registrado correcciones significativas en los últimos ciclos bajistas, al contrario que muchos emergentes que perdieron el 20-30% entre 2008 y 2014.

La rentabilidad baja (2,80%-3,30%) no es un defecto del producto: es la prima que paga el mercado por la seguridad patrimonial. El inversor prime no compra flujo de caja, compra estabilidad.

## La lectura cruzada

Los datos de 2026 no resuelven el debate: lo matizan. En el ciclo actual —de subidas generalizadas y tipos de interés todavía elevados— los emergentes han batido a los prime en rentabilidad total (revalorización + alquiler). Pero ese diferencial no es gratuito: viene acompañado de mayor riesgo de corrección, menor liquidez y mayor exigencia de gestión del arrendamiento.

La conclusión más honesta: emergentes para el inversor que tiene horizonte de 5 años, tolerancia al riesgo y capacidad de gestión. Prime para el que quiere dormir tranquilo con un activo que valdrá lo mismo (o más) dentro de diez años.

Fuente: Idealista (precios de venta y alquiler, abril 2026), Fotocasa (variación interanual, mayo 2026).
```

- [ ] **Step 2: Verificar build**

```bash
npm run build
```

- [ ] **Step 3: Commit**

```bash
git add content/articulos/emergentes-vs-prime-madrid-2026.mdx
git commit -m "feat(articulos): emergentes vs prime madrid 2026"
```

---

## Task 6: Artículo C1 — Norte vs sur

**Files:**
- Create: `content/articulos/brecha-precios-norte-sur-madrid-2026.mdx`

- [ ] **Step 1: Crear el archivo**

```mdx
---
title: "Norte vs sur de Madrid: la mayor brecha de precios de España"
fecha: "2026-05-26"
resumen: "Salamanca (10.189 €/m²) triplica a Villaverde (3.002 €/m²). La diferencia entre el norte y el sur de Madrid es estructural, tiene décadas de historia y en 2026 se está ampliando."
autor: "Redacción"
tags: ["análisis", "precios", "geografía", "distritos", "tendencias"]
---

Pocas ciudades europeas de tamaño comparable presentan una brecha interna de precios inmobiliarios tan pronunciada como Madrid. Entre Salamanca (10.189 €/m²) y Villaverde (3.002 €/m²) hay una distancia de 3,4 veces. En Londres o París la diferencia entre zonas equivalentes raramente supera el factor 2,5.

## El mapa de la desigualdad de precios

Los distritos del norte y centro consolidan precios por encima de los 6.000 €/m²: **Salamanca** (10.189), **Chamberí** (8.992), **Chamartín** (8.187), **Retiro** (7.758), **Centro** (7.566) y **Moncloa-Aravaca** (6.376).

Los distritos del sur y el sureste se mantienen muy por debajo de los 4.000 €/m²: **Villaverde** (3.002), **Puente de Vallecas** (3.325), **Usera** (3.609), **Villa de Vallecas** (3.717) y **Carabanchel** (3.718).

Incluso distritos norteños de precio intermedio —**Fuencarral-El Pardo** (5.423) u **Hortaleza** (5.411)— duplican los valores del sur más asequible.

## ¿Se está cerrando la brecha?

Los datos de variación interanual apuntan en sentido contrario. El sur sube más en términos porcentuales: Villaverde lidera con +29,64% y Puente de Vallecas anota un +18,26%. En el norte, Chamartín crece apenas un +13,44% y Chamberí un +11,16%.

La paradoja: el sur sube más en porcentaje, pero el norte sube más en euros absolutos. Una revalorización del 16% en Salamanca equivale a +1.630 €/m². Una revalorización del 30% en Villaverde equivale a +696 €/m². La brecha en términos absolutos se amplía, aunque en términos relativos el sur acorte distancias lentamente.

## Por qué existe esta brecha y por qué persiste

La fractura norte-sur de Madrid tiene raíces históricas, urbanísticas y sociales que se retroalimentan: concentración de empleo cualificado en el norte, mejor dotación de equipamientos y zonas verdes, mayor calidad del parque edificatorio y acceso históricamente desigual a infraestructuras de transporte.

Las políticas urbanísticas recientes —Madrid Nuevo Norte, rehabilitación del eje norte-sur— apuntan a reducir la brecha, pero el efecto sobre precios se mide en décadas, no en años. A corto plazo, los catalizadores del sur (nuevas líneas de metro, regeneración urbana de Vallecas) son reales pero insuficientes para igualar una ventaja estructural de generaciones.

## Implicación para el inversor

La brecha no va a desaparecer, pero sí puede estrecharse marginalmente en el ciclo actual. El inversor que cree en la convergencia compra sur. El inversor que no quiere apostar por un cambio estructural compra norte y asume menor rentabilidad a cambio de mayor estabilidad.

Fuente: Idealista (precios de venta, abril 2026), Fotocasa (variación interanual, mayo 2026).
```

- [ ] **Step 2: Verificar build**

```bash
npm run build
```

- [ ] **Step 3: Commit**

```bash
git add content/articulos/brecha-precios-norte-sur-madrid-2026.mdx
git commit -m "feat(articulos): brecha precios norte sur madrid 2026"
```

---

## Task 7: Artículo C2 — Zonas tensionadas

**Files:**
- Create: `content/articulos/madrid-sin-zonas-tensionadas-2026.mdx`

- [ ] **Step 1: Crear el archivo**

```mdx
---
title: "Madrid sin zonas tensionadas: qué gana y qué pierde el inversor"
fecha: "2026-05-26"
resumen: "La Comunidad de Madrid no ha declarado ningún distrito como zona de mercado tensionado. Ninguno de los 21 distritos está regulado. Esto tiene consecuencias directas para propietarios e inversores."
autor: "Redacción"
tags: ["análisis", "regulación", "alquiler", "normativa", "inversión"]
---

La Ley de Vivienda de 2023 introdujo en España el mecanismo de las zonas de mercado residencial tensionado: áreas donde las comunidades autónomas pueden limitar las subidas del alquiler y aplicar controles de precio en los contratos nuevos. Cataluña fue la primera en activarla. La Comunidad de Madrid ha decidido no hacerlo. Los 21 distritos de Madrid capital tienen el campo «zona tensionada» en valor negativo. Esta decisión tiene consecuencias prácticas para propietarios e inversores que conviene entender.

## Qué implica no declarar zonas tensionadas

En ausencia de declaración de tensionamiento, los propietarios madrileños pueden fijar libremente el precio del alquiler en contratos nuevos y aplicar las actualizaciones anuales según el índice de referencia del INE (o el pactado contractualmente hasta el tope legal vigente).

No hay limitación al precio de salida del mercado libre. No hay obligación de aplicar los índices de contención de rentas previstos en la Ley. El propietario que pone un piso en alquiler en Madrid en 2026 no está sujeto a ningún precio máximo.

## Qué gana el inversor

La libertad de precio permite que el mercado de alquiler libre funcione sin intervención administrativa directa. Esto facilita la inversión: el propietario puede ajustar la renta al mercado en cada renovación, lo que reduce el riesgo de que el piso quede por debajo de precio de mercado durante periodos largos.

También simplifica la gestión: no hay que calcular índices de referencia por zona ni presentar certificaciones de adecuación de precio. El marco legal es más predecible para el inversor que entra con horizonte de varios años.

## Qué riesgo asume

La ausencia de regulación no es garantía de permanencia. La situación puede cambiar si la Comunidad de Madrid modifica su posición política o si el marco normativo estatal evoluciona. El inversor que compra hoy bajo un entorno desregulado asume el riesgo de que ese entorno se regule en el futuro, lo que podría afectar a la rentabilidad esperada.

Además, la no declaración de zonas tensionadas no impide que los precios de compra reflejen ya una prima de acceso a un mercado libre. El comprador está pagando, implícitamente, por la libertad regulatoria que disfruta el activo.

## La comparativa con Cataluña

Las comunidades que han aplicado el mecanismo de zonas tensionadas han visto cómo la oferta de alquiler se contrae: propietarios que retiran pisos del mercado libre para venderlos o destinarlos a otros usos. El efecto sobre el precio disponible en el mercado es ambiguo: la renta máxima baja en los contratos regulados, pero la oferta se reduce, lo que puede elevar precios en el segmento no regulado.

Madrid, al no intervenir, mantiene una oferta de alquiler libre más amplia. Si la oferta responde a la demanda, la presión sobre precios debería ser menor que en mercados con regulación restrictiva. Los datos de 2026 no permiten todavía contrastar esta hipótesis con suficiente recorrido temporal.

Fuente: Ley de Vivienda 12/2023 (BOE); Comunidad de Madrid, declaraciones públicas sobre zonas tensionadas; Idealista (precios de alquiler por distrito, abril 2026).
```

- [ ] **Step 2: Verificar build**

```bash
npm run build
```

- [ ] **Step 3: Commit**

```bash
git add content/articulos/madrid-sin-zonas-tensionadas-2026.mdx
git commit -m "feat(articulos): madrid sin zonas tensionadas 2026"
```

---

## Task 8: Artículo C3 — Salamanca y Chamberí a 10.000 €/m²

**Files:**
- Create: `content/articulos/salamanca-chamberi-vale-la-pena-2026.mdx`

- [ ] **Step 1: Crear el archivo**

```mdx
---
title: "Salamanca y Chamberí a más de 9.000 €/m²: ¿tiene sentido comprarse ahí?"
fecha: "2026-05-26"
resumen: "Salamanca ofrece un 2,80% de rentabilidad bruta y Chamberí un 3,15%. Son los más bajos de Madrid. Pero su argumento no es el rendimiento anual: es otro."
autor: "Redacción"
tags: ["análisis", "prime", "rentabilidad", "inversión", "salamanca"]
---

Si buscas la mejor rentabilidad por alquiler de Madrid, Salamanca y Chamberí son los peores distritos donde comprar. Con un 2,80% y un 3,15% de rentabilidad bruta respectivamente, están a años luz de Puente de Vallecas (8,24%) o Usera (7,49%). Y sin embargo, concentran una parte desproporcionada de la inversión inmobiliaria de la capital. ¿Qué saben sus compradores que no dice el ratio de rentabilidad?

## Los números que no cuadran para el inversor de rendimiento

**Salamanca** cotiza a 10.189 €/m² y genera un alquiler de 28,1 €/m²/mes. La rentabilidad bruta anual es del 2,80%. Descontando gastos de comunidad, IBI, mantenimiento y periodos de vacancia, la rentabilidad neta difícilmente supera el 1,5-2%.

**Chamberí** (8.992 €/m², alquiler de 26,4 €/m²/mes) obtiene un 3,15% bruto. **Chamartín** (8.187 €/m², 23,3 €/m²/mes) un 3,30%.

Un bono del Tesoro español a diez años renta más que cualquiera de estos distritos en términos de rentabilidad bruta por alquiler. El que compra en Salamanca para vivir de las rentas está, en términos financieros puros, haciendo una mala inversión de rendimiento.

## El argumento que sí cuadra

El comprador de Salamanca no compra flujo de caja. Compra tres cosas que no aparecen en el ratio de rentabilidad:

**Preservación de capital.** Salamanca no registró correcciones significativas en los ciclos bajistas de 2008-2013, cuando muchos distritos del sur perdieron entre el 20% y el 35%. El activo prime actúa como reserva de valor en escenarios adversos. La variación interanual actual del +16,15% refuerza que la preservación no implica estancamiento.

**Liquidez de salida.** Con 2.357 transacciones anuales y demanda internacional activa, Salamanca es uno de los mercados más líquidos de Madrid para activos de alto valor. Un comprador siempre hay. La salida es predecible.

**Diversificación de demanda.** El perfil del arrendatario en Salamanca —ejecutivos internacionales, familias de alta renta, expatriados— reduce la probabilidad de impagos y la rotación. El coste de gestión por unidad es menor que en distritos de mayor rentabilidad bruta.

## Retiro: el prime con mejor rentabilidad

**Retiro** (7.758 €/m², 24,1 €/m²/mes) ofrece un 3,24% de rentabilidad bruta con una variación interanual del +21,43% en 2026 —la más alta entre los distritos prime. Para quien quiere posicionarse en el segmento alto con algo más de retorno anual, Retiro presenta hoy la mejor combinación dentro del cuadrante prime.

## Conclusión

Salamanca y Chamberí tienen sentido para un perfil muy concreto: inversor patrimonial con horizonte largo, que valora la estabilidad sobre el rendimiento y entiende que el activo prime no es un depósito de alta rentabilidad, sino una reserva de valor con liquidez. Para cualquier otro perfil —rentabilidad, revalorización rápida, entrada asequible— existen mejores opciones en Madrid.

Fuente: Idealista (precios de venta y alquiler por distrito, abril 2026), Fotocasa (variación interanual, mayo 2026), Ayuntamiento de Madrid (transacciones registrales 2026).
```

- [ ] **Step 2: Verificar build**

```bash
npm run build
```

- [ ] **Step 3: Commit**

```bash
git add content/articulos/salamanca-chamberi-vale-la-pena-2026.mdx
git commit -m "feat(articulos): salamanca chamberi vale la pena 2026"
```

---

## Task 9: Verificación final

- [ ] **Step 1: Confirmar que existen los 8 archivos**

```bash
ls content/articulos/
```
Expected: 12 archivos .mdx (4 anteriores + 8 nuevos).

- [ ] **Step 2: Build limpio final**

```bash
npm run build
```
Expected: compilación sin errores. Las 12 rutas de artículos generadas estáticamente.

- [ ] **Step 3: Commit de cierre si hay cambios pendientes**

```bash
git status
```
Si hay algo sin commitear:
```bash
git add content/articulos/
git commit -m "feat(articulos): serie completa 8 articulos de fondo"
```
