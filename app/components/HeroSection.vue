<script setup lang="ts">
/** Hero de la portada: presentación y retrato. Las cifras viven en el
 *  manifiesto, donde se animan al entrar en pantalla. */
const { profile } = useSiteData()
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
          <span aria-hidden="true" class="size-2 rounded-full bg-signal" />
          {{ profile.availability }}
        </p>
        <p class="meta">@senseikatana · {{ t('profile.locationShort') }}</p>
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
          class="hero-visual relative hidden w-full self-start md:mx-0 md:block md:max-w-none md:justify-self-end"
          :style="visualStyle"
        >
          <figure
            class="media group relative aspect-[4/5] overflow-hidden rounded-[var(--radius)] border border-line bg-paper-2"
          >
            <div aria-hidden="true" class="hero-grid absolute inset-0" />
            <picture
              class="relative z-10 flex h-full w-full items-center justify-center p-4 sm:p-6"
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
              <span class="text-signal">{{ t('profile.city') }}</span>
            </figcaption>
          </figure>
        </div>
      </div>

      <!-- Cinta de logos de redes sociales: gris → color al pasar el ratón. -->
      <div
        class="social-logos-band mt-[clamp(2.5rem,5vw,4rem)] border-t border-line pt-[clamp(1.25rem,2.5vw,2rem)]"
      >
        <p class="meta !text-[0.66rem] uppercase tracking-[0.14em] text-mute">
          {{ t('ui.findMe') }}
        </p>
        <SocialLogosBand />
      </div>
    </div>
  </section>
</template>
