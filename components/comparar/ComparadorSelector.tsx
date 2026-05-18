'use client'

import { useRouter } from 'next/navigation'
import type { Distrito } from '@/types'

interface Props {
  distritos: Distrito[]
  seleccion: (string | undefined)[]
}

const LABELS = ['Distrito A', 'Distrito B', 'Distrito C', 'Distrito D']
const KEYS = ['a', 'b', 'c', 'd'] as const

export function ComparadorSelector({ distritos, seleccion }: Props) {
  const router = useRouter()

  function handleChange(key: 'a' | 'b' | 'c' | 'd', value: string) {
    const current: Record<string, string | undefined> = {
      a: seleccion[0],
      b: seleccion[1],
      c: seleccion[2],
      d: seleccion[3],
    }
    const updated = { ...current, [key]: value || undefined }
    const filtered = Object.fromEntries(
      Object.entries(updated).filter(([, v]) => v)
    ) as Record<string, string>
    router.replace('/comparar?' + new URLSearchParams(filtered).toString())
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
      {KEYS.map((key, i) => (
        <div key={key} className="flex flex-col gap-1.5">
          <label
            htmlFor={`select-${key}`}
            className="text-xs text-slate-500 font-semibold uppercase tracking-wider"
          >
            {LABELS[i]}
          </label>
          <select
            id={`select-${key}`}
            value={seleccion[i] ?? ''}
            onChange={(e) => handleChange(key, e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          >
            <option value="">— vacío —</option>
            {distritos.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.nombre}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  )
}
