# Datasets — origen y descarga

URLs verificadas el 2026-05-20. Si alguna devuelve 404 al ejecutar
`npm run fetch:sources`, el Ayuntamiento ha rotado el ID del fichero
(`E32106NN.xlsx` cambia por año); busca la nueva URL en la página
correspondiente y actualiza [scripts/fetch-sources.mjs](../../scripts/fetch-sources.mjs).

## 1. Ayuntamiento de Madrid — Compra-venta de viviendas (registral)

Página índice: https://www.madrid.es/portales/munimadrid/es/Inicio/El-Ayuntamiento/Estadistica/Areas-de-informacion-estadistica/Edificacion-y-vivienda/Mercado-de-la-vivienda/Compra-venta-de-viviendas/

### Precio medio declarado (€/m²) por distrito y barrio
- URL: https://www.madrid.es/UnidadesDescentralizadas/UDCEstadistica/Nuevaweb/Edificaci%C3%B3n%20y%20Vivienda/Mercado%20de%20la%20Vivienda/Compra-Venta%20de%20vivienda/registral/E3210626.xlsx
- Destino: `data/_sources/precio-venta-distritos-2026.xlsx` → convertir a `.csv`
- Parser: [scripts/sources/ayto-venta.mjs](../../scripts/sources/ayto-venta.mjs) (`parseAytoVentaCsv`)
- Cabeceras esperadas (case-insensitive): `DISTRITO`, `PRECIO MEDIO DECLARADO (€/M²)`

### Número de transmisiones por distrito y barrio
- URL: https://www.madrid.es/UnidadesDescentralizadas/UDCEstadistica/Nuevaweb/Edificaci%C3%B3n%20y%20Vivienda/Mercado%20de%20la%20Vivienda/Compra-Venta%20de%20vivienda/registral/E3210126.xlsx
- Destino: `data/_sources/transacciones-distritos-2026.xlsx` → convertir a `.csv`
- Parser: [scripts/sources/ayto-venta.mjs](../../scripts/sources/ayto-venta.mjs) (`parseAytoTransaccionesCsv`)
- Cabeceras esperadas: `DISTRITO`, `TOTAL TRANSACCIONES`

## 2. Ayuntamiento de Madrid — Sistema estatal índices de alquiler

Página índice: https://www.madrid.es/portales/munimadrid/es/Inicio/El-Ayuntamiento/Estadistica/Areas-de-informacion-estadistica/Edificacion-y-vivienda/Mercado-de-la-vivienda/Sistema-estatal-de-indices-de-referencia-del-precio-del-alquiler-de-viviendas/

### Alquiler por distrito (renta €/m²/mes)
- URL: https://www.madrid.es/UnidadesDescentralizadas/UDCEstadistica/Nuevaweb/Edificaci%C3%B3n%20y%20Vivienda/Mercado%20de%20la%20Vivienda/Sistema%20Estatal%20de%20%C3%8Dndices%20de%20Referencia%20del%20Precio%20del%20Alquiler%20de%20Vivienda/2022_2023_2024_2025/INDICE%20ESTATAL%20ALQUILER%20_distritos2026.xlsx
- Destino: `data/_sources/alquiler-distritos-2026.xlsx` → convertir a `.csv`
- Parser: [scripts/sources/ayto-precios.mjs](../../scripts/sources/ayto-precios.mjs) (`parseAytoCsv`)
- Cabeceras esperadas: `DISTRITO`, `RENTA MEDIA (€/M²/MES)`

## 3. Fotocasa — Variación interanual por distrito

Páginas individuales de cada distrito en Fotocasa, que incluyen la tabla de
variación de precios por periodo (1 mes, 6 meses, 1 año, 5 años).

- URL patrón: `https://www.fotocasa.es/indice-precio-vivienda/madrid-capital/{slug}`
  - Aliases de slug: `salamanca` → `barrio-de-salamanca`, `san-blas-canillejas` → `san-blas`
- Destino: `data/_sources/fotocasa-distrito-{slug}.html` (21 ficheros)
- Descarga: `npm run fetch:sources:variacion` (700 ms entre requests)
- Parser: `scripts/sources/fotocasa.mjs` (`parseFotocasaDistritoHtml`)
  - Extrae la fila "1 año" de la tabla de variaciones (primera coincidencia = venta)
  - Promedia los dos segmentos (>100m² y <100m²)
- Actualización JSON: `npm run update:variacion` → escribe `distritos.json`

## 4. Idealista — Informe trimestral (sin URL pública directa)

Página índice: https://www.idealista.com/sala-de-prensa/informes-inmobiliarios/venta/

Descarga manual:
1. Abrir la URL y bajar el último informe trimestral de **Madrid Capital** (XLSX/PDF)
2. Abrir en Excel/LibreOffice → guardar como CSV (`;` separador, UTF-8)
3. Nombrar `data/_sources/idealista-2026-QN.csv` (N = trimestre)
4. Columnas esperadas: `Zona`, `Precio m²`, `Var. anual (%)`, `Var. 5 años (%)`
5. Parser: [scripts/sources/idealista-report.mjs](../../scripts/sources/idealista-report.mjs)

## 4. INE / Mitma — Transmisiones (no usado aún)

- Mitma: https://www.mitma.gob.es/el-ministerio/informacion-estadistica/vivienda-y-actuaciones-urbanas/estadisticas
- Limitación: granularidad municipal, no distrital → no útil para la métrica
  `transaccionesUltimoAno` de [distritos.json](../distritos.json) actualmente.

---

## Flujo completo

```bash
npm run fetch:sources        # baja los 3 XLSX del Ayto. a data/_sources/
# Convertir manualmente cada XLSX a CSV con el mismo nombre base
# (abre en Excel/LibreOffice → Guardar como CSV-UTF8 con ; separador)
npm run check:sources        # cruza JSON vs CSV → data/_reports/cross-check.md
npm run check:coverage       # cobertura por fuente → data/_reports/coverage.md
```

## Conversión XLSX → CSV: detalle

**LibreOffice Calc (recomendado):**
1. Abrir el .xlsx
2. Archivo → Guardar como → Tipo: Texto CSV (.csv)
3. En el diálogo de opciones: codificación UTF-8, separador `;`, comillas `"`
4. Guardar con la misma base de nombre, extensión `.csv`

**Excel:**
1. Abrir el .xlsx
2. Archivo → Guardar como → CSV UTF-8 (delimitado por comas)
3. Si Excel usa `,` en lugar de `;`, los parsers lo detectan automáticamente

**Verifica antes de seguir:** los parsers son tolerantes a `,` o `;` y mayúsculas
pero necesitan que existan las columnas con los nombres listados arriba. Si
falta una columna, `parseAyto*Csv` lanza un error con la lista de cabeceras
encontradas — copia esa lista y ajusta el CSV o el parser.
