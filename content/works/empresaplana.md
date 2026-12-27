---
title: 'Empresa Plana'
summary: 'Public site and internal panel over one data model: the team publishes, the site serves static.'
description: 'Public site and internal panel over one data model: the team publishes, the site serves static.'
tags: ['astro', 'typescript', 'prisma', 'insforge', 'cloudflare', 'tailwind']
liveUrl: 'https://empresaplana.cat'
sourceUrl: 'https://github.com/senseikatana/empresaplana.cat'
year: '2026'
role: 'Technical design & full-stack implementation'
client: 'Empresa Plana · transport and logistics'
category: 'transport and logistics'
disciplines: ['Web app']
sortOrder: 4
cover: '/img/works/empresaplana.png'
coverAlt: 'Screenshot of Empresa Plana'
featured: true
results:
  - label: 'Languages'
    value: 'ES / CA'
  - label: 'Content editors'
    value: '1'
sections:
  - title: 'the challenge'
    body: 'The public site and internal content management lived in two worlds: duplicated content, hand-made changes and no single source of truth.'
  - title: 'the approach'
    body: 'An Astro site with ES/CA i18n and a private panel over the same data model (Prisma + InsForge): server-side auth, content management and deployment on Cloudflare.'
  - title: 'the outcome'
    body: 'One model for site and back office: the team publishes from the panel while the site serves static content, with no manual rebuilds.'
shots: []
---

## Context

Empresa Plana needed a corporate website with Catalan and Spanish content, plus an internal tool so the team could edit that content without depending on development.

## Decision

Instead of two applications with two databases, the project uses a single Prisma schema. The panel writes; the site reads and generates static HTML. Languages are routes, not copies of the content.

## Technical details

- Language-prefixed routes and consistent `hreflang`.
- Server-side authentication and sessions.
- Versioned migrations and reproducible seeds.
- Static build deployed on Cloudflare.

## What I learned

The panel and the site share more than it looks. When the data model is the same, half of the sync bugs disappear before they exist.
