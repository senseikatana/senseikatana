/**
 * Registro de los ficheros JSON del sitio (solo servidor).
 *
 * Reúne los documentos empaquetados en el build para dos cosas: servir de
 * respaldo si Neon no responde y alimentar la lista de ficheros que edita el
 * panel admin. Las rutas son relativas a `app/data/`
 * (`content/<idioma>/<pagina>.json`).
 */
import { localeCodes, type LocaleCode } from './types'

import en_about from './en/about.json'
import en_admin from './en/admin.json'
import en_auth from './en/auth.json'
import en_blog from './en/blog.json'
import en_contact from './en/contact.json'
import en_cv from './en/cv.json'
import en_developers from './en/developers.json'
import en_home from './en/home.json'
import en_legal from './en/legal.json'
import en_resources from './en/resources.json'
import en_services from './en/services.json'
import en_site from './en/site.json'
import en_works from './en/works.json'
import es_about from './es/about.json'
import es_admin from './es/admin.json'
import es_auth from './es/auth.json'
import es_blog from './es/blog.json'
import es_contact from './es/contact.json'
import es_cv from './es/cv.json'
import es_developers from './es/developers.json'
import es_home from './es/home.json'
import es_legal from './es/legal.json'
import es_resources from './es/resources.json'
import es_services from './es/services.json'
import es_site from './es/site.json'
import es_works from './es/works.json'
import ca_about from './ca/about.json'
import ca_admin from './ca/admin.json'
import ca_auth from './ca/auth.json'
import ca_blog from './ca/blog.json'
import ca_contact from './ca/contact.json'
import ca_cv from './ca/cv.json'
import ca_developers from './ca/developers.json'
import ca_home from './ca/home.json'
import ca_legal from './ca/legal.json'
import ca_resources from './ca/resources.json'
import ca_services from './ca/services.json'
import ca_site from './ca/site.json'
import ca_works from './ca/works.json'

/** Páginas de contenido, en el mismo orden en que se fusionan. */
export const contentPageNames = [
  'about',
  'admin',
  'auth',
  'blog',
  'contact',
  'cv',
  'developers',
  'home',
  'legal',
  'resources',
  'services',
  'site',
  'works',
] as const

/** Tipos de fichero que reconoce el editor. */
export type ContentPageName = (typeof contentPageNames)[number]

/** Ruta relativa a `app/data/` de un fichero de contenido. */
export function contentPathFor(locale: LocaleCode, page: ContentPageName): string {
  return `content/${locale}/${page}.json`
}

/** Documentos empaquetados en el build, indexados por ruta relativa a `app/data/`. */
export const bundledContentDocuments: Record<string, Record<string, unknown>> = {
  'content/en/about.json': en_about as Record<string, unknown>,
  'content/en/admin.json': en_admin as Record<string, unknown>,
  'content/en/auth.json': en_auth as Record<string, unknown>,
  'content/en/blog.json': en_blog as Record<string, unknown>,
  'content/en/contact.json': en_contact as Record<string, unknown>,
  'content/en/cv.json': en_cv as Record<string, unknown>,
  'content/en/developers.json': en_developers as Record<string, unknown>,
  'content/en/home.json': en_home as Record<string, unknown>,
  'content/en/legal.json': en_legal as Record<string, unknown>,
  'content/en/resources.json': en_resources as Record<string, unknown>,
  'content/en/services.json': en_services as Record<string, unknown>,
  'content/en/site.json': en_site as Record<string, unknown>,
  'content/en/works.json': en_works as Record<string, unknown>,
  'content/es/about.json': es_about as Record<string, unknown>,
  'content/es/admin.json': es_admin as Record<string, unknown>,
  'content/es/auth.json': es_auth as Record<string, unknown>,
  'content/es/blog.json': es_blog as Record<string, unknown>,
  'content/es/contact.json': es_contact as Record<string, unknown>,
  'content/es/cv.json': es_cv as Record<string, unknown>,
  'content/es/developers.json': es_developers as Record<string, unknown>,
  'content/es/home.json': es_home as Record<string, unknown>,
  'content/es/legal.json': es_legal as Record<string, unknown>,
  'content/es/resources.json': es_resources as Record<string, unknown>,
  'content/es/services.json': es_services as Record<string, unknown>,
  'content/es/site.json': es_site as Record<string, unknown>,
  'content/es/works.json': es_works as Record<string, unknown>,
  'content/ca/about.json': ca_about as Record<string, unknown>,
  'content/ca/admin.json': ca_admin as Record<string, unknown>,
  'content/ca/auth.json': ca_auth as Record<string, unknown>,
  'content/ca/blog.json': ca_blog as Record<string, unknown>,
  'content/ca/contact.json': ca_contact as Record<string, unknown>,
  'content/ca/cv.json': ca_cv as Record<string, unknown>,
  'content/ca/developers.json': ca_developers as Record<string, unknown>,
  'content/ca/home.json': ca_home as Record<string, unknown>,
  'content/ca/legal.json': ca_legal as Record<string, unknown>,
  'content/ca/resources.json': ca_resources as Record<string, unknown>,
  'content/ca/services.json': ca_services as Record<string, unknown>,
  'content/ca/site.json': ca_site as Record<string, unknown>,
  'content/ca/works.json': ca_works as Record<string, unknown>,
}

/** Todas las rutas de ficheros de contenido que se pueden editar. */
export const contentDocumentPaths = Object.keys(bundledContentDocuments).sort()

/** Idiomas del contenido. */
export { localeCodes }
