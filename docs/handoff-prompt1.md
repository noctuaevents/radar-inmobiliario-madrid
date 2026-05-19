# Handoff: procesar los 21 lotes del Prompt 1

Pega este fichero entero al inicio del nuevo chat. Te dará todo el contexto
para que el nuevo Claude (Sonnet) entienda exactamente qué hacer con cada
JSON que le vayas pasando.

---

## Contexto del proyecto

Trabajo en `C:\Users\zarog\Proyectos\radar-inmobiliario-madrid`. Es una web
Next.js de datos inmobiliarios sobre Madrid. Estamos en fase de reconstrucción
del dataset, importando datos verificados de ChatGPT Agent / Deep Research.

Estado actual de los datos (a 2026-05-18):

| Capa | Estado |
|---|---|
| `data/distritos.json` | 21/21 perfilados, verified |
| `data/barrios.json` | 131/131 (nomenclátor oficial), verified |
| `data/eventos-urbanisticos.json` | 28 eventos, verified |
| `data/barrios-detalle.json` | **0/131 — lo que vamos a llenar ahora** |
| `data/macro-mensual.json` | vacío (pendiente, Prompt 4) |
| `data/_LEGACY/` | dataset anterior, archivado |

Schema canónico: `data/SCHEMA.md`. Auditoría: `npm run audit:data`.

---

## Tu trabajo en este chat

Voy a pegarte **21 outputs JSON**, uno por uno, generados por ChatGPT Agent.
Cada output es un array de 3-9 fichas detalladas de barrios de un distrito.

**Para cada output que te pegue, debes:**

1. Guardar el JSON tal cual en `data/_seeds/_prompt1-<distrito-slug>.json`.
2. Aplicar fixer de mojibake si lo necesita: `npm run fix:mojibake data/_seeds/_prompt1-<distrito-slug>.json`
3. Aplicar regex para quitar citas Markdown `[texto](url)` entre claves si las hay (mismo pattern que vimos en Prompt 2 y Prompt 5).
4. Mergear en `data/barrios-detalle.json` con: `npm run merge:barrios data/_seeds/_prompt1-<distrito-slug>.json`
5. Correr `npm run audit:data` y mostrarme:
   - Cuántas fichas se añadieron
   - Cuántas pendientes quedan por distrito
   - Cualquier crítico / medio / aviso
6. **Sentido crítico**: lee 2-3 fichas al azar y comprueba que:
   - El `precio_m2_actual` está en rango razonable para el distrito (compara con `perfil` del distrito en `distritos.json`)
   - `rentabilidad_bruta_pct` = (precio_m2_alquiler × 12 / precio_m2_actual) × 100. Verifica que cuadra.
   - `obras_previstas` e `infraestructuras_previstas` no son genéricas. Si dice "rehabilitación general del barrio" sin fuente concreta, sospechoso.
   - `fuentes` apuntan a Idealista / Fotocasa / Tinsa / INE / BOAM / Ayto Madrid / Comunidad de Madrid / Metro Madrid / EMVS / AENA. **No** Wikipedia, **no** blogs.

## Pipeline de scripts disponibles

```bash
npm run fix:mojibake <file>      # arregla "PacÃ­fico" → "Pacífico"
npm run merge:distritos <file>   # merge perfiles distrito (ya hecho)
npm run merge:barrios <file>     # merge fichas barrio (lo que harás)
npm run audit:data               # verifica coherencia interna
npm run audit:data:write         # idem + escribe docs/audit-report.md
```

## Errores típicos a vigilar

Patrones que ya hemos visto en Prompts anteriores:

1. **Mojibake UTF-8 leído como Latin-1**: `"PacÃ­fico"` debe ser `"Pacífico"`. El script `fix-mojibake.mjs` lo arregla con un `Buffer.from(str, 'latin1').toString('utf8')`. Si quedan `Á` mayúsculas como `�`, hay que parchearlas a mano (raro pero ocurre).
2. **Markdown entre claves JSON**: `"perfil": "...", [ine](https://...) "siguiente_clave":`. Romperá `JSON.parse()`. Regex para limpiar: `/\[[^\]]+\]\([^)]+\)/g` → `''`.
3. **Slugs no oficiales en `barrios_afectados`** (sólo en eventos, no en este Prompt). En barrios-detalle no debería pasar porque el prompt fuerza slugs concretos. Si pasa: error del Agent, revísalo.
4. **Cifras inventadas**: si todas las fichas del distrito tienen el mismo `precio_m2_actual` o si el precio diverge >20% de lo razonable según el `perfil` del distrito, es probable alucinación.
5. **Fuentes huérfanas**: `verified: true` sin array `fuentes` poblado. El audit lo detecta.

## Formato canónico de cada ficha

Cada elemento del array debe ser:

```json
{
  "slug": "...",
  "nombre": "...",
  "distrito": "...",
  "precio_m2_actual": <int | null>,
  "precio_m2_hace_1_anio": <int | null>,
  "precio_m2_hace_5_anios": <int | null>,
  "precio_m2_alquiler": <float | null>,
  "rentabilidad_bruta_pct": <float | null>,
  "variacion_anual_pct": <float | null>,
  "tendencia": "alcista" | "estable" | "bajista" | null,
  "perfil_zona": "...",
  "demanda_alquiler": "alta" | "media" | "baja" | null,
  "obras_previstas": ["..."],
  "infraestructuras_previstas": ["..."],
  "oportunidad": "...",
  "riesgos": "...",
  "zona_tensionada": false,
  "ultima_actualizacion": "2026-05-XX",
  "verified": true,
  "fuentes": [{"campo": "...", "fuente": "...", "url": "...", "fechaConsulta": "..."}]
}
```

## Orden de los 21 lotes

Códigos oficiales y conteo de barrios:

| # | Distrito | Slug | Barrios |
|---|---|---|---|
| 01 | Centro | `centro` | 6 |
| 02 | Arganzuela | `arganzuela` | 7 |
| 03 | Retiro | `retiro` | 6 |
| 04 | Salamanca | `salamanca` | 6 |
| 05 | Chamartín | `chamartin` | 6 |
| 06 | Tetuán | `tetuan` | 6 |
| 07 | Chamberí | `chamberi` | 6 |
| 08 | Fuencarral-El Pardo | `fuencarral-el-pardo` | 8 |
| 09 | Moncloa-Aravaca | `moncloa-aravaca` | 7 |
| 10 | Latina | `latina` | 7 |
| 11 | Carabanchel | `carabanchel` | 7 |
| 12 | Usera | `usera` | 7 |
| 13 | Puente de Vallecas | `puente-de-vallecas` | 6 |
| 14 | Moratalaz | `moratalaz` | 6 |
| 15 | Ciudad Lineal | `ciudad-lineal` | 9 |
| 16 | Hortaleza | `hortaleza` | 6 |
| 17 | Villaverde | `villaverde` | 5 |
| 18 | Villa de Vallecas | `villa-de-vallecas` | 3 |
| 19 | Vicálvaro | `vicalvaro` | 4 |
| 20 | San Blas-Canillejas | `san-blas-canillejas` | 8 |
| 21 | Barajas | `barajas` | 5 |

Total: 131 barrios. Cobertura inicial: 0. Objetivo: 131/131.

## Cómo me hablarás

Cuando pegue un JSON, espero respuesta tipo:

```
✓ Lote X (Distrito Y) procesado: N fichas añadidas, M actualizadas
  Mojibake: [aplicado / no necesario]
  Markdown citations: [N retiradas / no había]
  Audit: 0 críticos / 0 medios / 0 avisos
  Pendientes restantes: 131 - cobertura
  Sanity check (3 fichas):
    - <slug>: precio €/m² razonable, rentabilidad cuadra
    - <slug>: ⚠ obra "X" sin fuente concreta — revisar
    - <slug>: ok
```

Si detectas alucinación o algo raro, **flagéalo**, no lo mergees a ciegas.

---

## Empezamos

Estoy a punto de pegarte el primer JSON (lote 04 — Salamanca, por estrategia).
Cuando lo tengas, ejecuta el pipeline y dime el resumen.
