---
locale: ca
slug: empresaplana
title: Empresa Plana
summary: 'Web pública i panell intern sobre un mateix model de dades: l’equip publica,
  la web serveix contingut estàtic.'
description: 'Web pública i panell intern sobre un mateix model de dades: l’equip
  publica, la web serveix contingut estàtic.'
tags:
- astro
- typescript
- prisma
- insforge
- cloudflare
- tailwind
liveUrl: https://empresaplana.cat
sourceUrl: https://github.com/senseikatana/empresaplana.cat
year: '2026'
role: Disseny tècnic i implementació fullstack
client: Empresa Plana · transport i logística
category: transport i logística
disciplines: ['Web app']
sortOrder: 4
featured: true
results:
  - label: 'Idiomes'
    value: 'ES / CA'
  - label: 'Editors de contingut'
    value: '1'
sections:
- title: el repte
  body: 'La web pública i la gestió de continguts interna vivien en dos mons: contingut
    duplicat, canvis a mà i cap font única de veritat.'
- title: l’enfocament
  body: 'Una web Astro amb i18n ES/CA i un panell privat sobre el mateix model de
    dades (Prisma + InsForge): autenticació al servidor, gestió de continguts i desplegament
    a Cloudflare.'
- title: el resultat
  body: 'Un model per a web i back office: l’equip publica des del panell mentre la
    web serveix contingut estàtic, sense recompilacions manuals.'
shots: []
---

## Context

Empresa Plana necessitava una web corporativa amb contingut en català i castellà, a més d’una eina interna perquè l’equip pogués editar aquell contingut sense dependre del desenvolupament.

## Decisió

En lloc de dues aplicacions amb dues bases de dades, el projecte fa servir un únic esquema Prisma. El panell escriu; la web llegeix i genera HTML estàtic. Els idiomes són rutes, no còpies del contingut.

## Detalls tècnics

- Rutes amb prefix d’idioma i `hreflang` coherent.
- Autenticació i sessions al servidor.
- Migracions versionades i llavors reproduïbles.
- Build estàtic desplegat a Cloudflare.

## Què vaig aprendre

El panell i la web comparteixen més del que sembla. Quan el model de dades és el mateix, la meitat dels bugs de sincronització desapareixen abans d’existir.
