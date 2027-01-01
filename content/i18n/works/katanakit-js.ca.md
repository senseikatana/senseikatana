---
locale: ca
slug: katanakit-js
title: KatanaKit JS
summary: Toolkit de serveis en TypeScript agnòstic de framework, basat en arquitectura
  hexagonal, amb resultats segurs i exportacions d’adaptadors per subruta.
description: Toolkit de serveis en TypeScript agnòstic de framework, basat en arquitectura
  hexagonal, amb resultats segurs i exportacions d’adaptadors per subruta.
tags:
- typescript
- bun
- architecture
- open source
- npm
liveUrl: https://www.npmjs.com/package/katanakit-js
sourceUrl: https://github.com/senseikatana/katanakit-js
year: '2026'
role: Autor i mantenidor
client: Codi obert · KatanaKit
category: KatanaKit
disciplines: ['Open source']
sortOrder: 7
featured: false
results:
  - label: 'Exports de subruta'
    value: '4'
  - label: 'Documents ADR'
    value: '3'
sections:
- title: l’encàrrec
  body: 'KatanaKit JS és un toolkit de serveis en TypeScript agnòstic de framework.
    Dona a les aplicacions un nucli petit amb límits clars en lloc d’un altre embolcall
    al voltant d’un framework. El nucli no depèn de res: les regles de domini i els
    casos d’ús exposen ports, i els adaptadors viuen darrere d’exportacions per subruta.'
- title: el repte
  body: El codi de servei sovint acobla les regles de negoci al framework, al client
    HTTP i a la base de dades, així que canviar-ne qualsevol es converteix en reescriure-ho
    tot.
- title: l’enfocament
  body: Un nucli hexagonal amb ports explícits, tipus de resultat segurs en lloc d’excepcions
    llançades, façanes singleton per a la infraestructura i exportacions d’adaptadors
    per subruta perquè les aplicacions només carreguin el que fan servir.
- title: el resultat
  body: Un toolkit de TypeScript reutilitzable documentat com a codi, amb registres
    de decisions d’arquitectura que cobreixen límits hexagonals, adaptadors i maneig
    de rols de WordPress.
shots: []
---

## Context

KatanaKit JS és un toolkit de serveis en TypeScript agnòstic de framework. Dona a les aplicacions un nucli petit amb límits clars en lloc d’un altre embolcall al voltant d’un framework.

## Decisió

El nucli no depèn de res: les regles de domini i els casos d’ús exposen ports, i els adaptadors viuen darrere d’exportacions per subruta. Els resultats són explícits i segurs, i la infraestructura s’assoleix mitjançant façanes singleton.

## Detalls tècnics

- Nucli hexagonal amb ports i adaptadors.
- Resultats segurs per a operacions que poden fallar.
- Exportacions d’adaptadors per subruta per mantenir els bundles petits.
- Registres de decisions d’arquitectura versionats amb el codi.
- Documentació com a codi, generada al costat del paquet.

## Què vaig aprendre

Un toolkit es guanya el seu lloc quan fa que el camí avorrit sigui el fàcil. Els límits explícits i els errors previsibles importen més que les abstraccions enginyoses.
