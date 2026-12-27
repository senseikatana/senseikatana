<script setup lang="ts">
/**
 * Bloque de prueba al estilo Lucenta: cinta con las herramientas del stack
 * y una declaración de principios firmada por su autor.
 */
const { t } = useI18n()
const { techChips, manifesto, profile } = useSiteData()

const quote = computed(() => manifesto.value[3] ?? manifesto.value[0] ?? '')
</script>

<template>
  <section aria-labelledby="proof-title" class="section">
    <div class="shell">
      <p class="kicker"><span class="kicker-mark">//</span>{{ t('sections.proof.kicker') }}</p>
      <h2 id="proof-title" class="display display-md reveal mt-5 max-w-3xl">
        {{ t('sections.proof.title') }}
      </h2>
    </div>

    <div aria-hidden="true" class="marquee mt-10" data-marquee>
      <div class="marquee-track" data-marquee-track>
        <div
          v-for="copy in 2"
          :key="copy"
          class="flex shrink-0 items-center"
          :class="copy === 2 ? 'motion-reduce:hidden' : undefined"
        >
          <span v-for="chip in techChips" :key="`${copy}-${chip}`" class="marquee-item">
            <span class="display display-sm">{{ chip }}</span>
            <span class="size-2 shrink-0 rounded-full bg-signal"></span>
          </span>
        </div>
      </div>
    </div>

    <figure class="shell mt-[clamp(4rem,8vw,8rem)] grid gap-4 lg:grid-cols-12 lg:gap-10">
      <span aria-hidden="true" class="quote-mark reveal lg:col-span-2">“</span>
      <div class="lg:col-span-10">
        <blockquote class="quote reveal">
          <p>{{ quote }}</p>
        </blockquote>
        <figcaption class="reveal mt-10 flex items-center gap-4">
          <span class="h-px w-12 bg-ink"></span>
          <span>
            <span class="block font-semibold">{{ profile.name }}</span>
            <span class="block text-mute">{{ profile.role }}</span>
          </span>
        </figcaption>
      </div>
    </figure>
  </section>
</template>
