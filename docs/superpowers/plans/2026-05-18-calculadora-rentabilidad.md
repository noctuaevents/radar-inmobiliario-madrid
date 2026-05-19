# Calculadora de Rentabilidad — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir una calculadora de rentabilidad por alquiler como componente reutilizable con página standalone `/herramientas/rentabilidad` y embed en `/distritos/[slug]`.

**Architecture:** Un componente cliente `CalculadoraRentabilidad` con estado `useState` para los 4 inputs y una bandera `alquilerEditado` que controla si la sugerencia automática de alquiler sigue sincronizada con el precio. Los cálculos viven en funciones puras en `lib/rentabilidad.ts`, testeadas independientemente con Vitest. La página standalone y el embed en distritos son integraciones mínimas de ese componente.

**Tech Stack:** Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · Vitest 4 · jsdom · @testing-library/react

---

## File Map

| Archivo | Acción | Responsabilidad |
|---------|--------|-----------------|
| `lib/rentabilidad.ts` | Crear | Funciones puras: `calcularAlquilerSugerido`, `calcularOutputs`, tipo `OutputsRentabilidad` |
| `__tests__/calculadora-rentabilidad.test.tsx` | Crear | 6 tests: 2 unit (funciones puras) + 4 component (RTL con jsdom) |
| `components/herramientas/CalculadoraRentabilidad.tsx` | Crear | Componente `'use client'` con 4 inputs, dirty flag, 4 output cards coloreadas |
| `app/herramientas/rentabilidad/page.tsx` | Crear | Página standalone sin precarga |
| `app/distritos/[slug]/page.tsx` | Modificar | Añadir import + embed con `precioInicial={distrito.precioMedio * 80}` |

---

### Task 1: Funciones puras de cálculo (TDD — unit tests primero)

**Files:**
- Create: `lib/rentabilidad.ts`
- Create: `__tests__/calculadora-rentabilidad.test.tsx`

- [ ] **Step 1.1: Crear el archivo de tests con los 2 tests unitarios**

Crear `__tests__/calculadora-rentabilidad.test.tsx` con este contenido completo (los imports de RTL y el componente se añadirán en Task 2, pero el archivo ya tiene la directiva de entorno):

```tsx
// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { calcularAlquilerSugerido, calcularOutputs } from '@/lib/rentabilidad'

describe('calcularOutputs', () => {
  it('calcula yield bruto, capital invertido y yield neto correctamente', () => {
    const out = calcularOutputs(200_000, 1_000, 1_200, 12)
    expect(out.yieldBruto).toBeCloseTo(6.0, 2)
    expect(out.capitalInvertido).toBe(224_000)
    expect(out.yieldNeto).toBeCloseTo(4.82, 1)
  })
})

describe('calcularAlquilerSugerido', () => {
  it('devuelve 1375 para precio 300 000', () => {
    expect(calcularAlquilerSugerido(300_000)).toBe(1_375)
  })
})
```

- [ ] **Step 1.2: Verificar que los tests fallan**

```bash
cd C:/Users/zarog/Proyectos/radar-inmobiliario-madrid
npm test -- __tests__/calculadora-rentabilidad.test.tsx
```

Esperado: FAIL con `Cannot find module '@/lib/rentabilidad'`.

- [ ] **Step 1.3: Implementar `lib/rentabilidad.ts`**

```ts
export interface OutputsRentabilidad {
  alquilerAnual: number
  capitalInvertido: number
  beneficioAnualNeto: number
  yieldBruto: number | null
  yieldNeto: number | null
}

export function calcularAlquilerSugerido(precio: number): number {
  return Math.round((precio * 0.055) / 12)
}

export function calcularOutputs(
  precio: number,
  alquiler: number,
  gastos: number,
  costes: number,
): OutputsRentabilidad {
  const alquilerAnual = alquiler * 12
  const capitalInvertido = precio * (1 + costes / 100)
  const beneficioAnualNeto = alquilerAnual - gastos
  const yieldBruto = precio > 0 ? (alquilerAnual / precio) * 100 : null
  const yieldNeto = precio > 0 ? (beneficioAnualNeto / capitalInvertido) * 100 : null
  return { alquilerAnual, capitalInvertido, beneficioAnualNeto, yieldBruto, yieldNeto }
}
```

- [ ] **Step 1.4: Verificar que los 2 tests pasan**

```bash
npm test -- __tests__/calculadora-rentabilidad.test.tsx
```

Esperado: 2 PASSED.

- [ ] **Step 1.5: Commit**

```bash
git add lib/rentabilidad.ts __tests__/calculadora-rentabilidad.test.tsx
git commit -m "feat: add pure rentabilidad calculation functions with unit tests"
```

---

### Task 2: Setup RTL + tests de componente (fallarán hasta Task 3)

**Files:**
- Modify: `__tests__/calculadora-rentabilidad.test.tsx` (añadir 4 tests de componente)

- [ ] **Step 2.1: Instalar dependencias de test de componentes**

```bash
npm install -D jsdom @testing-library/react @testing-library/user-event
```

Esperado: paquetes instalados sin errores.

- [ ] **Step 2.2: Reemplazar el contenido de `__tests__/calculadora-rentabilidad.test.tsx`**

El archivo completo queda así (incluye los 2 tests unitarios anteriores + 4 tests de componente):

```tsx
// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { calcularAlquilerSugerido, calcularOutputs } from '@/lib/rentabilidad'
import { CalculadoraRentabilidad } from '@/components/herramientas/CalculadoraRentabilidad'

describe('calcularOutputs', () => {
  it('calcula yield bruto, capital invertido y yield neto correctamente', () => {
    const out = calcularOutputs(200_000, 1_000, 1_200, 12)
    expect(out.yieldBruto).toBeCloseTo(6.0, 2)
    expect(out.capitalInvertido).toBe(224_000)
    expect(out.yieldNeto).toBeCloseTo(4.82, 1)
  })
})

describe('calcularAlquilerSugerido', () => {
  it('devuelve 1375 para precio 300 000', () => {
    expect(calcularAlquilerSugerido(300_000)).toBe(1_375)
  })
})

describe('CalculadoraRentabilidad', () => {
  it('dirty flag: editar alquiler impide que cambiar precio lo sobreescriba', () => {
    render(<CalculadoraRentabilidad />)
    const alquilerInput = screen.getByLabelText('Alquiler mensual')
    const precioInput = screen.getByLabelText('Precio compra')

    fireEvent.change(alquilerInput, { target: { value: '800' } })
    fireEvent.change(precioInput, { target: { value: '400000' } })

    expect((alquilerInput as HTMLInputElement).value).toBe('800')
  })

  it('botón sugerencia automática restablece alquiler a auto(precioActual)', () => {
    render(<CalculadoraRentabilidad />)
    const alquilerInput = screen.getByLabelText('Alquiler mensual')
    const precioInput = screen.getByLabelText('Precio compra')

    fireEvent.change(alquilerInput, { target: { value: '500' } })
    fireEvent.change(precioInput, { target: { value: '240000' } })
    fireEvent.click(screen.getByRole('button', { name: /sugerencia automática/i }))

    // calcularAlquilerSugerido(240000) = Math.round(240000 * 0.055 / 12) = 1100
    expect((alquilerInput as HTMLInputElement).value).toBe('1100')
  })

  it('precarga el precio con la prop precioInicial', () => {
    render(<CalculadoraRentabilidad precioInicial={500_000} />)
    const precioInput = screen.getByLabelText('Precio compra')
    expect((precioInput as HTMLInputElement).value).toBe('500000')
  })

  it('precio=0 muestra — en yield bruto y yield neto', () => {
    render(<CalculadoraRentabilidad />)
    const precioInput = screen.getByLabelText('Precio compra')
    fireEvent.change(precioInput, { target: { value: '0' } })
    const dashes = screen.getAllByText('—')
    expect(dashes.length).toBeGreaterThanOrEqual(2)
  })
})
```

- [ ] **Step 2.3: Verificar que los 4 nuevos tests fallan (los 2 unitarios aún pasan)**

```bash
npm test -- __tests__/calculadora-rentabilidad.test.tsx
```

Esperado: 2 PASSED · 4 FAILED (`Cannot find module '@/components/herramientas/CalculadoraRentabilidad'`).

- [ ] **Step 2.4: Commit**

```bash
git add __tests__/calculadora-rentabilidad.test.tsx package.json package-lock.json
git commit -m "test: setup RTL + component tests for CalculadoraRentabilidad"
```

---

### Task 3: Componente CalculadoraRentabilidad

**Files:**
- Create: `components/herramientas/CalculadoraRentabilidad.tsx`

- [ ] **Step 3.1: Crear el componente**

Crear `components/herramientas/CalculadoraRentabilidad.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { calcularAlquilerSugerido, calcularOutputs } from '@/lib/rentabilidad'
import { cn } from '@/lib/utils'

interface Props {
  precioInicial?: number
  contexto?: string
}

function yieldColor(y: number | null): string {
  if (y === null) return 'text-slate-400'
  if (y >= 5) return 'text-emerald-600'
  if (y >= 3) return 'text-amber-500'
  return 'text-rose-500'
}

function formatEuros(n: number): string {
  return n.toLocaleString('es-ES') + ' €'
}

export function CalculadoraRentabilidad({ precioInicial, contexto }: Props) {
  const defaultPrecio = precioInicial ?? 350_000

  const [precio, setPrecio] = useState(defaultPrecio)
  const [alquiler, setAlquiler] = useState(calcularAlquilerSugerido(defaultPrecio))
  const [alquilerEditado, setAlquilerEditado] = useState(false)
  const [gastos, setGastos] = useState(1_200)
  const [costes, setCostes] = useState(12)

  function handlePrecioChange(val: number) {
    const p = Math.max(0, val)
    setPrecio(p)
    if (!alquilerEditado) {
      setAlquiler(calcularAlquilerSugerido(p))
    }
  }

  function handleAlquilerChange(val: number) {
    setAlquiler(Math.max(0, val))
    setAlquilerEditado(true)
  }

  function resetAlquiler() {
    setAlquilerEditado(false)
    setAlquiler(calcularAlquilerSugerido(precio))
  }

  const out = calcularOutputs(precio, alquiler, gastos, costes)

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6">
      <h2 className="text-lg font-bold text-slate-900 mb-1">
        {contexto ? `Rentabilidad estimada en ${contexto}` : 'Calculadora de rentabilidad'}
      </h2>
      {!contexto && (
        <p className="text-sm text-slate-500 mb-5">
          Calcula la rentabilidad estimada de una inversión inmobiliaria con datos de Madrid 2026.
        </p>
      )}

      <div className={cn('grid grid-cols-1 md:grid-cols-2 gap-8', contexto ? 'mt-4' : '')}>
        {/* Columna inputs */}
        <div className="space-y-5">
          {/* Precio compra */}
          <div>
            <label
              htmlFor="precio"
              className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1"
            >
              Precio compra
            </label>
            <div className="flex items-center gap-2">
              <input
                id="precio"
                aria-label="Precio compra"
                type="number"
                inputMode="decimal"
                min="0"
                step="1000"
                value={precio}
                onChange={(e) => handlePrecioChange(Number(e.target.value))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <span className="text-slate-400 text-sm shrink-0">€</span>
            </div>
          </div>

          {/* Alquiler mensual */}
          <div>
            <div className="flex items-baseline justify-between mb-1">
              <label
                htmlFor="alquiler"
                className="block text-xs font-semibold text-slate-500 uppercase tracking-wider"
              >
                Alquiler mensual
              </label>
              {alquilerEditado && (
                <button
                  type="button"
                  onClick={resetAlquiler}
                  className="text-[11px] text-slate-400 hover:text-emerald-600 transition-colors"
                >
                  ↺ sugerencia automática
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                id="alquiler"
                aria-label="Alquiler mensual"
                type="number"
                inputMode="decimal"
                min="0"
                step="50"
                value={alquiler}
                onChange={(e) => handleAlquilerChange(Number(e.target.value))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <span className="text-slate-400 text-sm shrink-0">€/mes</span>
            </div>
            {!alquilerEditado && (
              <p className="text-[11px] text-slate-400 mt-1">Sugerencia automática (yield 5,5%)</p>
            )}
          </div>

          {/* Gastos anuales */}
          <div>
            <label
              htmlFor="gastos"
              className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1"
            >
              Gastos anuales
            </label>
            <div className="flex items-center gap-2">
              <input
                id="gastos"
                aria-label="Gastos anuales"
                type="number"
                inputMode="decimal"
                min="0"
                step="100"
                value={gastos}
                onChange={(e) => setGastos(Math.max(0, Number(e.target.value)))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <span className="text-slate-400 text-sm shrink-0">€</span>
            </div>
          </div>

          {/* Costes de compra */}
          <div>
            <label
              htmlFor="costes"
              className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1"
            >
              Costes de compra
            </label>
            <div className="flex items-center gap-2">
              <input
                id="costes"
                aria-label="Costes de compra"
                type="number"
                inputMode="decimal"
                min="0"
                step="1"
                value={costes}
                onChange={(e) => setCostes(Math.max(0, Number(e.target.value)))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <span className="text-slate-400 text-sm shrink-0">%</span>
            </div>
            {costes > 100 && (
              <p className="text-[11px] text-amber-600 mt-1">Valor inusualmente alto</p>
            )}
          </div>
        </div>

        {/* Columna outputs */}
        <div className="grid grid-cols-2 gap-3 content-start">
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Yield bruto
            </p>
            <p className={cn('text-3xl font-bold tabular-nums', yieldColor(out.yieldBruto))}>
              {out.yieldBruto === null ? '—' : `${out.yieldBruto.toFixed(2)} %`}
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Yield neto
            </p>
            <p className={cn('text-3xl font-bold tabular-nums', yieldColor(out.yieldNeto))}>
              {out.yieldNeto === null ? '—' : `${out.yieldNeto.toFixed(2)} %`}
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 col-span-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Capital invertido
            </p>
            <p className="text-3xl font-bold tabular-nums text-slate-700">
              {formatEuros(out.capitalInvertido)}
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 col-span-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Beneficio anual neto
            </p>
            <p
              className={cn(
                'text-3xl font-bold tabular-nums',
                out.beneficioAnualNeto >= 0 ? 'text-emerald-600' : 'text-rose-500',
              )}
            >
              {formatEuros(out.beneficioAnualNeto)}
            </p>
          </div>
        </div>
      </div>

      {precio === 0 && (
        <p className="text-xs text-slate-400 mt-4">Introduce un precio válido para ver los resultados.</p>
      )}
    </div>
  )
}
```

- [ ] **Step 3.2: Verificar que los 6 tests pasan**

```bash
npm test -- __tests__/calculadora-rentabilidad.test.tsx
```

Esperado: 6 PASSED.

- [ ] **Step 3.3: Commit**

```bash
git add components/herramientas/CalculadoraRentabilidad.tsx
git commit -m "feat: implement CalculadoraRentabilidad component"
```

---

### Task 4: Página standalone `/herramientas/rentabilidad`

**Files:**
- Create: `app/herramientas/rentabilidad/page.tsx`

- [ ] **Step 4.1: Crear la página**

Crear `app/herramientas/rentabilidad/page.tsx`:

```tsx
import type { Metadata } from 'next'
import { CalculadoraRentabilidad } from '@/components/herramientas/CalculadoraRentabilidad'

export const metadata: Metadata = {
  title: 'Calculadora de rentabilidad por alquiler · Radar Inmobiliario Madrid',
  description:
    'Calcula la rentabilidad estimada de una inversión inmobiliaria con datos de Madrid 2026.',
}

export default function RentabilidadPage() {
  return (
    <div className="bg-stone-50 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-10 md:py-14">
        <header className="mb-8">
          <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-2">
            Herramientas
          </p>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight mb-3">
            Calculadora de rentabilidad
          </h1>
          <p className="text-slate-500 text-base max-w-2xl">
            Calcula la rentabilidad estimada de una inversión inmobiliaria con datos de Madrid 2026.
          </p>
        </header>
        <CalculadoraRentabilidad />
      </div>
    </div>
  )
}
```

- [ ] **Step 4.2: Commit**

```bash
git add app/herramientas/rentabilidad/page.tsx
git commit -m "feat: add standalone rentabilidad calculator page"
```

---

### Task 5: Embed en página de distrito + verificación final

**Files:**
- Modify: `app/distritos/[slug]/page.tsx`

- [ ] **Step 5.1: Añadir el import de CalculadoraRentabilidad**

En `app/distritos/[slug]/page.tsx`, añadir en el bloque de imports (después de la línea `import { PriceChart } from '@/components/data/PriceChart'`, línea 12):

```tsx
import { CalculadoraRentabilidad } from '@/components/herramientas/CalculadoraRentabilidad'
```

- [ ] **Step 5.2: Añadir el embed antes de la sección de barrios**

En `app/distritos/[slug]/page.tsx`, añadir este bloque justo antes de la sección de barrios (antes de `{barrios.length > 0 && (`, línea ~231):

```tsx
        {/* Calculadora de rentabilidad */}
        {/* precioInicial: precioMedio (€/m²) × 80 m² = precio total de piso tipo */}
        <section className="mb-12">
          <CalculadoraRentabilidad
            precioInicial={distrito.precioMedio * 80}
            contexto={distrito.nombre}
          />
        </section>
```

- [ ] **Step 5.3: Verificación final**

```bash
npm run lint && npm test && npm run build
```

Esperado: 0 errores de lint · 6 tests PASSED (+ los tests existentes) · build exitoso sin errores de TypeScript.

- [ ] **Step 5.4: Commit final**

```bash
git add app/distritos/[slug]/page.tsx
git commit -m "feat: embed CalculadoraRentabilidad in district pages"
```
