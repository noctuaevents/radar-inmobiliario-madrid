# Auditoría interna de datos
Generado: 2026-05-18T14:03:35

**Resumen**: 20 críticos · 7 medios · 21 avisos · 2 info

## precio-incoherente
- 🔴 Distrito Salamanca: precioMedio 10189 €/m² difiere 25.0% de la media de sus barrios (8150 €/m²)
  - contexto: `{"distrito":"salamanca","barrios":["goya","recoletos","lista","guindalera"]}`
- 🔴 Distrito Chamberí: precioMedio 8992 €/m² difiere 43.9% de la media de sus barrios (6250 €/m²)
  - contexto: `{"distrito":"chamberi","barrios":["almagro","rios-rosas","vallehermoso","gaztambide"]}`
- 🔴 Distrito Chamartín: precioMedio 8187 €/m² difiere 28.6% de la media de sus barrios (6367 €/m²)
  - contexto: `{"distrito":"chamartin","barrios":["el-viso","prosperidad","ciudad-jardin"]}`
- 🔴 Distrito Retiro: precioMedio 7758 €/m² difiere 32.1% de la media de sus barrios (5875 €/m²)
  - contexto: `{"distrito":"retiro","barrios":["ibiza","jeronimos","estrella","adelfas"]}`
- 🔴 Distrito Arganzuela: precioMedio 6334 €/m² difiere 57.0% de la media de sus barrios (4033 €/m²)
  - contexto: `{"distrito":"arganzuela","barrios":["legazpi","delicias","acacias"]}`
- 🔴 Distrito Tetuán: precioMedio 6034 €/m² difiere 33.1% de la media de sus barrios (4533 €/m²)
  - contexto: `{"distrito":"tetuan","barrios":["bellas-vistas","cuatro-caminos","castillejos"]}`
- 🔴 Distrito Fuencarral-El Pardo: precioMedio 5423 €/m² difiere 40.9% de la media de sus barrios (3850 €/m²)
  - contexto: `{"distrito":"fuencarral-el-pardo","barrios":["mirasierra","las-tablas"]}`
- 🔴 Distrito Latina: precioMedio 3916 €/m² difiere 35.0% de la media de sus barrios (2900 €/m²)
  - contexto: `{"distrito":"latina","barrios":["aguilas","campamento"]}`
- 🔴 Distrito Carabanchel: precioMedio 3718 €/m² difiere 37.7% de la media de sus barrios (2700 €/m²)
  - contexto: `{"distrito":"carabanchel","barrios":["buenavista","comillas"]}`
- 🔴 Distrito Usera: precioMedio 3609 €/m² difiere 28.9% de la media de sus barrios (2800 €/m²)
  - contexto: `{"distrito":"usera","barrios":["pradolongo","moscardo"]}`

## variacion-incoherente
- 🔴 Distrito Salamanca: variación 6.3% vs media de barrios -0.3% (Δ 6.6 pp)
  - contexto: `{"distrito":"salamanca"}`
- 🔴 Distrito Chamberí: variación 14.2% vs media de barrios 2.9% (Δ 11.3 pp)
  - contexto: `{"distrito":"chamberi"}`
- 🔴 Distrito Chamartín: variación 15.2% vs media de barrios 1.6% (Δ 13.6 pp)
  - contexto: `{"distrito":"chamartin"}`
- 🔴 Distrito Retiro: variación 7.6% vs media de barrios 2.1% (Δ 5.4 pp)
  - contexto: `{"distrito":"retiro"}`
- 🔴 Distrito Arganzuela: variación 15.7% vs media de barrios 4.9% (Δ 10.8 pp)
  - contexto: `{"distrito":"arganzuela"}`
- 🔴 Distrito Tetuán: variación 13.7% vs media de barrios 5.4% (Δ 8.3 pp)
  - contexto: `{"distrito":"tetuan"}`
- 🔴 Distrito Fuencarral-El Pardo: variación 14.1% vs media de barrios 3.6% (Δ 10.4 pp)
  - contexto: `{"distrito":"fuencarral-el-pardo"}`
- 🔴 Distrito Latina: variación 15.3% vs media de barrios 4.1% (Δ 11.2 pp)
  - contexto: `{"distrito":"latina"}`
- 🔴 Distrito Carabanchel: variación 18.4% vs media de barrios 5.8% (Δ 12.6 pp)
  - contexto: `{"distrito":"carabanchel"}`
- 🔴 Distrito Usera: variación 21.7% vs media de barrios 6.2% (Δ 15.5 pp)
  - contexto: `{"distrito":"usera"}`

## mdx-precio
- 🟠 barrios-que-mas-suben.mdx: cita Sol a 2500 €/m² pero barrios.json dice 5600 €/m²
  - contexto: `{"archivo":"barrios-que-mas-suben.mdx","barrio":"sol"}`

## mdx-variacion
- 🟠 barrios-que-mas-suben.mdx: cita Carabanchel a 6.1% pero distritos.json dice 18.4%
  - contexto: `{"archivo":"barrios-que-mas-suben.mdx","distrito":"carabanchel"}`
- 🟠 barrios-que-mas-suben.mdx: cita Usera a 6.4% pero distritos.json dice 21.7%
  - contexto: `{"archivo":"barrios-que-mas-suben.mdx","distrito":"usera"}`
- 🟠 precio-m2-madrid-2025.mdx: cita Salamanca a -0.8% pero distritos.json dice 6.3%
  - contexto: `{"archivo":"precio-m2-madrid-2025.mdx","distrito":"salamanca"}`
- 🟠 precio-m2-madrid-2025.mdx: cita Tetuán a 5.3% pero distritos.json dice 13.7%
  - contexto: `{"archivo":"precio-m2-madrid-2025.mdx","distrito":"tetuan"}`
- 🟠 precio-m2-madrid-2025.mdx: cita Carabanchel a 5.8% pero distritos.json dice 18.4%
  - contexto: `{"archivo":"precio-m2-madrid-2025.mdx","distrito":"carabanchel"}`
- 🟠 precio-m2-madrid-2025.mdx: cita Usera a 6.2% pero distritos.json dice 21.7%
  - contexto: `{"archivo":"precio-m2-madrid-2025.mdx","distrito":"usera"}`

## cobertura
- 🟡 Distrito sin barrios en barrios.json
  - contexto: `{"distrito":"hortaleza"}`
- 🟡 Distrito sin barrios en barrios.json
  - contexto: `{"distrito":"barajas"}`
- 🟡 Distrito sin barrios en barrios.json
  - contexto: `{"distrito":"ciudad-lineal"}`
- 🟡 Distrito sin barrios en barrios.json
  - contexto: `{"distrito":"san-blas-canillejas"}`
- 🟡 Distrito sin barrios en barrios.json
  - contexto: `{"distrito":"moratalaz"}`
- 🟡 Distrito sin barrios en barrios.json
  - contexto: `{"distrito":"villa-de-vallecas"}`
- 🟡 Distrito sin barrios en barrios.json
  - contexto: `{"distrito":"vicalvaro"}`

## barrio-fantasma
- 🟡 Distrito Villaverde lista el barrio "butarque" pero no está en barrios.json
  - contexto: `{"distrito":"villaverde","barrio":"butarque"}`

## detalle-huerfano
- 🟡 barrios-detalle.json tiene "chamberi" pero barrios.json no
  - contexto: `{"barrio":"chamberi"}`
- 🟡 barrios-detalle.json tiene "salamanca" pero barrios.json no
  - contexto: `{"barrio":"salamanca"}`
- 🟡 barrios-detalle.json tiene "carabanchel" pero barrios.json no
  - contexto: `{"barrio":"carabanchel"}`

## sin-fecha
- 🟡 Distrito Centro no tiene ultimaActualizacion
  - contexto: `{"distrito":"centro"}`
- 🟡 Distrito Moncloa-Aravaca no tiene ultimaActualizacion
  - contexto: `{"distrito":"moncloa-aravaca"}`
- 🟡 Distrito Barajas no tiene ultimaActualizacion
  - contexto: `{"distrito":"barajas"}`
- 🟡 Distrito Ciudad Lineal no tiene ultimaActualizacion
  - contexto: `{"distrito":"ciudad-lineal"}`
- 🟡 Distrito San Blas-Canillejas no tiene ultimaActualizacion
  - contexto: `{"distrito":"san-blas-canillejas"}`
- 🟡 Distrito Moratalaz no tiene ultimaActualizacion
  - contexto: `{"distrito":"moratalaz"}`
- 🟡 Distrito Puente de Vallecas no tiene ultimaActualizacion
  - contexto: `{"distrito":"puente-de-vallecas"}`
- 🟡 Distrito Villa de Vallecas no tiene ultimaActualizacion
  - contexto: `{"distrito":"villa-de-vallecas"}`
- 🟡 Distrito Villaverde no tiene ultimaActualizacion
  - contexto: `{"distrito":"villaverde"}`
- 🟡 Distrito Vicálvaro no tiene ultimaActualizacion
  - contexto: `{"distrito":"vicalvaro"}`

## cobertura-detalle
- ℹ️  Barrios sin ficha detallada: 39/39
  - contexto: `{"faltan":["goya","recoletos","lista","guindalera","el-viso","prosperidad","ciudad-jardin","almagro","rios-rosas","vallehermoso","gaztambide","ibiza","jeronimos","estrella","adelfas","sol","malasana","chueca","la-latina","lavapies","arguelles","ciudad-universitaria","bellas-vistas","cuatro-caminos","castillejos","legazpi","delicias","acacias","mirasierra","las-tablas","pradolongo","moscardo","buenavista","comillas","entrevias","san-diego","san-andres","aguilas","campamento"]}`

## cobertura-perfil
- ℹ️  Distritos sin campo "perfil": 10/21
  - contexto: `{"faltan":["centro","moncloa-aravaca","barajas","ciudad-lineal","san-blas-canillejas","moratalaz","puente-de-vallecas","villa-de-vallecas","villaverde","vicalvaro"]}`
