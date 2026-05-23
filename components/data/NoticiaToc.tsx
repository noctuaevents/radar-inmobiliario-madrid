'use client'

import { useEffect, useRef, useState } from 'react'

interface NoticiaTocProps {
  /** Selector for the article whose H2s we read */
  articleSelector?: string
  /** Tailwind class for the active dot fill (e.g. 'bg-amber-500') */
  accentBar: string
  /** Tailwind text colour for active number (e.g. 'text-amber-700') */
  accentText: string
  /** rgba(...) for the focus halo around the active dot */
  accentGlow: string
}

interface TocEntry {
  id: string
  label: string
}

/**
 * Sticky table-of-contents for the noticia detail page.
 *
 * Auto-extracts H2[id] from the rendered MDX article and tracks the
 * active heading via IntersectionObserver. Click → smooth scroll.
 *
 * Requires rehype-slug (or equivalent) so every H2 in MDX gets an id.
 * Renders nothing if no headings are found — failsafe for short pieces.
 */
export function NoticiaToc({
  articleSelector = '[data-noticia-article]',
  accentBar,
  accentText,
  accentGlow,
}: NoticiaTocProps) {
  const [entries, setEntries] = useState<TocEntry[]>([])
  const [activeId, setActiveId] = useState('')
  const observerRef = useRef<IntersectionObserver | null>(null)

  // Read H2s from rendered DOM
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const article = document.querySelector(articleSelector)
      if (!article) return
      const found = Array.from(article.querySelectorAll<HTMLHeadingElement>('h2[id]'))
        .map((h) => ({ id: h.id, label: h.textContent?.trim() ?? '' }))
        .filter((e) => e.id && e.label)
      setEntries(found)
      if (found.length > 0) setActiveId(found[0].id)
    })
    return () => window.cancelAnimationFrame(raf)
  }, [articleSelector])

  // Scroll-spy
  useEffect(() => {
    if (entries.length === 0) return
    const headings = entries
      .map((e) => document.getElementById(e.id))
      .filter((h): h is HTMLHeadingElement => h !== null)

    observerRef.current?.disconnect()
    observerRef.current = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (e.isIntersecting) setActiveId((e.target as HTMLElement).id)
        }
      },
      { rootMargin: '0px 0px -65% 0px', threshold: 0 },
    )
    for (const h of headings) observerRef.current.observe(h)
    return () => observerRef.current?.disconnect()
  }, [entries])

  if (entries.length === 0) return null

  const activeIdx = entries.findIndex((e) => e.id === activeId)

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-bold">
          En este reportaje
        </p>
        <span className="text-[10px] text-slate-400 font-mono tabular-nums">
          {Math.max(1, activeIdx + 1)} / {entries.length}
        </span>
      </div>
      <ol className="relative">
        <span className="absolute left-[7px] top-1 bottom-1 w-px bg-slate-200" />
        {entries.map((e, i) => {
          const isActive = i === activeIdx
          const isPast = i < activeIdx
          const number = (i + 1).toString().padStart(2, '0')
          return (
            <li key={e.id} className="relative pl-7 pb-3 last:pb-0">
              <a
                href={`#${e.id}`}
                className="block group"
                onClick={(ev) => {
                  ev.preventDefault()
                  const el = document.getElementById(e.id)
                  if (el) {
                    const y = el.getBoundingClientRect().top + window.scrollY - 24
                    window.scrollTo({ top: y, behavior: 'smooth' })
                  }
                }}
              >
                <span
                  className={
                    'absolute left-0 top-1 w-[15px] h-[15px] rounded-full border-2 border-white ' +
                    (isActive || isPast
                      ? accentBar
                      : 'bg-white !border-slate-300 group-hover:!border-emerald-500')
                  }
                  style={
                    isActive ? { boxShadow: `0 0 0 3px ${accentGlow}` } : undefined
                  }
                />
                <span
                  className={
                    'block text-[13px] leading-snug transition-colors ' +
                    (isActive
                      ? 'text-slate-900 font-bold'
                      : isPast
                      ? 'text-slate-500'
                      : 'text-slate-600 group-hover:text-emerald-700')
                  }
                >
                  <span
                    className={
                      'text-[10px] font-mono tabular-nums mr-2 ' +
                      (isActive ? accentText : 'text-slate-400')
                    }
                  >
                    {number}
                  </span>
                  {e.label}
                </span>
              </a>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
