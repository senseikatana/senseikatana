---
title: 'ERP-Lite'
summary: 'Multi-company ERP with a FastAPI API and Nuxt front end: sales, purchasing, warehouse and transport in one system.'
description: 'Multi-company ERP with a FastAPI API and Nuxt front end: sales, purchasing, warehouse and transport in one system.'
tags: ['fastapi', 'python', 'nuxt', 'typescript', 'postgresql', 'docker']
liveUrl: ''
sourceUrl: 'https://github.com/senseikatana/erp-lite-dashboard'
year: '2026'
role: 'Architecture & full-stack development'
client: 'ERP-Lite · ERP / operations'
category: 'ERP / operations'
disciplines: ['Web app', 'ERP']
sortOrder: 5
cover: '/img/works/erp-lite.png'
coverAlt: 'Editorial cover for ERP-Lite'
featured: true
results:
  - label: 'Companies'
    value: '3'
  - label: 'Modules'
    value: '4'
sections:
  - title: 'the challenge'
    body: 'Several companies, one ERP: sales, purchasing, warehouse and transport without mixing data between legal entities.'
  - title: 'the approach'
    body: 'A FastAPI API with SQLAlchemy and JWT, a Nuxt front end with Pinia and i18n, Docker Compose for development and versioned migrations.'
  - title: 'the outcome'
    body: 'A multi-company base with separated modules and one front end for sales, purchasing and stock operations.'
shots: []
---

## Context

A lightweight ERP for groups with several companies. Each company has its own catalogue, customers and stock, but they share the same application and deployment.

## Decision

The backend exposes resources per company and isolation is enforced in the data layer, not in the interface. The front end does not know about the database: it consumes the API and represents state.

## Technical details

- JWT authentication and role-based permissions.
- SQLAlchemy with per-request sessions.
- Versioned migrations and sample data.
- `docker-compose` to start API and front end in one command.

## What I learned

Multi-company is not a `tenant_id` column on every table. It is a design decision that has to live in queries, indexes and tests.
