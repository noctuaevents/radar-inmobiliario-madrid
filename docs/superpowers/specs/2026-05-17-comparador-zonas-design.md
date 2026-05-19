# Comparador de zonas

**Fecha**: 2026-05-17
**Estado**: Diseño aprobado · pendiente de implementación

## Context

El sitio cubre 3 públicos: lector editorial (SEO), inversor y comprador particular. La página de distrito (`/distritos/[slug]`) muestra un análisis profundo de **una** zona, pero hoy no existe forma de **comparar dos o más distritos lado a lado**. Esto es justo lo que un comprador o inversor hace mentalmente antes de decidir, y además es una página altamente compartible y muy fuerte para SEO long-tail (búsquedas tipo *"Salamanca vs Chamberí precio"*).

El objetivo es una vista nueva `/comparar` que toma 2-4 distritos por query string y los presenta como tabla, reutilizando exclusivamente datos y utilidades que ya existen en el proyecto.

## Scope

**Incluye**:
- Nueva ruta `/comparar` (Server Component que lee `searchParams`).
- Selector con 4 dropdowns nativos (`<select>`) sincronizados con la URL.
- Tabla comparativa con 5 filas de métricas básicas.
- Estado vacío cuando hay menos de 2 distritos válidos seleccionados.
- Tests de los 3 casos clave (2/3/4 entidades, slug inválido, sincronía query↔UI).

**No incluye** (decisiones explícitas del brainstorming):
- Barrios ni zonas especiales (solo distritos).
- Resaltado de "ganador/perdedor" por fila.
- Fila de perfil descriptivo (texto largo).
- Sparklines o mini-gráficos.
- Compartir en redes con `og:image` dinámica (queda como mejora futura).

## Architecture

### Ruta y data flow

```
/comparar?a=salamanca&b=chamberi[&c=...&d=...]
   │
   ▼
app/comparar/page.tsx  (Server Component)
   │  - lee searchParams
   │  - getDistritoBySlug(slug) por cada param a/b/c/d
   │  - filtra slugs inválidos silenciosamente
   │
   ├──► <ComparadorSelector />     (Client Component)
   │         - 4 <select> nativos
   │         - useRouter().replace(`/comparar?...`) on change
   │
   └──► <ComparadorTabla />         (Server Component puro)
             - tabla con 5 filas × N columnas
             - link "Ver detalle →" por columna
```

La URL es la **única fuente de verdad** del estado. No hay `useState` para la selección — todo cambio dispara una navegación que re-renderiza el server component.

### Componentes nuevos

| Archivo | Tipo | Responsabilidad |
|---|---|---|
| `app/comparar/page.tsx` | Server | Leer params, resolver distritos, renderizar selector + tabla, metadata SEO |
| `components/comparar/ComparadorSelector.tsx` | Client | 4 `<select>` con los 21 distritos; sincroniza con URL vía `useRouter` |
| `components/comparar/ComparadorTabla.tsx` | Server | Render de la tabla (puro presentacional) |

### Reutilización

- `getDistritoBySlug`, `getDistritos` de [lib/data.ts](../../lib/data.ts).
- Colores de variación: replicar el patrón `text-emerald-600` / `text-rose-500` / `text-slate-500` ya usado en `app/page.tsx` y la página de distrito. No crear utility nueva todavía.
- `mesAnio()` ya definida en `app/distritos/[slug]/page.tsx` — si se reutiliza, extraer a `lib/format.ts`.

## Components — detalle

### `app/comparar/page.tsx`

```ts
interface Props {
  searchParams: Promise<{ a?: string; b?: string; c?: string; d?: string }>
}

export const metadata: Metadata = {
  title: 'Comparador de distritos',
  description: 'Compara hasta 4 distritos de Madrid lado a lado: precio €/m², variación anual y ranking.',
}

export default async function ComparadorPage({ searchParams }: Props) {
  const params = await searchParams
  const slugs = [params.a, params.b, params.c, params.d].filter(Boolean) as string[]
  const distritos = slugs
    .map((slug) => getDistritoBySlug(slug))
    .filter((d): d is Distrito => Boolean(d))

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1>Comparador de distritos</h1>
      <ComparadorSelector
        distritos={getDistritos()}
        seleccion={[params.a, params.b, params.c, params.d]}
      />
      {distritos.length >= 2 ? (
        <ComparadorTabla distritos={distritos} />
      ) : (
        <EmptyState />
      )}
    </div>
  )
}
```

### `ComparadorSelector` (client)

- 4 `<select>` con `<option value="">— vacío —</option>` + 21 opciones de distritos.
- `onChange` construye un nuevo objeto de params y llama `router.replace('/comparar?' + new URLSearchParams(params))`.
- Usa `useRouter` y `usePathname` de `next/navigation`.
- No tiene estado propio — `value` viene de la prop `seleccion`.

### `ComparadorTabla` (server)

Tabla HTML semántica (`<table>`) con `overflow-x-auto` en móvil. Estructura:

| | Distrito A | Distrito B | … |
|---|---|---|---|
| (header) | Nombre + link "Ver detalle →" | Nombre + link | … |
| Precio €/m² | 10.189 € | 8.992 € | … |
| Variación anual | +6,3% (verde) | +14,2% (verde) | … |
| Ranking | #1 | #2 | … |
| Nº barrios | 4 | 4 | … |
| Datos | abril 2026 | abril 2026 | "Pendientes" |

- Variación: `text-emerald-600` si ≥0, `text-rose-500` si <0.
- Si `ultimaActualizacion` está vacío, mostrar "Pendientes" en `text-amber-600`.

## Edge cases

| Caso | Comportamiento |
|---|---|
| Sin query params | Estado vacío: "Elige al menos 2 distritos para comparar." |
| 1 solo slug válido | Estado vacío con el slug preseleccionado en el selector. |
| Slug inválido (`?a=zzz`) | Ignorar silenciosamente. No mostrar error. |
| Slugs duplicados (`?a=salamanca&b=salamanca`) | Permitir (no es error). UX raro pero la URL manda. |
| Más de 4 params | Ignorar e/f/… (solo a, b, c, d se leen). |

## Testing plan

Crear `__tests__/comparar.test.tsx`. Stack ya en uso (Vitest + Testing Library).

1. **Render con 2 distritos válidos** → la tabla tiene 2 columnas y 5 filas.
2. **Render con 4 distritos válidos** → la tabla tiene 4 columnas.
3. **Slug inválido en `?a=zzz&b=salamanca`** → tabla con 1 columna, estado vacío (porque <2).
4. **Estado vacío** (sin params) → renderiza el mensaje "Elige al menos 2 distritos".
5. **Comparador selector** → al cambiar un `<select>`, llama a `router.replace` con la URL esperada (mock).

## Acceptance criteria

- [ ] `/comparar?a=salamanca&b=chamberi` muestra tabla con 2 columnas.
- [ ] Cambiar un dropdown actualiza la URL sin recargar.
- [ ] La URL es compartible y reproducible (copy/paste pega el estado).
- [ ] La página puntúa Lighthouse SEO ≥ 95 (es server-rendered).
- [ ] `npm run lint`, `npm test`, `npm run build` pasan.
- [ ] Aparece en el sitemap (verificar `app/sitemap.ts` si existe, si no, queda como nota para sitemap dinámico futuro).

## Estimación de complejidad

🟡 **Media**. 3 componentes nuevos, sin nueva dependencia, sin nuevos datos. Riesgo principal: orquestar correctamente la sincronía URL↔selects sin parpadeos. Tiempo estimado: 2-3 h.
