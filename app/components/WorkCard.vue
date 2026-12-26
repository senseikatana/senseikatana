<script setup lang="ts">
/** Tarjeta de proyecto del listado de works. */
const props = defineProps<{
  work: {
    path: string
    title: string
    summary?: string
    year?: string
    client?: string
    tags?: string[]
    liveUrl?: string
    sourceUrl?: string
    featured?: boolean
    sortOrder?: number
  }
  index: number
}>()

const { t } = useI18n()

const slug = computed(() => props.work.path.split('/').filter(Boolean).pop() ?? '')
const order = computed(() => String(props.index + 1).padStart(2, '0'))
const meta = computed(() => [props.work.year, props.work.client].filter(Boolean).join(' · '))
const variant = computed(() => String(props.index % 4))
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
      class="media relative block aspect-[4/3] overflow-hidden rounded-[var(--radius)] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
    >
      <div class="work-cover zoom-img" :data-variant="variant">
        <div aria-hidden="true" class="work-cover-grid"></div>
        <div class="work-cover-head">
          <span class="work-cover-index">{{ order }}</span>
          <span aria-hidden="true" class="work-cover-mark"></span>
        </div>
        <div class="relative z-[1] flex items-end justify-between gap-4">
          <div>
            <p class="work-cover-title">{{ work.title }}</p>
            <p class="work-cover-tags">{{ (work.tags ?? []).slice(0, 3).join(' · ') }}</p>
          </div>
          <span aria-hidden="true" class="work-cover-arrow arrow-circle !size-10 shrink-0">
            <AppIcon name="arrow-up-right" size="size-4" />
          </span>
        </div>
      </div>
      <span
        v-if="work.featured"
        class="chip chip-sm chip-solid absolute right-3 top-3 z-10"
        >{{ t('common.featured') }}</span
      >
      <span class="sr-only">{{ t('common.noCover') }}</span>
    </NuxtLink>

    <div class="mt-5 flex flex-1 flex-col">
      <p class="meta">{{ meta }}</p>
      <h3 class="display display-sm mt-3">
        <NuxtLink
          :to="work.path"
          :data-testid="`work-card-${slug}-title`"
          class="link focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
          >{{ work.title }}</NuxtLink
        >
      </h3>
      <p class="mt-3 max-w-[42ch] flex-1 text-[0.95rem] leading-relaxed text-mute">
        {{ work.summary }}
      </p>
      <ul class="mt-4 flex flex-wrap gap-1.5">
        <li v-for="tag in work.tags ?? []" :key="tag" class="chip chip-sm chip-code">
          {{ tag }}
        </li>
      </ul>
      <div class="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
        <NuxtLink
          :to="work.path"
          :data-testid="`work-card-${slug}-open`"
          :aria-label="t('common.ariaViewProjectDetails', { title: work.title })"
          class="btn !h-11 !pl-5 !pr-1.5 !text-[0.88rem]"
        >
          {{ t('common.viewProject') }}
          <span aria-hidden="true" class="btn-dot !size-8">
            <AppIcon name="arrow-right" size="size-3.5" />
          </span>
        </NuxtLink>
        <a
          v-if="work.liveUrl"
          :href="work.liveUrl"
          target="_blank"
          rel="noopener noreferrer"
          :data-testid="`work-card-${slug}-live`"
          :aria-label="t('common.ariaLiveSite', { title: work.title })"
          class="btn btn-ghost !h-11 !px-5 !text-[0.88rem]"
        >
          {{ t('common.liveSite') }}
          <AppIcon name="arrow-up-right" size="size-3.5" />
        </a>
        <a
          v-else-if="work.sourceUrl"
          :href="work.sourceUrl"
          target="_blank"
          rel="noopener noreferrer"
          :data-testid="`work-card-${slug}-source`"
          :aria-label="t('common.ariaViewSource', { title: work.title })"
          class="btn btn-ghost !h-11 !px-5 !text-[0.88rem]"
        >
          {{ t('common.viewSource') }}
          <GitHubIcon size="size-3.5" />
        </a>
      </div>
    </div>
  </article>
</template>
