---
locale: ca
slug: eightbull
title: EightBull
summary: 'Plataforma de tornejos de billar i dards amb quotes d’inscripció en USDC sobre Base: premi visible, pagaments verificables i regles clares.'
description: 'Plataforma de tornejos de billar i dards amb quotes d’inscripció en USDC sobre Base: premi visible, pagaments verificables i regles clares.'
tags:
- astro
- typescript
- cloudflare
- base
- usdc
liveUrl: https://eightbull.senseikatana.com
sourceUrl: ''
year: '2026'
role: Disseny i implementació fullstack
client: Plataforma de tornejos
category: Web3 / tornejos
disciplines: ['Web app', 'Platform']
sortOrder: 2
featured: true
results:
  - label: 'Torneigs en directe'
    value: '3'
  - label: 'Moneda d'inscripció'
    value: 'USDC'
sections:
- title: l’encàrrec
  body: Tornejos de billar i dards amb quotes d’inscripció i premis en USDC sobre Base, publicats de manera que els jugadors puguin comprovar-los abans d’apuntar-s’hi.
- title: el repte
  body: Explicar el premi, els pagaments i les regles sense el soroll habitual dels productes cripto.
- title: l’enfocament
  body: Un front end en Astro que posa tornejos, premi i regles de pagament en primer pla, amb l’API al darrere encarregada de la comptabilitat.
- title: el resultat
  body: EightBull és en producció a eightbull.senseikatana.com amb el calendari de tornejos, quotes en USDC i pagaments verificables.
shots: []
---

## Context

EightBull organitza tornejos de billar i dards amb quotes en USDC sobre Base. Els jugadors necessiten veure el premi, com funcionen els pagaments i quines regles hi ha abans d’inscriure-s’hi.

## Decisió

Mantenir el front end públic directe: primer els tornejos, els diners i les regles a la vista, i l’API responsable de les dades que hi ha al darrere.

## Detalls tècnics

- Front end en Astro amb API pròpia a `api.eightbull.senseikatana.com`.
- Quotes d’inscripció i premis en USDC sobre Base.
- En producció a [eightbull.senseikatana.com](https://eightbull.senseikatana.com).

## Què vaig aprendre

Els productes cripto es guanyen la confiança igual que qualsevol altre: digues on van els diners i ensenya les regles abans que ningú hagi de preguntar-les.
