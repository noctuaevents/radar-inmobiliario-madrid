# Búsqueda global con typeahead

**Fecha**: 2026-05-17
**Estado**: Diseño aprobado · pendiente de implementación

## Context

El sitio expone hoy 21 distritos principalmente a través del mapa de la home. El mapa funciona en desktop pero es **incómodo en móvil**, **no es accesible por teclado**, y no permite saltar directamente a "Salamanca" si el usuario lo escribe. Una búsqueda en el Header sirve como atajo y como mejora clara de accesibilidad y discoverability.

Esta versión cubre solo distritos. Está diseñada para escalar a barrios y artículos en sesiones futuras (extender el índice es trivial), pero hoy se queda en lo mínimo accionable.

## Scope

**Incluye**:
- Componente `SearchBox` (`'use client'`) en `Header.tsx`.
- Índice cliente con los 21 distritos (nombre + slug), pasado como prop desde el server.
- Filtrado por substring sobre nombre normalizado (sin acentos, lowercase).
- Dropdown con hasta 8 resultados, navegación con teclado, click para navegar.
- Versión móvil: icono lupa que expande un overlay full-width.
- Accesibilidad: combobox ARIA, navegación con ↑/↓/Enter/Esc.

**No incluye** (decisión explícita del brainstorming):
- Indexado de barrios (~128) — pendiente de sesión futura.
- Indexado de artículos MDX — pendiente.
- Indexado de páginas estáticas (Sobre, legales).
- Página `/buscar?q=...` (no se necesita con 21 items).
- Atajo de teclado tipo `⌘+K` (solo input visible).
- Búsqueda fuzzy con `fuse.js` (la lib añade ~30KB para 21 items, overkill).

## Architecture

```
Header.tsx  (Server Component existente)
  │
  ├──► <SearchBox items={getDistritos().map(toItem)} />   ← NUEVO
  │       │  ('use client')
  │       │  - filtrado en cliente
  │       │  - useRouter().push() on selección
  │       │  - keyboard nav
  │       └─ <ResultadoItem /> × N
  │
  └─ (resto del Header sin cambios)
```

### Componentes nuevos

| Archivo | Tipo | Responsabilidad |
|---|---|---|
| `components/layout/SearchBox.tsx` | Client | Input + dropdown + lógica de filtrado y teclado |
| (modificación) `components/layout/Header.tsx` | Server | Importar `getDistritos`, pasar items serializados a `SearchBox` |

### Tipo de dato del índice

```ts
interface SearchItem {
  slug: string
  nombre: string
  tipo: 'distrito'   // preparado para extender a 'barrio' | 'articulo' después
  href: string       // ej. '/distritos/salamanca'
}
```

Construcción server-side en Header:

```ts
const items: SearchItem[] = getDistritos().map((d) => ({
  slug: d.slug,
  nombre: d.nombre,
  tipo: 'distrito',
  href: `/distritos/${d.slug}`,
}))
```

## Components — detalle

### `SearchBox`

#### Estado interno

```ts
const [query, setQuery]       = useState('')
const [open, setOpen]         = useState(false)
const [activeIdx, setActive]  = useState(0)
const inputRef                = useRef<HTMLInputElement>(null)
```

#### Filtrado

```ts
const results = useMemo(() => {
  if (!query.trim()) return []
  const q = normalize(query)
  return items
    .filter((it) => normalize(it.nombre).includes(q))
    .slice(0, 8)
}, [query, items])
```

`normalize()` extrae a `lib/format.ts` (o duplicar la `normalizeStr` ya en `MapaMadrid.tsx` si no se quiere refactor todavía):

```ts
function normalize(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}
```

#### Comportamiento

| Evento | Acción |
|---|---|
| Focus en input | `setOpen(true)` si hay query |
| Blur (con 150 ms delay) | `setOpen(false)` — el delay permite que el click en un resultado registre antes de cerrar |
| `onChange` | `setQuery(e.target.value); setActive(0); setOpen(true)` |
| `Enter` | Si hay resultados → `router.push(results[activeIdx].href)`; `setOpen(false)`; `inputRef.current?.blur()` |
| `↓` | `setActive(i => Math.min(i + 1, results.length - 1))` |
| `↑` | `setActive(i => Math.max(i - 1, 0))` |
| `Esc` | `setOpen(false); setQuery('')` |
| Click en resultado | `router.push(item.href); setOpen(false)` |

#### Render

- Desktop: `<input type="search" placeholder="Buscar distrito...">` con icono lupa a la izquierda dentro de un wrapper `relative`.
- Dropdown absoluto debajo del input, `z-40`, fondo blanco, sombra, borde slate-200, máximo 8 ítems.
- Cada resultado: chip pequeño "Distrito" (badge slate) + nombre + flecha `→`. Item activo (`activeIdx`) con `bg-slate-50`.
- Sin resultados: `<li>No hemos encontrado nada para "{query}"</li>` en `text-slate-400 text-sm`.

#### Versión móvil

- Detectar móvil con clases responsive (`hidden md:flex` para el input + `md:hidden` para el icono).
- En móvil: solo botón con icono lupa que abre un overlay full-screen (`fixed inset-0 bg-white z-50`). El overlay contiene el mismo `SearchBox` en grande. Cerrar overlay con icono `X` o tras seleccionar resultado.
- Implementación: extraer el contenido del SearchBox a `SearchBoxBody` y usar dos wrappers (inline + overlay) que renderizan el mismo body.

#### Accesibilidad

```tsx
<div role="combobox" aria-expanded={open} aria-haspopup="listbox" aria-owns="search-results">
  <input
    aria-controls="search-results"
    aria-activedescendant={open ? `search-result-${activeIdx}` : undefined}
    autoComplete="off"
  />
  {open && (
    <ul id="search-results" role="listbox">
      {results.map((r, i) => (
        <li
          id={`search-result-${i}`}
          role="option"
          aria-selected={i === activeIdx}
          key={r.slug}
        >…</li>
      ))}
    </ul>
  )}
</div>
```

## Integración en Header.tsx

- Header sigue siendo Server Component.
- Importar `getDistritos` y construir el array `items`.
- Insertar `<SearchBox items={items} />` entre el bloque de navegación principal y el lado derecho (newsletter CTA / móvil burger).
- En layouts donde el Header tiene poco espacio (sticky en scroll), considerar `max-w-xs` para el input.

## Edge cases

| Caso | Comportamiento |
|---|---|
| Query vacío | Dropdown cerrado, sin resultados renderizados. |
| 0 resultados | Mensaje "No hemos encontrado nada para …". |
| Tilde mismatch ("chamberi" vs "Chamberí") | Coincide gracias a `normalize()`. |
| Mayúsculas/minúsculas | Insensible. |
| Query con espacios sobrantes | `trim()` antes de filtrar. |
| Item activeIdx out-of-range tras filtrar | Reset a 0 en cada `onChange`. |
| Click en resultado durante el delay de blur | Funciona (timeout protege). |
| Hidratación SSR | Server renderiza con `open=false`, `query=''` → no hay mismatch. |

## Testing plan

Crear `__tests__/search-box.test.tsx`.

1. **Filtrado simple**: query `"sala"` → resultado contiene Salamanca.
2. **Acento-insensible**: query `"chamberi"` → resultado contiene "Chamberí".
3. **Case-insensible**: query `"USERA"` → resultado contiene "Usera".
4. **0 resultados**: query `"xxx"` → mensaje "No hemos encontrado nada".
5. **Enter navega al primer resultado**: query `"sala"` + `Enter` → `useRouter().push` llamado con `/distritos/salamanca`.
6. **Esc cierra y limpia**: abrir, escribir, `Esc` → dropdown cerrado, input vacío.
7. **Navegación con flechas**: dos resultados, `↓` cambia `aria-selected` al segundo.

## Acceptance criteria

- [ ] Input visible en el Header en desktop, icono lupa en móvil.
- [ ] Tipear "sala" muestra dropdown con Salamanca.
- [ ] Click en un resultado navega a `/distritos/[slug]`.
- [ ] `Enter` navega al primer resultado (o al `activeIdx` actual).
- [ ] `Esc` cierra y limpia.
- [ ] No hay errores de hidratación en consola.
- [ ] Accesibilidad: navegable con teclado de principio a fin.
- [ ] `npm run lint`, `npm test` (con los 7 nuevos), `npm run build` pasan.

## Estimación de complejidad

🟢 **Baja**. Un componente cliente con estado básico, sin dependencias nuevas. Riesgo principal: el patrón blur-with-delay y la versión móvil con overlay. Tiempo estimado: 1,5-2 h con tests.

## Notas para sesiones futuras (escalado del índice)

Cuando se quieran añadir barrios y/o artículos al índice:

1. Extender `SearchItem.tipo` con `'barrio' | 'articulo'`.
2. Concatenar `getBarrios().map(toBarrioItem)` y `getArticulos().map(toArticuloItem)` al array `items` en Header.
3. Mostrar el badge según `tipo` con colores distintos (slate para distrito, sky para barrio, emerald para artículo).
4. Si el índice supera ~200 items, considerar agrupar resultados por tipo en el dropdown.
5. Cuando supere ~500 items, plantearse `fuse.js` o trasladar a búsqueda server-side con un endpoint `/api/search`.
