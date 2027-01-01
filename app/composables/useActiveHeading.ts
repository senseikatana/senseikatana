/**
 * Marca el encabezado que se está leyendo.
 *
 * La documentación de un caso de estudio tiene un índice lateral: mientras
 * se desplaza la página, la entrada correspondiente se resalta. Se calcula
 * con la posición de cada encabezado (el último que ya ha pasado la cabecera
 * fija), que es más fiable que un `IntersectionObserver` cuando los bloques
 * de código ocupan más alto que la ventana.
 */
import type { Ref } from 'vue'

export function useActiveHeading(ids: Ref<string[]>, offset = 140) {
  const active = ref<string | null>(null)

  let frame = 0

  function update() {
    const list = ids.value
    if (!list.length) return

    let current: string | null = null
    for (const id of list) {
      const element = document.getElementById(id)
      if (!element) continue
      if (element.getBoundingClientRect().top - offset <= 0) {
        current = id
      }
    }

    // Antes del primer encabezado todavía no hay nada resaltado: se espera al
    // primero para que el índice nunca quede vacío.
    active.value = current ?? list[0] ?? null
  }

  function onScroll() {
    if (frame) return
    frame = requestAnimationFrame(() => {
      update()
      frame = 0
    })
  }

  onMounted(() => {
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
  })

  onBeforeUnmount(() => {
    if (frame) cancelAnimationFrame(frame)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
  })

  return { active }
}
