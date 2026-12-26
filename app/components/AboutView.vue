<script setup lang="ts">
/** Contenido de la página "sobre mí", compartido entre idiomas. */
const { t } = useI18n()
</script>

<template>
  <div>
    <h1 class="sr-only">{{ t('ui.aboutHeading') }}</h1>

    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <AboutPanel hero />

    <StackSection />
    <CurriculumSection />
  </div>
</template>
