import type { RouterConfig } from '@nuxt/schema'
import { resolveLocale, stripLocale } from '~/i18n/paths'

/**
 * Comportamiento de scroll al navegar.
 *
 * Cambiar de idioma no es un salto de página: se traduce la ruta actual
 * (`/works` → `/es/works`) y se mantiene la posición de lectura. Para el
 * resto de navegaciones rige el comportamiento normal: posición guardada al
 * volver atrás, anclas por `#` y, si no, inicio de la página.
 */
export default <RouterConfig>{
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition

    if (
      resolveLocale(to.path) !== resolveLocale(from.path) &&
      stripLocale(to.path) === stripLocale(from.path)
    ) {
      return { left: 0, top: window.scrollY }
    }

    if (to.hash) return { el: to.hash, behavior: 'smooth' }

    return { left: 0, top: 0 }
  },
}
