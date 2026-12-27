/**
 * Proxy de autenticación: `/api/auth/**` → instancia de Neon Auth.
 *
 * El navegador habla siempre con nuestro dominio; el servidor reenvía la
 * llamada al proveedor y devuelve sus cookies de sesión, de modo que las
 * rutas protegidas se puedan comprobar en el servidor.
 */
export default defineEventHandler(async (event) => {
  const path = getRouterParam(event, 'path') ?? ''
  return proxyAuthRequest(event, path)
})
