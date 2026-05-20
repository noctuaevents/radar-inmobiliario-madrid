import Link from 'next/link'
import { getDistritos } from '@/lib/data'

interface FiltroDistritoChipsProps {
  selected?: string
}

export function FiltroDistritoChips({ selected }: FiltroDistritoChipsProps) {
  const distritos = getDistritos()

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-4 px-4 mb-6 [scrollbar-width:thin]">
      <Link
        href="/noticias"
        className={`shrink-0 px-3 py-1 text-xs rounded-full font-medium border transition-colors ${
          !selected
            ? 'bg-emerald-600 text-white border-emerald-600'
            : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
        }`}
      >
        Todos
      </Link>
      {distritos.map((d) => (
        <Link
          key={d.slug}
          href={`/noticias/distrito/${d.slug}`}
          className={`shrink-0 px-3 py-1 text-xs rounded-full font-medium border transition-colors ${
            selected === d.slug
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
          }`}
        >
          {d.nombre}
        </Link>
      ))}
    </div>
  )
}
