<script setup lang="ts">
/**
 * Contenido de la portada, compartido entre la versión inglesa y las
 * traducidas (`/es`, `/ca`).
 */
const { t, locale } = useI18n()
const { techChips } = useSiteData()

const { data: works } = await useAsyncData('home-works', () => fetchWorks(locale.value), {
  watch: [locale],
})
const { data: services } = await useAsyncData('home-services', () => fetchServices(locale.value), {
  watch: [locale],
})
</script>

<template>
  <div>
    <!-- Navegación: cabecera de la página, encima del hero. -->
    <SiteHeader />

    <HeroSection />

    <!-- Cinta infinita con las tecnologías del stack. -->
    <div aria-hidden="true" class="marquee border-y border-line bg-paper-2" data-marquee>
      <div class="marquee-track" data-marquee-track>
        <div
          v-for="copy in 2"
          :key="copy"
          class="flex shrink-0 items-center"
          :class="copy === 2 ? 'motion-reduce:hidden' : undefined"
        >
          <span
            v-for="chip in techChips"
            :key="`${copy}-${chip}`"
            class="marquee-item !py-4"
          >
            <span class="display display-sm !tracking-[-0.03em]">{{ chip }}</span>
            <span class="size-2 shrink-0 rounded-full bg-signal"></span>
          </span>
        </div>
      </div>
    </div>

    <section id="work" aria-labelledby="work-title" class="section">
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
              to="/works"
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

        <div class="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          <WorkCard v-for="(work, index) in works" :key="work.path" :work="work" :index="index" />
        </div>
      </div>
    </section>

    <section
      id="services"
      data-header-tone="dark"
      data-follow
      aria-labelledby="services-title"
      class="on-ink section relative border-t border-line"
    >
      <div
        aria-hidden="true"
        data-follow-float
        class="follow-float"
      >
        <div
          v-for="(service, index) in services ?? []"
          :key="service.path"
          :data-follow-image="service.path"
          class="work-cover"
          :data-variant="String(index % 4)"
        >
          <div class="work-cover-grid"></div>
          <div class="work-cover-head">
            <span class="work-cover-index">{{ String(index + 1).padStart(2, '0') }}</span>
            <span class="work-cover-mark"></span>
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
            <p class="kicker"><span class="kicker-mark">//</span>{{ t('sections.services.kicker') }}</p>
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

    <AboutPanel />
    <StackSection />
    <CurriculumSection />
    <ContactSection />
  </div>
</template>
