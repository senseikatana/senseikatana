<script setup lang="ts">
/**
 * Hero de la portada: presentación sobre la ilustración de fondo. Las cifras
 * viven en el manifiesto, donde se animan al entrar en pantalla.
 *
 * El lead es el tagline: dos frases que explican a qué se dedica. Sale del
 * diccionario (`ui.heroTagline`), así que se edita desde el JSON del idioma.
 */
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
      <div class="rise grid gap-y-10 sm:mt-0">
        <div class="rise min-w-0">
          <h1 id="hero-title" class="display hero-title">
            <span class="block">
              {{ t('ui.hello') }}
              <span class="text-signal">{{ profile.name }}.</span>
            </span>
          </h1>

          <p class="hero-lead mt-6 max-w-[46ch]">{{ t('ui.heroTagline') }}</p>

          <div class="mt-8 flex flex-wrap items-center gap-3">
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
