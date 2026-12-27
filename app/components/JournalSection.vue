<script setup lang="ts">
/** Últimas entradas del diario en la portada, al estilo Lucenta. */
const props = defineProps<{
  posts: Array<{
    path: string
    title: string
    date?: string
    readingTime?: string
    description?: string
    tags?: string[]
    cover?: string
    coverAlt?: string
    pinned?: boolean
  }>
}>()

const { t, locale, localePath } = useI18n()

// La entrada más reciente queda fijada sola; las fijadas a mano en el
// frontmatter conservan su distintivo.
const latestDate = computed(() => latestPostDate(props.posts))
</script>

<template>
  <section v-if="posts.length" aria-labelledby="journal-title" class="section pt-0">
    <div class="shell">
      <div class="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <p class="kicker">
            <span class="kicker-mark">//</span>{{ t('sections.journal.kicker') }}
          </p>
          <h2 id="journal-title" class="display display-lg reveal mt-5 max-w-3xl">
            {{ t('sections.journal.title') }}
          </h2>
        </div>
        <NuxtLink
          :to="localePath(locale, '/blog')"
          data-testid="home-journal-all"
          class="btn btn-ghost reveal"
        >
          <span class="roll">
            <span :data-text="t('sections.journal.all')">{{ t('sections.journal.all') }}</span>
          </span>
          <span class="btn-dot" aria-hidden="true">
            <AppIcon name="arrow-right" size="size-4" />
          </span>
        </NuxtLink>
      </div>

      <div
        class="mt-[clamp(2.5rem,5vw,4.5rem)] grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
      >
        <JournalEntry
          v-for="(post, index) in posts.slice(0, 3)"
          :key="post.path"
          :post="post"
          :index="index"
          :pinned="isPinnedPost(post, latestDate)"
        />
      </div>
    </div>
  </section>
</template>
