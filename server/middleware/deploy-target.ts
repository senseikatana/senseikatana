/**
 * Guard del despliegue por subdominio.
 *
 * La web pública (`senseikatana.com`) es estática: se genera con
 * `nuxt generate` y no tiene servidor. El panel de developers
 * (`devs.senseikatana.com`) sí es SSR, porque necesita sesiones de servidor.
 *
 * Este middleware se activa solo en ese segundo despliegue
 * (`NUXT_DEPLOY_TARGET=developers`) y evita que el subdominio sirva páginas
 * del sitio público que no le corresponden: ahí manda la sección de
 * developers, el login y el panel. Cualquier otra ruta responde 404, y la
 * raíz redirige a `/developers`.
 */
export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)
  if (config.deployTarget !== 'developers') return

  // Durante el prerender del propio build (`x-nitro-prerender`) el guard no
  // aplica: si no, los recursos que genera Nitro fallarían con un 404.
  if (getRequestHeader(event, 'x-nitro-prerender')) return

  const path = event.path.split('?')[0] ?? '/'

  if (resolveDeployDecision(path) === 'allow') return

  if (resolveDeployDecision(path) === 'redirect') {
    return sendRedirect(event, developersRoot(path), 302)
  }

  throw createError({
    statusCode: 404,
    statusMessage: 'Not found on the developers site',
  })
})
