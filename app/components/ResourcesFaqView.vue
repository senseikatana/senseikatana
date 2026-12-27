<script setup lang="ts">
/**
 * Vista compartida de la página. La usan las rutas del inglés y las de
 * sus versiones traducidas: el idioma lo marca el prefijo de la URL.
 */
const route = useRoute()
const { t, dictionary, locale, localePath } = useI18n()

const faqItems = computed(() => dictionary.value.pages.resources.faq.items)

useSeo({
  title: computed(() => t('pages.resources.faq.seoTitle')),
  description: computed(() => t('pages.resources.faq.seoDescription')),
  path: route.path,
})
</script>

<template>
  <div class="focus:outline-hidden">
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <div class="page-shell pt-6 sm:pt-10">
      <NuxtLink
        :to="localePath(locale, '/resources')"
        data-testid="affiliate-back"
        class="meta inline-flex items-center gap-2 transition-colors hover:text-signal"
      >
        <AppIcon name="arrow-left" size="size-3.5" />
        {{ t('pages.resources.back') }}
      </NuxtLink>

      <div data-page-hero class="mt-8 max-w-3xl pb-10 sm:pb-14">
        <p class="kicker">
          <span class="kicker-mark">//</span>{{ t('pages.resources.faq.kicker') }}
        </p>
        <h1 data-testid="affiliate-title" class="display display-lg reveal mt-5">
          {{ t('pages.resources.faq.title') }}
        </h1>
        <p class="lead mt-6">
          {{ t('pages.resources.faq.intro') }}
        </p>
      </div>
    </div>

    <div class="page-shell pt-10 pb-20 sm:pt-12">
      <section
        id="affiliate-faq"
        data-testid="affiliate-faq"
        aria-labelledby="affiliate-faq-title"
        class="mt-12 max-w-3xl border-t border-line pt-10"
      >
        <h2 id="affiliate-faq-title" class="display display-sm">
          {{ t('pages.resources.faq.sectionTitle') }}
        </h2>
        <dl class="mt-7 grid gap-6 sm:grid-cols-2">
          <div v-for="item in faqItems" :key="item.question">
            <dt class="display display-sm">
              {{ item.question }}
            </dt>
            <dd class="mt-2 text-[0.95rem] leading-relaxed text-mute">
              {{ item.answer }}
            </dd>
          </div>
        </dl>
      </section>

      <div class="mt-12 max-w-3xl border-t border-line pt-10">
        <NuxtLink :to="localePath(locale, '/contact')" data-testid="affiliate-cta" class="btn group">
          {{ t('pages.resources.cta') }}
        </NuxtLink>
        <p class="mt-4 max-w-xl text-[0.86rem] leading-relaxed text-mute">
          {{ t('pages.resources.footerMeta') }}
        </p>
      </div>
    </div>
  </div>
</template>
