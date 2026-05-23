// components/data/IndicadoresDistrito.tsx
import type { ReactNode } from 'react'
import { getIndicadores } from '@/lib/data'

type Valoracion = 'Alta' | 'Media' | 'Baja'

export function valorar(
  valor: number | null,
  todos: (number | null)[],
  invertida = false
): Valoracion {
  const validos = todos.filter((v): v is number => v !== null)
  if (valor === null || validos.length === 0) return 'Media'

  const media = validos.reduce((a, b) => a + b, 0) / validos.length
  const desv = Math.sqrt(
    validos.reduce((a, b) => a + Math.pow(b - media, 2), 0) / validos.length
  )

  const v = invertida ? -valor : valor
  const m = invertida ? -media : media

  if (v > m + 0.5 * desv) return 'Alta'
  if (v < m - 0.5 * desv) return 'Baja'
  return 'Media'
}

const BADGE: Record<Valoracion, string> = {
  Alta:  'bg-emerald-100 text-emerald-800',
  Media: 'bg-yellow-100 text-yellow-800',
  Baja:  'bg-red-100 text-red-800',
}

const BARRA: Record<Valoracion, [string, string, string]> = {
  Alta:  ['bg-emerald-200', 'bg-emerald-200', 'bg-emerald-500'],
  Media: ['bg-emerald-200', 'bg-yellow-400',  'bg-slate-100'],
  Baja:  ['bg-slate-100',   'bg-slate-100',   'bg-red-500'],
}

const ETIQUETAS: Record<Valoracion, [string, string, string]> = {
  Alta:  ['text-slate-300', 'text-slate-300', 'text-emerald-600 font-semibold'],
  Media: ['text-slate-300', 'text-yellow-500 font-semibold', 'text-slate-300'],
  Baja:  ['text-red-500 font-semibold', 'text-slate-300', 'text-slate-300'],
}

function Tarjeta({
  titulo,
  valoracion,
  detalle,
  escalaInvertida = false,
}: {
  titulo: string
  valoracion: Valoracion
  detalle: ReactNode
  escalaInvertida?: boolean
}) {
  const [b1, b2, b3] = BARRA[valoracion]
  const [e1, e2, e3] = ETIQUETAS[valoracion]
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4">
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 pb-2 border-b border-slate-100">
        {titulo}
      </p>
      <span className={`inline-block text-sm font-bold px-3 py-1 rounded-full ${BADGE[valoracion]}`}>
        {valoracion}
      </span>
      <div className="flex gap-1 mt-3 mb-1">
        <div className={`h-1 flex-1 rounded-full ${b1}`} />
        <div className={`h-1 flex-1 rounded-full ${b2}`} />
        <div className={`h-1 flex-1 rounded-full ${b3}`} />
      </div>
      <div className="flex justify-between mb-3">
        <span className={`text-[9px] ${e1}`}>
          {escalaInvertida ? 'Alta' : 'Baja'}
        </span>
        <span className={`text-[9px] ${e2}`}>Media</span>
        <span className={`text-[9px] ${e3}`}>
          {escalaInvertida ? 'Baja' : 'Alta'}
        </span>
      </div>
      <div className="border-t border-slate-100 pt-3 space-y-1.5 text-[10px] text-slate-400">
        {detalle}
      </div>
    </div>
  )
}

function fmt(n: number | null): string {
  if (n === null) return '—'
  return n.toLocaleString('es-ES')
}

interface Props {
  slug: string
}

export function IndicadoresDistrito({ slug }: Props) {
  const todos = getIndicadores()
  const ind = todos.find((i) => i.slug === slug)
  if (!ind) return null

  const todosTransporte   = todos.map((i) => i.estacionesMetroCercanias)
  const todosEquip        = todos.map((i) =>
    (i.centrosEducativos ?? 0) + (i.centrosSalud ?? 0) +
    (i.bibliotecas ?? 0) + (i.instalacionesDeportivas ?? 0)
  )
  const todosVerde        = todos.map((i) => i.superficieVerdePorHab)
  const todosRenta        = todos.map((i) => i.rentaMediaHogar.valor)
  const todosSeguridad    = todos.map((i) => i.infraccionesPor1000Hab.valor)

  const equipInd =
    (ind.centrosEducativos ?? 0) + (ind.centrosSalud ?? 0) +
    (ind.bibliotecas ?? 0) + (ind.instalacionesDeportivas ?? 0)

  const hasDatos =
    ind.estacionesMetroCercanias !== null ||
    ind.centrosEducativos !== null ||
    ind.superficieVerdePorHab !== null ||
    ind.rentaMediaHogar.valor !== null ||
    ind.infraccionesPor1000Hab.valor !== null

  if (!hasDatos) return null

  return (
    <section className="mb-12">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-slate-900">Calidad de vida</h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Comparado con la media de los 21 distritos · Datos 2024–2026
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {ind.estacionesMetroCercanias !== null && (
          <Tarjeta
            titulo="Transporte"
            valoracion={valorar(ind.estacionesMetroCercanias, todosTransporte)}
            detalle={
              <>
                <p><span className="font-semibold text-slate-600">{fmt(ind.estacionesMetroCercanias)}</span> estaciones metro/cercanías</p>
                <p><span className="font-semibold text-slate-600">{fmt(ind.estacionesBicimad)}</span> puntos BiciMAD</p>
              </>
            }
          />
        )}

        {ind.centrosEducativos !== null && (
          <Tarjeta
            titulo="Equipamientos"
            valoracion={valorar(equipInd, todosEquip)}
            detalle={
              <>
                <p><span className="font-semibold text-slate-600">{fmt(ind.centrosEducativos)}</span> centros educativos</p>
                <p><span className="font-semibold text-slate-600">{fmt(ind.centrosSalud)}</span> centros de salud</p>
                <p><span className="font-semibold text-slate-600">{fmt(ind.bibliotecas)}</span> bibliotecas · <span className="font-semibold text-slate-600">{fmt(ind.instalacionesDeportivas)}</span> deportivos</p>
              </>
            }
          />
        )}

        {ind.superficieVerdePorHab !== null && (
          <Tarjeta
            titulo="Verde urbano"
            valoracion={valorar(ind.superficieVerdePorHab, todosVerde)}
            detalle={
              <>
                <p><span className="font-semibold text-slate-600">{fmt(ind.superficieVerdeHa)} ha</span> de parques</p>
                <p><span className="font-semibold text-slate-600">{fmt(ind.superficieVerdePorHab)} m²/hab</span> zona verde</p>
              </>
            }
          />
        )}

        {ind.rentaMediaHogar.valor !== null && (
          <Tarjeta
            titulo="Demografía"
            valoracion={valorar(ind.rentaMediaHogar.valor, todosRenta)}
            detalle={
              <>
                <p><span className="font-semibold text-slate-600">{fmt(ind.poblacion.valor)}</span> habitantes</p>
                <p><span className="font-semibold text-slate-600">{fmt(ind.edadMedia)} años</span> edad media</p>
                <p><span className="font-semibold text-slate-600">{fmt(ind.rentaMediaHogar.valor)} €</span> renta/hogar (2023)</p>
              </>
            }
          />
        )}

        {ind.infraccionesPor1000Hab.valor !== null && (
          <Tarjeta
            titulo="Seguridad"
            valoracion={valorar(ind.infraccionesPor1000Hab.valor, todosSeguridad, true)}
            escalaInvertida
            detalle={
              <>
                <p><span className="font-semibold text-slate-600">{fmt(ind.infraccionesPor1000Hab.valor)}</span> infracc./1.000 hab.</p>
                <p><span className="font-semibold text-slate-600">{fmt(ind.infraccionesPenales.valor)}</span> actuaciones</p>
              </>
            }
          />
        )}
      </div>

      <p className="text-[10px] text-slate-300 text-right mt-2">
        Datos: Ayuntamiento de Madrid · INE ADRH 2023 · CRTM
      </p>
    </section>
  )
}
