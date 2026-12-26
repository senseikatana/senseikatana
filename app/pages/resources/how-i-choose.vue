<script setup lang="ts">
const { t, dictionary } = useI18n()

const filters = computed(() => dictionary.value.pages.resources.howIChoose.filters)
const steps = computed(() => dictionary.value.pages.resources.howIChoose.steps)
const checklist = computed(() => dictionary.value.pages.resources.howIChoose.checklist)

useHead({
  title: computed(() => t('pages.resources.howIChoose.seoTitle')),
  meta: [
    {
      name: 'description',
      content: computed(() => t('pages.resources.howIChoose.seoDescription')),
    },
  ],
  link: [{ rel: 'canonical', href: 'https://senseikatana.com/resources/how-i-choose' as const }],
})
</script>

<template>
  <div class="focus:outline-hidden">
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <div class="page-shell pt-6 sm:pt-10">
      <NuxtLink
        to="/resources"
        data-testid="affiliate-back"
        class="meta inline-flex items-center gap-2 transition-colors hover:text-signal"
      >
        <AppIcon name="arrow-left" size="size-3.5" />
        {{ t('pages.resources.back') }}
      </NuxtLink>

      <div data-page-hero class="mt-8 max-w-3xl pb-10 sm:pb-14">
        <p class="kicker">
          <span class="kicker-mark">//</span>{{ t('pages.resources.howIChoose.kicker') }}
        </p>
        <h1
          data-testid="affiliate-title"
          class="display display-lg reveal mt-5"
        >
          {{ t('pages.resources.howIChoose.title') }}
        </h1>
        <p class="lead mt-6">
          {{ t('pages.resources.howIChoose.intro') }}
        </p>
      </div>
    </div>

    <div class="page-shell pt-10 pb-20 sm:pt-12">
      <section
        id="affiliate-why"
        data-testid="affiliate-why"
        aria-labelledby="affiliate-why-title"
        class="mt-12 max-w-3xl border-t border-line pt-10"
      >
        <h2
          id="affiliate-why-title"
          class="display display-sm"
        >
          {{ t('pages.resources.howIChoose.filtersTitle') }}
        </h2>
        <div class="mt-7 grid gap-6 sm:grid-cols-2">
          <div v-for="filter in filters" :key="filter.title">
            <h3 class="display display-sm">
              {{ filter.title }}
            </h3>
            <p class="mt-2 text-[0.95rem] leading-relaxed text-mute">
              {{ filter.body }}
            </p>
          </div>
        </div>
      </section>

      <section
        id="affiliate-method"
        data-testid="affiliate-method"
        aria-labelledby="affiliate-method-title"
        class="mt-12 max-w-3xl border-t border-line pt-10"
      >
        <h2
          id="affiliate-method-title"
          class="display display-sm"
        >
          {{ t('pages.resources.howIChoose.methodTitle') }}
        </h2>
        <ol class="mt-7 grid gap-6 sm:grid-cols-2">
          <li v-for="(step, index) in steps" :key="step.title" class="flex gap-4">
            <span class="meta mt-1 shrink-0 !text-signal"
              >{{ String(index + 1).padStart(2, '0') }}</span
            >
            <div>
              <h3 class="display display-sm">
                {{ step.title }}
              </h3>
              <p class="mt-2 text-[0.95rem] leading-relaxed text-mute">
                {{ step.body }}
              </p>
            </div>
          </li>
        </ol>
      </section>

      <section
        id="affiliate-checklist"
        data-testid="affiliate-checklist"
        aria-labelledby="affiliate-checklist-title"
        class="mt-12 max-w-3xl border-t border-line pt-10"
      >
        <h2
          id="affiliate-checklist-title"
          class="display display-sm"
        >
          {{ t('pages.resources.howIChoose.checklistTitle') }}
        </h2>
        <ul class="mt-6 space-y-3">
          <li
            v-for="item in checklist"
            :key="item"
            class="flex gap-3 text-[0.95rem] leading-relaxed text-mute"
          >
            <AppIcon name="check" size="size-4" class="mt-0.5 shrink-0 text-signal" />
            <span>{{ item }}</span>
          </li>
        </ul>
      </section>

      <div class="mt-12 max-w-3xl border-t border-line pt-10">
        <NuxtLink
          to="/contact"
          data-testid="affiliate-cta"
          class="btn group"
        >
          {{ t('pages.resources.cta') }}
        </NuxtLink>
        <p class="mt-4 max-w-xl text-[0.86rem] leading-relaxed text-mute">
          {{ t('pages.resources.footerMeta') }}
        </p>
      </div>
    </div>
  </div>
</template>
