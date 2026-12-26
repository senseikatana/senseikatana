<script setup lang="ts">
/**
 * Bloque de código con etiqueta de lenguaje arriba a la derecha, al estilo de
 * la documentación de VitePress. El resaltado de sintaxis lo genera Shiki.
 */
const props = defineProps<{
  code?: string
  language?: string | null
  filename?: string | null
  highlights?: unknown[]
  meta?: string | null
  class?: string | null
}>()

const SHORT_LABELS: Record<string, string> = {
  typescript: 'ts',
  javascript: 'js',
  markdown: 'md',
  shell: 'sh',
  yaml: 'yaml',
  dockerfile: 'docker',
  plaintext: 'txt',
  text: 'txt',
}

const label = computed(() => {
  if (props.filename) return props.filename
  const language = props.language?.toLowerCase() ?? ''
  return SHORT_LABELS[language] ?? language
})
</script>

<template>
  <div class="post-code">
    <pre :class="props.class"><slot /></pre>
    <span v-if="label" class="post-code__lang" aria-hidden="true">{{ label }}</span>
  </div>
</template>
