<script setup lang="ts">
/**
 * Galería de imágenes para el cuerpo Markdown de los artículos del journal.
 *
 * Se usa desde el cuerpo (que vive en `app/data/content/<idioma>/blog.json`)
 * como un bloque MDC:
 *
 * ```md
 * ::gallery
 * ---
 * columns: 2
 * images:
 *   - src: /img/blog/articulo/1.webp
 *     alt: Descripción de la imagen
 *     caption: Pie de foto opcional
 * ---
 * ::
 * ```
 *
 * Cada imagen puede llevar además `full` (versión grande para el visor) y
 * `thumb` (miniatura ligera), y `width`/`height` para reservar el espacio.
 *
 * El visor se construye con el elemento nativo `<dialog>`: no añade ninguna
 * dependencia al bundle, atrapa el foco y cierra con Escape por sí solo, y
 * añade navegación con flechas, botones, contador y gesto de deslizar.
 */
interface GalleryImage {
  src: string
  alt?: string
  caption?: string
  /** Versión grande para el visor (por defecto, `src`). */
  full?: string
  /** Miniatura ligera para la cuadrícula (por defecto, `src`). */
  thumb?: string
  width?: number
  height?: number
}

const props = withDefaults(
  defineProps<{
    /** Lista de imágenes. MDC la entrega ya como array. */
    images?: GalleryImage[] | string
    /** Columnas de la cuadrícula (1 a 4). En móvil siempre es 1. */
    columns?: number | string
    /** Pie de foto general de la galería. */
    caption?: string
  }>(),
  { columns: 2, images: () => [], caption: undefined },
)

const { t } = useI18n()

/** Convierte la lista de imágenes (array o JSON) en entradas válidas. */
const items = computed<GalleryImage[]>(() => {
  const raw = props.images
  let list: unknown = raw
  if (typeof raw === 'string') {
    try {
      list = JSON.parse(raw)
    } catch {
      list = []
    }
  }
  if (!Array.isArray(list)) return []

  return list
    .filter(
      (image): image is GalleryImage =>
        !!image &&
        typeof image === 'object' &&
        typeof (image as GalleryImage).src === 'string' &&
        (image as GalleryImage).src.length > 0,
    )
    .map((image) => ({
      src: image.src,
      alt: typeof image.alt === 'string' ? image.alt : '',
      caption: typeof image.caption === 'string' && image.caption.trim() ? image.caption.trim() : undefined,
      full: typeof image.full === 'string' && image.full ? image.full : undefined,
      thumb: typeof image.thumb === 'string' && image.thumb ? image.thumb : undefined,
      width: typeof image.width === 'number' ? image.width : undefined,
      height: typeof image.height === 'number' ? image.height : undefined,
    }))
})

const columnsValue = computed(() => {
  const value = Math.round(Number(props.columns))
  if (!Number.isFinite(value)) return 2
  return Math.min(Math.max(value, 1), 4)
})

const dialog = ref<HTMLDialogElement | null>(null)
const active = ref(0)
const open = ref(false)
const activeImage = computed(() => items.value[active.value])

/** Abre el visor en la imagen `index`. */
function openLightbox(index: number) {
  if (!items.value.length) return
  active.value = Math.min(Math.max(index, 0), items.value.length - 1)
  open.value = true

  const element = dialog.value
  if (!element) return
  if (typeof element.showModal === 'function') {
    element.showModal()
  } else {
    element.setAttribute('open', '')
  }

  lockScroll()
}

/** Cierra el visor (el evento `close` del `<dialog>` limpia el estado). */
function closeLightbox() {
  const element = dialog.value
  if (!element) return
  if (typeof element.close === 'function' && element.open) {
    element.close()
  } else {
    element.removeAttribute('open')
    onClosed()
  }
}

/** Se ejecuta cuando el `<dialog>` se cierra (Escape, botón o `close()`). */
function onClosed() {
  open.value = false
  unlockScroll()
}

/** Avanza `delta` imágenes con vuelta circular. */
function step(delta: number) {
  const total = items.value.length
  if (total < 2) return
  active.value = (active.value + delta + total) % total
}

function next() {
  step(1)
}

function prev() {
  step(-1)
}

/* Bloqueo del desplazamiento de fondo mientras el visor está abierto. */
let previousOverflow = ''

function lockScroll() {
  if (typeof document === 'undefined') return
  previousOverflow = document.documentElement.style.overflow
  document.documentElement.style.overflow = 'hidden'
}

function unlockScroll() {
  if (typeof document === 'undefined') return
  document.documentElement.style.overflow = previousOverflow
}

onBeforeUnmount(() => {
  if (open.value) unlockScroll()
})

/* Deslizar con el dedo para cambiar de imagen en móvil. */
let touchStartX: number | null = null

function onPointerDown(event: PointerEvent) {
  if (event.pointerType !== 'touch') return
  touchStartX = event.clientX
}

function onPointerUp(event: PointerEvent) {
  if (touchStartX === null) return
  const delta = event.clientX - touchStartX
  touchStartX = null
  if (Math.abs(delta) < 48) return
  if (delta < 0) next()
  else prev()
}

/* Precarga las imágenes contiguas para que el cambio sea instantáneo. */
watch([open, active], () => {
  if (!open.value || items.value.length < 2) return
  for (const offset of [1, -1]) {
    const image = items.value[(active.value + offset + items.value.length) % items.value.length]
    if (image && typeof Image !== 'undefined') {
      const preload = new Image()
      preload.src = image.full || image.src
    }
  }
})
</script>

<template>
  <div v-if="items.length" class="post-gallery">
    <ul
      class="post-gallery__grid"
      :style="{ '--gallery-columns': columnsValue }"
      :data-columns="columnsValue"
    >
      <li v-for="(image, index) in items" :key="`${image.src}-${index}`" class="post-gallery__cell">
        <figure class="post-gallery__figure">
          <button
            type="button"
            class="post-gallery__item"
            :aria-label="
              t('ui.galleryOpen', { index: String(index + 1), total: String(items.length) })
            "
            @click="openLightbox(index)"
          >
            <img
              :src="image.thumb || image.src"
              :alt="image.alt || ''"
              :width="image.width"
              :height="image.height"
              loading="lazy"
              decoding="async"
            >
          </button>
          <figcaption v-if="image.caption" class="post-gallery__caption">
            {{ image.caption }}
          </figcaption>
        </figure>
      </li>
    </ul>

    <p v-if="caption" class="post-gallery__note">{{ caption }}</p>

    <dialog
      ref="dialog"
      class="gallery-dialog"
      :aria-label="t('ui.gallery')"
      @close="onClosed"
      @keydown.left.prevent="prev"
      @keydown.right.prevent="next"
      @pointerdown="onPointerDown"
      @pointerup="onPointerUp"
    >
      <div class="gallery-dialog__inner" @click.self="closeLightbox">
        <button
          type="button"
          class="gallery-dialog__btn gallery-dialog__btn--close"
          :aria-label="t('ui.galleryClose')"
          @click="closeLightbox"
        >
          <AppIcon name="x" size="size-5" />
        </button>

        <button
          v-if="items.length > 1"
          type="button"
          class="gallery-dialog__btn gallery-dialog__btn--prev"
          :aria-label="t('ui.galleryPrevious')"
          @click="prev"
        >
          <AppIcon name="arrow-left" size="size-5" />
        </button>

        <figure v-if="activeImage" class="gallery-dialog__figure">
          <img
            :key="activeImage.full || activeImage.src"
            :src="activeImage.full || activeImage.src"
            :alt="activeImage.alt || ''"
            decoding="async"
            class="gallery-dialog__image"
          >
          <figcaption class="gallery-dialog__caption">
            <span v-if="activeImage.caption">{{ activeImage.caption }}</span>
            <span v-if="items.length > 1" class="gallery-dialog__count" aria-live="polite">
              {{ active + 1 }} / {{ items.length }}
            </span>
          </figcaption>
        </figure>

        <button
          v-if="items.length > 1"
          type="button"
          class="gallery-dialog__btn gallery-dialog__btn--next"
          :aria-label="t('ui.galleryNext')"
          @click="next"
        >
          <AppIcon name="arrow-right" size="size-5" />
        </button>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.post-gallery {
  margin-block: 2em;
}

.post-gallery__grid {
  display: grid;
  grid-template-columns: repeat(var(--gallery-columns, 2), minmax(0, 1fr));
  gap: 0.65rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.post-gallery__cell {
  margin: 0;
  min-width: 0;
}

.post-gallery__figure {
  margin: 0;
}

.post-gallery__item {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--paper-2);
  cursor: zoom-in;
  transition:
    border-color 0.25s ease,
    transform 0.25s ease;
}

.post-gallery__item:hover {
  border-color: var(--line-strong);
}

.post-gallery__item:focus-visible {
  outline: 2px solid var(--signal);
  outline-offset: 3px;
}

.post-gallery__item img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 0;
  transition: transform 0.55s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.post-gallery__item:hover img {
  transform: scale(1.035);
}

.post-gallery__caption {
  margin-top: 0.55rem;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  line-height: 1.5;
  letter-spacing: 0.04em;
  color: var(--mute);
}

.post-gallery__note {
  margin-top: 0.75rem;
  font-size: 0.85rem;
  color: var(--mute);
}

@media (max-width: 40rem) {
  .post-gallery__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* --- Visor --------------------------------------------------------------- */

.gallery-dialog {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100dvh;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: #f3f1ec;
}

.gallery-dialog::backdrop {
  background: rgb(13 13 12 / 94%);
  backdrop-filter: blur(10px);
}

.gallery-dialog__inner {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: clamp(0.5rem, 2vw, 1.5rem);
  width: 100%;
  height: 100%;
  padding: clamp(3.25rem, 6vw, 4.5rem) clamp(0.75rem, 3vw, 3rem) clamp(2rem, 4vw, 3rem);
}

.gallery-dialog__figure {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  min-width: 0;
  margin: 0;
}

.gallery-dialog__image {
  display: block;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: calc(100dvh - 10rem);
  object-fit: contain;
  border-radius: 0.5rem;
  background: #0d0d0c;
  box-shadow: 0 30px 80px -20px rgb(0 0 0 / 80%);
}

.gallery-dialog__caption {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  max-width: 42rem;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  line-height: 1.6;
  letter-spacing: 0.06em;
  text-align: center;
  text-transform: uppercase;
  color: rgb(243 241 236 / 72%);
}

.gallery-dialog__count {
  color: var(--signal);
  font-variant-numeric: tabular-nums;
}

.gallery-dialog__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  border: 1px solid rgb(243 241 236 / 28%);
  border-radius: 999px;
  background: rgb(13 13 12 / 55%);
  color: #f3f1ec;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;
}

.gallery-dialog__btn:hover {
  border-color: var(--signal);
  background: rgb(13 13 12 / 85%);
  color: var(--signal);
}

.gallery-dialog__btn:focus-visible {
  outline: 2px solid var(--signal);
  outline-offset: 3px;
}

.gallery-dialog__btn--close {
  position: absolute;
  top: clamp(0.9rem, 2.5vw, 1.75rem);
  right: clamp(0.9rem, 2.5vw, 1.75rem);
}

@media (prefers-reduced-motion: reduce) {
  .post-gallery__item,
  .post-gallery__item img,
  .gallery-dialog__btn {
    transition: none;
  }
}
</style>
