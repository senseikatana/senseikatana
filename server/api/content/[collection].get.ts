import { collectionNames, localeCodes, type CollectionName, type LocaleCode } from '~/data/content/types'
import { getCollections } from '../../utils/contentRepository'

/**
 * Elementos de una coleccion del contenido, en un idioma.
 *
 * Las colecciones (servicios, casos de estudio, entradas del journal y
 * documentos legales) son pesadas: cada elemento lleva su cuerpo Markdown.
 * Por eso no viajan en el bundle del navegador. El servidor las lee de
 * `app/data/content/collections.ts` y las sirve aqui para que el navegador
 * pueda pedirlas al navegar (por ejemplo, al ir del indice del journal a una
 * entrada sin recargar la pagina).
 *
 * El resultado es el mismo que ve el servidor al renderizar: la respuesta es
 * la coleccion completa, ya normalizada.
 */
export default defineEventHandler(async (event) => {
  const name = getRouterParam(event, 'collection') ?? ''
  if (!collectionNames.includes(name as CollectionName)) {
    throw createError({ statusCode: 404, statusMessage: 'Colección desconocida' })
  }

  const requested = String(getQuery(event).locale ?? 'en')
  const locale = ((localeCodes as readonly string[]).includes(requested) ? requested : 'en') as LocaleCode
  const collections = await getCollections()
  const collection = collections[locale]

  return collection ? collection[name as CollectionName] : []
})
