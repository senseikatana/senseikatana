<script setup lang="ts">
const { dictionary } = useI18n()

const head = computed(() => ({
  title: `${dictionary.value.nav.about} — ${dictionary.value.profile.name}`,
  meta: [
    {
      name: 'description',
      content: dictionary.value.seo.defaultDescription,
    },
  ],
  link: [{ rel: 'canonical' as const, href: 'https://senseikatana.com/es/about' }],
}))

useHead(head)
</script>

<template>
  <AboutView />
</template>
