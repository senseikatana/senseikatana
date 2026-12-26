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

      <article class="mt-8 max-w-3xl">
        <header data-page-hero class="pb-10 sm:pb-14">
          <p class="meta flex flex-wrap items-center gap-3 !text-[0.7rem]">
            <time :datetime="post.date ?? ''">{{ formatPostDate(post.date, locale) }}</time>
            <span aria-hidden="true">·</span>
            <span>{{ post.readingTime }}</span>
          </p>
          <h1 data-testid="blog-post-title" class="display display-lg reveal mt-5">
            {{ post.title }}
          </h1>
          <p class="lead mt-6">{{ post.description }}</p>
          <ul v-if="post.tags?.length" class="mt-6 flex flex-wrap gap-1.5">
            <li v-for="tag in post.tags ?? []" :key="tag" class="chip chip-sm chip-code">
              {{ tag }}
            </li>
          </ul>
        </header>

        <figure
          v-if="post.cover"
          class="media overflow-hidden rounded-[var(--radius)] border border-line"
          :data-testid="'blog-post-cover'"
        >
          <img
            :src="post.cover"
            :alt="post.coverAlt || ''"
            class="aspect-video w-full object-cover"
          />
        </figure>
      </article>
    </div>

    <article data-testid="blog-post" class="page-shell max-w-3xl pt-10 pb-20 sm:pt-12">
      <ContentRenderer :value="post" class="post-body" />
    </article>
  </div>
</template>
