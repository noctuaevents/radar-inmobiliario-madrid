# Spec: Datos reales para distritos — radar-inmobiliario-madrid

Fecha: 2026-05-19

## Objetivo

Reemplazar los valores actuales de `data/distritos.json` (generados por LLM con
errores documentados en `docs/audit-report.md`) con datos reales obtenidos de
fuentes públicas gratuitas. Alcance inicial: los 21 distritos de Madrid.
`data/barrios.json` no se toca en esta iteración.

## Fuentes de datos

| Campo | Fuente | Mecanismo |
|-------|--------|-----------|
| `precioMedio`, `variacionAnual` | Ayuntamiento de Madrid — Estadística del mercado inmobiliario (`datos.madrid.es`) | Descarga automática de CSV con URL estable |
| `alquilerM2` | Ayuntamiento de Madrid — Estadística de precios de alquiler (`datos.madrid.es`) | Descarga automática de CSV |
| `transaccionesUltimoAno` | Mitma — ETOP / estadística de transmisiones | CSV descargable trimestral |
| `variacionQuinquenal` | Informe trimestral Idealista (PDF/Excel público) | Descarga manual → `data/_sources/idealista-YYYY-QN.xlsx` |
| `rentabilidadBrutaPct` | Calculado | `(alquilerM2 * 12 / precioMedio) * 100` |
| `ranking` | Calculado | Orden descendente de `precioMedio` entre los 21 distritos |

El primer paso de implementación verifica que los datasets del Ayuntamiento
tienen granularidad de distrito. Si algún CSV no cubre un campo, el Informe
Idealista actúa como fuente de respaldo.

## Arquitectura de scripts

```
scripts/
  update-distritos.mjs          ← orquestador principal
  sources/
    ayto-precios.mjs            ← descarga y parsea CSV Ayuntamiento (venta + alquiler)
    mitma-transacciones.mjs     ← descarga y parsea CSV Mitma
    idealista-report.mjs        ← lee Excel/CSV colocado en data/_sources/
```

El orquestador ejecuta las fases en orden, acumula los datos de todas las
fuentes, aplica las reglas de escritura y vuelca el resultado.

## Flujo de actualización (trimestral)

1. **[Manual, ~2 min]** Descargar el informe público trimestral de Idealista
   y guardarlo en `data/_sources/idealista-YYYY-QN.xlsx`.
2. **[Automático]** `npm run update:distritos`
   - Descarga CSVs del Ayuntamiento y Mitma
   - Parsea el Excel de Idealista
   - Merge de todas las fuentes
   - Calcula `rentabilidadBrutaPct` y `ranking`
   - Escribe `data/distritos.json` con `verified: true` y `fuentes[]` actualizadas
3. **[Automático]** `npm run audit:data` — valida coherencia interna
4. **[Manual]** `git diff data/distritos.json` → revisar cambios + commit

## Reglas de escritura

- El script solo actualiza un campo si tiene dato nuevo de la fuente.
- Si una fuente falla (timeout, formato inesperado), el script aborta con error
  descriptivo — **nunca escribe datos parciales**.
- Un campo con dato verificado no se sobreescribe con `null`.
- Cada valor actualizado añade su entrada a `fuentes[]`:

```json
{
  "campo": "precioMedio",
  "fuente": "Ayuntamiento de Madrid — Estadística del mercado inmobiliario",
  "url": "https://datos.madrid.es/...",
  "fechaConsulta": "2026-05-19"
}
```

## npm scripts (nuevos)

```json
"update:distritos": "node scripts/update-distritos.mjs"
```

Los scripts `audit:data` y `validate:barrios` ya existen y se reutilizan sin cambios.

## Fuera de alcance

- `data/barrios.json` — los barrios quedan con sus valores actuales (`null` donde
  no hay dato). La cobertura de barrios es trabajo futuro.
- `data/barrios-detalle.json` — ídem.
- Automatización de CI/CD para actualización periódica — el flujo es manual por ahora.
- Scraping de páginas de listados de Idealista/Fotocasa.
