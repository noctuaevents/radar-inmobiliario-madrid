'use client'

import { useEffect, useState } from 'react'

interface Prediccion {
  id: string
  pregunta: string
  yes: number
  delta: number
}

const PREDICCIONES_DEFAULT: Prediccion[] = [
  { id: 'subida-mad-jun', pregunta: 'Subida media Madrid > +1 %', yes: 71, delta: 8 },
  { id: 'bce-jul',        pregunta: 'BCE recorta tipos en julio',  yes: 64, delta: 3 },
  { id: 'san-blas-1',     pregunta: 'San Blas mantiene #1 movers', yes: 58, delta: -4 },
  { id: 'salamanca-10k5', pregunta: 'Salamanca > 10.500 €/m²',     yes: 41, delta: 2 },
  { id: 'zonas-tens-26',  pregunta: 'Zonas tensionadas en 2026',   yes:  9, delta: -1 },
]

const STORAGE_KEY = 'radar-predicciones-votos-v1'

type VoteMap = Record<string, 'yes' | 'no'>

function readVotes(): VoteMap {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as VoteMap) : {}
  } catch {
    return {}
  }
}

function writeVotes(votes: VoteMap) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(votes))
  } catch {
    /* ignore quota errors */
  }
}

export function NoticiasMercadoPrediccion({
  predicciones = PREDICCIONES_DEFAULT,
  totalVotantes = 128,
}: {
  predicciones?: Prediccion[]
  totalVotantes?: number
}) {
  const [votes, setVotes] = useState<VoteMap>({})
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setVotes(readVotes())
    setMounted(true)
  }, [])

  function cast(id: string, choice: 'yes' | 'no') {
    setVotes((prev) => {
      const next = { ...prev, [id]: choice }
      writeVotes(next)
      return next
    })
  }

  const totalVotados = Object.keys(votes).length

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-1">
        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-bold">
          ¿Qué pasará en Junio?
        </p>
        <span className="text-[10px] uppercase tracking-[0.12em] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded px-2 py-0.5">
          Vota
        </span>
      </div>
      <h3 className="text-base font-bold text-slate-900 mb-5">Mercado de predicción</h3>

      <div className="space-y-4">
        {predicciones.map((p) => {
          const userVote = mounted ? votes[p.id] : undefined
          const deltaSign = p.delta < 0 ? '↓' : '↑'
          const deltaAbs = Math.abs(p.delta)
          const adjustedYes =
            userVote === 'yes'
              ? Math.min(99, p.yes + Math.round(100 / Math.max(totalVotantes, 1)))
              : userVote === 'no'
                ? Math.max(1, p.yes - Math.round(100 / Math.max(totalVotantes, 1)))
                : p.yes

          return (
            <div key={p.id} className="group">
              <div className="flex items-start justify-between mb-1.5 gap-2">
                <p className="text-[13px] text-slate-700 leading-tight pr-2">{p.pregunta}</p>
                <div className="flex items-baseline gap-1.5 flex-shrink-0">
                  <span className="text-[13px] font-bold text-slate-900 tabular-nums">
                    {adjustedYes}%
                  </span>
                  {p.delta !== 0 && (
                    <span
                      className={`text-[10px] font-bold tabular-nums ${
                        p.delta < 0 ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {deltaSign}
                      {deltaAbs}
                    </span>
                  )}
                </div>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${adjustedYes}%` }}
                />
              </div>
              <div className="flex items-center justify-end gap-1.5 mt-1.5 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => cast(p.id, 'yes')}
                  className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded border transition-colors ${
                    userVote === 'yes'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-500 hover:text-emerald-700'
                  }`}
                >
                  Sí
                </button>
                <button
                  type="button"
                  onClick={() => cast(p.id, 'no')}
                  className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded border transition-colors ${
                    userVote === 'no'
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-rose-500 hover:text-rose-700'
                  }`}
                >
                  No
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
        <p className="text-[11px] text-slate-400 tabular-nums">
          {totalVotantes + totalVotados} lectores votaron
        </p>
        <p className="text-[11px] text-slate-400">
          {totalVotados === 0 ? 'Tu voto cuenta' : `Has votado ${totalVotados} de ${predicciones.length}`}
        </p>
      </div>
    </div>
  )
}
