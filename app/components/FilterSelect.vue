<script setup lang="ts">
/**
 * Desplegable de filtro (una sola opción activa).
 *
 * Botón con el rótulo del grupo y la opción elegida; al pulsarlo se abre una
 * lista con las opciones disponibles. Al elegir una se cierra.
 */
export interface FilterOption {
  value: string
  label: string
  count?: number
}

const props = defineProps<{
  label: string
  options: FilterOption[]
  panelId: string
  allLabel?: string
}>()

/** Valor elegido; vacío significa "todas". */
const selected = defineModel<string>({ required: true })

const open = ref(false)
const root = ref<HTMLElement | null>(null)

const current = computed(
  () => props.options.find((option) => option.value === selected.value)?.label ?? '',
)

function choose(value: string) {
  selected.value = value
  open.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    open.value = false
  }
}

function onPointerDown(event: PointerEvent) {
  if (!open.value) return
  if (!root.value?.contains(event.target as Node)) open.value = false
}

onMounted(() => {
  window.addEventListener('pointerdown', onPointerDown)
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', onPointerDown)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div ref="root" class="filter-select">
    <button
      type="button"
      class="filter-select-trigger"
      :aria-expanded="open"
      :aria-controls="panelId"
      @click="open = !open"
    >
      <span class="filter-select-label">{{ label }}</span>
      <span class="filter-select-value">{{ current || allLabel }}</span>
      <AppIcon
        name="chevron-down"
        size="size-4"
        class="transition-transform duration-300"
        :class="open ? 'rotate-180' : ''"
      />
    </button>

    <div v-show="open" :id="panelId" class="filter-select-panel" role="listbox">
      <button
        v-if="allLabel !== undefined"
        type="button"
        class="filter-option"
        role="option"
        :aria-selected="selected === ''"
        @click="choose('')"
      >
        <AppIcon
          :name="selected === '' ? 'square-check' : 'square'"
          size="size-4"
          class="shrink-0"
        />
        <span class="truncate">{{ allLabel }}</span>
      </button>

      <button
        v-for="option in options"
        :key="option.value"
        type="button"
        class="filter-option"
        role="option"
        :aria-selected="selected === option.value"
        @click="choose(option.value)"
      >
        <AppIcon
          :name="selected === option.value ? 'square-check' : 'square'"
          size="size-4"
          class="shrink-0"
        />
        <span class="truncate">{{ option.label }}</span>
        <span v-if="option.count !== undefined" class="filter-option-count">
          {{ option.count }}
        </span>
      </button>
    </div>
  </div>
</template>
