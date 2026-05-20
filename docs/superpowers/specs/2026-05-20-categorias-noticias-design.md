# Categorías de Noticias

**Fecha:** 2026-05-20
**Rama:** feature/noticias

## Objetivo

Clasificar automáticamente cada noticia en una de dos categorías mutuamente excluyentes, sin intervención manual. Mostrar la categoría como badge en cada card y como filtro funcional en `/noticias`.

## Categorías

| Valor | Descripción |
|-------|-------------|
| `mercado` | La noticia refleja o mueve el precio del m² en Madrid: datos de precios, estudios de mercado, tendencias de compraventa, rentabilidad, accesibilidad, alquiler como activo inversor. |
| `profesional` | Actualidad del sector inmobiliario sin impacto directo en precios: formación, herramientas, noticias corporativas, normativa profesional, fiscal general no ligada a precio. |

## Arquitectura

### 1. Schema de datos

Se añade `categoria` como campo obligatorio al tipo `NoticiaMeta` en `types/noticias.ts`:

```ts
export type NoticiaCategoria = 'mercado' | 'profesional'

export interface NoticiaMeta {
  slug: string
  title: string
  fecha: string
  resumen: string
  fuente: NoticiaFuente
  distritos: string[]
  barrios: string[]
  tags: string[]
  categoria: NoticiaCategoria   // nuevo
}
```

El campo se escribe en el frontmatter YAML de cada `.mdx`.

`lib/noticias.ts` recibe dos helpers nuevos:
- `getNoticiasByCategoria(cat: NoticiaCategoria, limit?)` — filtra por categoría
- `getCategoriasUnicas()` — devuelve las categorías presentes (para el filtro dinámico)

### 2. Ingest — asignación automática por Claude Haiku

`scripts/noticias-ingest.mjs` — cambios en `buildSystemPrompt`:

- Se añade `categoria` a la lista de campos del JSON de respuesta.
- Se incluyen las reglas de clasificación explícitas en el prompt del sistema.
- `writeCandidateFromDraft` escribe `categoria` en el frontmatter.
- `draftWithClaude` no necesita cambios estructurales (ya recoge el JSON completo).

Regla de clasificación para el prompt:
```
categoria: "mercado" si la noticia refleja o mueve el precio del m² en Madrid
(datos de precios, estudios de mercado, tendencias de compraventa, rentabilidad,
accesibilidad, alquiler como activo inversor). "profesional" en cualquier otro caso.
```

### 3. UI

**`NoticiaCard`** — badge visual junto al nombre de la fuente:
- `mercado` → color azul/índigo
- `profesional` → color gris neutro
- No es clickable, solo informativo

**`FiltroCategoriaChips`** — nuevo componente en `/noticias`:
- Sigue la convención de `FiltroDistritoChips`
- Tres estados: `todos` (defecto) | `mercado` | `profesional`
- Filtro reflejado en URL como `?categoria=mercado` (enlazable, compatible con back/forward)
- Combina con filtro de distritos de forma independiente (ambos activos a la vez)

**`UltimasNoticias`** — sin cambios. Muestra las más recientes de cualquier categoría.

### 4. Backfill

Script one-shot `scripts/backfill-categoria.mjs`:
1. Lee cada `.mdx` de `content/noticias/`
2. Llama a Claude Haiku con título + resumen
3. Escribe `categoria` en el frontmatter
4. Ejecución: `node scripts/backfill-categoria.mjs --write`

Aplica a las 4 noticias ya publicadas. El script se mantiene en repo como utilidad futura.

## Flujo de datos

```
RSS feed
  → noticias-ingest.mjs
  → Claude Haiku (JSON: ..., categoria: "mercado"|"profesional")
  → _inbox/*.md (frontmatter con categoria)
  → noticias:publish
  → content/noticias/*.mdx
  → lib/noticias.ts (getNoticias, getNoticiasByCategoria)
  → /noticias (FiltroCategoriaChips + NoticiaCard badge)
```

## Archivos afectados

| Archivo | Cambio |
|---------|--------|
| `types/noticias.ts` | Añadir `NoticiaCategoria` y campo `categoria` a `NoticiaMeta` |
| `lib/noticias.ts` | Añadir `getNoticiasByCategoria`, `getCategoriasUnicas`, leer `categoria` en `readAll` |
| `scripts/noticias-ingest.mjs` | Actualizar `buildSystemPrompt` y `writeCandidateFromDraft` |
| `scripts/backfill-categoria.mjs` | Script nuevo one-shot |
| `components/noticias/NoticiaCard.tsx` | Añadir badge de categoría |
| `components/noticias/FiltroCategoriaChips.tsx` | Componente nuevo |
| `app/noticias/page.tsx` | Integrar `FiltroCategoriaChips` y filtrado por categoría |
| `content/noticias/*.mdx` | Backfill: añadir `categoria` a las 4 noticias existentes |

## Fuera de alcance

- Subcategorías dentro de `mercado` o `profesional`
- Filtro de categoría en páginas de distrito/barrio
- Edición manual de categoría tras el ingest
