---
locale: ca
slug: pos-system
title: POS System
summary: Punt de venda configurable per sector, amb nucli hexagonal i transaccions
  atòmiques.
description: Punt de venda configurable per sector, amb nucli hexagonal i transaccions
  atòmiques.
tags:
- nuxt
- vue
- typescript
- prisma
- postgresql
- tailwind
liveUrl: ''
sourceUrl: https://github.com/senseikatana/pos-system
year: '2026'
role: Arquitectura i desenvolupament fullstack
client: POS System · retail / punt de venda
category: retail / punt de venda
disciplines: ['Web app', 'ERP']
sortOrder: 6
featured: true
results:
  - label: 'Sectors'
    value: '3'
  - label: 'Transaccions atòmiques'
    value: 'Sí'
sections:
- title: el repte
  body: Un punt de venda que funcioni igual de bé per a ferreteria, retail i electrònica
    sense bifurcar el codi per a cada client.
- title: l’enfocament
  body: Un nucli de domini agnòstic de framework, ports i adaptadors, Prisma amb transaccions
    atòmiques, RBAC i esdeveniments de domini. Lector de codis de barres i crèdit
    al compte del client.
- title: el resultat
  body: Un nucli configurable mitjançant metadades de producte i unitat, amb vendes,
    deute de client i tancament de caixa a la mateixa transacció.
shots: []
---

## Context

Cada negoci anomena les mateixes coses de manera diferent: unitat, quilo, capsa, metre. Un TPV tancat t’obliga a duplicar el projecte per a cada sector.

## Decisió

El domini no sap res de Vue ni de Prisma. Els casos d’ús orquestren ports, i la infraestructura implementa aquells ports amb Prisma. Cobrar, descomptar estoc i generar deute de client passa en una única transacció atòmica.

## Detalls tècnics

- Arquitectura hexagonal amb ports i adaptadors.
- RBAC per a administrador i caixer, verificat al servidor.
- Esdeveniments de domini per a venda completada i estoc baix.
- Estratègies de pagament intercanviables: efectiu, targeta i crèdit al compte.

## Què vaig aprendre

La configurabilitat real no és als formularis: és al model. Si el producte pot descriure les seves unitats i metadades, el TPV no necessita un `if` per sector.
