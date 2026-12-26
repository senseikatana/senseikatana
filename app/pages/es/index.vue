<script setup lang="ts">
const { dictionary, ogLocale } = useI18n()

const head = computed(() => ({
  title: `${dictionary.value.profile.name} — ${dictionary.value.profile.role}, Cambrils`,
  meta: [
    { name: 'description', content: dictionary.value.seo.defaultDescription },
    { name: 'author', content: dictionary.value.profile.name },
    { name: 'color-scheme', content: 'light dark' },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: dictionary.value.profile.name },
    { property: 'og:locale', content: ogLocale.value },
    {
      property: 'og:title',
      content: `${dictionary.value.profile.name} — ${dictionary.value.profile.role}`,
    },
    { property: 'og:description', content: dictionary.value.seo.shareDescription },
    { property: 'og:url', content: 'https://senseikatana.com/es/' },
    { property: 'og:image', content: 'https://senseikatana.com/icons/og-image.png' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ],
  link: [{ rel: 'canonical' as const, href: 'https://senseikatana.com/es/' }],
}))

useHead(head)
</script>

<template>
  <HomeView />
</template>
