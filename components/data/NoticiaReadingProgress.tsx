'use client'

import { useEffect, useState } from 'react'

interface NoticiaReadingProgressProps {
  /** Selector for the article element whose scroll progress we track */
  articleSelector?: string
  /** Tailwind class for the bar fill (e.g. 'bg-amber-500') */
  accentBar: string
}

/**
 * Thin 3-px reading-progress bar fixed at the top of the viewport.
 * Width tracks how far the user has scrolled through the article body.
 *
 * Mount this exactly ONCE per page (typically at the very top of the
 * detail-page component). It's a fixed-position element, so its location
 * in the DOM tree doesn't matter — but a second instance would create
 * two stacked bars.
 */
export function NoticiaReadingProgress({
  articleSelector = '[data-noticia-article]',
  accentBar,
}: NoticiaReadingProgressProps) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const article = document.querySelector(articleSelector) as HTMLElement | null
    if (!article) return

    const onScroll = () => {
      const top = article.offsetTop
      const height = article.offsetHeight
      const winY = window.scrollY
      const winH = window.innerHeight
      const start = top - winH * 0.4
      const end = top + height - winH * 0.6
      const range = Math.max(1, end - start)
      const raw = ((winY - start) / range) * 100
      setProgress(Math.min(100, Math.max(0, raw)))
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [articleSelector])

  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-slate-100/70 backdrop-blur-sm pointer-events-none"
      aria-hidden
    >
      <div
        className={`h-full ${accentBar} transition-[width] duration-150 ease-out`}
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}
