<script setup lang="ts">
/** Entrada del diario en la portada, con el ritmo editorial de Lucenta. */
const props = defineProps<{
  post: {
    path: string
    title: string
    date?: string
    readingTime?: string
    description?: string
    tags?: string[]
    cover?: string
    coverAlt?: string
    pinned?: boolean
  }
  index: number
  /**
   * Distintivo de "fijada". Si no se pasa, manda el `pinned` del propio
   * artículo (ver `isPinnedPost`: también se fija la entrada más reciente).
   */
  pinned?: boolean
}>()

const { t, locale } = useI18n()

const slug = computed(() => props.post.path.split('/').filter(Boolean).pop() ?? '')
const category = computed(() => props.post.tags?.[0] ?? '')
const published = computed(() => formatPostDate(props.post.date, locale.value))
const isPinned = computed(() => props.pinned ?? props.post.pinned)
</script>

<template>
  <article class="entry reveal group" :style="{ '--i': index % 3 }">
    <NuxtLink
      :to="post.path"
      :aria-label="t('common.ariaReadPost', { title: post.title })"
      :data-testid="`home-journal-${slug}`"
      class="entry-link block focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
    >
      <div v-if="post.cover" class="media entry-media relative overflow-hidden">
        <img
          :src="post.cover"
          :alt="post.coverAlt || ''"
          loading="lazy"
          decoding="async"
          class="zoom-img size-full object-cover">
      </div>
      <div class="pt-5">
        <div class="flex items-center justify-between gap-3">
          <p class="meta flex items-center gap-3">
            <span v-if="category" class="!text-ink">{{ category }}</span>
            <span v-if="category" aria-hidden="true">·</span>
            <time v-if="post.date" :datetime="post.date">{{ published }}</time>
          </p>
          <span v-if="isPinned" class="chip chip-sm chip-craft">
            <span aria-hidden="true" class="mr-2 size-1.5 rounded-full bg-signal" />
            {{ t('common.pinned') }}
          </span>
        </div>
        <h3 class="entry-title mt-3">
          <span class="link">{{ post.title }}</span>
        </h3>
        <p class="mt-3 line-clamp-3 text-mute">{{ post.description }}</p>
      </div>
    </NuxtLink>
  </article>
</template>
