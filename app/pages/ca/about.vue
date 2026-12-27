<script setup lang="ts">
const { dictionary } = useI18n()

useSeo({
  title: computed(() => `${dictionary.value.nav.about} — ${dictionary.value.profile.name}`),
  description: dictionary.value.seo.defaultDescription,
  path: '/ca/about',
})
</script>

<template>
  <AboutView />
</template>
