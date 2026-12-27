<script setup lang="ts">
/**
 * Marca de SenseiKatana: monograma K dentro de un anillo.
 *
 * Es monocroma y hereda el color del contexto (`currentColor`), así se tiñe
 * con `text-signal` en el header o con el color del pie sobre fondo oscuro.
 * El emblema definitivo (katana + kanjis) vive en
 * `public/brand/logo-senseikatana-06.png` (fuente de verdad de la marca);
 * este monograma K se mantiene como mark mínimo para el header/pie.
 */
const props = withDefaults(defineProps<{ height?: string }>(), { height: 'h-7' })
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 200 200"
    :class="['w-auto shrink-0', props.height]"
    aria-hidden="true"
    focusable="false"
  >
    <!-- Anillo -->
    <circle cx="100" cy="100" r="84" fill="none" stroke="currentColor" stroke-width="14" />
    <!-- Monograma K -->
    <g stroke="currentColor" stroke-width="15" stroke-linecap="round" fill="none">
      <path d="M64 50 L64 150" />
      <path d="M74 100 L134 52" />
      <path d="M74 100 L134 148" />
    </g>
  </svg>
</template>
