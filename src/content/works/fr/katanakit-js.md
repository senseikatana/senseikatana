---
title: KatanaKit JS
description: Une boîte à outils de services TypeScript agnostique de framework, avec HTTP typé, validation, cache et adaptateurs de première classe pour Astro, Vue, React et les runtimes serveur.
client: Open source
year: 2026
role: Design et développement
timeline: En cours
team: Solo
readingTime: 8
tags:
  - TypeScript
  - Outils pour développeurs
  - Open source
---

KatanaKit JS est une boîte à outils pour les services dont tout produit a besoin avant d'être un produit : appels HTTP typés, objets de résultat, validation aux frontières, vérifications d'autorisation, cache et dates.

## Un contrat, tous les runtimes

Le cœur est agnostique de framework et sûr à importer pendant le SSR. Une opération faillible renvoie une union discriminée au lieu de lever une exception, si bien que l'appelant décide une fois et continue.

## L'adaptateur Astro

Ce site l'utilise : `useAstroPathsFrom` génère les routes statiques des collections blog, services et works, et l'endpoint RSS ainsi que les helpers SEO vivent dans le même point d'entrée d'adaptateur.

## Documentation

La documentation complète est sur [senseikatana.com/en/docs](https://senseikatana.com/en/docs/). Le code et l'issue tracker sont sur [GitHub](https://github.com/senseikatana/katanakit-js).
