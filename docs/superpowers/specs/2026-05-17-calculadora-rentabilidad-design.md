# Calculadora de rentabilidad por alquiler

**Fecha**: 2026-05-17
**Estado**: Diseño aprobado · pendiente de implementación

## Context

El proyecto está enfocado en 3 públicos (lector editorial, comprador, inversor). Para el inversor, lo que más diferencia un "blog inmobiliario" de un "radar inmobiliario" es **una herramienta que te dice si esa zona es rentable en €/año**. Hoy el sitio enseña precios y variaciones, pero no convierte eso en una métrica accionable de rentabilidad.

La calculadora pide al usuario los inputs típicos (precio, alquiler, gastos, costes de compra) y devuelve **yield bruto, yield neto, capital total invertido y beneficio anual neto**. La pieza debe vivir como página standalone (para SEO directo: *"calculadora rentabilidad alquiler madrid"*) y simultáneamente incrustada en cada página de distrito con valores precargados.

## Scope

**Incluye**:
- Componente reutilizable `CalculadoraRentabilidad` (`'use client'`, `useState`).
- Página standalone `/herramientas/rentabilidad` (sin precarga).
- Embed dentro de `/distritos/[slug]` con `precioInicial` precargado.
- Sugerencia automática editable del alquiler (yield base 5,5%).
- 4 outputs derivados (bruto, neto, capital, beneficio).
- Coloreado de los outputs según yield (verde / ámbar / rose).
- Tests unitarios de los cálculos y de la sugerencia editable.

**No incluye** (decisión explícita del brainstorming):
- Hipoteca (% entrada, tipo de interés, cuota mensual, cash-on-cash).
- ROI a 10/20 años con revalorización.
- Persistencia (localStorage o cuenta de usuario).
- Datos de alquiler reales por distrito — usamos sugerencia derivada del precio. Cuando existan, se incorporan sin breaking change.
- Exportar a PDF (queda como mejora futura para lead magnet).

## Architecture

### Componente reutilizable

`components/herramientas/CalculadoraRentabilidad.tsx`:

```ts
interface Props {
  precioInicial?: number    // si se pasa, precarga el input precio
  contexto?: string         // ej. "Salamanca" — sólo para etiquetas
}
```

- Server-safe: importa sin SSR issues (es `'use client'` puro, sin `window` en render).
- No persiste nada. Estado solo en memoria.

### Ubicaciones de uso

| Ruta / archivo | Render | Props |
|---|---|---|
| `app/herramientas/rentabilidad/page.tsx` | `<CalculadoraRentabilidad />` | (sin props) |
| `app/distritos/[slug]/page.tsx` | `<CalculadoraRentabilidad precioInicial={distrito.precioMedio * 80} contexto={distrito.nombre} />` | precio = €/m² × 80 m² (piso medio) |

> Nota: `precioInicial` espera el **precio total de una vivienda**, no €/m². Usar 80 m² como tamaño tipo es razonable como default; un comentario en la página de distrito lo aclara.

## Datos: inputs y outputs

### Inputs (controlados, con `useState`)

| Input | Tipo | Default si embed | Default si standalone | Sufijo |
|---|---|---|---|---|
| Precio compra | number | `precioInicial` | `350000` | € |
| Alquiler mensual | number | `auto(precio)` | `auto(350000)` | €/mes |
| Gastos anuales | number | `1200` | `1200` | € |
| Costes de compra | number | `12` | `12` | % |

`auto(precio) = Math.round(precio * 0.055 / 12)` — sugerencia inicial con yield bruto 5,5%.

### Lógica de "dirty" para alquiler

- Bandera `alquilerEditado: boolean` inicial `false`.
- Cuando el usuario teclea en el input de alquiler → `alquilerEditado = true`.
- Cuando el usuario cambia el precio:
  - Si `alquilerEditado === false` → recalcular alquiler con `auto(nuevoPrecio)`.
  - Si `alquilerEditado === true` → respetar el valor del usuario, no tocarlo.
- Botón pequeño "↺ sugerencia automática" devuelve a `alquilerEditado = false` y recalcula.

### Outputs (derivados, render puro)

```ts
const alquilerAnual = alquiler * 12
const capitalInvertido = precio * (1 + costes / 100)
const beneficioAnualNeto = alquilerAnual - gastos

const yieldBruto = (alquilerAnual / precio) * 100
const yieldNeto = (beneficioAnualNeto / capitalInvertido) * 100
```

4 cards de resultado:

| Card | Valor | Color |
|---|---|---|
| Yield bruto | `yieldBruto.toFixed(2) + ' %'` | verde >5 · ámbar 3-5 · rose <3 |
| Yield neto | `yieldNeto.toFixed(2) + ' %'` | verde >5 · ámbar 3-5 · rose <3 |
| Capital invertido | `capitalInvertido.toLocaleString('es-ES') + ' €'` | slate |
| Beneficio anual neto | `beneficioAnualNeto.toLocaleString('es-ES') + ' €'` | verde si ≥0 · rose si <0 |

## Edge cases

| Caso | Comportamiento |
|---|---|
| Precio = 0 | Yield bruto/neto = `Infinity` o `NaN`. Mostrar "—" y nota: "Introduce un precio válido". |
| Gastos > alquilerAnual | `beneficioAnualNeto < 0`, yield neto negativo. Mostrar en rose con signo. |
| Inputs negativos | `min="0"` en los `<input>` + sanitización (`Math.max(0, value)`). |
| Costes > 100% | Permitir pero advertir con texto "Valor inusualmente alto" en `text-amber-600`. |
| Embed sin `precioInicial` | Fallback a default 350 000 €. |

## UI/UX

- Layout: grid 2 columnas en desktop (inputs izq, outputs der), apilado en móvil.
- Inputs con `<input type="number" inputMode="decimal" step="...">` y sufijo `€` / `%` / `€/mes`.
- Outputs en cards con borde y `text-3xl font-bold tabular-nums`.
- Mismo lenguaje visual que las KPIs de la home y del distrito (consistencia).
- Subtítulo en standalone: *"Calcula la rentabilidad estimada de una inversión inmobiliaria con datos de Madrid 2026."*
- En embed: título compacto "Rentabilidad estimada en {contexto}".

## Testing plan

Crear `__tests__/calculadora-rentabilidad.test.tsx`.

1. **Yield bruto y neto correctos** con caso conocido:
   - precio 200 000, alquiler 1 000/mes, gastos 1 200, costes 12% →
   - yieldBruto = (12 000 / 200 000) × 100 = **6,00%**
   - capitalInvertido = 224 000
   - yieldNeto = ((12 000 − 1 200) / 224 000) × 100 = **4,82%**
2. **Sugerencia inicial** con `precioInicial=300000` → input alquiler debe mostrar `1375` (≈ 300 000 × 0.055 / 12).
3. **Editar alquiler manualmente** → cambiar precio NO modifica el alquiler.
4. **Botón "sugerencia automática"** → restablece alquiler a `auto(precioActual)`.
5. **Embed precarga precio** → renderizar con `precioInicial={500000}` → el input muestra 500 000.
6. **Precio = 0** → muestra "—" en yield (no `NaN` ni `Infinity` literal).

## Acceptance criteria

- [ ] `/herramientas/rentabilidad` carga la calculadora standalone con defaults razonables.
- [ ] `/distritos/salamanca` muestra la calculadora con precio = 10 189 × 80 ≈ 815 120 €.
- [ ] Cambiar el precio actualiza la sugerencia de alquiler **a menos que** ya se haya editado.
- [ ] Los 4 outputs se actualizan en tiempo real al cambiar cualquier input.
- [ ] Caso `precio=0` no rompe la UI.
- [ ] `npm run lint`, `npm test` (con los 6 nuevos), `npm run build` pasan.

## Estimación de complejidad

🟡 **Media**. Un componente cliente con `useState` y derivados puros. Riesgo principal: el flujo "dirty" del alquiler. Tiempo estimado: 2-3 h incluidos los tests.
