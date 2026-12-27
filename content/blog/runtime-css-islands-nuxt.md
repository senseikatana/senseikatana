---
title: 'Zero-Runtime CSS Islands in Nuxt'
date: '2025-11-03'
readingTime: '5 min'
description: 'Isolating interactive widgets inside static layouts to cut hydration cost without rewriting the whole app.'
tags: ['nuxt', 'content', 'i18n', 'typescript']
cover: '/img/blog/zero-runtime-islands.png'
coverAlt: 'Static page frame with a single highlighted interactive island in the corner'
pinned: false
draft: false
---

# Zero-Runtime CSS Islands in Nuxt

Most pages on a portfolio only need one interactive control. Hydrating the entire tree pays a tax on every route change.

## Separate chrome from state

Keep navigation, typography and prose static. Extract counters, filters or previews into small client boundaries with explicit props.

```typescript
interface IslandProps {
  locale: LocaleCode
  initialTab: string
}

// Evita hidratar bloques estáticos que no reaccionan al usuario
export function buildIslandKey({ locale, initialTab }: IslandProps): string {
  return `island:${locale}:${initialTab}`
}