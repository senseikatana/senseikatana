<script setup lang="ts">
import { skMark } from '~/assets/svg/sk-mark'

/** Alto del monograma; el ancho se calcula solo a partir del viewBox. */
const props = withDefaults(defineProps<{ height?: string }>(), { height: 'h-7' })
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 335.54 175.76"
    :class="['w-auto shrink-0', props.height]"
    aria-hidden="true"
    focusable="false"
    v-html="skMark"
  />
</template>
