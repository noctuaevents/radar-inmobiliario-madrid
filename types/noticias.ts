export interface NoticiaFuente {
  nombre: string
  url: string
  fechaPublicacion: string
}

export interface NoticiaMeta {
  slug: string
  title: string
  fecha: string
  resumen: string
  fuente: NoticiaFuente
  distritos: string[]
  barrios: string[]
  tags: string[]
}

export interface Noticia {
  meta: NoticiaMeta
  content: string
}
