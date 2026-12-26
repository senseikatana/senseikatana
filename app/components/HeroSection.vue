<script setup lang="ts">
/** Hero de la portada: presentación, retrato, stack, oficios y cifras. */
const { profile, stats, techChips, craftChips } = useSiteData()
const { t } = useI18n()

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

const isNumeric = (value: string) => /^\d+$/.test(value)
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
    <div class="shell pt-[clamp(2rem,5vw,4.5rem)] pb-[clamp(3rem,6vw,5rem)]">
      <div class="rise flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p class="meta flex items-center gap-2 !text-ink-2">
          <span aria-hidden="true" class="size-2 rounded-full bg-signal"></span>
          {{ profile.availability }}
        </p>
        <p class="meta">{{ profile.brand }} · @senseikatana · Cambrils · Tarragona</p>
      </div>

      <div
        class="mt-10 grid gap-x-10 gap-y-10 sm:mt-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(17rem,22rem)] lg:items-center lg:gap-x-14"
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
            <NuxtLink to="/contact" data-testid="hero-cta-contact" class="btn group">
              {{ t('ui.heroCta') }}
              <span class="btn-dot" aria-hidden="true">
                <AppIcon name="arrow-up-right" size="size-4" />
              </span>
            </NuxtLink>
            <NuxtLink to="/works" data-testid="hero-cta-works" class="btn btn-ghost group">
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
          class="hero-visual relative mx-auto w-full max-w-[20rem] self-start sm:max-w-[23rem] lg:mx-0 lg:max-w-none lg:justify-self-end"
          :style="visualStyle"
        >
          <figure
            class="media group relative aspect-[4/5] overflow-hidden rounded-[var(--radius)] border border-line bg-paper-2"
          >
            <div aria-hidden="true" class="hero-grid absolute inset-0"></div>
            <picture
              class="relative z-10 flex h-full w-full items-center justify-center p-6 sm:p-8"
            >
              <source type="image/avif" srcset="/img/portrait-circle-720.avif" />
              <source type="image/webp" srcset="/img/portrait-circle-720.webp" />
              <img
                src="/img/portrait-circle.png"
                :alt="t('ui.portraitAlt')"
                width="720"
                height="720"
                fetchpriority="high"
                decoding="async"
                class="h-full w-full object-contain transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
              />
            </picture>
            <span class="chip chip-sm chip-solid absolute left-4 top-4 z-20">{{
              t('common.devBadge')
            }}</span>
            <figcaption
              class="meta absolute inset-x-4 bottom-4 z-20 flex items-center justify-between gap-3 !text-[0.68rem]"
            >
              <span>// {{ profile.name }}</span>
              <span class="text-signal">Cambrils</span>
            </figcaption>
          </figure>
        </div>
      </div>

      <div
        class="mt-10 grid gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] sm:mt-12"
      >
        <section
          class="rounded-[var(--radius)] border border-line bg-paper-2 p-5 sm:p-6"
          :aria-label="t('ui.stack')"
        >
          <p class="meta mb-4">{{ t('ui.stack') }}</p>
          <ul :aria-label="t('ui.stack')" class="flex flex-wrap gap-2">
            <li v-for="chip in techChips" :key="chip" class="chip chip-code">{{ chip }}</li>
          </ul>
        </section>
        <section
          class="rounded-[var(--radius)] border border-line bg-paper-2 p-5 sm:p-6"
          :aria-label="t('ui.craft')"
        >
          <p class="meta mb-4">{{ t('ui.craft') }}</p>
          <ul :aria-label="t('ui.craft')" class="flex flex-wrap gap-2">
            <li v-for="chip in craftChips" :key="chip" class="chip chip-craft">{{ chip }}</li>
          </ul>
        </section>
      </div>

      <dl
        class="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius)] border border-line bg-line sm:mt-6 md:grid-cols-4"
      >
        <div
          v-for="(stat, index) in stats"
          :key="stat.label"
          class="reveal flex min-w-0 flex-col bg-paper px-4 py-5 sm:px-6 sm:py-7"
          :style="{ '--i': index }"
        >
          <dt class="order-2 mt-3 text-[0.82rem] leading-snug text-mute">{{ stat.label }}</dt>
          <dd class="display display-md order-1">
            <span :data-count="isNumeric(stat.value) ? stat.value : undefined">{{
              stat.value
            }}</span><span aria-hidden="true" class="text-signal">.</span>
          </dd>
        </div>
      </dl>
    </div>
  </section>
</template>
