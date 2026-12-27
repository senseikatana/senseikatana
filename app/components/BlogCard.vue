<script setup lang="ts">
/** Tarjeta de entrada del journal. La primera entrada va destacada a todo el ancho. */
const props = withDefaults(
  defineProps<{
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
    featured?: boolean
    /**
     * Distintivo de "fijada". Si no se pasa, manda el `pinned` del propio
     * artículo (ver `isPinnedPost`: también se fija la entrada más reciente).
     */
    pinned?: boolean
  }>(),
  { featured: false },
)

const { t, locale } = useI18n()

const slug = computed(() => props.post.path.split('/').filter(Boolean).pop() ?? '')
const number = computed(() => String(props.index + 1).padStart(2, '0'))
const published = computed(() => formatPostDate(props.post.date, locale.value))
const isPinned = computed(() => props.pinned ?? props.post.pinned)
</script>

<template>
  <article
    class="group reveal relative flex h-full flex-col overflow-hidden rounded-[var(--radius)] border border-line bg-paper-2/45 transition-colors hover:border-line-strong"
    :class="featured ? 'lg:grid lg:grid-cols-[1.4fr_1fr]' : ''"
    :style="{ '--i': index % 3 }"
  >
    <div
      v-if="post.cover"
      class="media relative overflow-hidden bg-ink"
      :class="
        featured
          ? 'aspect-[16/10] border-b border-line sm:aspect-[2/1] lg:aspect-auto lg:h-full lg:min-h-[24rem] lg:border-b-0 lg:border-r'
          : 'aspect-[16/9] border-b border-line'
      "
    >
      <img
        :src="post.cover"
        :alt="post.coverAlt || ''"
        loading="lazy"
        decoding="async"
        class="zoom-img absolute inset-0 size-full object-cover">
    </div>

    <div
      class="flex flex-1 flex-col"
      :class="featured ? 'p-6 sm:p-8 lg:justify-center lg:p-10 xl:p-12' : 'p-5 sm:p-6'"
    >
      <div class="meta flex items-center justify-between gap-3">
        <span>{{ published }}</span>
        <span v-if="isPinned" class="chip chip-sm chip-craft">
          <span aria-hidden="true" class="mr-2 size-1.5 rounded-full bg-signal" />
          {{ t('common.pinned') }}
        </span>
        <span v-else-if="!featured">{{ number }}</span>
      </div>

      <h2
        class="display mt-4 text-ink transition-colors group-hover:text-signal"
        :class="featured ? 'display-lg !text-[clamp(1.9rem,1rem+3.5vw,4rem)]' : 'display-sm'"
      >
        <NuxtLink
          :to="post.path"
          :data-testid="`blog-card-${slug}-title`"
          class="focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
          >{{ post.title }}</NuxtLink
        >
      </h2>

      <p
        class="mt-4 flex-1 text-[0.95rem] leading-relaxed text-mute"
        :class="featured ? 'max-w-xl sm:text-[1.05rem]' : 'line-clamp-2'"
      >
        {{ post.description }}
      </p>

      <ul v-if="post.tags?.length" class="mt-5 flex flex-wrap gap-1.5">
        <li v-for="tag in post.tags" :key="tag" class="relative z-20">
          <NuxtLink
            :to="blogTagPath(tag, locale)"
            class="chip chip-sm chip-code"
            >{{ tag }}</NuxtLink
          >
        </li>
      </ul>

      <div class="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
        <span class="meta !text-[0.7rem]">{{ post.readingTime }}</span>
        <span
          class="inline-flex items-center gap-2 text-[0.85rem] font-semibold text-ink transition-colors group-hover:text-signal"
        >
          <span class="link">{{ t('common.readPost') }}</span>
          <AppIcon
            name="arrow-right"
            size="size-3.5"
            class="transition-transform duration-500 group-hover:translate-x-1"
          />
        </span>
      </div>
    </div>

    <NuxtLink
      :to="post.path"
      :data-testid="`blog-card-${slug}`"
      :aria-label="t('common.ariaReadPost', { title: post.title })"
      class="absolute inset-0 z-10 rounded-[var(--radius)] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
    />
  </article>
</template>
