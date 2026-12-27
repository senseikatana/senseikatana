---
locale: ca
slug: erp-lite
title: ERP-Lite
summary: 'ERP multicompanyia amb API FastAPI i front end Nuxt: vendes, compres, magatzem
  i transport en un sol sistema.'
description: 'ERP multicompanyia amb API FastAPI i front end Nuxt: vendes, compres,
  magatzem i transport en un sol sistema.'
tags:
- fastapi
- python
- nuxt
- typescript
- postgresql
- docker
liveUrl: ''
sourceUrl: https://github.com/senseikatana/erp-lite-dashboard
year: '2026'
role: Arquitectura i desenvolupament fullstack
client: ERP-Lite · ERP / operacions
category: ERP / operacions
disciplines: ['Web app', 'ERP']
sortOrder: 5
featured: true
results:
  - label: 'Empreses'
    value: '3'
  - label: 'Mòduls'
    value: '4'
sections:
- title: el repte
  body: 'Diverses empreses, un sol ERP: vendes, compres, magatzem i transport sense
    barrejar dades entre entitats legals.'
- title: l’enfocament
  body: Una API FastAPI amb SQLAlchemy i JWT, un front end Nuxt amb Pinia i i18n,
    Docker Compose per al desenvolupament i migracions versionades.
- title: el resultat
  body: Una base multicompanyia amb mòduls separats i un sol front end per a vendes,
    compres i operacions d’estoc.
shots: []
---

## Context

Un ERP lleuger per a grups amb diverses empreses. Cada empresa té el seu propi catàleg, clients i estoc, però comparteixen la mateixa aplicació i desplegament.

## Decisió

El backend exposa recursos per empresa i l’aïllament s’aplica a la capa de dades, no a la interfície. El front end no sap de base de dades: consumeix l’API i representa l’estat.

## Detalls tècnics

- Autenticació JWT i permisos per rol.
- SQLAlchemy amb sessions per petició.
- Migracions versionades i dades d’exemple.
- `docker-compose` per arrencar API i front end amb una sola ordre.

## Què vaig aprendre

Multicompanyia no és una columna `tenant_id` a cada taula. És una decisió de disseny que ha de viure a les consultes, els índexs i les proves.
