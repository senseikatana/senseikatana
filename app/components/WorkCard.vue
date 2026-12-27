<script setup lang="ts">
/**
 * Tarjeta de proyecto del listado de works (vista Grid).
 *
 * Toda la tarjeta es un enlace al detalle: portada, título y tags. No lleva
 * botón propio: el botón "View project" y los enlaces live/source viven solo
 * dentro del detalle (`/works/[slug]`), para no duplicar contenido.
 */
const props = defineProps<{
  work: {
    path: string
    title: string
    year?: string
    tags?: string[]
    disciplines?: string[]
    featured?: boolean
    cover?: string
    coverAlt?: string
  }
  index: number
}>()

const { t } = useI18n()

const slug = computed(() => props.work.path.split('/').filter(Boolean).pop() ?? '')
const meta = computed(() =>
  [props.work.year, ...(props.work.disciplines ?? [])].filter(Boolean).join(' · '),
)
</script>

<template>
  <article
    :data-testid="`work-card-${slug}`"
    class="group reveal flex flex-col"
    :style="{ '--i': index % 3 }"
  >
    <NuxtLink
      :to="work.path"
      :aria-label="t('common.ariaViewProject', { title: work.title })"
      :data-testid="`work-card-${slug}-cover`"
      class="media relative block aspect-[4/3] overflow-hidden rounded-[var(--radius)] border border-line bg-paper-2 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
    >
      <!-- Portada real del proyecto (screenshot / imagen), sin malla. -->
      <img
        v-if="work.cover"
        :src="work.cover"
        :alt="work.coverAlt || work.title"
        loading="lazy"
        decoding="async"
        class="zoom-img h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
      />

      <span
        v-if="work.featured"
        class="chip chip-sm chip-solid absolute left-3 top-3 z-10"
        >{{ t('common.featured') }}</span
      >

      <span
        aria-hidden="true"
        class="work-cover-arrow arrow-circle absolute right-3 top-3 z-10 !size-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      >
        <AppIcon name="arrow-up-right" size="size-4" />
      </span>
      <span class="sr-only">{{ t('common.noCover') }}</span>
    </NuxtLink>

    <NuxtLink
      :to="work.path"
      :data-testid="`work-card-${slug}-title`"
      class="mt-5 focus-visible:outline-hidden"
    >
      <h2
        class="font-display text-[clamp(1.3rem,1.05rem + 0.9vw,1.85rem)] font-extrabold leading-tight tracking-[-0.04em] transition-colors group-hover:text-signal"
      >
        {{ work.title }}
      </h2>
    </NuxtLink>
    <p v-if="meta" class="meta mt-1.5 !text-[0.68rem]">{{ meta }}</p>

    <ul v-if="work.tags?.length" class="mt-3 flex flex-wrap gap-1.5">
      <li v-for="tag in work.tags" :key="tag" class="chip chip-sm chip-code">{{ tag }}</li>
    </ul>
  </article>
</template>
