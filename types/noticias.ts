export interface NoticiaFuente {
  nombre: string
  url: string
  fechaPublicacion: string
}

export type NoticiaCategoria = 'mercado' | 'profesional'

export interface NoticiaMeta {
  slug: string
  title: string
  fecha: string
  resumen: string
  fuente: NoticiaFuente
  distritos: string[]
  barrios: string[]
  tags: string[]
  categoria: NoticiaCategoria
}

export interface Noticia {
  meta: NoticiaMeta
  content: string
}
