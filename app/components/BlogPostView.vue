<script setup lang="ts">
/**
 * Vista de una entrada del journal (`/blog/:slug` y sus versiones traducidas).
 */
const route = useRoute()
const { t, locale, localePath } = useI18n()

const slug = computed(() => String(route.params.slug ?? ''))

const { data: post } = await useAsyncData(
  `post-${route.path}-${locale.value}`,
  () => fetchBlogPost(locale.value, slug.value),
)

if (!post.value) {
  throw createError({ statusCode: 404, statusMessage: 'Post not found', fatal: true })
}

/**
 * Imagen Open Graph del artículo: la versión raster 1200×630 generada en
 * `/img/blog/og/<slug>.png`, porque los crawlers no aceptan los covers SVG.
 */
const postOgImage = computed(() => `/img/blog/og/${slug.value}.png`)

useSeo({
  title: computed(() => `${post.value?.title ?? ''} — Sergio Jurado`),
  description: computed(() => post.value?.description ?? ''),
  path: route.path,
  type: 'article',
  image: postOgImage,
})
</script>

<template>
  <div v-if="post" class="focus:outline-hidden">
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <!-- Cabecera del artículo: portada de fondo, overlay oscuro y contenido
         encima (z-index). El texto usa los tokens claros de `.on-ink`. -->
    <header
      data-page-hero
      data-header-tone="dark"
      class="blog-hero on-ink relative isolate flex overflow-hidden"
    >
      <img
        v-if="post.cover"
        :src="post.cover"
        :alt="post.coverAlt || ''"
        data-testid="blog-post-cover"
        fetchpriority="high"
        decoding="async"
        class="absolute inset-0 h-full w-full object-cover">
      <div class="blog-hero-overlay absolute inset-0" aria-hidden="true" />

      <div class="page-shell relative z-10 flex w-full flex-col pt-6 sm:pt-10">
        <NuxtLink
          :to="localePath(locale, '/blog')"
          data-testid="blog-post-back"
          class="meta inline-flex items-center gap-2 transition-colors hover:text-white"
        >
          <AppIcon name="arrow-left" size="size-3.5" />
          {{ t('pages.blog.back') }}
        </NuxtLink>

        <div
          class="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center py-14 text-center sm:py-16"
        >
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
              <NuxtLink :to="blogTagPath(tag, locale)" class="chip chip-sm chip-code">
                {{ tag }}
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </header>

    <article data-testid="blog-post" class="page-shell max-w-4xl pt-10 pb-20 sm:pt-12">
      <ContentRenderer :value="post" class="post-body" />
    </article>
  </div>
</template>
