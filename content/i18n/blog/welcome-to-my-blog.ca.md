---
locale: ca
slug: welcome-to-my-blog
title: Benvingut al meu blog
date: '2025-01-08'
readingTime: 1 min de lectura
description: Primer article del meu nou blog construït amb Nuxt Content v3.
tags:
- nuxt
- vue
- introduction
cover: '/img/blog/welcome-journal.svg'
coverAlt: "Portada editorial amb el monograma (sk): i anells concèntrics"
pinned: false
draft: false
---

# Benvingut al meu blog

Aquest és el meu primer article fent servir **Nuxt Content v3**. La nova versió porta millores increïbles en rendiment i experiència de desenvolupament.

## Per què Nuxt Content?

Nuxt Content és el mòdul CMS basat en fitxers per a Nuxt. Permet escriure contingut en Markdown, YAML, JSON o CSV i renderitzar-lo com a pàgines web.

### Funcions principals

- **Zero configuració**: funciona tal qual.
- **Segur de tipus**: definicions d’esquema amb Zod.
- **Rendiment**: millorat notablement a la v3.
- **SEO**: metaetiquetes automàtiques.

## Exemple de codi

```vue
<script setup>
const { data: posts } = await useAsyncData('blog', () => queryCollection('blog').all())
</script>

<template>
  <div v-for="post in posts" :key="post._path">
    <h2>{{ post.title }}</h2>
  </div>
</template>
```

## Propers articles

Als següents articles parlaré de:

1. Arquitectura hexagonal amb Nuxt
2. Proves amb Vitest
3. Desplegament a Vercel
4. Patrons de disseny a Vue 3

Estigues atent!
