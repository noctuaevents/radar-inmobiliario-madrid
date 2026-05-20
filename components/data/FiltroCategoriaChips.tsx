import Link from 'next/link'

interface FiltroCategoriaChipsProps {
  selected?: string
}

const CATEGORIAS = [
  { value: 'mercado', label: 'Mercado' },
  { value: 'profesional', label: 'Profesional' },
] as const

export function FiltroCategoriaChips({ selected }: FiltroCategoriaChipsProps) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-xs text-slate-400 shrink-0">Categoría:</span>
      <Link
        href="/noticias"
        className={`shrink-0 px-3 py-1 text-xs rounded-full font-medium border transition-colors ${
          !selected
            ? 'bg-indigo-600 text-white border-indigo-600'
            : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
        }`}
      >
        Todas
      </Link>
      {CATEGORIAS.map((c) => (
        <Link
          key={c.value}
          href={`/noticias?categoria=${c.value}`}
          className={`shrink-0 px-3 py-1 text-xs rounded-full font-medium border transition-colors ${
            selected === c.value
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
          }`}
        >
          {c.label}
        </Link>
      ))}
    </div>
  )
}
