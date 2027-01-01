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
  - label: "Moneda d'inscripció"
    value: 'USDC'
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
