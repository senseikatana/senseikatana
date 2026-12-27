---
title: 'Mi Suite'
summary: 'Private AI tools workspace for businesses: one login, one panel and every tool in its place.'
description: 'Private AI tools workspace for businesses: one login, one panel and every tool in its place.'
tags: ['astro', 'typescript', 'cloudflare', 'ai tools']
liveUrl: 'https://suite.senseikatana.com'
sourceUrl: 'https://github.com/senseikatana/suite-vivirdeia'
year: '2026'
role: 'Design & full-stack implementation'
client: 'Everybody in the suite and the suite itself'
category: 'AI / tools and workspace toolkit'
disciplines: ['spa', 'Web app', 'Platform']
sortOrder: 1
cover: '/img/works/mi-suite.png'
coverAlt: 'Cover image of Mi Suite'
featured: true
results:
  - label: 'Tools in the suite'
    value: '6'
  - label: 'Login gate'
    value: '1'
sections:
  - title: 'the brief'
    body: 'A single entry point for a growing set of AI tools aimed at businesses, with a private workspace behind a login.'
  - title: 'the challenge'
    body: 'Keeping the suite coherent as tools are added, without turning the entry point into a loose list of links.'
  - title: 'the approach'
    body: 'An Astro front end with a login-gated panel and a shared layout, so every tool sits inside the same visual and interaction system.'
  - title: 'the outcome'
    body: 'Mi Suite is live at suite.senseikatana.com: the root sends visitors to the login and the workspace opens behind it.'
shots: []
---

## Context

Mi Suite groups a growing set of AI tools for businesses in one private workspace. The root of the domain sends visitors to the login; everything else lives behind it.

## Decision

Treat the suite as one product rather than a directory of experiments: shared navigation, one visual language and a single login flow, so new tools do not start from zero every time.

## Technical details

- Astro front end built and deployed for production.
- Login-gated workspace with a shared panel layout.
- Live at [suite.senseikatana.com](https://suite.senseikatana.com).

## What I learned

A suite is mostly consistency. The more tools it holds, the more the shared shell has to get out of the way.
