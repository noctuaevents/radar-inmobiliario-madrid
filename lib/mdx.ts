import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { ArticuloMeta } from '@/types'

const CONTENT_DIR = path.join(process.cwd(), 'content', 'articulos')

export function getArticulos(): ArticuloMeta[] {
  const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.mdx'))
  return files
    .map((filename) => {
      const slug = filename.replace(/\.mdx$/, '')
      const raw = fs.readFileSync(path.join(CONTENT_DIR, filename), 'utf-8')
      const { data } = matter(raw)
      return { slug, ...data } as ArticuloMeta
    })
    .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
}

export function getArticuloBySlug(
  slug: string
): { meta: ArticuloMeta; content: string } | null {
  try {
    const files = fs.readdirSync(CONTENT_DIR)
    if (!files.includes(`${slug}.mdx`)) return null
    const filePath = path.join(CONTENT_DIR, `${slug}.mdx`)
    const raw = fs.readFileSync(filePath, 'utf-8')
    const { data, content } = matter(raw)
    return { meta: { slug, ...data } as ArticuloMeta, content }
  } catch {
    return null
  }
}
