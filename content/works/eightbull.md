---
title: 'EightBull'
summary: 'Tournament platform for pool and darts with USDC entry fees on Base: visible prize pools, verifiable payouts and clear rules.'
description: 'Tournament platform for pool and darts with USDC entry fees on Base: visible prize pools, verifiable payouts and clear rules.'
tags: ['astro', 'typescript', 'cloudflare', 'base', 'usdc']
liveUrl: 'https://eightbull.senseikatana.com'
sourceUrl: ''
year: '2026'
role: 'Design & full-stack implementation'
client: 'Tournament platform'
category: 'Web3 / tournaments'
disciplines: ['Web app', 'Platform']
sortOrder: 2
cover: '/img/works/eightbull.png'
coverAlt: 'Screenshot of EightBull'
featured: true
results:
  - label: 'Tournaments live'
    value: '3'
  - label: 'Entry currency'
    value: 'USDC'
sections:
  - title: 'the brief'
    body: 'Pool and darts tournaments with entry fees and prizes in USDC on Base, published in a way players can check before joining.'
  - title: 'the challenge'
    body: 'Explaining prize pools, payouts and rules without the usual noise around crypto products.'
  - title: 'the approach'
    body: 'A clear Astro front end that puts tournaments, prize pools and payout rules on the surface, with the API behind it doing the accounting.'
  - title: 'the outcome'
    body: 'EightBull is live at eightbull.senseikatana.com with the tournament ladder, entry fees in USDC and verifiable payouts.'
shots: []
---

## Context

EightBull runs pool and darts tournaments with entry fees in USDC on Base. Players need to see the prize pool, how payouts work and what the rules are before they sign up.

## Decision

Keep the public front end direct: tournaments first, money and rules in plain sight, and the API responsible for the data behind them.

## Technical details

- Astro front end with a dedicated API on `api.eightbull.senseikatana.com`.
- Entry fees and prizes in USDC on Base.
- Live at [eightbull.senseikatana.com](https://eightbull.senseikatana.com).

## What I learned

Crypto products earn trust the same way any other product does: say where the money goes and show the rules before anyone has to ask.
