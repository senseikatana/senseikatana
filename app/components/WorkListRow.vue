<script setup lang="ts">
/**
 * Fila de proyecto del listado de works (vista List).
 *
 * Formato compacto tipo índice: año · título · tipo de proyecto, con la fila
 * completa como enlace al detalle.
 */
const props = defineProps<{
  work: {
    path: string
    title: string
    year?: string
    tags?: string[]
    disciplines?: string[]
  }
  index: number
}>()

const { t } = useI18n()

const slug = computed(() => props.work.path.split('/').filter(Boolean).pop() ?? '')
const meta = computed(() => (props.work.disciplines ?? []).join(', '))
</script>

<template>
  <li :data-testid="`work-row-${slug}`" class="border-b border-line">
    <NuxtLink
      :to="work.path"
      :data-testid="`work-row-${slug}-link`"
      :aria-label="t('common.ariaViewProject', { title: work.title })"
      class="group grid grid-cols-[3rem_1fr_auto] items-center gap-5 px-1 py-[clamp(1.25rem,2.2vw,2rem)] transition-colors hover:bg-paper-2 sm:grid-cols-[3.5rem_1.4fr_1fr_auto]"
    >
      <span class="meta !text-[0.68rem]">{{ work.year }}</span>
      <span
        class="font-display text-[clamp(1.15rem,0.95rem + 0.9vw,1.8rem)] font-extrabold tracking-[-0.04em] transition-colors group-hover:text-signal"
      >
        {{ work.title }}
      </span>
      <span class="meta hidden !text-[0.68rem] md:block">{{ meta }}</span>
      <span
        aria-hidden="true"
        class="icon inline-flex size-5 shrink-0 justify-self-end transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      >
        <AppIcon name="arrow-up-right" size="size-4" />
      </span>
    </NuxtLink>
  </li>
</template>
