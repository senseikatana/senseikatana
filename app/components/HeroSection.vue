<script setup lang="ts">
/** Hero de la portada: presentación sobre la ilustración de fondo. Las cifras
 *  viven en el manifiesto, donde se animan al entrar en pantalla. */
import { BASED_IN_VALUE } from '~/data/contact'

const { profile } = useSiteData()
const { t, locale, localePath } = useI18n()
</script>

<template>
  <section
    id="top"
    data-page-hero
    data-header-tone="light"
    aria-labelledby="hero-title"
    class="relative isolate flex min-h-[clamp(32rem,78svh,52rem)] items-center overflow-hidden bg-paper"
  >
    <div aria-hidden="true" class="hero-cover" />

    <div class="shell relative pt-[clamp(2rem,5vw,4.5rem)] pb-[clamp(3.5rem,7vw,6rem)]">
      <div class="rise flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p class="meta flex items-center gap-2 !text-ink-2">
          <span aria-hidden="true" class="size-2 rounded-full bg-signal" />
          {{ profile.availability }}
        </p>
        <p class="meta">@senseikatana · {{ BASED_IN_VALUE }}</p>
      </div>

      <div class="mt-10 grid gap-y-10 sm:mt-12">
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
      </div>
    </div>
  </section>
</template>
