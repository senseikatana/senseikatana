<script setup lang="ts">
/**
 * Vista de la sección de servicios (listado).
 *
 * La comparten las rutas `/services`, `/es/services` y `/ca/services`: el
 * idioma lo marca el prefijo de la URL y el contenido sale de la colección
 * `services` o de su variante traducida.
 */
const route = useRoute()
const { t, locale } = useI18n()

useSeo({
  title: computed(() => t('pages.services.seoTitle')),
  description: computed(() => t('pages.services.seoDescription')),
  path: route.path,
})

const { data: services } = await useAsyncData(
  `services-${locale.value}`,
  () => fetchServices(locale.value),
  { watch: [locale] },
)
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
