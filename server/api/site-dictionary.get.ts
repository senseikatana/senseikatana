import { localeCodes, type LocaleCode } from '~/data/content/types'
import { getDictionaries } from '../utils/contentRepository'

/**
 * Diccionario de copia de un idioma, para que el navegador lo cargue cuando
 * cambia a otro idioma sin llevar los tres en el payload de cada página.
 */
export default defineEventHandler(async (event) => {
  const requested = String(getQuery(event).locale ?? 'en')
  const locale = (
    (localeCodes as readonly string[]).includes(requested) ? requested : 'en'
  ) as LocaleCode
  const dictionaries = await getDictionaries()
  return dictionaries[locale] ?? dictionaries.en
})
