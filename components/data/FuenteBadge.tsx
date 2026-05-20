import { ExternalLink } from 'lucide-react'

interface FuenteBadgeProps {
  nombre: string
  url: string
}

export function FuenteBadge({ nombre, url }: FuenteBadgeProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="nofollow noopener"
      className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full border border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-emerald-700 transition-colors"
    >
      {nombre}
      <ExternalLink className="w-3 h-3" />
    </a>
  )
}
