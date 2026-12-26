<script setup lang="ts">
/**
 * Controles flotantes de tema e idioma.
 *
 * Viven fijados en la esquina inferior derecha, al alcance del pulgar en
 * móvil y siempre visibles sea cual sea la página. Son los únicos controles
 * de tema e idioma del sitio: la barra de navegación no los repite.
 */
</script>

<template>
  <div class="fixed right-4 bottom-4 z-50 flex items-center gap-2">
    <LanguageSwitcher placement="up" />
    <ThemeToggle />
  </div>
</template>
