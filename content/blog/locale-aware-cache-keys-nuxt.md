---
title: 'Locale-Aware Cache Keys in Nuxt'
date: '2025-12-18'
readingTime: '4 min'
description: 'Preventing stale language payloads across async data, prefetching and client-side transitions.'
tags: ['nuxt', 'content', 'i18n', 'typescript']
cover: '/img/blog/locale-cache-keys.svg'
coverAlt: 'Cache buckets separated by EN, ES and CA keys feeding one view'
pinned: false
draft: false
---

# Locale-Aware Cache Keys in Nuxt

Switching languages should swap copy immediately without serving cached responses from the previous locale.

## Namespace every async key

Include both the query scope and active locale so concurrent requests never collide.

```typescript
interface CacheScope {
  scope: string
  locale: LocaleCode
}

// Evita reutilizar payloads de otro idioma tras cambiar de locale
export function createAsyncKey({ scope, locale }: CacheScope): string {
  return `${scope}:${locale}`
}