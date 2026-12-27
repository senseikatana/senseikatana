<script setup lang="ts">
/**
 * Manifiesto de la portada al estilo Lucenta: una frase grande que aparece
 * palabra a palabra al hacer scroll y una rejilla de cifras con contador.
 */
const { manifesto, stats } = useSiteData()
const { t, locale, localePath } = useI18n()

const words = computed(() => (manifesto.value[0] ?? '').split(/\s+/).filter(Boolean))
const aboutPath = computed(() => localePath(locale.value, '/about'))

/** Separa el número inicial del sufijo para animar solo la cifra. */
function splitStat(value: string) {
  const match = /^(\d+)(.*)$/.exec(value.trim())
  if (!match) return { number: '', suffix: value }
  return { number: match[1] ?? '', suffix: match[2] ?? '' }
}

const statItems = computed(() =>
  stats.value.map((stat) => ({ label: stat.label, ...splitStat(stat.value) })),
)
</script>

<template>
  <section :aria-label="t('ui.about')" class="section">
    <div class="shell">
      <p class="display manifesto max-w-[30ch]" data-words :style="{ '--n': words.length }">
        <span v-for="(word, index) in words" :key="index" :style="{ '--w': index }">
          {{ word }}{{ ' ' }}
        </span>
      </p>
      <NuxtLink :to="aboutPath" data-testid="home-about-cta" class="btn reveal mt-12">
        <span class="roll">
          <span :data-text="t('sections.about.cta')">{{ t('sections.about.cta') }}</span>
        </span>
        <span class="btn-dot" aria-hidden="true">
          <AppIcon name="arrow-up-right" size="size-4" />
        </span>
      </NuxtLink>
    </div>

    <dl class="shell mt-[clamp(4rem,8vw,8rem)] grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
      <div v-for="stat in statItems" :key="stat.label" class="reveal flex flex-col">
        <dt class="meta">{{ stat.label }}</dt>
        <dd class="display display-lg mt-auto pt-4">
          <span v-if="stat.number" :data-count="stat.number">{{ stat.number }}</span>
          <template v-if="stat.number">{{ stat.suffix }}</template>
          <template v-else>{{ stat.suffix }}</template>
        </dd>
      </div>
    </dl>
  </section>
</template>
