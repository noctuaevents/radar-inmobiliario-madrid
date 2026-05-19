# Discovered datasets

Run: 2026-05-19T17:22:06.938Z

## Alquiler por distrito
Query: "alquiler vivienda precio distrito"
❌ HTTP 404

## Precios venta / transmisiones
Query: "estadistica precios vivienda transmisiones"
❌ HTTP 404

## Mitma — Transmisiones
Check: https://www.mitma.gob.es/el-ministerio/informacion-estadistica/vivienda-y-actuaciones-urbanas/estadisticas/estadistica-de-transmisiones-de-derechos-de-la-propiedad/2025
Note: data may only be at municipality level (not district). If so, transaccionesUltimoAno stays null.

## Idealista — Informe trimestral (manual download)
1. Go to: https://www.idealista.com/sala-de-prensa/informes-inmobiliarios/venta/
2. Download the latest Madrid quarterly report (Excel)
3. Open in Excel/Google Sheets → File → Save As CSV
4. Place at: data/_sources/idealista-2026-Q1.csv
5. Expected columns: Zona ; Precio m² ; Var. anual (%) ; Var. 5 años (%)
