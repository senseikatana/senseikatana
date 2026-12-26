<script setup lang="ts">
/** Fila de servicio al estilo Lucenta: número, título, resumen y flecha. */
const props = defineProps<{
  service: {
    path: string
    title: string
    summary?: string
    icon?: string
    order?: number
  }
  index: number
}>()

const { t } = useI18n()

const order = computed(() => String(props.index + 1).padStart(2, '0'))
</script>

<template>
  <li
    :data-testid="`service-card-${index + 1}`"
    :data-follow-key="service.path"
    class="service-row reveal group relative border-b border-line"
    :style="{ '--i': index % 4 }"
  >
    <span class="meta pt-2">{{ order }}</span>

    <div class="min-w-0">
      <h3 class="service-title display display-md flex items-center gap-3">
        <span
          class="grid size-9 shrink-0 place-items-center rounded-full border border-line text-signal"
        >
          <AppIcon :name="service.icon || 'monitor'" size="size-4" />
        </span>
        <span>{{ service.title }}</span>
      </h3>
      <span class="meta mt-3 inline-flex items-center gap-2">
        {{ t('common.exploreService') }}
        <AppIcon name="arrow-right" size="size-3.5" />
      </span>
    </div>

    <p class="service-summary text-[0.95rem] leading-relaxed text-mute">
      {{ service.summary }}
    </p>

    <span aria-hidden="true" class="service-arrow arrow-circle">
      <AppIcon name="arrow-up-right" size="size-4" />
    </span>

    <NuxtLink
      :to="service.path"
      :data-testid="`service-card-${index + 1}-open`"
      :aria-label="t('common.ariaReadMoreService', { title: service.title })"
      class="absolute inset-0 z-10 rounded-[var(--radius)] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
    />
  </li>
</template>
