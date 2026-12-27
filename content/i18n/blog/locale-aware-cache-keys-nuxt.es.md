---
locale: es
slug: locale-aware-cache-keys-nuxt
title: 'Claves de caché conscientes del idioma en Nuxt'
date: '2025-12-18'
readingTime: '4 min de lectura'
description: 'Evitar respuestas en el idioma anterior en datos asíncronos, precarga y transiciones en cliente.'
tags: ['nuxt', 'content', 'i18n', 'typescript']
cover: '/img/blog/locale-cache-keys.svg'
coverAlt: 'Tres depósitos de caché con claves EN, ES y CA alimentando una única vista'
pinned: false
draft: false
---

# Claves de caché conscientes del idioma en Nuxt

Cambiar de idioma debe actualizar los textos al instante sin servir respuestas en caché del idioma anterior.

## Nombra cada clave asíncrona

Incluye el ámbito de la consulta y el idioma activo para que las peticiones concurrentes nunca colisionen.

```typescript
interface CacheScope {
  scope: string
  locale: LocaleCode
}

// Evita reutilizar payloads de otro idioma tras cambiar de locale
export function createAsyncKey({ scope, locale }: CacheScope): string {
  return `${scope}:${locale}`
}
