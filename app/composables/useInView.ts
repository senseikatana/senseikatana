/**
 * Observa un elemento y avisa cuando entra en pantalla. Reproduce el
 * comportamiento de las islas del sitio original: el contenido aparece con
 * una entrada escalonada cuando entra en el viewport.
 */
export function useInView(options: { threshold?: number; rootMargin?: string } = {}) {
  const { threshold = 0.12, rootMargin = '0px 0px -8% 0px' } = options

  const target = ref<HTMLElement | null>(null)
  const inView = ref(false)

  onMounted(() => {
    const element = target.value
    if (!element || inView.value) return

    if (typeof IntersectionObserver === 'undefined') {
      inView.value = true
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          inView.value = true
          observer.disconnect()
        }
      },
      { threshold, rootMargin },
    )

    observer.observe(element)
    onBeforeUnmount(() => observer.disconnect())
  })

  return { target, inView }
}
