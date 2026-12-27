<script setup lang="ts">
/**
 * Marca de SenseiKatana: emblema definitivo (kabuto + kanjis).
 *
 * Usa el recurso web optimizado `public/brand/logo-senseikatana.png` (192 px,
 * derivado del maestro `public/brand/logo-brand-1.png`). El maestro pesa 4,7 MB
 * y no debe servirse en cada pagina.
 *
 * El color se aplica con filtros CSS (`site-mark`): negro sobre fondo claro y
 * blanco sobre fondo oscuro, sin recolorear el archivo. La forma interna se
 * conserva con grayscale + contraste.
 */
const props = withDefaults(defineProps<{ height?: string }>(), { height: 'h-11 sm:h-12' })
</script>

<template>
  <img
    src="/brand/logo-senseikatana.png"
    alt="SenseiKatana"
    :class="['site-mark logo-mark w-auto shrink-0', props.height]"
    width="184"
    height="184"
    decoding="async"
    fetchpriority="high">
</template>
