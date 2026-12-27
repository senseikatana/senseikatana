<script setup lang="ts">
/**
 * Marca de SenseiKatana: emblema definitivo (kabuto + kanjis).
 *
 * Usa el archivo de logo real `public/brand/logo-brand-1.png` (el emblema
 * kabuto, preferido por el cliente). El color se aplica con filtros CSS
 * (`site-mark`): negro sobre fondo claro y blanco sobre fondo oscuro, sin
 * recolorear el archivo. La forma interna se conserva con grayscale + contraste.
 */
const props = withDefaults(defineProps<{ height?: string }>(), { height: 'h-11 sm:h-12' })
</script>

<template>
  <img
    src="/brand/logo-brand-1.png"
    alt="SenseiKatana"
    :class="['site-mark logo-mark w-auto shrink-0', props.height]"
    width="2048"
    height="2048"
    decoding="async"
    fetchpriority="high"
  />
</template>
