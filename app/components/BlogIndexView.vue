<script setup lang="ts">
/**
 * Vista del índice del journal, con filtros por taxonomía y fecha.
 *
 * La comparten `/blog`, `/es/blog` y `/ca/blog`: el idioma lo marca el prefijo
 * de la URL y las entradas salen de la colección `blog` o de su variante
 * traducida.
 */
const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()

useSeo({
  title: computed(() => t('pages.blog.seoTitle')),
  description: computed(() => t('pages.blog.seoDescription')),
  path: route.path,
})

const { data: posts } = await useAsyncData(
  `blog-index-${locale.value}`,
  () => fetchBlogPosts(locale.value),
  { watch: [locale] },
)

// ---- Entradas fijadas ------------------------------------------------------
// La más reciente se fija sola al publicarse algo nuevo; las fijadas a mano
// (`pinned: true`) conservan su distintivo. Puede haber varias a la vez.
const latestDate = computed(() => latestPostDate(posts.value ?? []))

// ---- Filtros ---------------------------------------------------------------
// 1) Taxonomía (categorías): las etiquetas, en orden alfabético.
// 2) Fecha: las fechas de publicación, siempre en orden ascendente.
const taxonomy = computed(() => {
  const counts = new Map<string, number>()
  for (const post of posts.value ?? []) {
    for (const tag of post.tags ?? []) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }
  return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]))
})

const dates = computed(() => {
  const counts = new Map<string, number>()
  for (const post of posts.value ?? []) {
    const date = String(post.date ?? '')
    if (!date) continue
    counts.set(date, (counts.get(date) ?? 0) + 1)
  }
  return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]))
})

/** Opciones de los desplegables: etiqueta y número de entradas. */
const taxonomyOptions = computed(() =>
  taxonomy.value.map(([value, count]) => ({ value, label: value, count })),
)

const dateOptions = computed(() =>
  dates.value.map(([value, count]) => ({
    value,
    label: formatPostDate(value, locale.value),
    count,
  })),
)

// Valor vacío = sin filtro (todas las opciones).
const activeTag = ref(typeof route.query.tag === 'string' ? route.query.tag : '')
const activeDate = ref(typeof route.query.date === 'string' ? route.query.date : '')

// El filtro vive en la URL: se puede compartir y el botón "atrás" funciona.
watch(
  () => route.query,
  (query) => {
    activeTag.value = typeof query.tag === 'string' ? query.tag : ''
    activeDate.value = typeof query.date === 'string' ? query.date : ''
  },
)

/** Escribe el filtro elegido en la URL, quitando la clave si no hay filtro. */
function updateQuery(key: 'tag' | 'date', value: string) {
  const next: Record<string, string> = {}
  for (const [k, v] of Object.entries(route.query)) {
    if (k === key || typeof v !== 'string') continue
    next[k] = v
  }
  if (value) next[key] = value
  else if (!(key in route.query)) return
  router.replace({ query: next })
}

watch(activeTag, (value) => updateQuery('tag', value))
watch(activeDate, (value) => updateQuery('date', value))

function clearFilters() {
  router.replace({ query: {} })
}

const filteredPosts = computed(() =>
  (posts.value ?? []).filter((post) => {
    if (activeTag.value && !(post.tags ?? []).includes(activeTag.value)) return false
    if (activeDate.value && String(post.date ?? '') !== activeDate.value) return false
    return true
  }),
)

const hasFilter = computed(() => Boolean(activeTag.value || activeDate.value))

// La entrada más reciente (ya filtrada) va destacada a todo el ancho y el
// resto se reparte en dos columnas.
const featured = computed(() => filteredPosts.value[0])
const rest = computed(() => filteredPosts.value.slice(1))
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

    <!-- Barra de filtros: desplegables de tema y fecha, como en la página de
         plantillas de Nuxt. -->
    <section aria-label="Blog controls" class="page-shell">
      <div
        class="flex flex-wrap items-center gap-3 border-t border-line py-6"
      >
        <FilterSelect
          v-model="activeTag"
          :label="t('pages.blog.taxonomy')"
          :all-label="t('pages.blog.all')"
          panel-id="blog-filter-topics"
          :options="taxonomyOptions"
        />
        <FilterSelect
          v-model="activeDate"
          :label="t('pages.blog.date')"
          :all-label="t('pages.blog.all')"
          panel-id="blog-filter-date"
          :options="dateOptions"
        />
        <button
          v-if="hasFilter"
          type="button"
          class="filter-clear"
          @click="clearFilters"
        >
          <AppIcon name="x" size="size-4" />
          <span>{{ t('pages.blog.clearFilters') }}</span>
        </button>

        <p class="meta ml-auto !text-[0.7rem]">
          {{ t('pages.blog.entries', { count: String(filteredPosts.length).padStart(2, '0') }) }}
        </p>
      </div>
    </section>

    <!-- Destacado: primera entrada a todo el ancho, con portada proporcionada. -->
    <div class="page-shell pt-10 pb-20">
      <p v-if="!filteredPosts.length" class="py-16 text-center text-mute">
        {{ t('pages.blog.empty') }}
      </p>

      <BlogCard
        v-if="featured"
        :post="featured"
        :index="0"
        featured
        :pinned="isPinnedPost(featured, latestDate)"
      />

      <!-- Resto: rejilla de dos columnas con tarjetas compactas. -->
      <ul v-if="rest.length" class="mt-5 grid gap-5 sm:grid-cols-2 lg:gap-6">
        <li v-for="(post, index) in rest" :key="post.path" class="h-full">
          <BlogCard
            :post="post"
            :index="index + 1"
            :pinned="isPinnedPost(post, latestDate)"
          />
        </li>
      </ul>
    </div>
  </div>
</template>
