export function slugifyDistrito(nombre) {
  return nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
}

// Official Ayuntamiento names → slugs.
export const DISTRITO_SLUGS = new Map([
  ['Centro', 'centro'],
  ['Arganzuela', 'arganzuela'],
  ['Retiro', 'retiro'],
  ['Salamanca', 'salamanca'],
  ['Chamartín', 'chamartin'],
  ['Tetuán', 'tetuan'],
  ['Chamberí', 'chamberi'],
  ['Fuencarral-El Pardo', 'fuencarral-el-pardo'],
  ['Moncloa-Aravaca', 'moncloa-aravaca'],
  ['Latina', 'latina'],
  ['Carabanchel', 'carabanchel'],
  ['Usera', 'usera'],
  ['Puente de Vallecas', 'puente-de-vallecas'],
  ['Moratalaz', 'moratalaz'],
  ['Ciudad Lineal', 'ciudad-lineal'],
  ['Hortaleza', 'hortaleza'],
  ['Villaverde', 'villaverde'],
  ['Villa de Vallecas', 'villa-de-vallecas'],
  ['Vicálvaro', 'vicalvaro'],
  ['San Blas-Canillejas', 'san-blas-canillejas'],
  ['Barajas', 'barajas'],
])

// Resolves any variant name to its canonical slug.
// Tries exact map lookup first, then slugify fallback.
export function resolveSlug(nombre) {
  const trimmed = nombre.trim()
  if (DISTRITO_SLUGS.has(trimmed)) return DISTRITO_SLUGS.get(trimmed)
  return slugifyDistrito(trimmed)
}
