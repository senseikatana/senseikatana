---
title: Présentation de KatanaKit JS
description: Une boîte à outils TypeScript agnostique de framework pour les services que chaque projet finit par écrire deux fois.
date: 2026-11-28
tags:
  - TypeScript
  - Open source
  - Outils
readingTime: 4
---

KatanaKit JS est né d'un dossier privé d'helpers copiés de projet en projet : appels HTTP typés, objets de résultat, validation aux frontières, formatage des dates et vérifications d'autorisation.

## Une seule forme d'échec

Chaque opération faillible renvoie la même union discriminée : `ok: true` avec des données, ou `ok: false` avec une erreur. Pas d'exceptions pour les échecs attendus, et aucune ambiguïté sur ce que renvoie chaque service.

## Des adaptateurs, pas un verrou

Le cœur ne dépend d'aucun framework. Astro reçoit des helpers pour les routes statiques, les balises SEO et un endpoint RSS ; Vue, React et les runtimes serveur ont leur propre point d'entrée d'adaptateur. Un bundle ne contient que ce que le projet importe.

## La suite

La documentation couvre l'adaptateur Astro, les content collections et les guides des services. La prochaine étape est la publication du premier major stable sur tous les adaptateurs.
