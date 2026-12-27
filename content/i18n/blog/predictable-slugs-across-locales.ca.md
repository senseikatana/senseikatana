---
locale: ca
slug: predictable-slugs-across-locales
title: 'Slugs previsibles entre idiomes'
date: '2025-11-19'
readingTime: '3 min de lectura'
description: 'Desacoblar les rutes de fitxer de les URL públiques perquè renombrar una traducció no trenqui mai enllaços externs.'
tags: ['nuxt', 'content', 'i18n', 'typescript']
cover: '/img/blog/locale-slug-routing.svg'
coverAlt: 'Tres nodes d’idioma connectats amb línies fines cap a una única ruta canònica'
pinned: true
draft: false
---

# Slugs previsibles entre idiomes

Els noms de fitxer traduïts es desvien ràpidament. Un slug canònic manté redireccions, sitemaps i analítica alineats a tots els idiomes.

## Guarda la clau de ruta al frontmatter

Tracta `slug` com un contracte i no com una conseqüència de la carpeta. Les entrades localitzades poden adaptar la redacció conservant el mateix identificador de ruta.

```typescript
interface RouteTarget {
  locale: LocaleCode
  slug: string
}

// Centralitza la ruta pública per evitar enllaços trencats entre idiomes
export function toBlogPath({ slug }: RouteTarget): string {
  return `/blog/${slug}`
}
