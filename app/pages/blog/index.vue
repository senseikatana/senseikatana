<script setup lang="ts">
const { t, locale } = useI18n()

useHead({
  title: computed(() => t('pages.blog.seoTitle')),
  meta: [
    {
      name: 'description',
      content: computed(() => t('pages.blog.seoDescription')),
    },
  ],
  link: [{ rel: 'canonical', href: 'https://senseikatana.com/blog' }],
})

const { data: posts } = await useAsyncData('blog-index', () => fetchBlogPosts(locale.value), {
  watch: [locale],
})

/**
 * Journal: la primera entrada (la fijada con `pinned: true` o, si no hay
 * ninguna, la más reciente) va destacada a todo el ancho y el resto se reparte
 * en dos columnas.
 */
const featured = computed(() => posts.value?.[0])
const rest = computed(() => posts.value?.slice(1) ?? [])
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
        <p class="kicker"><span class="kicker-mark">//</span>{{ t('pages.blog.kicker') }}</p>
        <h1 class="display display-lg reveal mt-5 max-w-3xl">
          {{ t('pages.blog.title') }}
        </h1>
        <p class="lead mt-6 max-w-2xl">
          {{ t('pages.blog.intro') }}
        </p>
      </div>
      <p class="meta !text-[0.7rem]">
        {{ t('pages.blog.entries', { count: String(posts?.length ?? 0).padStart(2, '0') }) }}
      </p>
    </div>

    <!-- Destacado: primera entrada a todo el ancho, con portada proporcionada. -->
    <div class="page-shell pb-20">
      <BlogCard v-if="featured" :post="featured" :index="0" featured />

      <!-- Resto: rejilla de dos columnas con tarjetas compactas. -->
      <ul v-if="rest.length" class="mt-5 grid gap-5 sm:grid-cols-2 lg:gap-6">
        <li v-for="(post, index) in rest" :key="post.path" class="h-full">
          <BlogCard :post="post" :index="index + 1" />
        </li>
      </ul>
    </div>
  </div>
</template>
