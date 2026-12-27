<script setup lang="ts">
/**
 * Vista del listado por categoría (`/blog/tag/:tag` y sus versiones traducidas).
 */
const route = useRoute()
const { t, locale, localePath } = useI18n()

const tagSlug = computed(() => String(route.params.tag ?? ''))

const { data: posts } = await useAsyncData(
  `blog-tag-${locale.value}-${tagSlug.value}`,
  () => fetchBlogPostsByTag(locale.value, tagSlug.value),
  { watch: [locale, tagSlug] },
)

if (!posts.value?.length) {
  throw createError({ statusCode: 404, statusMessage: t('common.notFoundTag'), fatal: true })
}

const tagLabel = computed(() => {
  for (const post of posts.value ?? []) {
    const match = (post.tags ?? []).find((tag) => blogTagSlug(tag) === tagSlug.value)
    if (match) return match
  }
  return tagSlug.value
})

useSeo({
  title: computed(() => t('pages.blogTag.seoTitle', { tag: tagLabel.value })),
  description: computed(() => t('pages.blogTag.seoDescription', { tag: tagLabel.value })),
  path: route.path,
})

/**
 * Listado por categoría: igual que el journal, la primera entrada va destacada
 * y el resto se reparte en dos columnas.
 */
const featured = computed(() => posts.value?.[0])
const rest = computed(() => posts.value?.slice(1) ?? [])

// La más reciente del listado queda fijada sola; las fijadas a mano en el
// frontmatter conservan su distintivo.
const latestDate = computed(() => latestPostDate(posts.value ?? []))
</script>

<template>
  <div class="focus:outline-hidden">
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <div
      data-page-hero
      class="page-shell flex flex-wrap items-end justify-between gap-x-10 gap-y-5 pt-6 pb-10 sm:pt-10 sm:pb-14"
    >
      <div>
        <NuxtLink
          :to="localePath(locale, '/blog')"
          data-testid="blog-tag-back"
          class="meta inline-flex items-center gap-2 transition-colors hover:text-signal"
        >
          <AppIcon name="arrow-left" size="size-3.5" />
          {{ t('pages.blog.back') }}
        </NuxtLink>
        <p class="kicker mt-8">
          <span class="kicker-mark">//</span>{{ t('pages.blogTag.kicker') }}
        </p>
        <h1 class="display display-lg reveal mt-5 max-w-3xl">
          {{ t('pages.blogTag.title', { tag: tagLabel }) }}
        </h1>
        <p class="lead mt-6 max-w-2xl">
          {{ t('pages.blogTag.intro', { tag: tagLabel }) }}
        </p>
      </div>
      <p class="meta !text-[0.7rem]">
        {{ t('pages.blogTag.entries', { count: String(posts?.length ?? 0).padStart(2, '0') }) }}
      </p>
    </div>

    <div class="page-shell pb-20">
      <BlogCard
        v-if="featured"
        :post="featured"
        :index="0"
        featured
        :pinned="isPinnedPost(featured, latestDate)"
      />

      <ul v-if="rest.length" class="mt-5 grid gap-5 sm:grid-cols-2 lg:gap-6">
        <li v-for="(post, index) in rest" :key="post.path" class="h-full">
          <BlogCard :post="post" :index="index + 1" :pinned="isPinnedPost(post, latestDate)" />
        </li>
      </ul>
    </div>
  </div>
</template>
