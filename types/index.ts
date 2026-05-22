// Schema canonical: ver data/SCHEMA.md
// Todos los campos numéricos admiten null mientras no estén verificados.

export interface Fuente {
  campo: string
  fuente: string
  url: string
  fechaConsulta: string
}

export interface Distrito {
  codigo: string
  slug: string
  nombre: string
  precioMedio: number | null
  alquilerM2: number | null
  rentabilidadBrutaPct: number | null
  variacionAnual: number | null
  variacionQuinquenal: number | null
  transaccionesUltimoAno: number | null
  ranking: number | null
  barrios: string[]
  perfil: string | null
  zonaTensionada: boolean | null
  ultimaActualizacion: string | null
  verified: boolean
  fuentes: Fuente[]
}

export interface Barrio {
  codigo: string
  slug: string
  nombre: string
  distrito: string
  precioMedio: number | null
  alquilerM2: number | null
  variacionAnual: number | null
  descripcion: string | null
  verified: boolean
  fuentes: Fuente[]
}

export interface MacroMes {
  mes: string
  precio_m2_venta_madrid: number | null
  precio_m2_alquiler_madrid: number | null
  transacciones_compraventa: number | null
  hipotecas_constituidas: number | null
  euribor_12m: number | null
  tipo_bce: number | null
  esfuerzo_hipoteca_pct_renta: number | null
  stock_obra_nueva: number | null
  verified: boolean
  fuentes: Fuente[]
}

export interface Evento {
  id: string
  categoria: 'Obras' | 'Movilidad' | 'Urbanismo' | 'Regulación'
  titulo: string
  descripcion: string
  distrito: string | null
  barrios_afectados: string[]
  fecha_anuncio: string | null
  fecha_prevista_inicio: string | null
  fecha_prevista_finalizacion: string | null
  estado: 'anunciado' | 'licitado' | 'en_obras' | 'finalizado' | 'aplazado'
  impacto_estimado_precio: 'alto' | 'medio' | 'bajo' | null
  verified: boolean
  fuente: Fuente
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

export interface MetricaTemporal {
  valor: number | null
  valorAnterior: number | null
  periodo: string | null
}

export interface IndicadoresDistrito {
  slug: string
  nombre: string

  infraccionesPenales: MetricaTemporal
  infraccionesPor1000Hab: MetricaTemporal

  centrosEducativos: number | null
  centrosSalud: number | null
  bibliotecas: number | null
  instalacionesDeportivas: number | null

  superficieVerdeHa: number | null
  superficieVerdePorHab: number | null
  estacionesMetroCercanias: number | null
  estacionesBicimad: number | null

  poblacion: MetricaTemporal
  densidadHabKm2: number | null
  edadMedia: number | null
  rentaMediaHogar: MetricaTemporal

  verified: boolean
  ultimaActualizacion: string | null
  fuentes: Fuente[]
}
