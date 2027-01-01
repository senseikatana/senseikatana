---
locale: es
slug: eightbull
title: EightBull
summary: 'Plataforma de torneos de billar y dardos con cuotas de inscripción en USDC sobre Base: bote visible, pagos verificables y reglas claras.'
description: 'Plataforma de torneos de billar y dardos con cuotas de inscripción en USDC sobre Base: bote visible, pagos verificables y reglas claras.'
tags:
- astro
- typescript
- cloudflare
- base
- usdc
liveUrl: https://eightbull.senseikatana.com
sourceUrl: ''
year: '2026'
role: Diseño e implementación fullstack
client: Plataforma de torneos
category: Web3 / torneos
disciplines: ['Web app', 'Platform']
sortOrder: 2
featured: true
results:
  - label: 'Torneos en directo'
    value: '3'
  - label: 'Moneda de inscripción'
    value: 'USDC'
sections:
- title: el encargo
  body: Torneos de billar y dardos con cuotas de inscripción y premios en USDC sobre Base, publicados de forma que los jugadores puedan comprobarlos antes de apuntarse.
- title: el reto
  body: Explicar el bote, los pagos y las reglas sin el ruido habitual de los productos cripto.
- title: el enfoque
  body: Un front end en Astro que pone torneos, bote y reglas de pago en primer plano, con la API detrás encargada de la contabilidad.
- title: el resultado
  body: EightBull está en producción en eightbull.senseikatana.com con el calendario de torneos, cuotas en USDC y pagos verificables.
shots: []
---

## Contexto

EightBull organiza torneos de billar y dardos con cuotas en USDC sobre Base. Los jugadores necesitan ver el bote, cómo funcionan los pagos y qué reglas hay antes de inscribirse.

## Decisión

Mantener el front end público directo: primero los torneos, el dinero y las reglas a la vista, y la API responsable de los datos que hay detrás.

## Detalles técnicos

- Front end en Astro con API propia en `api.eightbull.senseikatana.com`.
- Cuotas de inscripción y premios en USDC sobre Base.
- En producción en [eightbull.senseikatana.com](https://eightbull.senseikatana.com).

## Qué aprendí

Los productos cripto se ganan la confianza igual que cualquier otro: di adónde va el dinero y enseña las reglas antes de que nadie tenga que preguntarlas.
