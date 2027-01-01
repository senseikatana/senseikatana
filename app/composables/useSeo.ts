/**
 * SEO centralizado para todas las páginas.
 *
 * Configura `useSeoMeta()` (Open Graph, Twitter Cards, description, robots) y
 * el enlace canónico con una sola llamada, para que ninguna página repita el
 * bloque de metadatos y todas compartan el mismo comportamiento:
 *
 *   · og:site_name, og:locale y twitter:card vienen del diccionario activo.
 *   · og:image usa la imagen social del sitio (`/icons/og-image.png`) salvo
 *     que la página pase una propia (portada raster de un artículo, etc.).
 *   · El canónico y og:url se construyen sobre `SITE_URL`.
 *
 * Uso:
 *   useSeo({ title: computed(...), description: computed(...), path: '/blog' })
 */

import { localeCodes } from '~/i18n/dictionaries'
import { localePathFor } from '~/i18n/paths'

/** Dominio canónico único del sitio. */
export const SITE_URL = 'https://senseikatana.com'

/** Imagen social por defecto (1200×630), usada cuando no hay específica. */
export const DEFAULT_OG_IMAGE = `${SITE_URL}/icons/og-image.png`

/** Extensiones que los crawlers aceptan como imagen Open Graph. */
const RASTER = /\.(png|jpe?g|webp|gif)$/i

export interface UseSeoOptions {
  /** Título de la página, tal y como debe aparecer en `<title>` y `og:title`. */
  title: MaybeRefOrGetter<string>
  /** Descripción para `meta[name=description]` y `og:description`. */
  description: MaybeRefOrGetter<string>
  /** Ruta canónica (`/blog`) o URL absoluta; se resuelve sobre `SITE_URL`. */
  path: MaybeRefOrGetter<string>
  /** Tipo Open Graph: `website` (defecto) o `article`. */
  type?: 'website' | 'article'
  /** Imagen social absoluta. Por defecto, la del sitio. */
  image?: MaybeRefOrGetter<string | undefined>
  /** Excluir la página de buscadores (CV, páginas privadas). */
  noIndex?: boolean
}

/**
 * Convierte una ruta de portada en imagen Open Graph válida. Los SVG no son
 * admitidos por la mayoría de crawlers, así que se ignora y se usa la imagen
 * social por defecto.
 */
export function rasterOgImage(source?: string): string | undefined {
  if (!source) return undefined
  const absolute = source.startsWith('http') ? source : `${SITE_URL}${source}`
  return RASTER.test(absolute) ? absolute : undefined
}

export function useSeo(options: UseSeoOptions) {
  const { dictionary, ogLocale } = useI18n()

  const title = computed(() => toValue(options.title))
  const description = computed(() => toValue(options.description))
  const url = computed(() => {
    const path = toValue(options.path)
    return path.startsWith('http') ? path : `${SITE_URL}${path === '/' ? '/' : path}`
  })
  const image = computed(() => {
    const source = toValue(options.image) ?? DEFAULT_OG_IMAGE
    return source.startsWith('http') ? source : `${SITE_URL}${source}`
  })

  useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogType: options.type ?? 'website',
    ogUrl: url,
    ogSiteName: dictionary.value.profile.name,
    ogLocale,
    ogImage: image,
    twitterCard: 'summary_large_image',
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: image,
    robots: options.noIndex ? 'noindex, nofollow' : undefined,
  })

  useHead(() => {
    // La ruta se usa tal cual: `localePathFor` es idempotente con los
    // prefijos de idioma y sabe traducir las rutas de proyecto, que ya los
    // llevan (`/en/numplate` → `/es/numplate`).
    const path = toValue(options.path)

    // Cada idioma tiene su propia versión de la página, así que se declara la
    // alternativa para los tres y la variante `x-default` (el inglés).
    const alternates: AlternateLink[] = localeCodes.map((code) => ({
      rel: 'alternate',
      hreflang: code,
      href: `${SITE_URL}${localePathFor(code, path)}`,
    }))
    alternates.push({
      rel: 'alternate',
      hreflang: 'x-default',
      href: `${SITE_URL}${localePathFor('en', path)}`,
    })

    return {
      link: [{ rel: 'canonical', href: url.value }, ...alternates],
    }
  })
}

/**
 * Enlace `rel="alternate"` de unhead: declara la versión en otro idioma.
 *
 * Es un `type` y no una `interface` a propósito: `LinkBase` incluye una firma
 * de índice (`data-${string}`) y solo los alias de tipo reciben firma de índice
 * implícita, así que una interface no sería asignable al tipo de unhead.
 */
type AlternateLink = {
  rel: 'alternate'
  hreflang: 'x-default' | 'en' | 'es' | 'ca'
  href: string
}
