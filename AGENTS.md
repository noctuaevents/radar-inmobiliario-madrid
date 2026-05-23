<!-- BEGIN:comunicacion -->
# Comunicación con el propietario

El usuario **no es programador ni experto en inmobiliaria**. En el chat, usa español
sencillo: evita jerga técnica (slug, MDX, deploy, parser…) y financiera sin explicar.
Di primero qué significa en la práctica y qué debe hacer él, si algo.

**Excepción:** textos públicos del portal (noticias, artículos, fichas) mantienen tono
profesional para inversores — ver subagente `@redactor`.
<!-- END:comunicacion -->

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:data-layer -->
# Capa de datos

## Estado actual (mayo 2026)

`data/distritos.json` — 21 distritos. Campos completados:

| Campo | Cobertura | Fuente | Origen |
|---|---|---|---|
| `precioMedio` (€/m² venta) | 21/21 | Idealista oferta abr 2026 | `data/_sources/idealista-venta-{slug}.tsv` |
| `alquilerM2` (€/m²/mes) | 21/21 | Idealista abr 2026 | `data/_sources/idealista-alquiler-{slug}.tsv` |
| `variacionAnual` (%) | 21/21 | Fotocasa may 2026 | `data/_sources/fotocasa-distrito-{slug}.html` |
| `transaccionesUltimoAno` | 21/21 | Ayuntamiento registral 2026 | `data/_sources/transacciones-distritos-2026.csv` |
| `rentabilidadBrutaPct` | 21/21 | Calculado (alquilerM2×12/precioMedio×100) | — |
| `variacionQuinquenal` | 0/21 | **Pendiente** — informe trimestral Idealista (CSV) | — |

`data/barrios-detalle.json` — 337 barrios. Precios de barrio sin verificación externa (cross-check los marca `sin_fuente`).

## Scripts de actualización

Cada fuente tiene un par parser + CLI. Todos los CLIs hacen dry-run por defecto; añade `--write` para persistir.

| Script | Qué actualiza | Fuente |
|---|---|---|
| `node scripts/update-venta.mjs` | `precioMedio` | TSVs Idealista venta por distrito |
| `node scripts/update-alquiler.mjs` | `alquilerM2` | TSVs Idealista alquiler por distrito |
| `node scripts/update-variacion.mjs` | `variacionAnual` | HTMLs Fotocasa por distrito |
| `node scripts/update-transacciones.mjs` | `transaccionesUltimoAno` | CSV Ayuntamiento |

## Auditoría cruzada

```
node scripts/cross-check-sources.mjs          # stdout
node scripts/cross-check-sources.mjs --write  # → data/_reports/cross-check.{md,json}
```

Cruza `distritos.json` contra todas las fuentes CSV/TSV/HTML disponibles. Clasifica cada campo como `match` (≤3%), `tolerable` (3–10%), `discrepancia` (>10%) o `sin_fuente`. Las discrepancias entre `precioMedio` Idealista (oferta) y Ayuntamiento (registral) son estructurales (~15–30%) y no indican error.

## Cómo añadir datos nuevos de Idealista (TSV)

1. Abre la URL del distrito en la sala de prensa de Idealista (venta o alquiler)
2. Copia la tabla entera (cabecera incluida)
3. Pega en `data/_sources/idealista-{venta|alquiler}-{slug}.tsv`
4. Ejecuta el script de actualización con `--write`

Slugs propios que difieren de Idealista: `san-blas-canillejas` → Idealista usa `san-blas`.

## Tests

```
npm test   # vitest — 104 tests (mayo 2026)
```
<!-- END:data-layer -->

<!-- BEGIN:noticias-workflow -->
# Noticias — redacción y publicación

Cuando el usuario pegue noticias en el chat (tabla de Perplexity, lista o texto
con enlaces), redáctalas como entradas del portal y publícalas. Una por archivo.

## Pasos

1. Por cada noticia, crea un borrador en `content/noticias/_inbox/{slug}.md`.
   `slug` = `AAAA-MM-DD-titular-en-kebab-case` (fecha de hoy, máx. 90 caracteres).
2. Valida: `npm run validate:noticias`.
3. Publica: `npm run noticias:publish {slug}` (mueve `_inbox/{slug}.md` → `{slug}.mdx`).
4. Avisa al usuario para que haga commit + push (el deploy es automático en Vercel).

Antes de redactar, descarta noticias cuya `fuente.url` ya exista en un `.mdx`
publicado o en `_inbox` (deduplicación). No inventes datos: cifras, plazos y
ubicaciones deben venir de la fuente.

## Formato del archivo

Frontmatter YAML obligatorio (ver `types/noticias.ts` y `scripts/validate-noticias.mjs`):

- `title` — titular reescrito, claro, sin clickbait.
- `fecha` — AAAA-MM-DD, fecha de publicación en el portal (hoy).
- `resumen` — máx. 200 caracteres, el dato clave.
- `fuente` — `{ nombre, url, fechaPublicacion }`. `url` http(s) real;
  `fechaPublicacion` es la fecha real del artículo original.
- `distritos` / `barrios` — arrays de slugs válidos (`data/distritos.json`,
  `data/barrios.json`). Infiere la zona por calles, plazas o estaciones. Vacíos
  si la noticia afecta a toda la ciudad.
- `tags` — kebab-case. Para obras/urbanismo añade tipo de actuación
  (`obra-publica` | `politica-vivienda` | `proyecto-privado` | `normativa-urbanistica`),
  estado (`anunciado` | `aprobado` | `en-licitacion` | `en-ejecucion` | `finalizado`)
  y promotor (`ayuntamiento-madrid` | `comunidad-de-madrid` | `promotora-privada`).
  Los tags determinan el color de la tarjeta (ver `lib/noticiasView.ts`).
- `categoria` — `mercado` (si mueve el precio del m²: precios, oferta, rentabilidad)
  o `profesional` (obras, urbanismo, transporte, seguridad, normativa).

Cuerpo: markdown 200-400 palabras, español de España, tono periodístico-analítico,
sin opinión. Termina con un párrafo `Fuente: [nombre del medio].`

## Búsqueda de noticias

El prompt maestro para buscar en Perplexity está en `docs/prompt-perplexity-noticias.md`.
El script `scripts/noticias-from-perplexity.mjs` (`npm run noticias:redactar`) hace
la redacción en lote a partir de un JSON; es opcional, para tandas grandes.
<!-- END:noticias-workflow -->
