<script setup lang="ts">
/** Hero de la portada: presentación y retrato. Las cifras viven en el
 *  manifiesto, donde se animan al entrar en pantalla. */
import { BASED_IN_VALUE, CITY } from '~/data/contact'

const { profile } = useSiteData()
const { t, locale, localePath } = useI18n()

const mx = ref(0)
const my = ref(0)

const visualStyle = computed(() => ({
  '--mx': mx.value.toFixed(3),
  '--my': my.value.toFixed(3),
}))

function onPointerMove(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  mx.value = (event.clientX - rect.left) / rect.width - 0.5
  my.value = (event.clientY - rect.top) / rect.height - 0.5
}

function resetPointer() {
  mx.value = 0
  my.value = 0
}
</script>

<template>
  <section
    id="top"
    data-page-hero
    data-header-tone="light"
    aria-labelledby="hero-title"
    class="relative isolate overflow-hidden bg-paper"
    @pointermove="onPointerMove"
    @pointerleave="resetPointer"
  >
    <div class="shell relative pt-[clamp(2rem,5vw,4.5rem)] pb-[clamp(3.5rem,7vw,6rem)]">
      <div class="rise flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p class="meta flex items-center gap-2 !text-ink-2">
          <span aria-hidden="true" class="size-2 rounded-full bg-signal" />
          {{ profile.availability }}
        </p>
        <p class="meta">@senseikatana · {{ BASED_IN_VALUE }}</p>
      </div>

      <div
        class="mt-10 grid gap-x-10 gap-y-10 sm:mt-12 md:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)] md:items-center md:gap-x-12 lg:grid-cols-[minmax(0,1fr)_minmax(25rem,31rem)] lg:gap-x-16"
      >
        <div class="rise min-w-0">
          <h1 id="hero-title" class="display hero-title">
            <span class="block">
              {{ t('ui.hello') }} {{ profile.name }}<span class="text-signal">.</span>
            </span>
            <span class="hero-handle mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span class="meta !text-mute">{{ t('ui.heroAka') }}</span>
              <span class="text-signal">@senseikatana</span>
            </span>
          </h1>

          <p class="hero-lead mt-6 max-w-[54ch]">
            {{ profile.intro }}
          </p>

          <div class="mt-7 flex flex-wrap items-center gap-3">
            <NuxtLink
              :to="localePath(locale, '/contact')"
              data-testid="hero-cta-contact"
              class="btn group"
            >
              {{ t('ui.heroCta') }}
              <span class="btn-dot" aria-hidden="true">
                <AppIcon name="arrow-up-right" size="size-4" />
              </span>
            </NuxtLink>
            <NuxtLink
              :to="localePath(locale, '/works')"
              data-testid="hero-cta-works"
              class="btn btn-ghost group"
            >
              {{ t('ui.heroCtaWorks') }}
              <AppIcon
                name="arrow-right"
                size="size-4"
                class="transition-transform duration-500 group-hover:translate-x-1"
              />
            </NuxtLink>
          </div>
        </div>

        <div
          class="hero-visual relative hidden w-full self-start md:mx-0 md:block md:max-w-none md:justify-self-end"
          :style="visualStyle"
        >
          <figure
            class="media group relative aspect-square overflow-hidden rounded-full border border-line bg-paper-2"
          >
            <picture class="relative z-10 block h-full w-full">
              <source type="image/avif" srcset="/img/avatar-bio-576.avif">
              <source type="image/webp" srcset="/img/avatar-bio-576.webp">
              <img
                src="/img/avatar-bio.png"
                :alt="t('ui.portraitAlt')"
                width="576"
                height="576"
                fetchpriority="high"
                decoding="async"
                class="h-full w-full scale-[1.06] object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.1]">
            </picture>
            <div aria-hidden="true" class="avatar-scrim" />
            <span
              class="chip chip-sm chip-on-photo absolute left-1/2 top-4 z-20 -translate-x-1/2"
              >{{ t('common.devBadge') }}</span
            >
            <figcaption
              class="avatar-legend absolute inset-x-0 bottom-8 z-20 flex items-center justify-center gap-2.5 !text-[0.66rem]"
            >
              <span>// {{ profile.name }}</span>
              <span class="text-signal">{{ CITY }}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </div>
  </section>
</template>
