---
locale: ca
slug: runtime-css-islands-nuxt
title: 'Illes CSS sense runtime a Nuxt'
date: '2025-11-03'
readingTime: '5 min de lectura'
description: 'Aïllar widgets interactius dins de maquetes estàtiques per reduir el cost d’hidratació sense reescriure tota l’app.'
tags: ['nuxt', 'content', 'i18n', 'typescript']
cover: '/img/blog/zero-runtime-islands.png'
coverAlt: 'Marc de pàgina estàtic amb una única illa interactiva resaltada a la cantonada'
pinned: false
draft: false
---

# Illes CSS sense runtime a Nuxt

La majoria de pàgines d’un portfolio només necessiten un control interactiu. Hidratar tot l’arbre paga un impost a cada canvi de ruta.

## Separa l’estructura de l’estat

Mantén la navegació, la tipografia i la prosa estàtiques. Extreu comptadors, filtres o previsualitzacions en petits límits de client amb props explícites.

```typescript
interface IslandProps {
  locale: LocaleCode
  initialTab: string
}

// Evita hidratar blocs estàtics que no reaccionen a l'usuari
export function buildIslandKey({ locale, initialTab }: IslandProps): string {
  return `island:${locale}:${initialTab}`
}
