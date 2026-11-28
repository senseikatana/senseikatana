---
title: Presentem KatanaKit JS
description: Un toolkit de TypeScript agnòstic de framework per als serveis que tot projecte acaba escrivint dues vegades.
date: 2026-11-28
tags:
  - TypeScript
  - Open source
  - Eines
readingTime: 4
---

KatanaKit JS va néixer com una carpeta privada d'helpers que es copiava de projecte en projecte: crides HTTP tipades, objectes de resultat, validació a la vora, format de dates i comprovacions d'autorització.

## Una sola manera de fallar

Cada operació que pot fallar retorna la mateixa unió discriminada: `ok: true` amb dades, o `ok: false` amb un error. Sense excepcions per a errors esperats i sense endevinar què retorna cada servei.

## Adapters, no lock-in

El nucli no depèn de cap framework. Astro rep helpers per a rutes estàtiques, etiquetes SEO i un endpoint RSS; Vue, React i els runtimes de servidor tenen el seu propi entry point d'adapter. El bundle només inclou el que el projecte importa.

## Què ve després

La documentació cobreix l'adapter d'Astro, les content collections i les guies de serveis. El proper fita és publicar el primer major estable a tots els adapters.
