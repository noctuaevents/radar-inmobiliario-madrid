# Sección /noticias — Spec de diseño

**Fecha:** 2026-05-20
**Stack:** Next.js 16 (App Router) · TypeScript · MDX · Anthropic SDK (Claude Haiku 4.5)
**Datos:** MDX en `content/noticias/`, config JSON en `data/`
**Coste estimado:** ~0,001–0,005 € por candidato procesado (Haiku 4.5 + prompt caching)

---

## 1. Contexto y objetivo

El sitio ya cubre datos (`/distritos`, `/barrios`, `/ranking/*`) y análisis evergreen (`/articulos`). Falta la pata de actualidad: piezas breves con fecha relevante que conviertan la web en un portal de consulta del mercado inmobiliario de Madrid.

Se crea una sección `/noticias` separada con piezas cortas (200–400 palabras), etiquetadas con los distritos/barrios afectados, alimentada por un pipeline semi-automático desde fuentes oficiales, del sector y prensa. Cada noticia se cruza con la base de datos existente: muestra el dato actual del distrito mencionado, y aparece en la página de ese distrito.

`/articulos` no se modifica en este spec, pero queda conceptualmente reservado para dos formatos futuros: análisis evergreen (lo que ya hay) y explicadores de impacto medio (600–900 palabras tipo "¿cómo afecta X a la vivienda en Madrid?"). Los explicadores se redactarán cuando aparezcan; no son parte de este MVP.

---

## 2. Decisiones tomadas (resumen)

| Decisión | Elección |
|---|---|
| Encaje editorial | Sección `/noticias` separada |
| Formatos en `/noticias` | Solo noticia breve (200–400 palabras) |
| Explicadores de impacto | Dentro de `/articulos` cuando se redacten |
| Modelo de producción | Pipeline semi-automático desde fuentes |
| Categorías de fuentes | Oficiales + portales del sector + prensa generalista/económica |
| Aprobación y publicación | Cola de candidatos en markdown + CLI git-native |
| Cruce con datos | Tags de distrito/barrio (auto-detección + revisión manual) |
| Redacción del draft | Híbrido: Claude API en pipeline + refinado opcional con ChatGPT/Perplexity |
| Trigger del pipeline | Comando local manual (`npm run noticias:ingest`) |

---

## 3. Rutas

| Ruta | Render | Contenido |
|---|---|---|
| `/noticias` | SSG | Listado paginado por fecha desc. Filtros: chips de distrito, tags temáticos. |
| `/noticias/[slug]` | SSG | Detalle de noticia. `generateStaticParams` desde slugs MDX. |
| `/noticias/distrito/[slug]` | SSG | Listado filtrado por distrito (mejor SEO que query-string). |

Las páginas de distrito (`/distritos/[slug]`) y barrio (`/barrios/[slug]`) reciben un nuevo bloque `UltimasNoticias` sin cambiar su ruta.

---

## 4. Estructura de ficheros

```
content/noticias/
├── _inbox/                              # candidatos sin publicar (gitignored)
│   └── 2026-05-20-boe-bono-alquiler.md
├── 2026-05-19-ine-ipv-q1-2026.mdx       # publicadas
└── 2026-05-18-idealista-informe-abril.mdx

scripts/
├── noticias-ingest.mjs                  # polla fuentes → _inbox con drafts
├── noticias-publish.mjs                 # _inbox/X.md → content/noticias/X.mdx
└── validate-noticias.mjs                # check de frontmatter y slugs

lib/
└── noticias.ts                          # capa de acceso (server-only)

data/
├── noticias-fuentes.json                # config de fuentes
└── noticias-seen.json                   # URLs ya procesadas (gitignored)

app/
├── noticias/
│   ├── page.tsx                         # /noticias
│   ├── [slug]/page.tsx                  # /noticias/[slug]
│   └── distrito/[slug]/page.tsx         # /noticias/distrito/[slug]
└── ...

components/
└── data/
    ├── NoticiaCard.tsx
    ├── NoticiaArticle.tsx
    ├── DistritosAfectados.tsx
    ├── UltimasNoticias.tsx
    ├── FuenteBadge.tsx
    └── FiltroDistritoChips.tsx
```

`_inbox/` y `noticias-seen.json` se añaden a `.gitignore`.

---

## 5. Modelo de datos

### Frontmatter de una noticia (`content/noticias/*.mdx`)

```yaml
---
title: "El INE confirma una subida del 5,1% del IPV en Madrid en el Q1 2026"
fecha: "2026-05-19"                              # ISO, fecha de publicación en el sitio
resumen: "El Índice de Precios de Vivienda del INE sitúa Madrid como la tercera CCAA con mayor variación. Salamanca y Chamberí lideran."
fuente:
  nombre: "INE"
  url: "https://ine.es/..."
  fechaPublicacion: "2026-05-18"                 # ISO, cuando la fuente publicó
distritos: ["salamanca", "chamberi"]             # slugs validados
barrios: []                                       # slugs validados, opcional
tags: ["precios", "ipv", "datos-oficiales"]
---
```

Campos obligatorios: `title`, `fecha`, `resumen`, `fuente.nombre`, `fuente.url`. `distritos`, `barrios`, `tags` son arrays (vacíos si no aplican).

### Tipos (en `types/noticias.ts`)

```ts
type NoticiaMeta = {
  slug: string                  // derivado del filename sin extensión
  title: string
  fecha: string                 // ISO
  resumen: string
  fuente: { nombre: string; url: string; fechaPublicacion: string }
  distritos: string[]
  barrios: string[]
  tags: string[]
}

type Noticia = NoticiaMeta & { content: string }  // MDX serializado
```

### Config de fuentes (`data/noticias-fuentes.json`)

```ts
type Fuente = {
  id: string                    // "ine-ipv"
  nombre: string                // "INE — IPV"
  categoria: "oficial" | "sector" | "prensa"
  tipo: "rss" | "html"
  url: string                   // URL del feed o página
  selector?: string             // CSS selector si tipo === "html"
  habilitada: boolean
}
```

Fuentes iniciales (lista no cerrada; arrancamos con 4–6 y ampliamos):

| Categoría | Fuente | Tipo |
|---|---|---|
| Oficial | INE — notas de prensa IPV | HTML |
| Oficial | BOE — sección vivienda | RSS |
| Oficial | Ayuntamiento de Madrid — sala de prensa | RSS |
| Oficial | Comunidad de Madrid — vivienda | HTML |
| Sector | Idealista — blog/informes | RSS |
| Sector | Fotocasa — estudios | RSS |
| Sector | Tinsa — IMIE | HTML |
| Prensa | Cinco Días — vivienda | RSS |
| Prensa | El Confidencial — vivienda | RSS |
| Prensa | Expansión — inmobiliario | RSS |

---

## 6. Pipeline de ingesta

### Comando

```
npm run noticias:ingest
```

### Flujo

```
1. Lee data/noticias-fuentes.json (solo fuentes habilitadas)

2. Por cada fuente:
   · Descarga feed/HTML
   · Si falla, log warning y continúa (no aborta el resto)
   · Compara URLs con data/noticias-seen.json
   · Filtra candidatos nuevos por keywords de relevancia Madrid
     (lista: "madrid", "comunidad de madrid", nombres de distritos, "CAM")

3. Por cada candidato nuevo:
   · Llama Anthropic SDK (claude-haiku-4-5-20251001) con prompt caching:
     - sistema (cacheado): estilo editorial + lista completa de
       distritos.json/barrios.json para auto-detección de slugs
     - usuario: título + extracto fuente + URL
   · Espera salida JSON estructurada:
     {
       titular: string,
       resumen: string,
       draft: string,             // markdown, 200–400 palabras
       distritos: string[],       // slugs detectados
       barrios: string[],
       tags: string[]
     }
   · Escribe content/noticias/_inbox/YYYY-MM-DD-slug.md
     con frontmatter completo + draft markdown

4. Append URL procesada a noticias-seen.json
   (lo hacemos por URL aunque el draft se descarte, para no reprocesar)

5. Imprime resumen: N candidatos nuevos en _inbox/, M fuentes fallidas
```

### Variables de entorno

- `ANTHROPIC_API_KEY` en `.env.local` (gitignored).
- El comando aborta con mensaje claro si falta.

### Resiliencia

- Errores por fuente no abortan el pipeline.
- Errores en una llamada Claude API se loguean y el candidato se salta (su URL NO se añade a `seen.json` para reintentar en la siguiente ejecución).
- Timeout por fuente: 30s.

---

## 7. Pipeline de publicación

### Comando

```
npm run noticias:publish <slug>
```

### Flujo

```
1. Abre content/noticias/_inbox/<slug>.md
2. Valida frontmatter:
   · Campos obligatorios presentes
   · fecha es ISO válida
   · cada slug en distritos[] existe en data/distritos.json
   · cada slug en barrios[] existe en data/barrios.json
   · fuente.url tiene esquema http(s)
3. Si validación falla: imprime errores y aborta sin tocar nada
4. Renombra .md → .mdx
5. Mueve a content/noticias/<slug>.mdx
6. Imprime confirmación con ruta final
```

El usuario hace `git add content/noticias/<slug>.mdx && git commit && git push`. Vercel hace deploy.

### Flujo de trabajo del usuario

```
1. npm run noticias:ingest
2. Revisar _inbox/, abrir el .md más prometedor
3. Editar draft: ajustar titular, refinar texto (opcional via ChatGPT/Perplexity)
4. Confirmar tags de distrito/barrio (corregir auto-detección si hace falta)
5. npm run noticias:publish 2026-05-20-boe-bono-alquiler
6. git add + commit + push
```

---

## 8. Capa de acceso a datos (`lib/noticias.ts`)

Server-only, mismo patrón que `lib/mdx.ts`:

```ts
getNoticias(): NoticiaMeta[]                          // todas, fecha desc
getNoticiaBySlug(slug: string): Noticia
getNoticiasByDistrito(slug: string, limit?: number): NoticiaMeta[]
getNoticiasByBarrio(slug: string, limit?: number): NoticiaMeta[]
getNoticiasByTag(tag: string): NoticiaMeta[]
getTagsUnicos(): string[]
```

Implementación: `fs.readdirSync` sobre `content/noticias/`, `gray-matter` para frontmatter, contenido MDX renderizado con `next-mdx-remote` en el page.

---

## 9. Componentes

| Componente | Props clave | Función |
|---|---|---|
| `NoticiaCard` | `noticia: NoticiaMeta` | Tarjeta de listado: fecha, titular, resumen, chips distrito, `FuenteBadge`. |
| `NoticiaArticle` | `noticia: Noticia` | Detalle: header (fecha, fuente, distritos), cuerpo MDX, footer con `DistritosAfectados`. |
| `DistritosAfectados` | `slugs: string[]` | Bloque que renderiza mini-cards con precio actual y variación de cada distrito mencionado. Lee de `getDistritoBySlug`. |
| `UltimasNoticias` | `distritoSlug: string`, `limit?: number` | Embebible en `/distritos/[slug]`. Llama `getNoticiasByDistrito`. Link a `/noticias/distrito/[slug]` para ver todas. |
| `FuenteBadge` | `fuente: { nombre, url }` | Pill con nombre + link externo (`rel="nofollow noopener"`). |
| `FiltroDistritoChips` | `selected?: string` | Chip-bar horizontal scrollable con los 21 distritos. Click navega a `/noticias/distrito/[slug]`. |

Sistema visual: mismos tokens que el resto del sitio (emerald acento, slate-* texto, Inter). `PriceBadge` ya existente se reusa en `DistritosAfectados`.

---

## 10. Integración con las páginas existentes

### `/distritos/[slug]`

Añadir bloque `UltimasNoticias` debajo del contenido actual:

```tsx
<UltimasNoticias distritoSlug={distrito.slug} limit={5} />
```

Si no hay noticias para ese distrito, el componente renderiza `null` (no muestra bloque vacío).

### `/barrios/[slug]`

Mismo patrón con `getNoticiasByBarrio`.

### Página de inicio (`/`)

Fuera de scope en este spec, pero la columna derecha del split podría incluir, en una iteración posterior, un mini-bloque "Últimas noticias" con 3 piezas.

---

## 11. Validación y CI

### `scripts/validate-noticias.mjs`

Para cada `.mdx` en `content/noticias/`:

- Frontmatter parseable
- Campos obligatorios presentes
- `fecha` y `fuente.fechaPublicacion` son ISO válidas
- Cada slug en `distritos[]` existe en `data/distritos.json`
- Cada slug en `barrios[]` existe en `data/barrios.json`
- `fuente.url` tiene esquema http(s)
- Slug del archivo (filename sin extensión) es único

Imprime errores agrupados por archivo y `exit 1` si hay alguno.

### Scripts en `package.json`

```json
{
  "noticias:ingest": "node scripts/noticias-ingest.mjs",
  "noticias:publish": "node scripts/noticias-publish.mjs",
  "validate:noticias": "node scripts/validate-noticias.mjs"
}
```

`validate:noticias` se añade al pipeline de validación previo a build.

---

## 12. SEO

Cada `/noticias/[slug]` exporta `generateMetadata`:

```ts
{
  title: `${noticia.title} · Radar Inmobiliario Madrid`,
  description: noticia.resumen,
  openGraph: {
    type: "article",
    publishedTime: noticia.fecha,
    tags: noticia.tags
  },
  keywords: [...noticia.tags, ...noticia.distritos]
}
```

Sitemap (cuando exista) incluye las rutas de `/noticias/*` y `/noticias/distrito/*`.

---

## 13. Riesgos

1. **Fuentes inestables.** RSS de oficiales puede caer. El pipeline tolera fuentes individuales caídas sin abortar.
2. **Auto-detección imperfecta.** Si la fuente menciona un barrio que no tiene slug en el dataset, los tags vendrán vacíos o incompletos. Mitigación: revisión humana antes de `publish`.
3. **Sesgo en temas sensibles.** Regulación o política pueden traer sesgos del modelo. Mitigación: revisión humana siempre obligatoria; nunca hay auto-publish.
4. **Duplicados entre fuentes.** Si dos medios cubren el mismo hecho, ambos entran al inbox. El usuario decide cuál publicar (o ninguno). No se intenta deduplicar automáticamente en el MVP.
5. **Coste API.** Haiku 4.5 con caching es muy barato, pero si se procesan cientos de candidatos al día puede sumar. Límite blando: el comando avisa si el inbox supera 20 candidatos sin publicar.

---

## 14. Fuera del MVP

- Newsletter automática con digest de noticias (los datos del JSON de suscriptores quedan listos).
- Feed RSS de salida (`/noticias/feed.xml`).
- Búsqueda full-text dentro de noticias.
- Detección automática de duplicados entre fuentes.
- Comentarios.
- Auto-publish (siempre habrá revisión humana entre `_inbox` y publicado).
- Traducciones.
- Métricas de lectura.
- GitHub Action programada (se puede añadir reusando el mismo script).
- Bloque "Últimas noticias" en la home.

---

## 15. Resumen de archivos a crear/modificar

**Crear:**

- `app/noticias/page.tsx`
- `app/noticias/[slug]/page.tsx`
- `app/noticias/distrito/[slug]/page.tsx`
- `lib/noticias.ts`
- `types/noticias.ts`
- `components/data/NoticiaCard.tsx`
- `components/data/NoticiaArticle.tsx`
- `components/data/DistritosAfectados.tsx`
- `components/data/UltimasNoticias.tsx`
- `components/data/FuenteBadge.tsx`
- `components/data/FiltroDistritoChips.tsx`
- `scripts/noticias-ingest.mjs`
- `scripts/noticias-publish.mjs`
- `scripts/validate-noticias.mjs`
- `data/noticias-fuentes.json` (con 4–6 fuentes iniciales)
- `content/noticias/_inbox/.gitkeep`

**Modificar:**

- `app/distritos/[slug]/page.tsx` — embeber `<UltimasNoticias />`
- `app/barrios/[slug]/page.tsx` — embeber `<UltimasNoticias />`
- `package.json` — añadir scripts y dependencia `@anthropic-ai/sdk`
- `.gitignore` — `content/noticias/_inbox/`, `data/noticias-seen.json`, `.env.local`
- Layout/header — añadir link a `/noticias` en la nav principal
