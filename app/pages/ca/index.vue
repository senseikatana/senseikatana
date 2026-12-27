<script setup lang="ts">
const { dictionary } = useI18n()

useSeo({
  title: computed(() => `${dictionary.value.profile.name} — ${dictionary.value.profile.role}, ${dictionary.value.profile.location}`),
  description: dictionary.value.seo.defaultDescription,
  path: '/ca/',
})
</script>

<template>
  <HomeView />
</template>
