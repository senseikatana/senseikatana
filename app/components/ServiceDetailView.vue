<script setup lang="ts">
/**
 * Vista de un servicio concreto (`/services/:slug` y sus versiones traducidas).
 */
const route = useRoute()
const { t, locale, localePath } = useI18n()

const slug = computed(() => String(route.params.slug ?? ''))

const { data: service } = await useAsyncData(
  `service-${route.path}-${locale.value}`,
  () => fetchService(locale.value, slug.value),
)

if (!service.value) {
  throw createError({ statusCode: 404, statusMessage: 'Service not found', fatal: true })
}

useSeo({
  title: computed(() => `${service.value?.title ?? ''} — Sergio Jurado`),
  description: computed(() => service.value?.description ?? ''),
  path: route.path,
})
</script>

<template>
  <div v-if="service" class="focus:outline-hidden">
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <div class="page-shell pt-6 sm:pt-10">
      <NuxtLink
        :to="localePath(locale, '/services')"
        data-testid="service-back"
        class="meta inline-flex items-center gap-2 transition-colors hover:text-signal"
      >
        <AppIcon name="arrow-left" size="size-3.5" />
        {{ t('pages.serviceDetail.back') }}
      </NuxtLink>

      <div data-page-hero class="mt-8 max-w-3xl pb-10 sm:pb-14">
        <p class="kicker"><span class="kicker-mark">//</span>{{ t('pages.services.kicker') }}</p>
        <span
          class="mt-6 grid size-12 place-items-center rounded-full border border-line-strong text-signal"
        >
          <AppIcon :name="service.icon || 'monitor'" size="size-5" />
        </span>
        <h1 data-testid="service-title" class="display display-lg reveal mt-6">
          {{ service.title }}
        </h1>
        <p class="lead mt-6">{{ service.description }}</p>
      </div>
    </div>

    <div class="page-shell pt-10 pb-20 sm:pt-12">
      <ContentRenderer :value="service" class="post-body max-w-3xl border-t border-line pt-10" />

      <div class="mt-12 max-w-3xl border-t border-line pt-8">
        <NuxtLink :to="localePath(locale, '/contact')" class="btn group">
          {{ t('pages.serviceDetail.cta') }}
          <span class="btn-dot" aria-hidden="true">
            <AppIcon name="arrow-right" size="size-4" />
          </span>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
