<script setup lang="ts">
const { t, locale } = useI18n()

useHead({
  title: computed(() => t('pages.services.seoTitle')),
  meta: [
    {
      name: 'description',
      content: computed(() => t('pages.services.seoDescription')),
    },
  ],
  link: [{ rel: 'canonical', href: 'https://senseikatana.com/services' }],
})

const { data: services } = await useAsyncData('services', () => fetchServices(locale.value), {
  watch: [locale],
})
</script>

<template>
  <div>
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <header data-page-hero class="page-shell pt-6 pb-10 sm:pt-10 sm:pb-14">
      <p class="kicker"><span class="kicker-mark">//</span>{{ t('pages.services.kicker') }}</p>
      <h1 data-testid="services-title" class="display display-xl reveal mt-5 max-w-5xl">
        {{ t('pages.services.title') }}
      </h1>
      <p class="lead mt-6 max-w-2xl">
        {{ t('pages.services.intro') }}
      </p>
    </header>

    <section
      id="services"
      data-header-tone="dark"
      aria-labelledby="services-section-title"
      class="on-ink section border-t border-line"
    >
      <div class="page-shell">
        <div
          class="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 border-b border-line pb-7"
        >
          <div>
            <p class="kicker">
              <span class="kicker-mark">//</span>{{ t('pages.services.kicker') }}
            </p>
            <h2 id="services-section-title" class="display display-lg reveal mt-5 max-w-3xl">
              {{ t('pages.services.sectionTitle') }}
            </h2>
          </div>
          <p class="meta max-w-xs sm:text-right">{{ t('pages.services.meta') }}</p>
        </div>

        <ul class="mt-2">
          <ServiceCard
            v-for="(service, index) in services"
            :key="service.path"
            :service="service"
            :index="index"
          />
        </ul>
      </div>
    </section>
  </div>
</template>
