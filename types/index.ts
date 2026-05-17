export interface Distrito {
  slug: string
  nombre: string
  precioMedio: number
  variacionAnual: number
  ranking: number
  barrios: string[]
}

export interface Barrio {
  slug: string
  nombre: string
  distrito: string
  precioMedio: number
  variacionAnual: number
  descripcion: string
}

export interface ArticuloMeta {
  slug: string
  title: string
  fecha: string
  resumen: string
  autor: string
  tags: string[]
}

export interface PrecioHistorial {
  mes: string
  precio: number
}
