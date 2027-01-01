---
locale: ca
slug: mi-suite
title: Mi Suite
summary: 'Espai privat d’eines d’IA per a negocis: un accés, un panell i cada eina al seu lloc.'
description: 'Espai privat d’eines d’IA per a negocis: un accés, un panell i cada eina al seu lloc.'
tags:
- astro
- typescript
- cloudflare
- ai tools
liveUrl: https://suite.senseikatana.com
sourceUrl: ''
year: '2026'
role: Disseny i implementació fullstack
client: Suite d’eines d’IA
category: Eines d’IA / aplicació web
disciplines: ['Web app']
sortOrder: 1
featured: true
results:
  - label: 'Eines a la suite'
    value: '6'
  - label: "Porta d'accés"
    value: '1'
sections:
- title: l’encàrrec
  body: Un únic punt d’entrada per a un conjunt creixent d’eines d’IA pensades per a negocis, amb un espai privat després de l’inici de sessió.
- title: el repte
  body: Mantenir la suite coherent a mesura que s’hi afegeixen eines, sense convertir l’entrada en una llista dispersa d’enllaços.
- title: l’enfocament
  body: Un front end en Astro amb panell protegit per login i una estructura compartida, perquè cada eina visqui dins del mateix sistema visual i d’interacció.
- title: el resultat
  body: "Mi Suite és en producció a suite.senseikatana.com: l’arrel porta al login i l’espai de treball s’obre després."
shots: []
---

## Context

Mi Suite reuneix un conjunt creixent d’eines d’IA per a negocis en un únic espai privat. L’arrel del domini porta a l’inici de sessió; tota la resta viu a dins.

## Decisió

Tractar la suite com un sol producte i no com un directori d’experiments: navegació compartida, un llenguatge visual i un únic flux d’accés, perquè cada eina nova no comenci de zero.

## Detalls tècnics

- Front end en Astro construït i desplegat per a producció.
- Espai de treball amb accés protegit i disseny de panell compartit.
- En producció a [suite.senseikatana.com](https://suite.senseikatana.com).

## Què vaig aprendre

Una suite és sobretot consistència. Com més eines reuneix, més important és que el marc comú no molestin.
