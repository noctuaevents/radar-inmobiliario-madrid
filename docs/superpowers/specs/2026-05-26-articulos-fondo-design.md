# Spec: Serie de artículos de fondo — Radar Inmobiliario Madrid

**Fecha:** 2026-05-26
**Estado:** aprobado por el propietario
**Agente de producción:** `@redactor`

---

## Contexto

El portal tiene 4 artículos de fondo publicados:
- `precio-m2-madrid-2025.mdx` — mapa de precios generales
- `barrios-que-mas-suben.mdx` — distritos con mayor subida
- `distritos-que-mas-suben-madrid-2026.mdx` — variante del anterior
- `rentabilidad-por-distrito-madrid-2026.mdx` — rentabilidad bruta

El objetivo es ampliar a 12 artículos añadiendo 8 nuevos que cubran los ángulos que faltan: cobertura de datos, guía de inversión y análisis contrarian.

---

## Artículos a producir (8)

### Grupo A — Cobertura de datos (producir primero)

**A1. Los distritos más accesibles de Madrid en 2026**
- Slug: `distritos-mas-baratos-madrid-2026`
- Ángulo: qué distritos permiten entrar al mercado con menos de 4.000 €/m², perfil del comprador, riesgos y oportunidades de la cola baja del ranking
- Datos clave: `precioMedio` (cola baja), `ranking`, `variacionAnual` de esos distritos
- Distritos protagonistas: Villaverde, Vicálvaro, Villa de Vallecas, Usera, Puente de Vallecas
- Keyword objetivo: "distritos baratos madrid comprar vivienda"
- Tags: `análisis`, `precios`, `accesibilidad`, `distritos`, `inversión`

**A2. El mapa del alquiler en Madrid: precios por distrito y rentabilidad real**
- Slug: `alquiler-por-distrito-madrid-2026`
- Ángulo: ranking de alquiler €/m²/mes, qué distritos tienen mayor demanda relativa (ratio alquiler/precio), conclusión para el que busca piso y para el que quiere alquilar el que tiene
- Datos clave: `alquilerM2` todos los distritos, `rentabilidadBrutaPct`, comparativa con `precioMedio`
- Nota metodológica obligatoria: el precio de alquiler procede de anuncios activos en Idealista (mercado libre); puede ser superior a la media del Ayuntamiento, que incluye contratos antiguos y vivienda protegida
- Keyword objetivo: "alquiler madrid por distrito precio metro cuadrado"
- Tags: `análisis`, `alquiler`, `distritos`, `rentabilidad`

**A3. Liquidez del mercado: cuántas casas se venden en cada distrito de Madrid**
- Slug: `liquidez-inmobiliaria-madrid-2026`
- Ángulo: `transaccionesUltimoAno` como proxy de liquidez; qué distritos tienen mercado más activo, qué significa para el inversor que necesita poder vender
- Datos clave: `transaccionesUltimoAno`, ratio transacciones/precio (qué cuesta acceder a un mercado líquido)
- Distritos protagonistas: los 3 con más transacciones y los 3 con menos
- Keyword objetivo: "compraventa vivienda madrid distritos 2026"
- Tags: `análisis`, `transacciones`, `liquidez`, `mercado`, `distritos`

---

### Grupo B — Guía del inversor (producir en segundo lugar)

**B1. Guía del inversor: cómo elegir distrito en Madrid según presupuesto y objetivo**
- Slug: `guia-inversor-elegir-distrito-madrid`
- Ángulo: artículo-guía estructurado por perfil (comprador de primera vivienda / inversor de rentabilidad / inversor patrimonial); para cada perfil, qué campos mirar y qué distritos encajan
- Datos clave: todos los campos combinados (`precioMedio`, `alquilerM2`, `rentabilidadBrutaPct`, `variacionAnual`, `transaccionesUltimoAno`)
- Estructura sugerida: introducción → 3 perfiles con recomendaciones → tabla resumen → conclusión
- Keyword objetivo: "cómo invertir en vivienda madrid distrito"
- Tags: `análisis`, `inversión`, `guía`, `distritos`, `rentabilidad`

**B2. Emergentes vs prime: dónde pone el dinero el inversor inteligente en 2026**
- Slug: `emergentes-vs-prime-madrid-2026`
- Ángulo: cruce de `variacionAnual` alta con `precioMedio` bajo (emergentes) vs `variacionAnual` moderada con `precioMedio` alto (prime); argumento de cada bando; conclusión matizada
- Distritos emergentes: San Blas-Canillejas, Villaverde, Moratalaz, Vicálvaro
- Distritos prime: Salamanca, Chamberí, Retiro
- Datos clave: `variacionAnual`, `rentabilidadBrutaPct`, `precioMedio`
- Keyword objetivo: "distritos emergentes madrid inversión 2026"
- Tags: `análisis`, `inversión`, `distritos`, `tendencias`, `prime`

---

### Grupo C — Análisis contrarian (producir en último lugar)

**C1. Norte vs sur de Madrid: la mayor brecha de precios de España**
- Slug: `brecha-precios-norte-sur-madrid-2026`
- Ángulo: la diferencia de precio entre los distritos del norte (Salamanca, Chamartín, Hortaleza) y del sur (Villaverde, Puente de Vallecas, Usera) como fenómeno estructural; por qué existe, si se está cerrando o ampliando (`variacionAnual` sur vs norte)
- Datos clave: `precioMedio` y `variacionAnual` segmentados geográficamente; ratio precio máximo/mínimo
- Keyword objetivo: "precio vivienda norte sur madrid diferencia"
- Tags: `análisis`, `precios`, `geografía`, `distritos`, `tendencias`

**C2. Madrid sin zonas tensionadas: qué gana (y qué pierde) el inversor**
- Slug: `madrid-sin-zonas-tensionadas-2026`
- Ángulo: la Comunidad de Madrid no ha declarado zonas de mercado tensionado (a diferencia de Cataluña); qué implica esto para propietarios e inversores; riesgos regulatorios futuros
- Datos clave: `zonaTensionada` (todos false), contexto de la Ley de Vivienda 2023, comparativa con otras comunidades
- Nota: los datos de regulación hay que contrastarlos con fuentes actuales (Idealista, BOE, declaraciones de la Comunidad); el redactor debe ser preciso y no inventar cifras de otras comunidades
- Keyword objetivo: "zonas tensionadas madrid alquiler regulación"
- Tags: `análisis`, `regulación`, `alquiler`, `normativa`, `inversión`

**C3. Salamanca y Chamberí a 10.000 €/m²: ¿tiene sentido comprarse ahí?**
- Slug: `salamanca-chamberi-vale-la-pena-2026`
- Ángulo: análisis frío de la rentabilidad bruta de los distritos prime (<3%); argumento a favor (valor refugio, baja volatilidad, perfil patrimonial) y en contra (coste de oportunidad, iliquidez relativa); conclusión honesta para el inversor de rendimiento vs el de capital
- Datos clave: `precioMedio` > 8.000, `rentabilidadBrutaPct` baja, `variacionAnual` moderada de los prime
- Keyword objetivo: "invertir salamanca madrid vivienda rentabilidad"
- Tags: `análisis`, `prime`, `rentabilidad`, `inversión`, `salamanca`

---

## Workflow de producción

1. `@redactor` recibe el slug y el brief de este spec
2. Lee `data/distritos.json` para extraer las cifras exactas
3. Redacta en `content/articulos/{slug}.mdx` con frontmatter completo:
   - `title`, `fecha`, `resumen` (≤200 chars), `autor: "Redacción"`, `tags`
4. Cuerpo: 300-500 palabras, español de España, tono periodístico-analítico, sin opinión gratuita
5. Al menos 3 distritos con cifras concretas del JSON
6. Párrafo final con conclusión accionable para el inversor
7. No inventar cifras; si un dato no está en el JSON, omitirlo o indicar "pendiente de fuente"

---

## Criterios de calidad por artículo

- Cita ≥3 distritos con cifras reales del JSON
- No repite el mismo párrafo de apertura que artículos existentes
- Tags coherentes con los existentes en el portal
- Para A2: incluye nota metodológica sobre fuente Idealista vs Ayuntamiento
- Para C2: no afirma cifras de otras comunidades sin fuente explícita

---

## Orden de producción recomendado

1. A1 → A2 → A3 (cobertura, más directos de redactar)
2. B1 → B2 (inversor, requieren cruzar más campos)
3. C1 → C2 → C3 (contrarian, requieren más juicio editorial)
