# Indicadores Calidad de Vida — Ficha de Distrito — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Añadir una sección "Calidad de vida" en `/distritos/[slug]` con 5 tarjetas (Transporte, Equipamientos, Verde urbano, Demografía, Seguridad), cada una con valoración Alta/Media/Baja calculada respecto a la media de los 21 distritos.

**Architecture:** Componente servidor `IndicadoresDistrito` que lee todos los indicadores con `getIndicadores()`, calcula medias y desviaciones típicas en render, y devuelve el JSX. Se inserta en la página de distrito entre los KPIs de precio y el grid principal. La lógica de valoración vive en el propio componente (es presentación, no datos).

**Tech Stack:** Next.js 15 (Server Components), TypeScript, Tailwind CSS, Vitest

---

## Mapa de archivos

| Acción | Archivo | Responsabilidad |
|---|---|---|
| Crear | `components/data/IndicadoresDistrito.tsx` | Componente completo con lógica de valoración y render de 5 tarjetas |
| Crear | `__tests__/components/IndicadoresDistrito.test.tsx` | Tests de la función de valoración y render |
| Modificar | `app/distritos/[slug]/page.tsx:177` | Insertar `<IndicadoresDistrito slug={slug} />` |

---

## Task 1: Tests de la función de valoración

**Files:**
- Create: `__tests__/components/IndicadoresDistrito.test.tsx`

- [ ] **Paso 1: Crear el archivo de tests**

```typescript
// __tests__/components/IndicadoresDistrito.test.tsx
import { describe, it, expect } from 'vitest'
import { valorar } from '@/components/data/IndicadoresDistrito'

describe('valorar', () => {
  const todos = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] // media=5.5, desv≈3.03

  it('devuelve Alta cuando el valor supera media + 0.5·desv', () => {
    expect(valorar(10, todos)).toBe('Alta')
  })

  it('devuelve Baja cuando el valor está por debajo de media - 0.5·desv', () => {
    expect(valorar(1, todos)).toBe('Baja')
  })

  it('devuelve Media cuando el valor está en el rango central', () => {
    expect(valorar(5, todos)).toBe('Media')
  })

  it('con invertida=true, valor bajo resulta en Alta', () => {
    expect(valorar(1, todos, true)).toBe('Alta')
  })

  it('con invertida=true, valor alto resulta en Baja', () => {
    expect(valorar(10, todos, true)).toBe('Baja')
  })

  it('devuelve Media si el array de referencia está vacío', () => {
    expect(valorar(5, [])).toBe('Media')
  })

  it('devuelve Media si el valor es null', () => {
    expect(valorar(null, todos)).toBe('Media')
  })
})
```

- [ ] **Paso 2: Ejecutar tests para confirmar que fallan (función no existe aún)**

```bash
npm test -- IndicadoresDistrito
```

Resultado esperado: error `Cannot find module '@/components/data/IndicadoresDistrito'`

---

## Task 2: Componente `IndicadoresDistrito`

**Files:**
- Create: `components/data/IndicadoresDistrito.tsx`

- [ ] **Paso 3: Crear el componente con la función `valorar` exportada y las 5 tarjetas**

```tsx
// components/data/IndicadoresDistrito.tsx
import type { ReactNode } from 'react'
import { getIndicadores } from '@/lib/data'

type Valoracion = 'Alta' | 'Media' | 'Baja'

export function valorar(
  valor: number | null,
  todos: (number | null)[],
  invertida = false
): Valoracion {
  const validos = todos.filter((v): v is number => v !== null)
  if (valor === null || validos.length === 0) return 'Media'

  const media = validos.reduce((a, b) => a + b, 0) / validos.length
  const desv = Math.sqrt(
    validos.reduce((a, b) => a + Math.pow(b - media, 2), 0) / validos.length
  )

  const v = invertida ? -valor : valor
  const m = invertida ? -media : media

  if (v > m + 0.5 * desv) return 'Alta'
  if (v < m - 0.5 * desv) return 'Baja'
  return 'Media'
}

const BADGE: Record<Valoracion, string> = {
  Alta:  'bg-emerald-100 text-emerald-800',
  Media: 'bg-yellow-100 text-yellow-800',
  Baja:  'bg-red-100 text-red-800',
}

const BARRA: Record<Valoracion, [string, string, string]> = {
  Alta:  ['bg-emerald-200', 'bg-emerald-200', 'bg-emerald-500'],
  Media: ['bg-emerald-200', 'bg-yellow-400',  'bg-slate-100'],
  Baja:  ['bg-slate-100',   'bg-slate-100',   'bg-red-500'],
}

const ETIQUETAS: Record<Valoracion, [string, string, string]> = {
  Alta:  ['text-slate-300', 'text-slate-300', 'text-emerald-600 font-semibold'],
  Media: ['text-slate-300', 'text-yellow-500 font-semibold', 'text-slate-300'],
  Baja:  ['text-red-500 font-semibold', 'text-slate-300', 'text-slate-300'],
}

function Tarjeta({
  titulo,
  valoracion,
  detalle,
}: {
  titulo: string
  valoracion: Valoracion
  detalle: ReactNode
}) {
  const [b1, b2, b3] = BARRA[valoracion]
  const [e1, e2, e3] = ETIQUETAS[valoracion]
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4">
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 pb-2 border-b border-slate-100">
        {titulo}
      </p>
      <span className={`inline-block text-sm font-bold px-3 py-1 rounded-full ${BADGE[valoracion]}`}>
        {valoracion}
      </span>
      <div className="flex gap-1 mt-3 mb-1">
        <div className={`h-1 flex-1 rounded-full ${b1}`} />
        <div className={`h-1 flex-1 rounded-full ${b2}`} />
        <div className={`h-1 flex-1 rounded-full ${b3}`} />
      </div>
      <div className="flex justify-between mb-3">
        <span className={`text-[9px] ${e1}`}>
          {titulo === 'Seguridad' ? 'Alta' : 'Baja'}
        </span>
        <span className={`text-[9px] ${e2}`}>Media</span>
        <span className={`text-[9px] ${e3}`}>
          {titulo === 'Seguridad' ? 'Baja' : 'Alta'}
        </span>
      </div>
      <div className="border-t border-slate-100 pt-3 space-y-1.5 text-[10px] text-slate-400">
        {detalle}
      </div>
    </div>
  )
}

function fmt(n: number | null, sufijo = ''): string {
  if (n === null) return '—'
  return n.toLocaleString('es-ES') + sufijo
}

interface Props {
  slug: string
}

export function IndicadoresDistrito({ slug }: Props) {
  const todos = getIndicadores()
  const ind = todos.find((i) => i.slug === slug)
  if (!ind) return null

  // Arrays de referencia para calcular medias (todos los distritos)
  const todosTransporte   = todos.map((i) => i.estacionesMetroCercanias)
  const todosEquip        = todos.map((i) =>
    (i.centrosEducativos ?? 0) + (i.centrosSalud ?? 0) +
    (i.bibliotecas ?? 0) + (i.instalacionesDeportivas ?? 0)
  )
  const todosVerde        = todos.map((i) => i.superficieVerdePorHab)
  const todosRenta        = todos.map((i) => i.rentaMediaHogar?.valor ?? null)
  const todosSeguridad    = todos.map((i) => i.infraccionesPor1000Hab?.valor ?? null)

  const equipInd =
    (ind.centrosEducativos ?? 0) + (ind.centrosSalud ?? 0) +
    (ind.bibliotecas ?? 0) + (ind.instalacionesDeportivas ?? 0)

  const hasDatos =
    ind.estacionesMetroCercanias !== null ||
    ind.centrosEducativos !== null ||
    ind.superficieVerdePorHab !== null ||
    ind.rentaMediaHogar.valor !== null ||
    ind.infraccionesPor1000Hab.valor !== null

  if (!hasDatos) return null

  return (
    <section className="mb-12">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-slate-900">Calidad de vida</h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Comparado con la media de los 21 distritos · Datos 2024–2026
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {ind.estacionesMetroCercanias !== null && (
          <Tarjeta
            titulo="Transporte"
            valoracion={valorar(ind.estacionesMetroCercanias, todosTransporte)}
            detalle={
              <>
                <p><span className="font-semibold text-slate-600">{fmt(ind.estacionesMetroCercanias)}</span> estaciones metro/cercanías</p>
                <p><span className="font-semibold text-slate-600">{fmt(ind.estacionesBicimad)}</span> puntos BiciMAD</p>
              </>
            }
          />
        )}

        {ind.centrosEducativos !== null && (
          <Tarjeta
            titulo="Equipamientos"
            valoracion={valorar(equipInd, todosEquip)}
            detalle={
              <>
                <p><span className="font-semibold text-slate-600">{fmt(ind.centrosEducativos)}</span> centros educativos</p>
                <p><span className="font-semibold text-slate-600">{fmt(ind.centrosSalud)}</span> centros de salud</p>
                <p><span className="font-semibold text-slate-600">{fmt(ind.bibliotecas)}</span> bibliotecas · <span className="font-semibold text-slate-600">{fmt(ind.instalacionesDeportivas)}</span> deportivos</p>
              </>
            }
          />
        )}

        {ind.superficieVerdePorHab !== null && (
          <Tarjeta
            titulo="Verde urbano"
            valoracion={valorar(ind.superficieVerdePorHab, todosVerde)}
            detalle={
              <>
                <p><span className="font-semibold text-slate-600">{fmt(ind.superficieVerdeHa)} ha</span> de parques</p>
                <p><span className="font-semibold text-slate-600">{fmt(ind.superficieVerdePorHab)} m²/hab</span> zona verde</p>
              </>
            }
          />
        )}

        {ind.rentaMediaHogar.valor !== null && (
          <Tarjeta
            titulo="Demografía"
            valoracion={valorar(ind.rentaMediaHogar.valor ?? null, todosRenta)}
            detalle={
              <>
                <p><span className="font-semibold text-slate-600">{fmt(ind.poblacion?.valor)}</span> habitantes</p>
                <p><span className="font-semibold text-slate-600">{fmt(ind.edadMedia)} años</span> edad media</p>
                <p><span className="font-semibold text-slate-600">{fmt(ind.rentaMediaHogar.valor)} €</span> renta/hogar (2023)</p>
              </>
            }
          />
        )}

        {ind.infraccionesPor1000Hab.valor !== null && (
          <Tarjeta
            titulo="Seguridad"
            valoracion={valorar(ind.infraccionesPor1000Hab.valor ?? null, todosSeguridad, true)}
            detalle={
              <>
                <p><span className="font-semibold text-slate-600">{fmt(ind.infraccionesPor1000Hab.valor)}</span> infracc./1.000 hab.</p>
                <p><span className="font-semibold text-slate-600">{fmt(ind.infraccionesPenales.valor)}</span> actuaciones</p>
              </>
            }
          />
        )}
      </div>

      <p className="text-[10px] text-slate-300 text-right mt-2">
        Datos: Ayuntamiento de Madrid · INE ADRH 2023 · CRTM
      </p>
    </section>
  )
}
```

- [ ] **Paso 4: Ejecutar tests para confirmar que pasan**

```bash
npm test -- IndicadoresDistrito
```

Resultado esperado: 7 tests en verde.

- [ ] **Paso 5: Commit**

```bash
git add components/data/IndicadoresDistrito.tsx __tests__/components/IndicadoresDistrito.test.tsx
git commit -m "feat(indicadores): componente IndicadoresDistrito con valoración Alta/Media/Baja"
```

---

## Task 3: Integrar el componente en la página de distrito

**Files:**
- Modify: `app/distritos/[slug]/page.tsx`

- [ ] **Paso 6: Añadir el import del componente**

En `app/distritos/[slug]/page.tsx`, añadir el import junto al resto de imports de componentes (línea ~14):

```typescript
import { IndicadoresDistrito } from '@/components/data/IndicadoresDistrito'
```

- [ ] **Paso 7: Insertar el componente entre los KPIs y el grid principal**

Localizar el cierre de la sección de KPIs (línea ~174, `</section>`) y el inicio del grid (`<div className="grid cols-1 lg:grid-cols-3`). Insertar entre ambos:

```tsx
        {/* KPIs */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {/* ... (sin cambios) ... */}
        </section>

        {/* Calidad de vida */}
        <IndicadoresDistrito slug={slug} />

        {/* Grid principal: análisis + noticias */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
```

- [ ] **Paso 8: Verificar que el servidor arranca sin errores de TypeScript**

```bash
npm run build 2>&1 | tail -20
```

Resultado esperado: sin errores de tipo. Si hay errores, corregirlos antes de continuar.

- [ ] **Paso 9: Ejecutar todos los tests**

```bash
npm test
```

Resultado esperado: todos los tests en verde (al menos 136 + 7 nuevos = 143).

- [ ] **Paso 10: Commit final**

```bash
git add app/distritos/[slug]/page.tsx
git commit -m "feat(distrito): integrar sección Calidad de vida en la ficha de distrito"
```

---

## Verificación manual

Después del último commit, abrir en el navegador:

- `http://localhost:3000/distritos/centro` — debe mostrar las 5 tarjetas con valoración
- `http://localhost:3000/distritos/barajas` — distrito con pocos equipamientos, comprobar que las valoraciones bajan
- `http://localhost:3000/distritos/salamanca` — comprobar que Seguridad sale en rojo (muchas infracciones por turismo)
- En móvil (devtools < 768px): debe verse en 2 columnas sin desbordamiento
