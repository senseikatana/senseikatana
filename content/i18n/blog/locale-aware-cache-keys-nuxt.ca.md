---
locale: ca
slug: locale-aware-cache-keys-nuxt
title: 'Claus de memòria cau conscients de l’idioma a Nuxt'
date: '2025-12-18'
readingTime: '4 min de lectura'
description: 'Evitar respostes en l’idioma anterior en dades asíncrones, precàrrega i transicions al client.'
tags: ['nuxt', 'content', 'i18n', 'typescript']
cover: '/img/blog/locale-cache-keys.svg'
coverAlt: 'Tres dipòsits de memòria cau amb claus EN, ES i CA alimentant una única vista'
pinned: false
draft: false
---

# Claus de memòria cau conscients de l’idioma a Nuxt

Canviar d’idioma ha d’actualitzar els textos a l’instant sense servir respostes en memòria cau de l’idioma anterior.

## Anomena cada clau asíncrona

Inclou l’àmbit de la consulta i l’idioma actiu perquè les peticions concurrents no col·lideixin mai.

```typescript
interface CacheScope {
  scope: string
  locale: LocaleCode
}

// Evita reutilitzar payloads d'un altre idioma després de canviar de locale
export function createAsyncKey({ scope, locale }: CacheScope): string {
  return `${scope}:${locale}`
}
