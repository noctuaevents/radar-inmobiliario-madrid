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
