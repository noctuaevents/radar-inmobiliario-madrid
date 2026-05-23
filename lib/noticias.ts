import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { NoticiaMeta, Noticia, NoticiaCategoria } from '@/types/noticias'

const CONTENT_DIR = path.join(process.cwd(), 'content', 'noticias')

function readAll(): NoticiaMeta[] {
  if (!fs.existsSync(CONTENT_DIR)) return []
  const files = fs
    .readdirSync(CONTENT_DIR, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.mdx'))
    .map((e) => e.name)

  return files
    .map((filename) => {
      const slug = filename.replace(/\.mdx$/, '')
      const raw = fs.readFileSync(path.join(CONTENT_DIR, filename), 'utf-8')
      const { data } = matter(raw)
      return {
        slug,
        title: data.title,
        fecha: data.fecha,
        resumen: data.resumen,
        fuente: data.fuente,
        distritos: data.distritos ?? [],
        barrios: data.barrios ?? [],
        tags: data.tags ?? [],
        categoria: data.categoria ?? 'profesional',
        imagen: data.imagen ?? undefined,
        metricasDestacadas: data.metricasDestacadas ?? undefined,
      } as NoticiaMeta
    })
    .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
}

export function getNoticias(): NoticiaMeta[] {
  return readAll()
}

export function getNoticiaBySlug(slug: string): Noticia | null {
  const file = path.join(CONTENT_DIR, `${slug}.mdx`)
  if (!fs.existsSync(file)) return null
  const raw = fs.readFileSync(file, 'utf-8')
  const { data, content } = matter(raw)
  const meta: NoticiaMeta = {
    slug,
    title: data.title,
    fecha: data.fecha,
    resumen: data.resumen,
    fuente: data.fuente,
    distritos: data.distritos ?? [],
    barrios: data.barrios ?? [],
    tags: data.tags ?? [],
    categoria: data.categoria ?? 'profesional',
    imagen: data.imagen ?? undefined,
    metricasDestacadas: data.metricasDestacadas ?? undefined,
  }
  return { meta, content }
}

export function getNoticiasByDistrito(slug: string, limit?: number): NoticiaMeta[] {
  const filtered = readAll().filter((n) => n.distritos.includes(slug))
  return limit === undefined ? filtered : filtered.slice(0, limit)
}

export function getNoticiasByBarrio(slug: string, limit?: number): NoticiaMeta[] {
  const filtered = readAll().filter((n) => n.barrios.includes(slug))
  return limit === undefined ? filtered : filtered.slice(0, limit)
}

export function getNoticiasByTag(tag: string): NoticiaMeta[] {
  return readAll().filter((n) => n.tags.includes(tag))
}

export function getNoticiasByCategoria(cat: NoticiaCategoria, limit?: number): NoticiaMeta[] {
  const filtered = readAll().filter((n) => n.categoria === cat)
  return limit === undefined ? filtered : filtered.slice(0, limit)
}

export function getTagsUnicos(): string[] {
  const set = new Set<string>()
  for (const n of readAll()) for (const t of n.tags) set.add(t)
  return [...set].sort()
}

export function getCategoriasUnicas(): NoticiaCategoria[] {
  const set = new Set<NoticiaCategoria>()
  for (const n of readAll()) set.add(n.categoria)
  return [...set].sort()
}
