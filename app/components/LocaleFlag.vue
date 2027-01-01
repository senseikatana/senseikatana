<script setup lang="ts">
/**
 * Bandera de un idioma.
 *
 * Todas las banderas viven en `public/flags/` con la misma proporción (3:2),
 * así que el componente las pinta siempre en la misma caja y se ven del
 * mismo tamaño en el botón y en el menú.
 */
import { flagSrc } from '~/utils/flags'

const props = withDefaults(
  defineProps<{
    /** Código del idioma: `en`, `es` o `ca`. */
    locale: string
    /** Alto de la bandera en píxeles. */
    size?: number
  }>(),
  { size: 16 },
)

const src = computed(() => flagSrc(props.locale))
</script>

<template>
  <span
    class="locale-flag"
    :style="{ '--flag-h': `${props.size}px` }"
    aria-hidden="true"
  >
    <img :src="src" alt="" width="24" height="16" decoding="async">
  </span>
</template>

<style scoped>
.locale-flag {
  display: inline-flex;
  height: var(--flag-h);
  width: calc(var(--flag-h) * 3 / 2);
  flex: none;
  overflow: hidden;
  border-radius: 2px;
  /* Un contorno fino separa la bandera del fondo en los dos temas. */
  box-shadow: 0 0 0 1px rgb(0 0 0 / 0.12);
}

.locale-flag img {
  height: 100%;
  width: 100%;
  object-fit: cover;
}

:global(.dark) .locale-flag {
  box-shadow: 0 0 0 1px rgb(255 255 255 / 0.22);
}
</style>
