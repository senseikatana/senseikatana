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

  if (user.value) return

  const locale = resolveLocale(to.path)
  return navigateTo({
    path: localePathFor(locale, '/auth/signin'),
    query: { redirect: to.fullPath },
  })
})
