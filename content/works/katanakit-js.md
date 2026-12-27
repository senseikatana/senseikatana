---
title: 'KatanaKit JS'
summary: 'Framework-agnostic TypeScript service toolkit built on hexagonal architecture, with safe results and adapter subpath exports.'
description: 'Framework-agnostic TypeScript service toolkit built on hexagonal architecture, with safe results and adapter subpath exports.'
tags: ['typescript', 'bun', 'architecture', 'open source', 'npm']
liveUrl: https://www.npmjs.com/package/katanakit-js
sourceUrl: 'https://github.com/senseikatana/katanakit-js'
year: '2026'
role: 'Author & maintainer'
client: 'Open source · KatanaKit'
category: 'KatanaKit'
disciplines: ['Open source']
sortOrder: 7
cover: '/img/works/katanakit-js.png'
coverAlt: 'Editorial cover for KatanaKit JS'
featured: false
results:
  - label: 'Subpath exports'
    value: '4'
  - label: 'ADR documents'
    value: '3'
sections:
  - title: 'the brief'
    body: 'KatanaKit JS is a framework-agnostic TypeScript service toolkit. It gives applications a small core with clear boundaries instead of another wrapper around a framework. The core depends on nothing: domain rules and use cases expose ports, and adapters live behind subpath exports.'
  - title: 'the challenge'
    body: 'Service code often couples business rules to the framework, the HTTP client and the database, so swapping any of them becomes a rewrite.'
  - title: 'the approach'
    body: 'A hexagonal core with explicit ports, safe result types instead of thrown exceptions, singleton facades for infrastructure and adapter subpath exports so applications only load what they use.'
  - title: 'the outcome'
    body: 'A reusable TypeScript toolkit documented as code, with architecture decision records covering hexagonal boundaries, adapters and WordPress role handling.'
shots: []
---

## Context

KatanaKit JS is a framework-agnostic TypeScript service toolkit. It gives applications a small core with clear boundaries instead of another wrapper around a framework.

## Decision

The core depends on nothing: domain rules and use cases expose ports, and adapters live behind subpath exports. Results are explicit and safe, and infrastructure is reached through singleton facades.

## Technical details

- Hexagonal core with ports and adapters.
- Safe results for operations that can fail.
- Adapter subpath exports to keep bundles small.
- Architecture decision records versioned with the code.
- Docs as code, generated alongside the package.

## What I learned

A toolkit earns its place when it makes the boring path the easy path. Explicit boundaries and predictable errors matter more than clever abstractions.
