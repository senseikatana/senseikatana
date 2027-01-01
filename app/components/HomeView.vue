<script setup lang="ts">
/**
 * Contenido de la portada, compartido entre la versión inglesa y las
 * traducidas (`/es`, `/ca`).
 */
const route = useRoute()
const { t, locale, dictionary, localePath } = useI18n()

useSeo({
  title: computed(
    () =>
      `${dictionary.value.profile.name} — ${dictionary.value.profile.role}, ${dictionary.value.profile.location}`,
  ),
  description: computed(() => dictionary.value.seo.defaultDescription),
  path: route.path,
})

/** Proyectos nuevos que se muestran apilados en la portada. */
const HOME_WORK_SLUGS = new Set(['mi-suite', 'eightbull', 'numplate'])

const { data: works } = await useAsyncData(`home-works-${locale.value}`, () => fetchWorks(locale.value), {
  watch: [locale],
})
const { data: services } = await useAsyncData(
  `home-services-${locale.value}`,
  () => fetchServices(locale.value),
  { watch: [locale] },
)
const { data: posts } = await useAsyncData(
  `home-journal-${locale.value}`,
  () => fetchBlogPosts(locale.value),
  { watch: [locale] },
)

const homeWorks = computed(() =>
  (works.value ?? []).filter((work) =>
    HOME_WORK_SLUGS.has(work.path.split('/').filter(Boolean).pop() ?? ''),
  ),
)

/** Un único proyecto destacado; el resto se reparte en el grid bento. */
const featuredWork = computed(() => homeWorks.value[0] ?? null)
const bentoWorks = computed(() => homeWorks.value.slice(1))
</script>

<template>
  <div>
    <!-- Navegación: cabecera de la página, encima del hero. -->
    <SiteHeader />

    <!-- El hero rota las promesas de los servicios: se las pasan los
         servicios que ya se cargan para la sección de abajo. -->
    <HeroSection :services="services ?? []" />

    <section id="work" aria-labelledby="work-title" class="section pb-0">
      <div class="page-shell">
        <div
          class="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 border-b border-line pb-7"
        >
          <div>
            <p class="kicker"><span class="kicker-mark">//</span>{{ t('sections.work.kicker') }}</p>
            <h2 id="work-title" class="display display-lg reveal mt-5 max-w-3xl">
              {{ t('sections.work.title') }}
            </h2>
          </div>
          <div class="flex flex-col items-start gap-4 sm:items-end">
            <p class="meta max-w-xs sm:text-right">{{ t('sections.work.meta') }}</p>
            <NuxtLink
              :to="localePath(locale, '/works')"
              data-testid="work-all-link"
              class="group inline-flex items-center gap-3 text-[0.95rem] font-semibold text-ink"
            >
              <span class="link-under">{{ t('sections.work.all') }}</span>
              <span
                class="arrow-circle !size-9 transition-transform group-hover:rotate-45 group-hover:bg-ink group-hover:text-paper"
              >
                <AppIcon name="arrow-right" size="size-4" />
              </span>
            </NuxtLink>
          </div>
        </div>
      </div>

      <ScrollExpand v-if="featuredWork" class="mt-[clamp(2.5rem,5vw,4.5rem)]">
        <StackWorkCard :work="featuredWork" :index="0" :total="homeWorks.length" />
      </ScrollExpand>

      <div v-if="bentoWorks.length" class="page-shell mt-[clamp(1rem,2vw,1.5rem)]">
        <div class="grid gap-[clamp(1rem,2vw,1.5rem)] sm:grid-cols-2">
          <BentoWorkCard
            v-for="(work, index) in bentoWorks"
            :key="work.path"
            :work="work"
            :index="index + 1"
          />
        </div>
      </div>
    </section>

    <ManifestoSection />

    <section
      id="services"
      data-header-tone="dark"
      data-follow
      aria-labelledby="services-title"
      class="on-ink section relative border-t border-line"
    >
      <div aria-hidden="true" data-follow-float class="follow-float">
        <div
          v-for="(service, index) in services ?? []"
          :key="service.path"
          :data-follow-image="service.path"
          class="work-cover"
          :data-variant="String(index % 4)"
        >
          <div class="work-cover-grid" />
          <div class="work-cover-head">
            <span class="work-cover-index">{{ String(index + 1).padStart(2, '0') }}</span>
          </div>
          <div>
            <p class="work-cover-title">{{ service.title }}</p>
            <p class="work-cover-tags">{{ t('common.exploreService') }}</p>
          </div>
        </div>
      </div>

      <div class="page-shell">
        <div
          class="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 border-b border-line pb-7"
        >
          <div>
            <p class="kicker">
              <span class="kicker-mark">//</span>{{ t('sections.services.kicker') }}
            </p>
            <h2 id="services-title" class="display display-lg reveal mt-5 max-w-3xl">
              {{ t('sections.services.title') }}
            </h2>
          </div>
          <p class="meta max-w-xs sm:text-right">{{ t('sections.services.meta') }}</p>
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

    <ProofSection />

    <JournalSection :posts="posts ?? []" />

    <!-- La portada no repite el formulario de contacto ni el CV: eso vive en
         sus propias páginas. Aquí van recursos de Hotmart y la banda de
         marcas. -->
    <HomeResourcesSection />

    <!-- La banda de marcas cierra la portada; el formulario de contacto y el
         CV viven en sus propias páginas. -->
    <TrustedBrandsBand />
  </div>
</template>
