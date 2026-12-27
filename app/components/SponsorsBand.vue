<script setup lang="ts">
/**
 * Sponsors y colaboradores de la portada: tres columnas de valores y una
 * rejilla de marcas/equipos, con huecos de patrocinio y una celda final para
 * proponer una colaboración. El contenido vive en los diccionarios.
 */
const { t, dictionary } = useI18n()

const values = computed(() => dictionary.value.sections.sponsors.values)
const collaborators = computed(() => dictionary.value.sections.sponsors.collaborators)
const sponsors = computed(() => dictionary.value.sections.sponsors.sponsors)
const sponsorSlots = computed(() => dictionary.value.sections.sponsors.sponsorSlots)

/** Si ya hay sponsors cerrados se muestran; si no, los huecos disponibles. */
const sponsorItems = computed(() => (sponsors.value.length ? sponsors.value : sponsorSlots.value))
const hasSponsors = computed(() => sponsors.value.length > 0)
</script>

<template>
  <section
    id="collaborators"
    data-testid="home-collaborators"
    data-header-tone="dark"
    aria-labelledby="collaborators-title"
    class="on-ink section border-t border-line"
  >
    <div class="page-shell">
      <div
        class="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 border-b border-line pb-7"
      >
        <div class="min-w-0">
          <p class="kicker">
            <span class="kicker-mark">//</span>{{ t('sections.sponsors.kicker') }}
          </p>
          <h2 id="collaborators-title" class="display display-lg reveal mt-5 max-w-3xl">
            {{ t('sections.sponsors.title') }}
          </h2>
        </div>
        <div class="flex max-w-sm flex-col items-start gap-4 sm:items-end">
          <p class="meta sm:text-right">{{ t('sections.sponsors.meta') }}</p>
          <NuxtLink to="/contact" class="btn group" data-testid="home-collaborators-cta">
            <span class="roll">
              <span :data-text="t('sections.sponsors.cta')">{{ t('sections.sponsors.cta') }}</span>
            </span>
            <span class="btn-dot" aria-hidden="true">
              <AppIcon name="arrow-up-right" size="size-4" />
            </span>
          </NuxtLink>
        </div>
      </div>

      <!-- Tres columnas de valores, como la página de sponsors de Vue. -->
      <ul class="sponsor-values mt-[clamp(2.5rem,5vw,4.5rem)]">
        <li v-for="value in values" :key="value.title" class="reveal">
          <h3 class="sponsor-value-title">{{ value.title }}</h3>
          <p class="sponsor-value-body">{{ value.body }}</p>
        </li>
      </ul>

      <div class="mt-[clamp(3.5rem,7vw,7rem)]">
        <div class="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h3 class="display display-sm">{{ t('sections.sponsors.gridTitle') }}</h3>
          <p class="meta !text-[0.68rem]">{{ t('sections.sponsors.gridMeta') }}</p>
        </div>

        <ul class="sponsor-grid mt-5 grid grid-cols-2 sm:grid-cols-3">
          <li
            v-for="(sponsor, index) in sponsorItems"
            :key="`${hasSponsors ? 'sponsor' : 'slot'}-${sponsor.name}`"
            class="sponsor-tile reveal"
            :class="hasSponsors ? '' : 'sponsor-tile--open'"
            :style="{ '--i': index % 3 }"
          >
            <span class="sponsor-tile-tag">
              {{ hasSponsors ? t('sections.sponsors.sponsorTag') : t('sections.sponsors.openSlotTag') }}
            </span>
            <span class="sponsor-tile-name">{{ sponsor.name }}</span>
            <span class="sponsor-tile-role">{{ sponsor.role }}</span>
          </li>

          <li
            v-for="(person, index) in collaborators"
            :key="`person-${person.name}`"
            class="sponsor-tile reveal"
            :style="{ '--i': (index + sponsorItems.length) % 3 }"
          >
            <span class="sponsor-tile-tag">{{ t('sections.sponsors.collaboratorTag') }}</span>
            <span class="sponsor-tile-name">{{ person.name }}</span>
            <span class="sponsor-tile-role">{{ person.role }}</span>
          </li>

          <li class="sponsor-tile sponsor-tile--cta reveal">
            <NuxtLink
              to="/contact"
              data-testid="home-sponsor-cta"
              class="flex h-full w-full flex-col items-center justify-center gap-2 p-5 text-center focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
            >
              <span class="sponsor-tile-tag !text-signal">{{ t('sections.sponsors.ctaTag') }}</span>
              <span class="sponsor-tile-name">{{ t('sections.sponsors.becomeSponsor') }}</span>
              <span class="sponsor-tile-role inline-flex items-center gap-2">
                {{ t('sections.sponsors.becomeSponsorHint') }}
                <AppIcon
                  name="arrow-up-right"
                  size="size-4"
                  class="transition-transform duration-500 group-hover:rotate-45"
                />
              </span>
            </NuxtLink>
          </li>
        </ul>

        <p class="mt-5 max-w-2xl text-[0.88rem] leading-relaxed text-mute">
          {{ t('sections.sponsors.sponsorNote') }}
        </p>
      </div>
    </div>
  </section>
</template>
