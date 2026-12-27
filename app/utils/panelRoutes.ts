/**
 * Rutas del subdominio de developers (`devs.senseikatana.com`).
 *
 * La web pública es estática; el panel de developers es SSR y vive en su
 * propio proyecto de Cloudflare Pages. Estas constantes y funciones las
 * consumen tanto el servidor (guard del subdominio) como el cliente
 * (`SiteHeader`, para ocultar la navegación en la zona protegida).
 */

/** Rutas del panel y de autenticación que sí existen en el subdominio. */
export const APP_ROUTES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/admin',
  '/developers',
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
