import { getSiteContent } from '../utils/contentRepository'

/**
 * Carga el contenido del sitio desde Neon en cada petición SSR.
 *
 * El resultado queda en `event.context` para que:
 * - el plugin `app/plugins/site-content.server.ts` inicialice el diccionario
 *   dinámico que lee `useI18n` (y viaje al navegador en el payload), y
 * - `useLocalizedContent` / `/api/content/<coleccion>` sirvan las colecciones
 *   actualizadas sin reconstruir el sitio.
 *
 * Si Neon no está configurado o falla, el repositorio devuelve el contenido
 * empaquetado en el build: la web sigue funcionando.
 */
const SKIP_PREFIXES = ['/_nuxt/', '/__nuxt', '/api/']

export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname
  if (event.method !== 'GET' && event.method !== 'HEAD') return
  if (SKIP_PREFIXES.some((prefix) => path.startsWith(prefix))) return
  // Recursos estáticos (imágenes, fuentes, iconos…).
  if (/\.[a-z0-9]{2,8}$/i.test(path)) return

  try {
    const { dictionaries, collections } = await getSiteContent()
    event.context.siteDictionaries = dictionaries
    event.context.siteCollections = collections
  } catch (error) {
    console.error('[site-content] no se pudo cargar el contenido dinámico', error)
  }
})
