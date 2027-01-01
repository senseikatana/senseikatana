<script setup lang="ts">
/**
 * Cola rotativa del hero: una serie de frases cortas que se encadenan.
 *
 * Cada cola se escribe palabra a palabra, se mantiene y se borra para dar
 * paso a la siguiente. El caret del final parpadea durante todo el ciclo
 * (la animacion del caret es CSS, en `main.css`).
 *
 * Se implementa aqui (y no con una libreria) porque el sitio es SSR: el
 * primer render del servidor y el del cliente pintan la cola completa y la
 * animacion solo arranca al montar, asi que no hay salto de texto ni
 * parpadeo en la hidratacion.
 *
 * Accesibilidad: la parte animada queda oculta a los lectores de pantalla,
 * que leen la cola completa en un elemento `sr-only`. Con
 * `prefers-reduced-motion` no hay animacion y la cola se queda quieta.
 */

/** Palabras de un texto. */
function split(phrase: string): string[] {
  return phrase.split(/\s+/).filter(Boolean)
}

const props = withDefaults(
  defineProps<{
    /** Colas que van encadenandose una detras de otra. */
    tails: string[]
    /** Milisegundos entre palabra y palabra al escribir. */
    typing?: number
    /** Milisegundos entre palabra y palabra al borrar. */
    erasing?: number
    /** Milisegundos que aguanta la cola completa antes de borrarla. */
    holding?: number
  }>(),
  { typing: 150, erasing: 60, holding: 3600 },
)

/** Indice de la cola que se esta escribiendo. */
const index = ref(0)
/** Numero de palabras visibles de la cola actual. */
const written = ref(split(props.tails[0] ?? '').length)
/** Fase del ciclo: escribir, mantener o borrar. */
const phase = ref<'typing' | 'holding' | 'erasing'>('holding')

const words = computed(() => split(props.tails[index.value] ?? ''))

/** Cola visible: las palabras escritas de la cola actual. */
const displayed = computed(() => words.value.slice(0, written.value).join(' '))

/** Cola completa actual: la que leen los lectores de pantalla. */
const current = computed(() => props.tails[index.value] ?? '')

/**
 * Cola mas larga: se pinta invisible para reservar el alto de la linea y
 * que los botones de abajo no se muevan cuando cambia la cola.
 */
const longest = computed(() =>
  props.tails.reduce((max, tail) => (tail.length > max.length ? tail : max), ''),
)

let timer: ReturnType<typeof setTimeout> | undefined
let running = false

function schedule(delay: number, step: () => void) {
  timer = setTimeout(step, delay)
}

/** Escribe la siguiente palabra; al terminar la cola, la borra y continua. */
function type() {
  if (!running) return

  if (written.value < words.value.length) {
    written.value += 1
    schedule(props.typing, type)
    return
  }

  phase.value = 'holding'
  schedule(props.holding, erase)
}

/** Borra las palabras del final y encadena la cola siguiente. */
function erase() {
  if (!running) return

  phase.value = 'erasing'

  if (written.value > 0) {
    written.value -= 1
    schedule(props.erasing, erase)
    return
  }

  phase.value = 'typing'
  index.value = (index.value + 1) % Math.max(props.tails.length, 1)
  schedule(props.typing, type)
}

/** Arranca el ciclo con la cola ya pintada y la deja actuar un momento. */
function start() {
  running = true
  phase.value = 'holding'
  written.value = words.value.length
  schedule(props.holding, erase)
}

onMounted(() => {
  // El servidor y el primer render del cliente pintan la cola completa; aqui
  // se pasa al ciclo de escritura.
  written.value = split(props.tails[0] ?? '').length

  // Con movimiento reducido la cola se queda quieta.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  start()
})

onBeforeUnmount(() => {
  running = false
  if (timer) clearTimeout(timer)
})

// Al cambiar de idioma se reinicia el ciclo con la cola nueva.
watch(
  () => props.tails,
  () => {
    index.value = 0
    written.value = split(props.tails[0] ?? '').length
    phase.value = 'holding'
    if (!running) return
    if (timer) clearTimeout(timer)
    start()
  },
)
</script>

<template>
  <span class="rotating-tail">
    <!-- Reserva el alto de la cola mas larga: el texto no salta de linea
         cuando la cola cambia y los botones de abajo no se mueven. -->
    <span class="rotating-tail-sizer" aria-hidden="true">{{ longest }}</span>

    <span class="rotating-tail-line">
      <span class="sr-only">{{ current }}</span>
      <span aria-hidden="true"><span class="rotating-tail-words">{{ displayed }}</span><span
        class="rotating-caret"
        :data-phase="phase"
      /></span>
    </span>
  </span>
</template>
