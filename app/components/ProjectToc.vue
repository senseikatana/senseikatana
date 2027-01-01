<script setup lang="ts">
/**
 * Índice lateral de la documentación de un caso de estudio.
 *
 * Lista los apartados del documento (los encabezados que genera Nuxt Content)
 * y resalta el que se está leyendo. En escritorio vive en la columna
 * izquierda; en móvil se muestra dentro de un desplegable.
 */
import type { TocEntry } from '~/utils/docToc'
import { flattenDocToc } from '~/utils/docToc'

const props = defineProps<{
  entries: TocEntry[]
  label: string
}>()

const ids = computed(() => flattenDocToc(props.entries).map((entry) => entry.id))
const { active } = useActiveHeading(ids)
</script>

<template>
  <nav :aria-label="label" data-testid="project-toc">
    <p class="meta !text-[0.62rem] uppercase tracking-[0.16em] text-mute">
      <span class="kicker-mark" aria-hidden="true">//</span>{{ label }}
    </p>

    <ol class="mt-4 space-y-1 border-l border-line">
      <li v-for="(entry, index) in entries" :key="entry.id">
        <a
          :href="`#${entry.id}`"
          class="toc-link"
          :class="{ 'is-active': active === entry.id }"
          :aria-current="active === entry.id ? 'true' : undefined"
        >
          <span class="toc-link__num" aria-hidden="true">{{
            String(index + 1).padStart(2, '0')
          }}</span>
          <span>{{ entry.text }}</span>
        </a>

        <ol v-if="entry.children.length" class="mt-1 ml-4 space-y-1 border-l border-line pl-3">
          <li v-for="child in entry.children" :key="child.id">
            <a
              :href="`#${child.id}`"
              class="toc-link toc-link--child"
              :class="{ 'is-active': active === child.id }"
              :aria-current="active === child.id ? 'true' : undefined"
            >
              <span>{{ child.text }}</span>
            </a>
          </li>
        </ol>
      </li>
    </ol>
  </nav>
</template>
