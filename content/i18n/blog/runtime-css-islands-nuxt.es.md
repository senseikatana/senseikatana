---
locale: es
slug: runtime-css-islands-nuxt
title: 'Islas CSS sin runtime en Nuxt'
date: '2025-11-03'
readingTime: '5 min de lectura'
description: 'Aislar widgets interactivos dentro de maquetas estáticas para reducir el coste de hidratación sin reescribir toda la app.'
tags: ['nuxt', 'content', 'i18n', 'typescript']
cover: '/img/blog/zero-runtime-islands.png'
coverAlt: 'Marco de página estático con una única isla interactiva resaltada en la esquina'
pinned: false
draft: false
---

# Islas CSS sin runtime en Nuxt

La mayoría de páginas de un portfolio solo necesitan un control interactivo. Hidratar todo el árbol paga un impuesto en cada cambio de ruta.

## Separa el armazón del estado

Mantén la navegación, la tipografía y la prosa estáticas. Extrae contadores, filtros o vistas previas en pequeños límites de cliente con props explícitas.

```typescript
interface IslandProps {
  locale: LocaleCode
  initialTab: string
}

// Evita hidratar bloques estáticos que no reaccionan al usuario
export function buildIslandKey({ locale, initialTab }: IslandProps): string {
  return `island:${locale}:${initialTab}`
}
