# Validación estadística — barrios-detalle
Generado: 2026-05-19T15:44:13

**Resumen**: 3 críticos · 26 medios · 0 avisos

| Severidad | Check | Barrio/Distrito | Detalle |
|-----------|-------|-----------------|---------|
| 🔴 high | v-shape | `embajadores` | hace_5_anios (6367) > actual (6249): precio menor hoy que hace 5 años (−1.9%) — verificar |
| 🔴 high | v-shape | `almagro` | hace_5_anios (11346) > actual (10914): precio menor hoy que hace 5 años (−3.8%) — verificar |
| 🔴 high | v-shape | `aravaca` | hace_5_anios (6685) > actual (6098): precio menor hoy que hace 5 años (−8.8%) — verificar |
| 🟠 mid | cota-rentabilidad | `orcasur` | rentabilidad_bruta_pct=10.16% por encima del máximo (9.5%) — verificar precio/alquiler |
| 🟠 mid | v-shape | `palacio` | hace_5_anios (6463) > hace_1_anio (6046): caída implícita 6.5%, rebote 25.1% |
| 🟠 mid | v-shape | `embajadores` | hace_5_anios (6367) > hace_1_anio (5252): caída implícita 17.5%, rebote 19.0% |
| 🟠 mid | v-shape | `fuente-del-berro` | hace_5_anios (7429) > hace_1_anio (6961): caída implícita 6.3%, rebote 26.0% |
| 🟠 mid | v-shape | `almagro` | hace_5_anios (11346) > hace_1_anio (11056): caída implícita 2.6%, rebote -1.3% |
| 🟠 mid | v-shape | `arguelles` | hace_5_anios (8792) > hace_1_anio (7015): caída implícita 20.2%, rebote 30.6% |
| 🟠 mid | v-shape | `el-plantio` | hace_5_anios (6878) > hace_1_anio (5942): caída implícita 13.6%, rebote 23.8% |
| 🟠 mid | v-shape | `aravaca` | hace_5_anios (6685) > hace_1_anio (5660): caída implícita 15.3%, rebote 7.7% |
| 🟠 mid | v-shape | `lucero` | hace_5_anios (3513) > hace_1_anio (2992): caída implícita 14.8%, rebote 24.8% |
| 🟠 mid | v-shape | `comillas` | hace_5_anios (4134) > hace_1_anio (3883): caída implícita 6.1%, rebote 33.7% |
| 🟠 mid | orphan-var | `canillas` | variacion_anual_pct=2.86% declarada sin precio_m2_hace_1_anio — no verificable |
| 🟠 mid | orphan-var | `pinar-del-rey` | variacion_anual_pct=-10.62% declarada sin precio_m2_hace_1_anio — no verificable |
| 🟠 mid | orphan-var | `villaverde-alto-casco-historico-de-villaverde` | variacion_anual_pct=18.5% declarada sin precio_m2_hace_1_anio — no verificable |
| 🟠 mid | orphan-var | `casco-historico-de-vicalvaro` | variacion_anual_pct=4.6% declarada sin precio_m2_hace_1_anio — no verificable |
| 🟠 mid | orphan-var | `valdebernardo` | variacion_anual_pct=4.6% declarada sin precio_m2_hace_1_anio — no verificable |
| 🟠 mid | orphan-var | `valderrivas` | variacion_anual_pct=4.6% declarada sin precio_m2_hace_1_anio — no verificable |
| 🟠 mid | orphan-var | `el-canaveral` | variacion_anual_pct=4.6% declarada sin precio_m2_hace_1_anio — no verificable |
| 🟠 mid | uniformidad | `centro` | precio_m2_alquiler=24 idéntico en 5/6 barrios — probable dato de distrito. Afectados: palacio, embajadores, cortes, universidad, sol |
| 🟠 mid | uniformidad | `usera` | precio_m2_alquiler=21 idéntico en 6/7 barrios — probable dato de distrito. Afectados: orcasitas, orcasur, san-fermin, almendrales, zofio, pradolongo |
| 🟠 mid | uniformidad | `moratalaz` | precio_m2_alquiler=19 idéntico en 6/6 barrios — probable dato de distrito. Afectados: pavones, horcajo, marroquina, media-legua, fontarron, vinateros |
| 🟠 mid | uniformidad | `moratalaz` | variacion_anual_pct=19.81 idéntico en 6/6 barrios — probable dato de distrito. Afectados: pavones, horcajo, marroquina, media-legua, fontarron, vinateros |
| 🟠 mid | uniformidad | `hortaleza` | precio_m2_alquiler=21 idéntico en 5/6 barrios — probable dato de distrito. Afectados: palomas, piovera, canillas, apostol-santiago, valdefuentes |
| 🟠 mid | uniformidad | `vicalvaro` | precio_m2_alquiler=20 idéntico en 4/4 barrios — probable dato de distrito. Afectados: casco-historico-de-vicalvaro, valdebernardo, valderrivas, el-canaveral |
| 🟠 mid | uniformidad | `vicalvaro` | variacion_anual_pct=4.6 idéntico en 4/4 barrios — probable dato de distrito. Afectados: casco-historico-de-vicalvaro, valdebernardo, valderrivas, el-canaveral |
| 🟠 mid | uniformidad | `san-blas-canillejas` | precio_m2_alquiler=19 idéntico en 6/8 barrios — probable dato de distrito. Afectados: hellin, amposta, arcos, rosas, rejas, canillejas |
| 🟠 mid | uniformidad | `barajas` | precio_m2_alquiler=21 idéntico en 5/5 barrios — probable dato de distrito. Afectados: alameda-de-osuna, aeropuerto, casco-historico-de-barajas, timon, corralejos |

## Resumen por check
- **cota-rentabilidad**: 1 total (0 críticos, 1 medios)
- **orphan-var**: 7 total (0 críticos, 7 medios)
- **uniformidad**: 9 total (0 críticos, 9 medios)
- **v-shape**: 12 total (3 críticos, 9 medios)