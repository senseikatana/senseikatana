<script setup lang="ts">
/** Panel "about" de la portada: retrato, manifiesto y datos clave. */
const { manifesto, facts, profile } = useSiteData()
const { t } = useI18n()

/**
 * En la página "about" este panel es el hero: la navegación se encoge
 * mientras siga en pantalla.
 */
const props = withDefaults(defineProps<{ hero?: boolean }>(), { hero: false })

const manifestoWords = computed(() =>
  (manifesto.value[0] ?? '')
    .split(/\s+/)
    .filter(Boolean),
)
</script>

<template>
  <section
    id="about"
    data-header-tone="light"
    aria-labelledby="about-title"
    class="section border-t border-line"
    :data-page-hero="props.hero ? '' : undefined"
  >
    <div class="page-shell">
      <div class="grid gap-10 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-16">
        <div class="reveal-img relative">
          <div class="lg:sticky lg:top-28">
            <figure
              class="media group relative aspect-[4/5] overflow-hidden rounded-[var(--radius)] border border-line bg-paper-2"
            >
              <div aria-hidden="true" class="hero-grid absolute inset-0"></div>
              <picture
                class="relative z-10 flex h-full w-full items-center justify-center p-8 sm:p-12"
              >
                <source type="image/avif" srcset="/img/portrait-circle-720.avif" />
                <source type="image/webp" srcset="/img/portrait-circle-720.webp" />
                <img
                  src="/img/portrait-circle.png"
                  :alt="t('ui.portraitAlt')"
                  width="720"
                  height="720"
                  loading="lazy"
                  decoding="async"
                  class="h-full w-full object-contain transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
                />
              </picture>
              <figcaption
                class="meta absolute inset-x-5 bottom-5 z-20 flex items-center justify-between gap-3 !text-[0.7rem]"
              >
                <span>// {{ profile.name }}</span>
                <span class="text-signal">Cambrils</span>
              </figcaption>
            </figure>
          </div>
        </div>

        <div class="min-w-0">
          <p class="kicker"><span class="kicker-mark">//</span>{{ t('ui.about') }}</p>
          <h2 id="about-title" class="display display-lg reveal mt-5 max-w-3xl">
            {{ t('ui.aboutHeading') }}
          </h2>
          <p class="meta mt-5 text-signal">(SK:) · {{ t('ui.aboutTagline') }}</p>

          <p
            class="display manifesto mt-10 max-w-[34ch]"
            data-words
            :style="{ '--n': manifestoWords.length }"
          >
            <span v-for="(word, index) in manifestoWords" :key="index" :style="{ '--w': index }">
              {{ word }}{{ ' ' }}
            </span>
          </p>
          <div class="mt-6 grid gap-4 text-[1rem] leading-relaxed text-mute sm:grid-cols-2">
            <p v-for="paragraph in manifesto.slice(1)" :key="paragraph">{{ paragraph }}</p>
            <p>{{ t('ui.offTheClock') }}</p>
          </div>

          <dl
            class="mt-10 grid gap-px overflow-hidden rounded-[var(--radius)] border border-line bg-line sm:grid-cols-2"
          >
            <div
              v-for="fact in facts"
              :key="fact.label"
              class="bg-paper px-5 py-4"
            >
              <dt class="meta text-signal">{{ fact.label }}</dt>
              <dd class="mt-2 text-[0.9rem] leading-relaxed text-ink-2">
                {{ fact.value }}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  </section>
</template>
