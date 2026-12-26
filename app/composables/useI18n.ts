import {
  dictionaries,
  htmlLang,
  localeCodes,
  localeLabels,
  localizedPaths,
  ogLocale,
  type LocaleCode,
} from '~/i18n/dictionaries'
import { localePathFor, resolveLocale, stripLocale, switchLocalePathFor } from '~/i18n/paths'

/** Resuelve una clave con notación de puntos (`nav.works`) en un diccionario. */
function resolve(dictionary: unknown, key: string): unknown {
  return key.split('.').reduce<unknown>((value, part) => {
    if (value && typeof value === 'object' && part in (value as Record<string, unknown>)) {
      return (value as Record<string, unknown>)[part]
    }
    return undefined
  }, dictionary)
}

/** Cookie donde se recuerda el idioma elegido en páginas sin traducir. */
const LOCALE_COOKIE = 'sk-locale'

function isLocaleCode(value: unknown): value is LocaleCode {
  return typeof value === 'string' && (localeCodes as readonly string[]).includes(value)
}

/**
 * Idioma activo, textos y rutas por idioma.
 *
 * En la portada y en `/about` el idioma va en la ruta (`/es`, `/es/about`);
 * ahí manda el prefijo. El resto de páginas solo existe en inglés, así que
 * al cambiar de idioma no se abandona la página: se guarda la preferencia en
 * una cookie y se traduce la interfaz en el sitio, sin perder la posición.
 */
export function useI18n() {
  const route = useRoute()

  const savedLocale = useCookie<string | null>(LOCALE_COOKIE, {
    default: () => null,
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
    path: '/',
    watch: true,
  })

  /** ¿La ruta lleva prefijo de idioma explícito (`/es…`, `/ca…`)? */
  const hasLocalePrefix = computed(() => {
    const segment = route.path.split('/')[1] ?? ''
    return (localeCodes as readonly string[]).includes(segment)
  })

  /** ¿La página actual tiene versión traducida (portada y `/about`)? */
  const isLocalized = computed(() => localizedPaths.has(stripLocale(route.path)))

  const locale = computed<LocaleCode>(() => {
    if (hasLocalePrefix.value) return resolveLocale(route.path)
    if (isLocalized.value) return 'en'
    return isLocaleCode(savedLocale.value) ? savedLocale.value : 'en'
  })

  const dictionary = computed(() => dictionaries[locale.value] ?? dictionaries.en)

  /** Texto del idioma activo; si falta la clave, se usa el inglés. */
  function t(key: string, values?: Record<string, string>): string {
    const value = resolve(dictionary.value, key) ?? resolve(dictionaries.en, key)
    if (typeof value !== 'string') return key
    if (!values) return value
    return value.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match)
  }

  /** Ruta de `path` en el idioma `code`. */
  const localePath = (code: LocaleCode, path = '/') => localePathFor(code, path)

  /** Ruta actual sin el prefijo de idioma. */
  const currentPath = () => stripLocale(route.path)

  /**
   * Destino del selector de idioma. En páginas sin traducir apunta a la
   * propia página, porque el cambio se aplica en el sitio.
   */
  const switchLocalePath = (code: LocaleCode) => {
    if (!isLocalized.value) return route.path
    return switchLocalePathFor(code, route.path)
  }

  /**
   * Cambia el idioma: guarda la preferencia y, solo si la página tiene
   * versión traducida, navega a su ruta en ese idioma.
   */
  async function switchLocale(code: LocaleCode) {
    savedLocale.value = code
    if (!isLocalized.value) return
    await navigateTo(switchLocalePathFor(code, route.path))
  }

  return {
    locale,
    dictionary,
    locales: localeCodes,
    localeLabels,
    localizedPaths,
    isLocalized,
    htmlLang: computed(() => htmlLang[locale.value]),
    ogLocale: computed(() => ogLocale[locale.value]),
    t,
    localePath,
    switchLocalePath,
    switchLocale,
    currentPath,
  }
}
