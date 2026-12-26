/**
 * Revelado por scroll.
 *
 * Los navegadores con `animation-timeline: view()` animan `.reveal` solo con
 * CSS. En el resto se activa `.can-reveal` y un IntersectionObserver añade
 * `.is-visible` cuando cada bloque entra en pantalla. Con movimiento reducido
 * no se oculta nada.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const timelines =
    typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
      ? CSS.supports('animation-timeline: view()')
      : false
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (timelines || reduce || !('IntersectionObserver' in window)) return

  document.documentElement.classList.add('can-reveal')

  let observer: IntersectionObserver | null = null
  let frame = 0

  const setup = () => {
    observer?.disconnect()
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-visible')
          observer?.unobserve(entry.target)
        })
      },
      { rootMargin: '0px 0px -5% 0px' },
    )
    document.querySelectorAll('.reveal:not(.is-visible)').forEach((element) => {
      observer?.observe(element)
    })
  }

  const schedule = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(setup)
    })
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', schedule, { once: true })
  } else {
    schedule()
  }

  nuxtApp.hook('page:finish', schedule)
})
