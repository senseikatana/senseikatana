---
title: 'Suite VivirdeIA'
summary: 'Multi-company ERP with a FastAPI API and Nuxt front end: sales, purchasing, warehouse and transport in one system.'
description: |-
  Several companies, one ERP: sales, purchasing, warehouse and transport without mixing data between legal entities.

  A FastAPI API with SQLAlchemy and JWT, a Nuxt front end with Pinia and i18n, Docker Compose for development and versioned migrations.
tags: ['fastapi', 'python', 'nuxt', 'typescript', 'postgresql', 'docker']
image: ''
imageAlt: ''
liveUrl: ''
sourceUrl: 'https://github.com/senseikatana/erp-lite-dashboard'
year: '2026'
role: 'Architecture & full-stack development'
client: 'Suite VivirdeIA · ERP / operations'
challenge: 'Several companies, one ERP: sales, purchasing, warehouse and transport without mixing data between legal entities.'
approach: 'A FastAPI API with SQLAlchemy and JWT, a Nuxt front end with Pinia and i18n, Docker Compose for development and versioned migrations.'
outcome: 'A multi-company base with separated modules and one front end for sales, purchasing and stock operations.'
sortOrder: 2
featured: true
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
