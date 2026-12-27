<script setup lang="ts">
/** Tarjeta compacta de proyecto para el grid bento de la portada. */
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
}>()

const { t } = useI18n()

const slug = computed(() => props.work.path.split('/').filter(Boolean).pop() ?? '')
const order = computed(() => String(props.index + 1).padStart(2, '0'))
const meta = computed(() => [props.work.year, props.work.client].filter(Boolean).join(' · '))
const variant = computed(() => String(props.index % 4))
</script>

<template>
  <article
    :data-testid="`work-bento-${slug}`"
    class="reveal group flex flex-col"
    :style="{ '--i': index % 3 }"
  >
    <NuxtLink
      :to="work.path"
      :aria-label="t('common.ariaViewProject', { title: work.title })"
      :data-testid="`work-bento-${slug}-link`"
      class="focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
    >
      <div class="media relative block aspect-[16/10] overflow-hidden rounded-[var(--radius)]">
        <div
          class="work-cover zoom-img"
          :data-variant="variant"
          :class="{ 'work-cover--img': !!work.cover }"
        >
          <template v-if="work.cover">
            <img
              :src="work.cover"
              :alt="work.coverAlt || work.title"
              loading="lazy"
              decoding="async"
              class="work-cover-img"
            />
            <div aria-hidden="true" class="work-cover-shade" />
          </template>
          <div v-else aria-hidden="true" class="work-cover-grid" />
          <div class="work-cover-head">
            <span class="work-cover-index">{{ order }}</span>
          </div>
          <div class="relative z-[1] flex items-end justify-between gap-4">
            <div>
              <p class="work-cover-title">{{ work.title }}</p>
              <p class="work-cover-tags">{{ (work.tags ?? []).slice(0, 3).join(' · ') }}</p>
            </div>
            <span aria-hidden="true" class="work-cover-arrow arrow-circle !size-10 shrink-0">
              <AppIcon name="arrow-up-right" size="size-4" />
            </span>
          </div>
        </div>
      </div>

      <div class="mt-4">
        <p v-if="meta" class="meta">{{ meta }}</p>
        <p class="mt-2 line-clamp-2 max-w-[46ch] text-[0.93rem] leading-relaxed text-mute">
          {{ work.summary }}
        </p>
      </div>
    </NuxtLink>
  </article>
</template>
