<script setup lang="ts">
/**
 * Vista de un caso de estudio (`/[lang]/[projectSlug]` y sus versiones
 * traducidas).
 *
 * La ficha se lee como documentación: el cuerpo del proyecto (Markdown) vive
 * a la derecha y, a la izquierda, un índice lateral con los apartados que
 * genera Nuxt Content a partir de los encabezados del documento.
 */
import { buildDocToc } from '~/utils/docToc'

const route = useRoute()
const { t, locale, localePath } = useI18n()

const slug = computed(() => String(route.params.projectSlug ?? ''))

const { data: work } = await useAsyncData(`work-${route.path}-${locale.value}`, () =>
  fetchWork(locale.value, slug.value),
)

if (!work.value) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
}

const { data: allWorks } = await useAsyncData(
  `works-list-${locale.value}`,
  () => fetchWorks(locale.value),
  { watch: [locale] },
)

const index = computed(() => (allWorks.value ?? []).findIndex((item) => item.path === route.path))
const total = computed(() => (allWorks.value ?? []).length)
const previous = computed(() => (allWorks.value ?? [])[index.value - 1])
const next = computed(() => (allWorks.value ?? [])[index.value + 1])

/** Índice del documento: los apartados y subapartados de la documentación. */
const toc = computed(() => buildDocToc(work.value?.body?.toc?.links ?? []))

useSeo({
  title: computed(() => `${work.value?.title ?? ''} — Sergio Jurado`),
  description: computed(() => work.value?.summary ?? ''),
  path: route.path,
  type: 'article',
  image: computed(() => rasterOgImage(work.value?.shots?.[0]?.src)),
})
</script>

<template>
  <article v-if="work" data-testid="case-study" :data-slug="slug">
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <header data-page-hero class="page-shell pt-6 pb-10 sm:pt-10 sm:pb-14">
      <div class="flex flex-wrap items-center gap-x-6 gap-y-2">
        <NuxtLink
          :to="localePath(locale, '/works')"
          data-testid="case-study-back"
          class="meta inline-flex items-center gap-2 transition-colors hover:text-signal"
        >
          <AppIcon name="arrow-left" size="size-3.5" />
          {{ t('pages.workDetail.back') }}
        </NuxtLink>
      </div>

      <p class="kicker mt-8 sm:mt-12">
        <span class="kicker-mark">//</span>{{ t('pages.workDetail.kicker') }} ·
        {{ String(index + 1).padStart(2, '0') }} / {{ String(total).padStart(2, '0') }}
      </p>

      <h1 class="display display-xl reveal mt-5 max-w-5xl">
        {{ work.title }}
      </h1>
      <p class="lead mt-6 max-w-2xl">
        {{ work.summary }}
      </p>

      <div data-testid="case-study-actions" class="mt-8 flex flex-wrap items-center gap-3">
        <a
          v-if="work.liveUrl"
          :href="work.liveUrl"
          target="_blank"
          rel="noopener noreferrer"
          data-testid="case-study-live"
          class="btn group"
        >
          {{ t('pages.workDetail.live') }}
          <span class="btn-dot" aria-hidden="true">
            <AppIcon name="arrow-up-right" size="size-4" />
          </span>
        </a>
        <a
          v-if="work.sourceUrl"
          :href="work.sourceUrl"
          target="_blank"
          rel="noopener noreferrer"
          data-testid="case-study-source"
          class="btn btn-ghost"
        >
          <GitHubIcon />
          {{ t('pages.workDetail.source') }}
        </a>
      </div>

      <dl
        class="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 rounded-[var(--radius)] border border-line bg-paper-2/40 p-5 sm:grid-cols-4 sm:p-7"
      >
        <div>
          <dt class="meta !text-[0.64rem]">
            {{ t('pages.workDetail.role') }}
          </dt>
          <dd class="mt-2 text-[0.92rem] leading-snug text-ink-2">{{ work.role }}</dd>
        </div>
        <div>
          <dt class="meta !text-[0.64rem]">
            {{ t('pages.workDetail.period') }}
          </dt>
          <dd class="mt-2 text-[0.92rem] leading-snug text-ink-2">{{ work.year }}</dd>
        </div>
        <div>
          <dt class="meta !text-[0.64rem]">
            {{ t('pages.workDetail.client') }}
          </dt>
          <dd class="mt-2 text-[0.92rem] leading-snug text-ink-2">{{ work.client }}</dd>
        </div>
        <div>
          <dt class="meta !text-[0.64rem]">
            {{ t('pages.workDetail.stack') }}
          </dt>
          <dd class="mt-2 flex flex-wrap gap-1.5">
            <span v-for="tag in work.tags" :key="tag" class="chip chip-sm chip-code">{{
              tag
            }}</span>
          </dd>
        </div>
      </dl>
    </header>

    <!-- Documentación: índice lateral (apartados del documento) y cuerpo. -->
    <section class="border-t border-line">
      <div
        class="page-shell grid gap-x-12 gap-y-8 py-10 sm:py-14 lg:grid-cols-[15rem_minmax(0,1fr)]"
      >
        <aside class="hidden lg:block">
          <div class="sticky top-[calc(var(--header-h)+1.5rem)]">
            <ProjectToc :entries="toc" :label="t('pages.workDetail.onThisPage')" />
          </div>
        </aside>

        <div class="min-w-0">
          <!-- En móvil el índice va plegado, encima del texto. -->
          <details class="docs-index lg:hidden">
            <summary class="docs-index__summary">
              <span class="meta !text-[0.62rem] uppercase tracking-[0.16em] text-mute">
                <span class="kicker-mark" aria-hidden="true">//</span
                >{{ t('pages.workDetail.onThisPage') }}
              </span>
              <AppIcon name="chevron-down" size="size-3.5" class="docs-index__chevron" />
            </summary>
            <div class="mt-4">
              <ProjectToc :entries="toc" :label="t('pages.workDetail.onThisPage')" />
            </div>
          </details>

          <ContentRenderer :value="work" class="post-body docs-body" />
        </div>
      </div>
    </section>

    <!-- Resultados: métricas clave del caso de estudio (estructura tipo Lucenta). -->
    <section
      v-if="work.results?.length"
      :aria-label="t('pages.workDetail.resultsTitle')"
      class="border-t border-line"
    >
      <div
        class="page-shell grid gap-5 py-10 sm:py-12 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16"
      >
        <h2 class="kicker leading-relaxed !text-ink lg:pt-1">
          <span aria-hidden="true" class="mr-2 text-signal">//</span
          >{{ t('pages.workDetail.resultsTitle') }}
        </h2>
        <dl class="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
          <div v-for="result in work.results" :key="result.label">
            <dd
              class="font-display text-[clamp(1.8rem,1.4rem_+_2vw,2.8rem)] font-extrabold leading-none tracking-[-0.04em]"
            >
              {{ result.value }}
            </dd>
            <dt class="meta mt-3 !text-[0.66rem]">{{ result.label }}</dt>
          </div>
        </dl>
      </div>
    </section>

    <section :aria-label="t('pages.workDetail.linksAria')" class="border-t border-line">
      <div class="page-shell flex flex-wrap items-center gap-4 py-10">
        <div data-testid="case-study-actions" class="flex flex-wrap items-center gap-3">
          <a
            v-if="work.liveUrl"
            :href="work.liveUrl"
            target="_blank"
            rel="noopener noreferrer"
            data-testid="case-study-live"
            class="btn group"
          >
            {{ t('pages.workDetail.live') }}
            <span class="btn-dot" aria-hidden="true">
              <AppIcon name="arrow-up-right" size="size-4" />
            </span>
          </a>
          <a
            v-if="work.sourceUrl"
            :href="work.sourceUrl"
            target="_blank"
            rel="noopener noreferrer"
            data-testid="case-study-source"
            class="btn btn-ghost"
          >
            <GitHubIcon />
            {{ t('pages.workDetail.source') }}
          </a>
        </div>
        <NuxtLink
          :to="localePath(locale, '/contact')"
          class="link-under ml-auto text-[0.95rem] font-semibold text-ink transition-colors hover:text-signal"
        >
          {{ t('pages.workDetail.talk') }}
        </NuxtLink>
      </div>
    </section>

    <nav :aria-label="t('pages.workDetail.moreAria')" class="border-t border-line">
      <div class="page-shell grid sm:grid-cols-2">
        <div v-if="!previous" class="hidden sm:block" />
        <NuxtLink
          v-if="previous"
          :to="previous.path"
          data-testid="case-study-previous"
          class="group flex flex-col gap-3 border-b border-line py-10 sm:border-b-0 sm:border-r sm:pr-10"
        >
          <span class="meta inline-flex items-center gap-2 !text-[0.68rem]">
            <AppIcon name="arrow-left" size="size-3.5" />
            {{ t('pages.workDetail.previous') }}
          </span>
          <span class="display display-sm transition-colors group-hover:text-signal">
            {{ previous.title }}
          </span>
          <span class="max-w-lg text-[0.9rem] leading-relaxed text-mute">
            {{ previous.summary }}
          </span>
        </NuxtLink>

        <NuxtLink
          v-if="next"
          :to="next.path"
          data-testid="case-study-next"
          class="group flex flex-col gap-3 py-10 sm:items-end sm:pl-10 sm:text-right"
        >
          <span class="meta inline-flex items-center gap-2 !text-[0.68rem]">
            {{ t('pages.workDetail.next') }}
            <AppIcon name="arrow-right" size="size-3.5" />
          </span>
          <span class="display display-sm transition-colors group-hover:text-signal">
            {{ next.title }}
          </span>
          <span class="max-w-lg text-[0.9rem] leading-relaxed text-mute">
            {{ next.summary }}
          </span>
        </NuxtLink>
      </div>
    </nav>
  </article>
</template>
