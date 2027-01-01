import type { Dictionary } from '~/data/content/dictionaries'
import type { LocaleCode } from '~/data/content/types'
import { resolveLocale } from '~/i18n/paths'

/**
 * En el navegador, antes de entrar en una ruta de otro idioma, descarga su
 * diccionario si aún no está en el estado. El servidor ya lo envía en el
 * payload para la página inicial; esto cubre la navegación entre idiomas.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return

  const locale = resolveLocale(to.path)
  const runtimeDictionaries = useState<Partial<Record<LocaleCode, Dictionary>> | null>(
    'site:dictionaries',
    () => null,
  )

  if (runtimeDictionaries.value?.[locale]) return

  try {
    const dictionary = await $fetch<Dictionary>('/api/site-dictionary', {
      query: { locale },
    })
    runtimeDictionaries.value = {
      ...(runtimeDictionaries.value ?? {}),
      [locale]: dictionary,
    }
  } catch {
    // Si falla, `useI18n` usa el diccionario empaquetado en el build.
  }
})
