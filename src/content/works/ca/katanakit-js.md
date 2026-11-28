---
title: KatanaKit JS
description: Un toolkit de serveis en TypeScript agnòstic de framework, amb HTTP tipat, validació, caché i adapters de primera classe per a Astro, Vue, React i runtimes de servidor.
client: Open source
year: 2026
role: Disseny i desenvolupament
timeline: En curs
team: Sol
readingTime: 8
tags:
  - TypeScript
  - Eines per a developers
  - Open source
---

KatanaKit JS és un toolkit per als serveis que tot producte necessita abans de ser un producte: crides HTTP tipades, objectes de resultat, validació a la vora, comprovacions d'autorització, caché i dates.

## Un contracte, tots els runtimes

El nucli és agnòstic de framework i segur per importar durant l'SSR. Una operació que pot fallar retorna una unió discriminada en lloc de llançar, així qui la crida decideix una vegada i continua.

## L'adapter d'Astro

Aquest lloc el fa servir: `useAstroPathsFrom` genera les rutes estàtiques de les col·leccions de blog, serveis i works, i l'endpoint RSS i els helpers de SEO viuen al mateix entry point de l'adapter.

## Documentació

La documentació completa és a [senseikatana.com/en/docs](https://senseikatana.com/en/docs/). El codi i l'issue tracker són a [GitHub](https://github.com/senseikatana/katanakit-js).
