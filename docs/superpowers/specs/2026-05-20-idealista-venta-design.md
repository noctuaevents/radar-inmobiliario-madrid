# Diseño: Parser Idealista Venta por Distrito

**Fecha:** 2026-05-20  
**Estado:** Aprobado

## Contexto

`distritos.json` tiene `precioMedio` (€/m² venta) para los 21 distritos de Madrid, actualmente
procedente del Ayuntamiento registral 2026. Idealista publica precios de oferta por distrito en
tablas TSV copiables desde su sala de prensa. Este diseño añade un pipeline análogo al de alquiler
(ya operativo) para datos de venta.

## Componentes

### 1. `scripts/sources/idealista-venta.mjs` — parser puro

Mirror exacto de `scripts/sources/idealista-alquiler.mjs` con estas diferencias:

- **Patrón de fichero:** `idealista-venta-{slug}.tsv`
- **Campo de salida:** `precioMedio` (en vez de `alquilerM2`)
- **`FUENTE_LABEL`:** `'Idealista — Informe precio venta por distrito'`
- **`parsePrecio` diferente:** el formato de venta usa punto como separador de miles
  (`6.334 €/m2`) en vez de coma decimal (`27,50 €/m²`). La función elimina puntos de miles,
  reemplaza coma por punto y parsea como float:
  ```js
  s.replace(/\./g, '').replace(',', '.')
  ```
- **URL base:** `.../informes-precio-vivienda/venta/madrid-comunidad/madrid-provincia/madrid/{slug}/`
- **Barrios:** `{ nombre, precioMedio }` (igual que alquiler guarda `{ nombre, alquilerM2 }`)
- **`parseVar`:** idéntico al de alquiler — maneja `n.d.` (→ null), `+ 1,0 %`, `- 1,5 %`

Exportaciones: `readIdealistaVenta(sourcesDir, fecha)` y `parseIdealistaVentaTsv(text, url, fecha)`.

### 2. `data/_sources/idealista-venta-{slug}.tsv` — 21 ficheros

Un fichero por distrito con los datos de abril 2026 copiados de Idealista. Formato:

```
Localización\tPrecio m2 abr 2026\tVariación mensual\tVariación trimestral\tVariación anual\tMáximo histórico\tVariación máximo
{Distrito}\t{precio}\t...
{Barrio1}\t{precio}\t...
```

Primera fila de datos = distrito; resto = barrios. Columnas 5 y 6 (Máximo histórico, Variación
máximo) se ignoran.

**Nota slug San Blas:** Idealista publica el distrito como `san-blas`. El fichero se llama
`idealista-venta-san-blas-canillejas.tsv` y la primera fila de datos contiene `San Blas`.

### 3. `scripts/update-venta.mjs` — CLI de actualización

Mirror de `scripts/update-alquiler.mjs`:

- Lee los 21 TSV vía `readIdealistaVenta`
- Muestra delta por distrito: `prev → next €/m²`
- Actualiza `d.precioMedio` y la entrada correspondiente en `d.fuentes`
- **Solo actualiza `precioMedio`** — `variacionAnual` ya viene de Fotocasa y no se toca
- Dry-run por defecto; `--write` para persistir en `data/distritos.json`

### 4. Integración en `scripts/cross-check-sources.mjs`

Dos ediciones al fichero existente:

**a) Import + carga:**
```js
import { readIdealistaVenta } from './sources/idealista-venta.mjs'
// en main():
idealistaVenta: readIdealistaVenta(sourcesDir),
```

**b) Check de `precioMedio`** — añadir 4ª fuente:
```js
{ campo: 'precioMedio', from: [
    ['Ayto. Madrid (registral)', aytoVenta,      'precioMedio'],
    ['Idealista',                idealista,       'precioMedio'],
    ['Fotocasa (oferta)',        fotocasa,        'precioMedio'],
    ['Idealista (venta TSV)',    idealistaVenta,  'precioMedio'],  // nuevo
] },
```

`crossCheckDistritos` acepta `idealistaVenta` a través del objeto `sources` — sin cambio de firma.

**c) Renderizado:** añadir `idealistaVenta.size` al bloque de fuentes presentes/ausentes.

**d) Tests existentes:** `emptySources()` recibe `idealistaVenta: new Map()`. El Map vacío no
produce findings nuevos, así que los 91 tests actuales siguen pasando sin cambios.

### 5. `__tests__/scripts/idealista-venta.test.mjs` — tests

Mirror de los tests de alquiler, cubriendo:

- Precio con separador de miles (`6.334 €/m2` → 6334)
- Variación anual detectada por keyword ("anual")
- `n.d.` → null tanto en precio como en variación
- Barrios extraídos correctamente
- Fichero vacío o con una sola línea → null
- Slug inválido ignorado en `readIdealistaVenta`

## Flujo de datos

```
idealista-venta-{slug}.tsv
  → readIdealistaVenta()
      ├─ update-venta.mjs --write  → distritos.json (precioMedio, fuentes)
      └─ cross-check-sources.mjs   → data/_reports/cross-check.{md,json}
```

## Comparación con valores actuales (Ayuntamiento registral)

Los precios de oferta Idealista suelen ser un 15-30% superiores a los precios registrales. Las
discrepancias en cross-check serán mayoritariamente `discrepancia` (>10%) — esto es esperado y no
indica error: son fuentes metodológicamente distintas (oferta vs. cierre de transacción).

## Tests: sin regresiones

`npm test` (vitest, 91 tests actuales) no debe romperse. Estrategia:
- `emptySources()` actualizado con `idealistaVenta: new Map()`
- La lógica de `crossCheckDistritos` no cambia; solo se añade un elemento al array `from`
- Los nuevos tests de `idealista-venta.test.mjs` son aditivos
