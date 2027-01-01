import type { Dictionary } from '~/data/content/dictionaries'
import type { LocaleCode } from '~/data/content/types'
import { resolveLocale } from '~/i18n/paths'

/**
 * Inicializa en el estado de Nuxt los diccionarios que ha cargado el
 * middleware del servidor desde Neon. `useI18n` los lee antes que los
 * diccionarios empaquetados en el build, y Nuxt los serializa en el payload
 * para que la hidratación del navegador use exactamente el mismo texto.
 *
 * Solo se envía al navegador el idioma de la página (y el inglés como
 * respaldo; el resto de idiomas se pide a `/api/site-dictionary` cuando se
 * cambia de idioma). Así el payload no carga los tres diccionarios completos
 * en cada HTML.
 */
export default defineNuxtPlugin(() => {
  const event = useRequestEvent()
  const runtime = event?.context?.siteDictionaries as Record<LocaleCode, Dictionary> | undefined

  if (!runtime || !event) return

  const pathname = String(event.path ?? '/').split('?')[0] ?? '/'
  const active = resolveLocale(pathname)
  const initial: Partial<Record<LocaleCode, Dictionary>> = { [active]: runtime[active] }
  if (active !== 'en') initial.en = runtime.en

  useState<Partial<Record<LocaleCode, Dictionary>> | null>(
    'site:dictionaries',
    () => initial,
  ).value = initial
})
