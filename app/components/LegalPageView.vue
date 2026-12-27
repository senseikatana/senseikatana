<script setup lang="ts">
/**
 * Vista de una página legal concreta (`/legal/:slug` y sus versiones traducidas):
 * aviso legal, política de privacidad, política de cookies y términos de uso.
 */
const route = useRoute()
const { t, locale } = useI18n()

const slug = computed(() => String(route.params.slug ?? ''))

const { data: page } = await useAsyncData(
  `legal-${route.path}-${locale.value}`,
  () => fetchLegalPage(locale.value, slug.value),
)

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Legal page not found', fatal: true })
}

useSeo({
  title: computed(() => `${page.value?.title ?? ''} — Sergio Jurado`),
  description: computed(() => page.value?.description ?? ''),
  path: route.path,
})
</script>

<template>
  <div v-if="page" class="focus:outline-hidden">
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <div class="page-shell pt-6 sm:pt-10">
      <article class="max-w-3xl">
        <header data-page-hero class="pb-10 sm:pb-14">
          <p class="kicker">
            <span class="kicker-mark">//</span>{{ page.kicker || t('ui.legal') }}
          </p>
          <h1 data-testid="page-title" class="display display-lg reveal mt-5">
            {{ page.title }}
          </h1>
          <p class="lead mt-6">{{ page.description }}</p>
        </header>
      </article>
    </div>

    <article class="page-shell max-w-3xl pt-10 pb-20 sm:pt-12">
      <ContentRenderer :value="page" class="post-body" />
    </article>
  </div>
</template>
