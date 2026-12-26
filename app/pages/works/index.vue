<script setup lang="ts">
const { t, locale } = useI18n()

useHead({
  title: computed(() => t('pages.works.seoTitle')),
  meta: [
    {
      name: 'description',
      content: computed(() => t('pages.works.seoDescription')),
    },
  ],
  link: [{ rel: 'canonical', href: 'https://senseikatana.com/works' }],
})

const { data: works } = await useAsyncData('works', () => fetchWorks(locale.value), {
  watch: [locale],
})
</script>

<template>
  <div>
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <header data-page-hero class="page-shell pt-6 pb-10 sm:pt-10 sm:pb-14">
      <p class="kicker"><span class="kicker-mark">//</span>{{ t('pages.works.kicker') }}</p>
      <h1 data-testid="works-title" class="display display-xl reveal mt-5 max-w-5xl">
        {{ t('pages.works.title') }}
      </h1>
      <p class="lead mt-6 max-w-2xl">
        {{ t('pages.works.intro') }}
      </p>
      <div class="mt-8 flex flex-wrap items-center gap-4">
        <NuxtLink to="/contact" class="btn group">
          {{ t('pages.works.cta') }}
          <span class="btn-dot" aria-hidden="true">
            <AppIcon name="arrow-right" size="size-4" />
          </span>
        </NuxtLink>
        <span class="meta !text-[0.7rem]">{{
          t('pages.works.count', { count: String(works?.length ?? 0).padStart(2, '0') })
        }}</span>
      </div>
    </header>

    <section aria-labelledby="works-grid-title" class="page-shell mt-10 pb-20 sm:mt-14">
      <div class="flex flex-wrap items-baseline justify-between gap-4 border-b border-line pb-5">
        <h2 id="works-grid-title" class="kicker !text-ink">
          <span class="mr-2 text-signal" aria-hidden="true">//</span
          >{{ t('pages.works.gridTitle') }}
        </h2>
        <span class="meta !text-[0.68rem]">{{ t('pages.works.gridMeta') }}</span>
      </div>

      <div
        data-testid="works-grid"
        class="mt-10 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
      >
        <WorkCard v-for="(work, index) in works" :key="work.path" :work="work" :index="index" />
      </div>
    </section>
  </div>
</template>
