/**
 * Redirección de las URL antiguas de los casos de estudio.
 *
 * Los proyectos vivían bajo `/works/<slug>` (y sus variantes `/es/works/<slug>`
 * y `/ca/works/<slug>`). Ahora cada caso tiene su URL propia con el idioma
 * explícito: `/<lang>/<slug>` (por ejemplo `/en/numplate` o `/es/numplate`).
 *
 * La redirección vive en el servidor (y no en `public/_redirects`) a
 * propósito: las reglas con comodín del edge (`/works/*`) también capturan
 * los archivos `_payload.json` que Nuxt genera para cada página prerenderizada
 * (`/works/_payload.json`), y mandarlos a `/en/_payload.json` rompe la
 * navegación del cliente. Aquí el patrón solo admite slugs reales, así que
 * los payloads siguen sirviéndose tal cual.
 */
const LEGACY_PROJECT_PATH = /^\/(?:(es|ca)\/)?works\/([a-z0-9][a-z0-9-]*)\/?$/

export default defineEventHandler((event) => {
  const path = event.path.split('?')[0] ?? '/'
  const match = LEGACY_PROJECT_PATH.exec(path)
  if (!match) return

  const lang = match[1] ?? 'en'
  const slug = match[2]
  return sendRedirect(event, `/${lang}/${slug}`, 301)
})
