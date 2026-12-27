<script setup lang="ts">
const route = useRoute()
const { t, locale } = useI18n()

const slug = computed(() => route.path.split('/').filter(Boolean).pop() ?? '')

const { data: post } = await useAsyncData(`post-${route.path}-${locale.value}`, () =>
  fetchBlogPost(locale.value, slug.value),
)

if (!post.value) {
  throw createError({ statusCode: 404, statusMessage: 'Post not found', fatal: true })
}

useHead({
  title: computed(() => `${post.value?.title ?? ''} — Sergio Jurado`),
  meta: [{ name: 'description', content: computed(() => post.value?.description ?? '') }],
  link: [{ rel: 'canonical', href: `https://senseikatana.com${route.path}` }],
})
</script>

<template>
  <div v-if="post" class="focus:outline-hidden">
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <div class="page-shell pt-6 sm:pt-10">
      <NuxtLink
        to="/blog"
        data-testid="blog-post-back"
        class="meta inline-flex items-center gap-2 transition-colors hover:text-signal"
      >
        <AppIcon name="arrow-left" size="size-3.5" />
        {{ t('pages.blog.back') }}
      </NuxtLink>

      <header data-page-hero class="mx-auto mt-8 max-w-4xl pb-10 text-center sm:pb-14">
        <p class="meta flex flex-wrap items-center justify-center gap-3 !text-[0.86rem]">
          <time :datetime="post.date ?? ''">{{ formatPostDate(post.date, locale) }}</time>
          <span aria-hidden="true">·</span>
          <span>{{ post.readingTime }}</span>
        </p>
        <h1 data-testid="blog-post-title" class="display display-lg reveal mt-5">
          {{ post.title }}
        </h1>
        <p class="lead mx-auto mt-6 max-w-2xl">{{ post.description }}</p>
        <ul v-if="post.tags?.length" class="mt-6 flex flex-wrap justify-center gap-1.5">
          <li v-for="tag in post.tags ?? []" :key="tag">
            <NuxtLink
              :to="blogTagPath(tag)"
              class="chip chip-sm chip-code transition-colors hover:border-signal hover:text-ink"
            >
              {{ tag }}
            </NuxtLink>
          </li>
        </ul>
      </header>

      <figure
        v-if="post.cover"
        class="media w-full overflow-hidden rounded-[var(--radius)] border border-line"
        :data-testid="'blog-post-cover'"
      >
        <img
          :src="post.cover"
          :alt="post.coverAlt || ''"
          class="aspect-video w-full object-cover"
        />
      </figure>
    </div>

    <article data-testid="blog-post" class="page-shell max-w-4xl pt-10 pb-20 sm:pt-12">
      <ContentRenderer :value="post" class="post-body" />
    </article>
  </div>
</template>
