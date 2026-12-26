<script setup lang="ts">
import { linkedinMark } from '~/assets/svg/linkedin'

/** Tamaño del icono de LinkedIn. */
const props = withDefaults(defineProps<{ size?: string }>(), { size: 'size-4' })
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 448 512"
    fill="currentColor"
    stroke="currentColor"
    stroke-width="0"
    :class="props.size"
    aria-hidden="true"
    focusable="false"
    v-html="linkedinMark"
  />
</template>
