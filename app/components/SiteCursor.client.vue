<script setup lang="ts">
/**
 * Puntero personalizado: un chip circular rojo que sigue al ratón.
 *
 * El patrón es el de los cursores de CodePen ("Custom Cursor - Circle Follows
 * The Mouse Pointer"): un punto pequeño que va pegado al puntero real y un
 * círculo grande que lo persigue con suavizado (lerp). Al pasar por encima de
 * algo pulsable el círculo no crece: solo se tiñe, y el punto rojo sigue
 * visible dentro (efecto puntero láser).
 *
 * Solo se activa en ratones de verdad (`hover: hover` + `pointer: fine`) y se
 * apaga con `prefers-reduced-motion`, donde el puntero del sistema es lo
 * único que debe verse.
 */
const enabled = ref(false)
const hovering = ref(false)
const pressed = ref(false)

const dot = ref<HTMLElement | null>(null)
const ring = ref<HTMLElement | null>(null)

/** Objetivo: posición real del puntero. */
let targetX = 0
let targetY = 0
/** Posición del círculo grande, que va por detrás con retardo. */
let ringX = 0
let ringY = 0

let frame = 0
let lastTarget: EventTarget | null = null

const INTERACTIVE = 'a, button, summary, input, textarea, select, label, [role="button"]'

function onPointerMove(event: PointerEvent) {
  targetX = event.clientX
  targetY = event.clientY
  lastTarget = event.target
  if (dot.value) {
    dot.value.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`
  }
}

function onPointerDown() {
  pressed.value = true
}

function onPointerUp() {
  pressed.value = false
}

function onPointerLeave() {
  // Al salir de la ventana se ocultan las dos piezas.
  dot.value?.classList.remove('is-visible')
  ring.value?.classList.remove('is-visible')
}

function onPointerEnter() {
  dot.value?.classList.add('is-visible')
  ring.value?.classList.add('is-visible')
}

function tick() {
  frame = requestAnimationFrame(tick)

  // Suavizado exponencial: el círculo persigue al punto sin pegarse.
  ringX += (targetX - ringX) * 0.14
  ringY += (targetY - ringY) * 0.14

  if (ring.value) {
    ring.value.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) translate(-50%, -50%)`
  }

  // Estado de hover: basta con mirar el elemento bajo el puntero.
  const element = lastTarget instanceof Element ? lastTarget : null
  hovering.value = Boolean(element?.closest(INTERACTIVE))
}

onMounted(() => {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!finePointer || reduceMotion) return

  enabled.value = true
  document.documentElement.classList.add('has-site-cursor')

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('pointerup', onPointerUp, { passive: true })
  document.documentElement.addEventListener('pointerleave', onPointerLeave)
  document.documentElement.addEventListener('pointerenter', onPointerEnter)

  frame = requestAnimationFrame(tick)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  document.documentElement.classList.remove('has-site-cursor')
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerdown', onPointerDown)
  window.removeEventListener('pointerup', onPointerUp)
  document.documentElement.removeEventListener('pointerleave', onPointerLeave)
  document.documentElement.removeEventListener('pointerenter', onPointerEnter)
})
</script>

<template>
  <ClientOnly>
    <div
      v-if="enabled"
      aria-hidden="true"
      class="site-cursor"
      :class="{ 'is-hovering': hovering, 'is-pressed': pressed }"
    >
      <span ref="ring" class="site-cursor__ring" />
      <span ref="dot" class="site-cursor__dot" />
    </div>
  </ClientOnly>
</template>

<style scoped>
.site-cursor {
  position: fixed;
  inset: 0;
  z-index: 999;
  pointer-events: none;
}

.site-cursor__ring,
.site-cursor__dot {
  position: absolute;
  top: 0;
  left: 0;
  opacity: 0;
  transition:
    opacity 0.25s ease,
    width 0.35s var(--ease-out-expo),
    height 0.35s var(--ease-out-expo),
    background-color 0.25s ease,
    border-color 0.25s ease;
}

.site-cursor__ring {
  width: 1.35rem;
  height: 1.35rem;
  border-radius: 999px;
  border: 1px solid var(--signal);
  background: color-mix(in oklab, var(--signal) 7%, transparent);
}

.site-cursor__dot {
  width: 0.25rem;
  height: 0.25rem;
  border-radius: 999px;
  background: var(--signal);
}

.site-cursor__ring.is-visible,
.site-cursor__dot.is-visible {
  opacity: 1;
}

/* Sobre algo pulsable el círculo NO crece: solo se tiñe un poco. El punto
   rojo se mantiene dentro del círculo (efecto puntero láser). */
.site-cursor.is-hovering .site-cursor__ring {
  background: color-mix(in oklab, var(--signal) 16%, transparent);
  border-color: var(--signal);
}

.site-cursor.is-pressed .site-cursor__ring {
  width: 1.1rem;
  height: 1.1rem;
}
</style>
