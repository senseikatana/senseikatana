import type { H3Event } from 'h3'
import type { AuthSession } from '~/types/auth'

/**
 * Cliente de Neon Auth (Managed Better Auth) para el lado del servidor.
 *
 * El sitio es una aplicación SSR en Cloudflare Pages: el navegador siempre
 * habla con nuestro dominio (`/api/auth/**`) y el servidor reenvía las
 * llamadas al proveedor. Este módulo habla con la instancia de Neon Auth del
 * proyecto `senseikatana`:
 *
 *   · `proxyAuthRequest` reenvía las llamadas de `/api/auth/**` al proveedor
 *     (login, registro, sesión, cambio de contraseña…) y devuelve las
 *     cookies de sesión tal cual, para que el navegador las guarde en
 *     nuestro dominio.
 *   · `fetchAuthSession` resuelve la sesión en el servidor a partir de la
 *     cookie de la petición, para proteger rutas sin pasar por el navegador.
 */

/** Base URL de la instancia de Neon Auth (sin barra final). */
export function authBaseUrl(): string {
  const config = useRuntimeConfig()
  const base = String(config.neonAuthBaseUrl ?? '').trim()
  return base.replace(/\/+$/, '')
}

/** ¿Hay un proveedor de autenticación configurado? */
export function authEnabled(): boolean {
  return authBaseUrl().length > 0
}

/** Cabeceras que se reenvían al proveedor de autenticación. */
function forwardHeaders(event: H3Event): Record<string, string> {
  const headers: Record<string, string> = {}
  const cookie = getRequestHeader(event, 'cookie')
  if (cookie) headers.cookie = cookie
  const origin = getRequestHeader(event, 'origin')
  if (origin) headers.origin = origin
  const contentType = getRequestHeader(event, 'content-type')
  if (contentType) headers['content-type'] = contentType
  return headers
}

/**
 * Reenvía una petición de `/api/auth/**` al proveedor y devuelve la
 * respuesta tal cual (cuerpo, estado y cookies de sesión).
 */
export async function proxyAuthRequest(event: H3Event, path: string): Promise<void> {
  const base = authBaseUrl()
  if (!base) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Auth no está configurado (NUXT_NEON_AUTH_BASE_URL).',
    })
  }

  const url = getRequestURL(event)
  const target = `${base}/${path}${url.search}`
  const method = event.method
  const rawBody =
    method === 'GET' || method === 'HEAD' ? undefined : await readRawBody(event, 'utf8')
  // Si no hay cuerpo, no se envía cadena vacía: `fetch` le pondría
  // `content-type: text/plain` y el proveedor rechazaría la petición con 415.
  const body = rawBody && rawBody.length > 0 ? rawBody : undefined

  const upstream = await fetch(target, {
    method,
    headers: forwardHeaders(event),
    body,
    redirect: 'manual',
  })

  // Las cookies de sesión (httpOnly) viajan tal cual: el navegador las
  // guarda para nuestro dominio y las devuelve en cada petición.
  const setCookies = upstream.headers.getSetCookie?.() ?? []
  for (const cookie of setCookies) {
    appendResponseHeader(event, 'set-cookie', cookie)
  }

  const contentType = upstream.headers.get('content-type')
  if (contentType) setResponseHeader(event, 'content-type', contentType)

  setResponseStatus(event, upstream.status)
  const payload = await upstream.text()
  return send(event, payload)
}

/**
 * Sesión del usuario a partir de la cookie de la petición.
 * Devuelve `null` si no hay sesión o si el proveedor no responde.
 */
export async function fetchAuthSession(event: H3Event): Promise<AuthSession | null> {
  const base = authBaseUrl()
  if (!base) return null

  const cookie = getRequestHeader(event, 'cookie')
  if (!cookie) return null

  try {
    const response = await fetch(`${base}/get-session`, {
      headers: { cookie },
    })
    if (!response.ok) return null
    const data = (await response.json()) as AuthSession | null
    return data?.user ? data : null
  } catch {
    return null
  }
}
