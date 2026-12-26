<script setup lang="ts">
import { githubMark } from '~/assets/svg/github'

/** Tamaño del icono de GitHub. */
const props = withDefaults(defineProps<{ size?: string }>(), { size: 'size-4' })
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    stroke="currentColor"
    stroke-width="0"
    :class="props.size"
    aria-hidden="true"
    focusable="false"
    v-html="githubMark"
  />
</template>
