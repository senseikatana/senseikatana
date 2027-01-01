---
title: 'NumPlate'
summary: 'Spanish plate numerology calculator: type a plate (4 numbers + 3 letters) and read its number at a glance.'
description: 'Spanish plate numerology calculator: type a plate (4 numbers + 3 letters) and read its number at a glance.'
tags: ['astro', 'typescript', 'cloudflare', 'calculator']
liveUrl: 'https://numplate.senseikatana.com'
sourceUrl: 'https://github.com/senseikatana/numplate'
year: '2026'
role: 'Build'
client: 'Plate calculator'
category: 'Side project / tool'
disciplines: ['Web app', 'Tool']
sortOrder: 3
cover: '/img/works/numplate.png'
coverAlt: 'Screenshot of NumPlate'
featured: true
results:
  - label: 'Inputs'
    value: '1'
  - label: 'Result time'
    value: '<1s'
sections:
  - title: 'the brief'
    body: 'A simple calculator for reading the number of a Spanish plate from its four numbers and three letters.'
  - title: 'the challenge'
    body: 'Turning a playful idea into a clear, fast tool without adding more interface than it needs.'
  - title: 'the approach'
    body: 'A small domain model, one direct input and a result you can read at a glance.'
  - title: 'the outcome'
    body: 'NumPlate is live at numplate.senseikatana.com and open source on GitHub.'
shots: []
---

## Context

NumPlate is a numerology calculator for Spanish plates: four numbers and three letters go in, and the plate's number comes out.

## Decision

Keep the scope narrow, the domain model explicit and the interface direct. A side project is a good place to test whether a small idea can stay small.

## Technical details

- Astro front end built and deployed for production.
- TypeScript implementation, open source on GitHub.
- Live at [numplate.senseikatana.com](https://numplate.senseikatana.com).

## What I learned

The fastest tools are the ones that ask for one thing and answer immediately.
