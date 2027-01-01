/**
 * Copia del sitio: el texto de cada pagina y cada idioma.
 *
 * La fuente de verdad son los ficheros `app/data/content/<idioma>/<pagina>.json`.
 * Aqui se importan sus apartados `copy` y se fusionan en un diccionario por
 * idioma, que es lo que lee `t('pagina.clave')`.
 *
 * Importar el apartado `copy` con su nombre (y no el fichero entero) permite
 * que el empaquetador descarte los `items` de cada JSON: las colecciones son
 * pesadas (Markdown incluido) y no viajan en el bundle del navegador. Las
 * carga el servidor (ver `collections.ts`).
 */
import { copy as enSite } from './en/site.json'
import { copy as enHome } from './en/home.json'
import { copy as enAbout } from './en/about.json'
import { copy as enWorks } from './en/works.json'
import { copy as enServices } from './en/services.json'
import { copy as enBlog } from './en/blog.json'
import { copy as enContact } from './en/contact.json'
import { copy as enResources } from './en/resources.json'
import { copy as enCv } from './en/cv.json'
import { copy as enLegal } from './en/legal.json'
import { copy as enDevelopers } from './en/developers.json'
import { copy as enAuth } from './en/auth.json'
import { copy as enAdmin } from './en/admin.json'
import { copy as esSite } from './es/site.json'
import { copy as esHome } from './es/home.json'
import { copy as esAbout } from './es/about.json'
import { copy as esWorks } from './es/works.json'
import { copy as esServices } from './es/services.json'
import { copy as esBlog } from './es/blog.json'
import { copy as esContact } from './es/contact.json'
import { copy as esResources } from './es/resources.json'
import { copy as esCv } from './es/cv.json'
import { copy as esLegal } from './es/legal.json'
import { copy as esDevelopers } from './es/developers.json'
import { copy as esAuth } from './es/auth.json'
import { copy as esAdmin } from './es/admin.json'
import { copy as caSite } from './ca/site.json'
import { copy as caHome } from './ca/home.json'
import { copy as caAbout } from './ca/about.json'
import { copy as caWorks } from './ca/works.json'
import { copy as caServices } from './ca/services.json'
import { copy as caBlog } from './ca/blog.json'
import { copy as caContact } from './ca/contact.json'
import { copy as caResources } from './ca/resources.json'
import { copy as caCv } from './ca/cv.json'
import { copy as caLegal } from './ca/legal.json'
import { copy as caDevelopers } from './ca/developers.json'
import { copy as caAuth } from './ca/auth.json'
import { copy as caAdmin } from './ca/admin.json'
import { localeCodes, type LocaleCode } from './types'

export { localeCodes }
export type { LocaleCode }

/* ---------------------------------------------------------------------------
 * Tipos de la copia (el diccionario de cada idioma)
 * ------------------------------------------------------------------------- */

/**
 * Fusiona dos objetos: `B` gana en las claves que comparte con `A`.
 * Los arrays se reemplazan enteros (no se concatenan).
 */
type Merge<A, B> = {
  [K in keyof A | keyof B]: K extends keyof A
    ? K extends keyof B
      ? A[K] extends readonly unknown[]
        ? B[K]
        : A[K] extends object
          ? B[K] extends object
            ? Merge<A[K], B[K]>
            : B[K]
          : B[K]
      : A[K]
    : K extends keyof B
      ? B[K]
      : never
}

/** Fusiona una lista de fragmentos en uno solo. */
type MergeAll<T extends readonly unknown[]> = T extends readonly [
  infer Head,
  ...infer Tail,
]
  ? Head extends object
    ? Tail extends readonly [infer Next, ...infer Rest]
      ? Merge<Head, MergeAll<readonly [Next, ...Rest]>>
      : Head
    : Record<string, never>
  : Record<string, never>

/* ---------------------------------------------------------------------------
 * Diccionarios
 * ------------------------------------------------------------------------- */

/** Copia de las paginas de cada idioma, en el mismo orden. */
const files = {
  en: [enSite, enHome, enAbout, enWorks, enServices, enBlog, enContact, enResources, enCv, enLegal, enDevelopers, enAuth, enAdmin],
  es: [esSite, esHome, esAbout, esWorks, esServices, esBlog, esContact, esResources, esCv, esLegal, esDevelopers, esAuth, esAdmin],
  ca: [caSite, caHome, caAbout, caWorks, caServices, caBlog, caContact, caResources, caCv, caLegal, caDevelopers, caAuth, caAdmin],
} as const

/** Copia del inglés: su forma define el tipo `Dictionary`. */
const enCopy = [
  enSite,
  enHome,
  enAbout,
  enWorks,
  enServices,
  enBlog,
  enContact,
  enResources,
  enCv,
  enLegal,
  enDevelopers,
  enAuth,
  enAdmin,
] as const

/** Un objeto simple (sin arrays). */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Copia profunda de un valor (objetos y arrays vienen de JSON). */
function cloneDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(cloneDeep)
  if (isPlainObject(value)) {
    const copy: Record<string, unknown> = {}
    for (const [key, child] of Object.entries(value)) copy[key] = cloneDeep(child)
    return copy
  }
  return value
}

/**
 * Fusiona en profundidad dos fragmentos de copia.
 *
 * Los valores se clonan: el diccionario fusionado no comparte objetos con los
 * fragmentos originales. Así una edición en Neon (o una fusión posterior) no
 * muta los documentos empaquetados ni deja claves viejas entre peticiones.
 */
function mergeDeep(
  target: Record<string, unknown>,
  source: Record<string, unknown>,
): Record<string, unknown> {
  for (const [key, value] of Object.entries(source)) {
    const current = target[key]
    if (isPlainObject(current) && isPlainObject(value)) {
      mergeDeep(current, value)
    } else {
      target[key] = cloneDeep(value)
    }
  }

  return target
}

/** Fusiona la copia de los ficheros de un idioma. */
export function buildDictionary(
  parts: ReadonlyArray<Record<string, unknown>>,
): Record<string, unknown> {
  const merged: Record<string, unknown> = {}
  for (const part of parts) mergeDeep(merged, part)
  return merged
}

/** Fusiona una lista de fragmentos de copia y la tipa como diccionario. */
export function mergeDictionaryParts(
  parts: ReadonlyArray<Record<string, unknown>>,
): Dictionary {
  return buildDictionary(parts) as Dictionary
}

/**
 * Diccionario de cada idioma: la copia de todas sus páginas, fusionada.
 *
 * El inglés es la referencia de forma: los tres idiomas tienen las mismas
 * claves, asi que `t()` nunca cae al valor por defecto.
 */
export const dictionaries: Record<LocaleCode, Dictionary> = {
  en: buildDictionary(enCopy) as Dictionary,
  es: buildDictionary(files.es) as Dictionary,
  ca: buildDictionary(files.ca) as Dictionary,
}

/** Tipo del diccionario: la forma de la copia fusionada del inglés. */
export type Dictionary = MergeAll<typeof enCopy>
