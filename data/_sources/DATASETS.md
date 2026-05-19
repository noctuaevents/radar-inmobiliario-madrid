# Discovered datasets

Run: 2026-05-19 (probe script + manual web research)

---

## SOURCE 1 — Alquiler por distrito (Índice estatal de referencia)

**Source page:** https://www.madrid.es/portales/munimadrid/es/Inicio/El-Ayuntamiento/Estadistica/Areas-de-informacion-estadistica/Edificacion-y-vivienda/Mercado-de-la-vivienda/Sistema-estatal-de-indices-de-referencia-del-precio-del-alquiler-de-viviendas/?vgnextfmt=default&vgnextoid=a386d9a1fe930910VgnVCM2000001f4a900aRCRD&vgnextchannel=22613c7ea422a210VgnVCM1000000b205a0aRCRD

**Download (district-level XLSX, updated April 2026):**
```
https://www.madrid.es/UnidadesDescentralizadas/UDCEstadistica/Nuevaweb/Edificaci%C3%B3n%20y%20Vivienda/Mercado%20de%20la%20Vivienda/Sistema%20Estatal%20de%20%C3%8Dndices%20de%20Referencia%20del%20Precio%20del%20Alquiler%20de%20Vivienda/2022_2023_2024_2025/INDICE%20ESTATAL%20ALQUILER%20_distritos2026.xlsx
```

**Also available (census section detail):**
```
https://www.madrid.es/UnidadesDescentralizadas/UDCEstadistica/Nuevaweb/Edificaci%C3%B3n%20y%20Vivienda/Mercado%20de%20la%20Vivienda/Sistema%20Estatal%20de%20%C3%8Dndices%20de%20Referencia%20del%20Precio%20del%20Alquiler%20de%20Vivienda/2022_2023_2024_2025/INDICE%20ESTATAL%20ALQUILER%20_secciones2026.xlsx
```

**Geographic level:** District (21) + census section
**Years covered:** 2022–2025
**Columns:** número de viviendas en alquiler, superficie media (m²), renta media (€/m²/mes), cuantía media del arrendamiento (€/mes)
**Key field for schema:** `alquilerM2` ← renta media (€/m²/mes)
**Place at:** `data/_sources/alquiler-distritos-2025.xlsx`

---

## SOURCE 2 — Precio medio venta por distrito (Registral inmobiliaria)

**Source page:** https://www.madrid.es/portales/munimadrid/es/Inicio/El-Ayuntamiento/Estadistica/Areas-de-informacion-estadistica/Edificacion-y-vivienda/Mercado-de-la-vivienda/Compra-venta-de-viviendas/?vgnextfmt=default&vgnextoid=9b8db9602f841510VgnVCM1000000b205a0aRCRD&vgnextchannel=22613c7ea422a210VgnVCM1000000b205a0aRCRD

**Download — Precio medio declarado (€/m²) por Distrito y Barrio:**
```
https://www.madrid.es/UnidadesDescentralizadas/UDCEstadistica/Nuevaweb/Edificaci%C3%B3n%20y%20Vivienda/Mercado%20de%20la%20Vivienda/Compra-Venta%20de%20vivienda/registral/E3210626.xlsx
```

**Download — Transacciones de vivienda por Distrito y Barrio según Tipo:**
```
https://www.madrid.es/UnidadesDescentralizadas/UDCEstadistica/Nuevaweb/Edificaci%C3%B3n%20y%20Vivienda/Mercado%20de%20la%20Vivienda/Compra-Venta%20de%20vivienda/registral/E3210126.xlsx
```

**Geographic level:** District + neighborhood (barrio)
**Update:** 01/04/2026 (annual data, source: Colegio de Registradores de la Propiedad)
**License:** Open (Ayuntamiento de Madrid)

**Full file list (registral series, all District+Barrio level):**
| File | Contents |
|------|----------|
| E3210126.xlsx | Transacciones de vivienda por Distrito y Barrio según Tipo |
| E3210226.xlsx | Transacciones según Superficie construida |
| E3210326.xlsx | Superficie media (m²) de viviendas transmitidas |
| E3210426.xlsx | Transacciones por Nacionalidad del comprador y Tipo |
| E3210526.xlsx | Transacciones por Nacionalidad y Superficie |
| E3210626.xlsx | **Precio medio declarado (€/m²) por Distrito y Barrio** |
| E3210726.xlsx | Crédito hipotecario por tipo de entidad |
| E3210826.xlsx | Crédito hipotecario por tipo de inmueble |
| E3210926.xlsx | Crédito hipotecario por entidad y tipo vivienda |
| E3211026.xlsx | Crédito medio por m² de vivienda |
| E3211126.xlsx | Crédito medio por transacción |
| E3211226.xlsx | Volumen de crédito por índices de referencia |
| E3211326.xlsx | Duración media crédito por tipo de entidad |
| E3211426.xlsx | Duración media crédito por tipo de inmueble |
| E3211526.xlsx | Hipoteca media, tipo de interés y cuota mensual |
| E3211626.xlsx | Período medio tenencia y superficie |
| E3211726.xlsx | Transmisiones de vivienda por años de tenencia |

**Key fields for schema:**
- `precioMedio` ← E3210626.xlsx, column "Precio medio declarado (€/m²)"
- `transaccionesUltimoAno` ← E3210126.xlsx, column total transacciones por distrito
- `variacionAnual` — needs two years of E3210626 to compute
**Place at:** `data/_sources/precio-venta-distritos-2025.xlsx`, `data/_sources/transacciones-distritos-2025.xlsx`

---

## SOURCE 3 — Panel de indicadores de distritos y barrios (Ayuntamiento)

**Portal page:** https://datos.madrid.es/dataset/300087-0-indicadores-distritos
**Source page:** https://datos.madrid.es/portal/site/egob/menuitem.c05c1f754a33a9fbe4b2e4b284f1a5a0/?vgnextoid=71359583a773a510VgnVCM2000001f4a900aRCRD&vgnextchannel=374512b9ace9f310VgnVCM100000171f5a0aRCRD&vgnextfmt=default

**Downloads (navigate Downloads section on portal page):**
- CSV acumulado 2020-2025
- XLS por año: 2017–2025
- URL pattern: `https://datos.madrid.es/dataset/300087-0-indicadores-distritos/resource/300087-{N}-indicadores-distritos/download/300087-{N}-indicadores-distritos.{ext}`

**Geographic level:** District + neighborhood
**Contents:** socioeconomic, demographic, housing, quality of life variables per district
**Note:** Contains housing indicators but not necessarily market price — verify columns before using
**License:** CC BY 4.0

---

## SOURCE 4 — Mitma / INE — Transmisiones de Derechos de la Propiedad (ETDP)

**Source:** INE (Instituto Nacional de Estadística) — NOT Mitma as originally assumed
**Page:** https://www.ine.es/dyngs/Prensa/ETDP1224.htm (December 2024 / year 2024 data)
**Annual 2025 report:** https://www.ine.es/dyngs/Prensa/ETDP1225.htm

**⚠️ Geographic level: PROVINCE / MUNICIPALITY only — NOT district level**
→ `transaccionesUltimoAno` at district level must come from SOURCE 2 (registral E3210126.xlsx)
→ INE ETDP is municipality-level only; not usable for per-distrito breakdown

---

## SOURCE 5 — Idealista — Informe trimestral (manual download)

1. Go to: https://www.idealista.com/sala-de-prensa/informes-inmobiliarios/venta/
2. Download the latest Madrid quarterly report (Excel)
3. Open in Excel/Google Sheets → File → Save As CSV
4. Place at: `data/_sources/idealista-2026-Q1.csv`
5. Expected columns: `Zona ; Precio m² ; Var. anual (%) ; Var. 5 años (%)`

**Note:** Idealista reports provide `variacionAnual` and `variacionQuinquenal` at district level,
which complement the registral data (which requires multi-year diff to compute variation).

---

## Download plan for subsequent tasks

| Schema field | Source | File to download |
|---|---|---|
| `alquilerM2` | SOURCE 1 — Índice estatal alquiler distritos | `alquiler-distritos-2025.xlsx` |
| `precioMedio` | SOURCE 2 — E3210626.xlsx | `precio-venta-distritos-2025.xlsx` |
| `transaccionesUltimoAno` | SOURCE 2 — E3210126.xlsx | `transacciones-distritos-2025.xlsx` |
| `variacionAnual` | SOURCE 5 — Idealista informe trimestral | `idealista-2026-Q1.csv` |
| `variacionQuinquenal` | SOURCE 5 — Idealista informe trimestral | `idealista-2026-Q1.csv` |
| `rentabilidadBrutaPct` | Computed: (alquilerM2 × 12 / precioMedio) × 100 | — |
| `ranking` | Computed: order by precioMedio desc | — |

---

## Notes on probe script portal API

The probe script used search URL:
`https://datos.madrid.es/portal/site/egob/menuitem.3efdb29b813ad8241e830cc2a8a409a0/?format=json&q=...`
→ Returns HTTP 404. Portal search API is no longer publicly accessible at that endpoint.
→ URLs above were discovered via manual web research on 2026-05-19.
