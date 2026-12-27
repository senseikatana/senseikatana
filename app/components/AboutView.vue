<script setup lang="ts">
/** Contenido de la página "sobre mí", compartido entre idiomas. */
const route = useRoute()
const { t, dictionary } = useI18n()

useSeo({
  title: computed(() => `${dictionary.value.nav.about} — ${dictionary.value.profile.name}`),
  description: computed(() => dictionary.value.seo.defaultDescription),
  path: route.path,
})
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
