<script setup lang="ts">
/**
 * Capa base: salto al contenido, contenido y pie.
 *
 * La cabecera fija vive dentro de cada página (`SiteHeader`), encima del
 * contenido. El `main` reserva el alto de la barra para que nada quede tapado.
 */
const { t, htmlLang } = useI18n()

useHead({
  htmlAttrs: {
    lang: htmlLang,
  },
})
</script>

<template>
  <div class="relative min-h-screen overflow-x-clip">
    <a href="#content" data-testid="skip-to-content" class="skip-link">{{
      t('ui.skipToContent')
    }}</a>

    <main id="content" tabindex="-1" class="site-main focus:outline-hidden">
      <slot />
    </main>

    <SiteFooter />

    <!-- Controles flotantes de tema e idioma (esquina inferior derecha). -->
    <SiteToolbar />

    <!-- Puntero personalizado (círculo rojo que sigue al ratón). -->
    <SiteCursor />
  </div>
</template>
