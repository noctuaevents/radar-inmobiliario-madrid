import type { Fuente } from './index'

export type Tendencia = 'alcista' | 'estable' | 'bajista'
export type NivelDemanda = 'alta' | 'media' | 'baja'

export interface BarrioDetalle {
  slug: string
  nombre: string
  distrito: string
  precio_m2_actual: number | null
  precio_m2_hace_1_anio: number | null
  precio_m2_hace_5_anios: number | null
  precio_m2_alquiler: number | null
  rentabilidad_bruta_pct: number | null
  variacion_anual_pct: number | null
  tendencia: Tendencia | null
  perfil_zona: string | null
  demanda_alquiler: NivelDemanda | null
  obras_previstas: string[]
  infraestructuras_previstas: string[]
  oportunidad: string | null
  riesgos: string | null
  zona_tensionada: boolean | null
  ultima_actualizacion: string | null
  verified: boolean
  fuentes: Fuente[]
}
