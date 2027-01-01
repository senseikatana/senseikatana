import { localePathFor, resolveLocale } from '~/i18n/paths'

/**
 * Middleware de rutas protegidas: `/admin/**`.
 *
 * La sesión se resuelve en el servidor (cookie httpOnly reenviada al
 * proveedor de autenticación). Si no hay sesión, se manda al acceso con la
 * ruta de destino para volver a ella después de entrar.
 *
 * El idioma se saca de la ruta (`to.path`) en vez de `useI18n()`: dentro de
 * un middleware, `useRoute()` puede apuntar a la ruta anterior.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const { user, checked, refresh } = useAuth()

  if (!checked.value) await refresh()

  if (!user.value) {
    const locale = resolveLocale(to.path)
    return navigateTo({
      path: localePathFor(locale, '/auth/signin'),
      query: { redirect: to.fullPath },
    })
  }

  // Solo el propietario del sitio puede entrar al panel. El servidor vuelve a
  // comprobarlo en cada API de `/api/admin/**`; esto evita además renderizar
  // la interfaz a cualquier otra cuenta autenticada.
  const requestFetch = useRequestFetch()
  try {
    const status = await requestFetch<{ authenticated: boolean; admin: boolean }>(
      '/api/admin/status',
    )
    if (status.admin) return
  } catch {
    // Si el estado no se puede resolver, se deniega por defecto.
  }

  return abortNavigation(
    createError({
      statusCode: 403,
      statusMessage: 'Forbidden',
      message: 'Solo el propietario puede acceder al panel.',
      fatal: true,
    }),
  )
})
