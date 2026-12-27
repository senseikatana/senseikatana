<script setup lang="ts">
/**
 * Índice de la sección legal: aviso legal, política de privacidad, política de
 * cookies y términos de uso. La lista sale de la colección `legal`, así que
 * cada idioma muestra sus propios títulos y descripciones.
 */
const route = useRoute()
const { t, locale, localePath } = useI18n()

useSeo({
  title: computed(() => t('pages.legal.seoTitle')),
  description: computed(() => t('pages.legal.seoDescription')),
  path: route.path,
})

const { data: pages } = await useAsyncData(
  `legal-index-${locale.value}`,
  () => fetchLegalPages(locale.value),
  { watch: [locale] },
)
</script>

<template>
  <div class="focus:outline-hidden">
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <div class="page-shell pt-6 sm:pt-10">
      <div data-page-hero class="max-w-2xl pb-10 sm:pb-14">
        <p class="kicker"><span class="kicker-mark">//</span>{{ t('pages.legal.kicker') }}</p>
        <h1 data-testid="legal-title" class="display display-lg reveal mt-5">
          {{ t('pages.legal.title') }}
        </h1>
        <p class="lead mt-6">
          {{ t('pages.legal.intro') }}
        </p>
      </div>
    </div>

    <div class="page-shell pt-10 pb-20 sm:pt-12">
      <ul class="max-w-3xl border-t border-line">
        <li
          v-for="page in pages ?? []"
          :key="page.path"
          class="border-b border-line"
        >
          <NuxtLink
            :to="localePath(locale, `/legal/${page.slug}`)"
            :data-testid="`legal-link-${page.slug}`"
            class="group flex flex-col gap-2 py-7 transition-colors sm:flex-row sm:items-baseline sm:justify-between sm:gap-8"
          >
            <span class="display display-sm transition-colors group-hover:text-signal">
              {{ page.title }}
            </span>
            <span class="max-w-md text-[0.92rem] leading-relaxed text-mute">
              {{ page.description }}
            </span>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </div>
</template>
