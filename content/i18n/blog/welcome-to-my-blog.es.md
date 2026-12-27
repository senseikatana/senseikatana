---
locale: es
slug: welcome-to-my-blog
title: Bienvenido a mi blog
date: '2025-01-08'
readingTime: 1 min de lectura
description: Primer artículo de mi nuevo blog construido con Nuxt Content v3.
tags:
- nuxt
- vue
- introduction
cover: '/img/blog/welcome-journal.svg'
coverAlt: "Portada editorial con el monograma (sk): y anillos concéntricos"
pinned: false
draft: false
---

# Bienvenido a mi blog

Este es mi primer artículo usando **Nuxt Content v3**. La nueva versión trae mejoras increíbles en rendimiento y experiencia de desarrollo.

## ¿Por qué Nuxt Content?

Nuxt Content es el módulo CMS basado en archivos para Nuxt. Permite escribir contenido en Markdown, YAML, JSON o CSV y renderizarlo como páginas web.

### Funciones principales

- **Cero configuración**: funciona tal cual.
- **Seguro de tipos**: definiciones de esquema con Zod.
- **Rendimiento**: mejorado notablemente en la v3.
- **SEO**: metaetiquetas automáticas.

## Ejemplo de código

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

## Próximos artículos

En los siguientes artículos hablaré de:

1. Arquitectura hexagonal con Nuxt
2. Pruebas con Vitest
3. Despliegue en Vercel
4. Patrones de diseño en Vue 3

¡Atento!
