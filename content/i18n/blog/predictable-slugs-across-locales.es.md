---
locale: es
slug: predictable-slugs-across-locales
title: 'Slugs predecibles entre idiomas'
date: '2025-11-19'
readingTime: '3 min de lectura'
description: 'Desacoplar las rutas de archivo de las URL públicas para que renombrar una traducción nunca rompa enlaces externos.'
tags: ['nuxt', 'content', 'i18n', 'typescript']
cover: '/img/blog/locale-slug-routing.svg'
coverAlt: 'Tres nodos de idioma conectados mediante líneas finas con una única ruta canónica'
pinned: true
draft: false
---

# Slugs predecibles entre idiomas

Los nombres de archivo traducidos se desvían rápido. Un slug canónico mantiene redirecciones, sitemaps y analítica alineados en todos los idiomas.

## Guarda la clave de ruta en el frontmatter

Trata `slug` como un contrato y no como una consecuencia de la carpeta. Las entradas localizadas pueden adaptar la redacción conservando el mismo identificador de ruta.

```typescript
interface RouteTarget {
  locale: LocaleCode
  slug: string
}

// Centraliza la ruta pública para evitar enlaces rotos entre idiomas
export function toBlogPath({ slug }: RouteTarget): string {
  return `/blog/${slug}`
}
