import type { Dictionary } from '~/data/content/dictionaries'
import {
  dictionaries,
  htmlLang,
  localeCodes,
  localeLabels,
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

/**
 * Idioma activo, textos y rutas por idioma.
 *
 * Todas las páginas del sitio existen en los tres idiomas, así que la ruta
 * manda: `/`, `/about`, `/services/...` son inglés y `/es/...`, `/ca/...` son
 * las versiones traducidas. El prefijo de la ruta decide el idioma y el
 * cambio de idioma conserva la página en la que se está.
 */
export function useI18n() {
  const route = useRoute()

  /** ¿La ruta lleva prefijo de idioma explícito (`/es…`, `/ca…`)? */
  const hasLocalePrefix = computed(() => {
    const segment = route.path.split('/')[1] ?? ''
    return (localeCodes as readonly string[]).includes(segment)
  })

  const locale = computed<LocaleCode>(() =>
    hasLocalePrefix.value ? resolveLocale(route.path) : 'en',
  )

  // Diccionarios cargados en el servidor desde Neon (si los hay). Si Neon no
  // responde o no está configurado, se usa la copia empaquetada en el build.
  const runtimeDictionaries = useState<Partial<Record<LocaleCode, Dictionary>> | null>(
    'site:dictionaries',
    () => null,
  )

  const dictionary = computed(
    () =>
      runtimeDictionaries.value?.[locale.value] ?? dictionaries[locale.value] ?? dictionaries.en,
  )

  const englishDictionary = computed(() => runtimeDictionaries.value?.en ?? dictionaries.en)

  /** Texto del idioma activo; si falta la clave, se usa el inglés. */
  function t(key: string, values?: Record<string, string>): string {
    const value = resolve(dictionary.value, key) ?? resolve(englishDictionary.value, key)
    if (typeof value !== 'string') return key
    if (!values) return value
    return value.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match)
  }

  /** Ruta de `path` en el idioma `code`. */
  const localePath = (code: LocaleCode, path = '/') => localePathFor(code, path)

  /** Ruta actual sin el prefijo de idioma. */
  const currentPath = () => stripLocale(route.path)

  /**
   * Destino del selector de idioma: la página actual en el idioma pedido.
   * Como todo el sitio está traducido, nunca se pierde la posición.
   */
  const switchLocalePath = (code: LocaleCode) => switchLocalePathFor(code, route.path)

  /** Cambia de idioma conservando la página actual. */
  async function switchLocale(code: LocaleCode) {
    await navigateTo(switchLocalePathFor(code, route.path))
  }

  return {
    locale,
    dictionary,
    locales: localeCodes,
    localeLabels,
    htmlLang: computed(() => htmlLang[locale.value]),
    ogLocale: computed(() => ogLocale[locale.value]),
    t,
    localePath,
    switchLocalePath,
    switchLocale,
    currentPath,
  }
}
