---
title: 'POS System'
summary: 'Point of sale configurable per business domain, with a hexagonal core and atomic transactions.'
description: |-
  A point of sale that works equally well for hardware, retail and electronics without forking the codebase for every client.

  A framework-agnostic domain core, ports and adapters, Prisma with atomic transactions, RBAC and domain events. Barcode scanner and customer account credit.
tags: ['nuxt', 'vue', 'typescript', 'prisma', 'postgresql', 'tailwind']
image: ''
imageAlt: ''
liveUrl: ''
sourceUrl: 'https://github.com/senseikatana/pos-system'
year: '2026'
role: 'Architecture & full-stack development'
client: 'POS System · retail / point of sale'
challenge: 'A point of sale that works equally well for hardware, retail and electronics without forking the codebase for every client.'
approach: 'A framework-agnostic domain core, ports and adapters, Prisma with atomic transactions, RBAC and domain events. Barcode scanner and customer account credit.'
outcome: 'A core configurable through product and unit metadata, with sales, customer debt and cash closing in the same transaction.'
sortOrder: 3
featured: true
shots: []
---

## Context

Every business calls the same things by different names: unit, kilo, box, metre. A closed POS forces you to duplicate the project for every sector.

## Decision

The domain knows nothing about Vue or Prisma. Use cases orchestrate ports, and infrastructure implements those ports with Prisma. Charging, stock deduction and customer debt happen in one atomic transaction.

## Technical details

- Hexagonal architecture with ports and adapters.
- RBAC for administrator and cashier, verified on the server.
- Domain events for completed sale and low stock.
- Interchangeable payment strategies: cash, card and account credit.

## What I learned

Real configurability is not in the forms: it is in the model. If the product can describe its units and metadata, the POS does not need an `if` per sector.
