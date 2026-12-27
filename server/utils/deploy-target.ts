/**
 * Rutas del despliegue por subdominio (`devs.senseikatana.com`).
 *
 * La web pública es estática; el panel de developers es SSR y vive en su
 * propio proyecto de Cloudflare Pages. Estas funciones deciden qué rutas
 * existen en ese subdominio: la sección de developers, el login y el panel.
 * Están aparte del middleware para poder comprobarlas con tests.
 *
 * El listado de rutas del panel y la utilidad `isAppRoute` viven en
 * `app/utils/panelRoutes.ts` para que el cliente (`SiteHeader`) y el
 * servidor compartan la misma fuente de verdad.
 */
import { APP_ROUTES, isAppRoute, stripLocalePrefix } from '../../app/utils/panelRoutes'

export { APP_ROUTES, isAppRoute, stripLocalePrefix }

/** Recursos estáticos que el subdominio necesita para funcionar. */
export const STATIC_PREFIXES = [
  '/_nuxt/',
  '/icons/',
  '/fonts/',
  '/img/',
  '/brand/',
  '/cv/',
  '/robots.txt',
  '/_headers',
  '/_redirects',
  '/api/auth/',
  '/api/health',
] as const

/** ¿La ruta es un recurso estático que se sirve tal cual? */
export function isStaticPath(path: string): boolean {
  return STATIC_PREFIXES.some((prefix) => path.startsWith(prefix))
}

/**
 * Qué hay que hacer con una ruta en el despliegue de developers:
 * dejarla pasar, redirigirla a la raíz del subdominio o rechazarla.
 */
export type DeployDecision = 'allow' | 'redirect' | 'reject'

export function resolveDeployDecision(path: string): DeployDecision {
  if (isStaticPath(path)) return 'allow'
  if (path === '/' || path === '/es' || path === '/ca') return 'redirect'
  if (isAppRoute(path)) return 'allow'
  return 'reject'
}

/** Destino de la redirección de la raíz del subdominio. */
export function developersRoot(path: string): string {
  if (path === '/es') return '/es/developers'
  if (path === '/ca') return '/ca/developers'
  return '/developers'
}
