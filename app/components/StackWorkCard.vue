<script setup lang="ts">
/** Tarjeta apilada de proyecto destacado en la portada, al estilo Lucenta. */
const props = defineProps<{
  work: {
    path: string
    title: string
    summary?: string
    year?: string
    client?: string
    tags?: string[]
    cover?: string
    coverAlt?: string
  }
  index: number
  total: number
}>()

const { t } = useI18n()

const slug = computed(() => props.work.path.split('/').filter(Boolean).pop() ?? '')
const order = computed(() => String(props.index + 1).padStart(2, '0'))
const totalLabel = computed(() => String(props.total).padStart(2, '0'))
const meta = computed(() => [props.work.client, props.work.year].filter(Boolean).join(' · '))
const variant = computed(() => String(props.index % 4))
</script>

<template>
  <article
    :data-testid="`work-stack-${slug}`"
    class="stack-card reveal"
    :style="{ '--i': index % 3 }"
  >
    <NuxtLink
      :to="work.path"
      :aria-label="t('common.ariaViewProject', { title: work.title })"
      :data-testid="`work-stack-${slug}-link`"
      class="stack-inner group focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
    >
      <div aria-hidden="true" class="media absolute inset-0 rounded-[inherit]">
        <img
          v-if="work.cover"
          :src="work.cover"
          :alt="work.coverAlt || work.title"
          loading="lazy"
          decoding="async"
          class="zoom-img h-full w-full object-cover"
        />
        <div v-else class="work-cover" :data-variant="variant">
          <div class="work-cover-grid" />
        </div>
      </div>

      <div class="stack-overlay">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="flex flex-col items-start gap-3">
            <span class="chip chip-sm chip-solid">{{ t('common.featured') }}</span>
            <p class="stack-index" aria-hidden="true">
              {{ order }}<span>/{{ totalLabel }}</span>
            </p>
          </div>
          <ul class="flex flex-wrap justify-end gap-1.5">
            <li
              v-for="tag in (work.tags ?? []).slice(0, 3)"
              :key="tag"
              class="chip chip-sm chip-solid"
            >
              {{ tag }}
            </li>
          </ul>
        </div>

        <div class="flex items-end justify-between gap-6">
          <div class="min-w-0">
            <p
              class="subhead line-clamp-2 max-w-[58ch] text-[clamp(1.1rem,0.9rem+0.9vw,1.75rem)] text-white"
            >
              {{ work.summary }}
            </p>
            <h3 class="display display-xl mt-2">{{ work.title }}</h3>
          </div>
          <div class="hidden shrink-0 flex-col items-end gap-4 sm:flex">
            <span v-if="meta" class="meta !text-white/80">{{ meta }}</span>
            <span aria-hidden="true" class="arrow-circle stack-arrow">
              <AppIcon name="arrow-up-right" size="size-5" />
            </span>
          </div>
        </div>
      </div>
    </NuxtLink>
  </article>
</template>
