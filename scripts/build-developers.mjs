/**
 * Build del subdominio de desarrolladores (`developers.senseikatana.com`).
 *
 * El subdominio se sirve como proyecto Cloudflare Pages independiente
 * (`senseikatana-developers`) que contiene SOLO la sección de branding, API y
 * MCP (arquitectura: despliegue separado). Por eso no se despliega la web
 * completa: se genera únicamente la parte de developers.
 *
 * Mientras la sección `app/pages/developers/` (o `content/developers/`) no
 * exista, este script falla con un mensaje claro en lugar de publicar un sitio
 * vacío en el subdominio. Al crearla, se cablea aquí el build correspondiente.
 *
 * Uso: node scripts/build-developers.mjs
 */
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const pagesDir = fileURLToPath(new URL('../app/pages/developers', import.meta.url))
const contentDir = fileURLToPath(new URL('../content/developers', import.meta.url))

if (!existsSync(pagesDir) && !existsSync(contentDir)) {
  console.error(
    [
      '[build-developers] No hay sección de developers que construir.',
      '',
      'La sección de branding + API + MCP (developers.senseikatana.com) aún no',
      'existe en el repo. Crea `app/pages/developers/` (o `content/developers/`)',
      'y, cuando esté lista, este script la construirá y la desplegará como',
      'proyecto Pages independiente.',
      '',
      'El deploy de la web principal (senseikatana.com) NO se ve afectado:',
      '`bun run deploy` sigue funcionando.',
    ].join('\n'),
  )
  process.exit(1)
}

// TODO(developers): generar la build de developers en `.output-developers/public`
// y desplegarla al proyecto `senseikatana-developers`. Una vez exista la sección:
//   - `nuxt generate` sobre las rutas /developers -> `.output-developers/public`
console.error(
  '[build-developers] La sección de developers existe pero su build aún no está ' +
    'cableada. Completa el paso marcado con TODO en este script.',
)
process.exit(1)
