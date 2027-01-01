---
title: 'Hueplay'
summary: 'Interactive tool for reading the difference between HSL and OKLCH.'
description: 'Interactive tool for reading the difference between HSL and OKLCH.'
tags: ['typescript', 'color', 'tooling', 'open source']
liveUrl: ''
sourceUrl: 'https://github.com/senseikatana/hueplay'
year: '2026'
role: 'Build'
client: 'Open source · personal tool'
category: 'personal tool'
disciplines: ['Tool', 'Open source']
sortOrder: 8
cover: '/img/works/hueplay.png'
coverAlt: 'Editorial cover for Hueplay'
featured: false
results:
  - label: 'Colour models'
    value: '2'
sections:
  - title: 'the challenge'
    body: 'HSL is familiar but perceptually uneven, while OKLCH is more consistent but harder to reason about when you are coming from HSL values.'
  - title: 'the approach'
    body: 'An interactive playground that puts both colour models side by side so you can move a colour and see how the numbers and the perceived result change.'
  - title: 'the outcome'
    body: 'A small tool for designers and developers to compare HSL and OKLCH in practice instead of reading definitions.'
shots: []
---

## Context

Colour tokens are easier to maintain when the model matches perception. HSL is widely understood; OKLCH is more perceptually uniform. Hueplay exists to make the gap between them visible.

## Decision

Show both representations at once and let the colour itself be the control. The useful lesson is seeing which value stays stable and which one drifts when lightness changes.

## Technical details

- TypeScript implementation.
- Interactive HSL and OKLCH comparison.
- Built as an open-source companion for design-token work.

## What I learned

Colour systems are easier to explain with a slider than with a paragraph.
