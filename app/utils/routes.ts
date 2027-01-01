/**
 * Registro de rutas del sitio.
 *
 * Fuente de verdad compartida por el cliente y el servidor: qué rutas existen
 * de primer nivel, cuáles forman parte de la zona protegida (panel y
 * autenticación) y cómo se quita el prefijo de idioma.
 *
 * La web pública y el panel viven en el mismo dominio desde que se eliminó
 * el subdominio de developers: `senseikatana.com/auth/**` es el flujo de
 * acceso y `senseikatana.com/admin/**` el panel protegido.
 */

/** Rutas de primer nivel del sitio (sin prefijo de idioma). */
export const TOP_LEVEL_ROUTES = [
  'about',
  'admin',
  'auth',
  'blog',
  'contact',
  'cv',
  'developers',
  'legal',
  'resources',
  'services',
  'works',
] as const

/**
 * Rutas del panel y del flujo de autenticación.
 *
 * Todas comparten dominio con el sitio, así que el prefijo de idioma es
 * opcional: `/auth/signin` y `/es/auth/signin` son la misma pantalla.
 */
export const APP_ROUTES = [
  '/auth/signin',
  '/auth/signup',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/verify-email',
  '/admin',
] as const

/** Quita el prefijo de idioma (`/es/admin` → `/admin`, `/es` → `/`). */
export function stripLocalePrefix(path: string): string {
  if (path === '/es' || path === '/ca') return '/'
  return path.replace(/^\/(es|ca)(?=\/)/, '')
}

/** ¿La ruta pertenece al panel o al flujo de autenticación? */
export function isAppRoute(path: string): boolean {
  const withoutLocale = stripLocalePrefix(path)
  return APP_ROUTES.some(
    (route) => withoutLocale === route || withoutLocale.startsWith(`${route}/`),
  )
}
