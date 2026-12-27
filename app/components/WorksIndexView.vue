<script setup lang="ts">
/**
 * Vista del índice de proyectos (works), con filtros por disciplina y vista
 * Cuadrícula/Lista. La comparten `/works`, `/es/works` y `/ca/works`.
 */
const route = useRoute()
const router = useRouter()
const { t, locale, localePath } = useI18n()

useSeo({
  title: computed(() => t('pages.works.seoTitle')),
  description: computed(() => t('pages.works.seoDescription')),
  path: route.path,
})

const { data: works } = await useAsyncData(
  `works-${locale.value}`,
  () => fetchWorks(locale.value),
  { watch: [locale] },
)

// ---- Filtros por tipo de proyecto -------------------------------------------
const disciplines = computed(() => {
  const counts = new Map<string, number>()
  for (const work of works.value ?? []) {
    for (const discipline of work.disciplines ?? []) {
      counts.set(discipline, (counts.get(discipline) ?? 0) + 1)
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
})

const activeDiscipline = ref<string>(
  typeof route.query.discipline === 'string' ? route.query.discipline : '',
)

const disciplineOptions = computed(() =>
  disciplines.value.map(([value, count]) => ({ value, label: value, count })),
)

const filteredWorks = computed(() => {
  const all = works.value ?? []
  if (!activeDiscipline.value) return all
  return all.filter((work) => (work.disciplines ?? []).includes(activeDiscipline.value))
})

function selectDiscipline(discipline: string) {
  activeDiscipline.value = discipline
  const query = { ...route.query }
  if (!discipline) delete query.discipline
  else query.discipline = discipline
  router.replace({ query })
}

// ---- Vista Grid / List (persistida) -----------------------------------------
const STORAGE_KEY = 'sk-works-view'
const view = ref<'grid' | 'list'>('grid')

if (import.meta.client) {
  view.value = localStorage.getItem(STORAGE_KEY) === 'list' ? 'list' : 'grid'
}

function setView(next: 'grid' | 'list') {
  view.value = next
  if (import.meta.client) localStorage.setItem(STORAGE_KEY, next)
}
</script>

<template>
  <div>
    <!-- Navegación: cabecera de la página, encima del contenido. -->
    <SiteHeader />

    <header data-page-hero class="page-shell pt-6 pb-10 sm:pt-10 sm:pb-14">
      <p class="kicker"><span class="kicker-mark">//</span>{{ t('pages.works.kicker') }}</p>
      <h1 data-testid="works-title" class="display display-xl reveal mt-5 max-w-5xl">
        {{ t('pages.works.title') }}
      </h1>
      <p class="lead mt-6 max-w-2xl">
        {{ t('pages.works.intro') }}
      </p>
      <div class="mt-8 flex flex-wrap items-center gap-4">
        <NuxtLink :to="localePath(locale, '/contact')" class="btn group">
          {{ t('pages.works.cta') }}
          <span class="btn-dot" aria-hidden="true">
            <AppIcon name="arrow-right" size="size-4" />
          </span>
        </NuxtLink>
        <span class="meta !text-[0.7rem]">{{
          t('pages.works.count', { count: String(works?.length ?? 0).padStart(2, '0') })
        }}</span>
      </div>
    </header>

    <!-- Barra de filtros: desplegable de tipo de proyecto + vista Grid/List. -->
    <section aria-label="Works controls" class="page-shell">
      <div
        class="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-line py-6"
      >
        <div class="flex flex-wrap items-center gap-3">
          <FilterSelect
            :model-value="activeDiscipline"
            :label="t('pages.works.filterLabel')"
            :all-label="t('pages.works.all')"
            panel-id="works-filter-discipline"
            :options="disciplineOptions"
            @update:model-value="selectDiscipline"
          />

          <div
            role="group"
            :aria-label="t('pages.works.layoutLabel')"
            class="flex gap-1 rounded-full p-1 shadow-[inset_0_0_0_1px_var(--line-strong)]"
          >
            <button
              type="button"
              class="view-toggle rounded-full px-4 text-[0.85rem] font-medium transition-colors"
              :aria-pressed="view === 'grid'"
              @click="setView('grid')"
            >
              {{ t('pages.works.grid') }}
            </button>
            <button
              type="button"
              class="view-toggle rounded-full px-4 text-[0.85rem] font-medium transition-colors"
              :aria-pressed="view === 'list'"
              @click="setView('list')"
            >
              {{ t('pages.works.list') }}
            </button>
          </div>
        </div>

        <p class="meta !text-[0.7rem]">
          {{ t('pages.works.count', { count: String(filteredWorks.length).padStart(2, '0') }) }}
        </p>
      </div>
    </section>

    <section aria-labelledby="works-grid-title" class="page-shell mt-6 pb-20">
      <p class="sr-only" aria-live="polite">
        {{ t('pages.works.count', { count: String(filteredWorks.length) }) }}
      </p>

      <p v-if="filteredWorks.length === 0" class="py-16 text-center text-mute">
        {{ t('pages.works.empty') }}
      </p>

      <!-- Vista Grid -->
      <div
        v-if="view === 'grid'"
        data-testid="works-grid"
        class="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
      >
        <WorkCard
          v-for="(work, index) in filteredWorks"
          :key="work.path"
          :work="work"
          :index="index"
        />
      </div>

      <!-- Vista List -->
      <div v-else data-testid="works-list">
        <ul class="border-t border-line">
          <WorkListRow
            v-for="(work, index) in filteredWorks"
            :key="work.path"
            :work="work"
            :index="index"
          />
        </ul>
      </div>
    </section>
  </div>
</template>
