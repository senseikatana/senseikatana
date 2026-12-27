<script setup lang="ts">
/**
 * Banda de marcas: las marcas y herramientas con las que trabajo.
 *
 * Antes era una lista de huecos de patrocinio; no hay sponsors oficiales, así
 * que la banda muestra directamente las marcas y herramientas con las que hay
 * relación real, con sus logotipos.
 *
 * El contenido vive en los diccionarios (`sections.trusted`).
 */
const { t, dictionary, locale, localePath } = useI18n()

const brands = computed(() => dictionary.value.sections.trusted.brands)
</script>

<template>
  <section
    id="trusted"
    data-testid="home-trusted"
    data-header-tone="dark"
    aria-labelledby="trusted-title"
    class="on-ink section border-t border-line"
  >
    <div class="page-shell">
      <div class="max-w-3xl">
        <p class="kicker">
          <span class="kicker-mark">//</span>{{ t('sections.trusted.kicker') }}
        </p>
        <h2 id="trusted-title" class="display display-lg reveal mt-5">
          {{ t('sections.trusted.title') }}
          <span class="text-signal">{{ t('sections.trusted.titleAccent') }}</span>
        </h2>
        <p class="lead mt-6">{{ t('sections.trusted.lead') }}</p>
      </div>

      <!-- Rejilla de marcas, con los logotipos dentro de celdas delimitadas. -->
      <ul class="brand-grid mt-[clamp(2.5rem,5vw,4rem)]">
        <li v-for="brand in brands" :key="brand.name" class="brand-cell reveal">
          <a
            v-if="brand.url"
            :href="brand.url"
            target="_blank"
            rel="noopener noreferrer"
            class="brand-cell-link"
          >
            <img
              v-if="brand.logo"
              :src="brand.logo"
              :alt="brand.name"
              class="brand-cell-logo"
              loading="lazy"
              decoding="async"
            >
            <span v-else class="brand-cell-wordmark">{{ brand.name }}</span>
            <span class="brand-cell-role">{{ brand.role }}</span>
          </a>
          <span v-else class="brand-cell-link">
            <img
              v-if="brand.logo"
              :src="brand.logo"
              :alt="brand.name"
              class="brand-cell-logo"
              loading="lazy"
              decoding="async"
            >
            <span v-else class="brand-cell-wordmark">{{ brand.name }}</span>
            <span class="brand-cell-role">{{ brand.role }}</span>
          </span>
        </li>

        <li class="brand-cell brand-cell--cta reveal">
          <NuxtLink
            :to="localePath(locale, '/contact')"
            data-testid="home-trusted-cta"
            class="brand-cell-link group"
          >
            <span class="brand-cell-wordmark">{{ t('sections.trusted.ctaTitle') }}</span>
            <span class="brand-cell-role inline-flex items-center gap-2">
              {{ t('sections.trusted.ctaHint') }}
              <AppIcon
                name="arrow-up-right"
                size="size-4"
                class="transition-transform duration-500 group-hover:rotate-45"
              />
            </span>
          </NuxtLink>
        </li>
      </ul>

      <p class="mt-8 max-w-2xl text-[0.88rem] leading-relaxed text-mute">
        {{ t('sections.trusted.note') }}
      </p>
    </div>
  </section>
</template>
