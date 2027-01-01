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
