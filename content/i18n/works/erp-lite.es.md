---
locale: es
slug: erp-lite
title: ERP-Lite
summary: 'ERP multicompañía con API FastAPI y front end Nuxt: ventas, compras, almacén
  y transporte en un solo sistema.'
description: 'ERP multicompañía con API FastAPI y front end Nuxt: ventas, compras,
  almacén y transporte en un solo sistema.'
tags:
- fastapi
- python
- nuxt
- typescript
- postgresql
- docker
liveUrl: ''
sourceUrl: https://github.com/senseikatana/erp-lite-dashboard
year: '2026'
role: Arquitectura y desarrollo fullstack
client: ERP-Lite · ERP / operaciones
category: ERP / operaciones
disciplines: ['Web app', 'ERP']
sortOrder: 5
featured: true
results:
  - label: 'Empresas'
    value: '3'
  - label: 'Módulos'
    value: '4'
sections:
- title: el reto
  body: 'Varias empresas, un solo ERP: ventas, compras, almacén y transporte sin mezclar
    datos entre entidades legales.'
- title: el enfoque
  body: Una API FastAPI con SQLAlchemy y JWT, un front end Nuxt con Pinia e i18n,
    Docker Compose para desarrollo y migraciones versionadas.
- title: el resultado
  body: Una base multicompañía con módulos separados y un solo front end para ventas,
    compras y operaciones de stock.
shots: []
---

## Contexto

Un ERP ligero para grupos con varias empresas. Cada empresa tiene su propio catálogo, clientes y stock, pero comparten la misma aplicación y despliegue.

## Decisión

El backend expone recursos por empresa y el aislamiento se aplica en la capa de datos, no en la interfaz. El front end no sabe de base de datos: consume la API y representa el estado.

## Detalles técnicos

- Autenticación JWT y permisos por rol.
- SQLAlchemy con sesiones por petición.
- Migraciones versionadas y datos de ejemplo.
- `docker-compose` para arrancar API y front end con un solo comando.

## Qué aprendí

Multicompañía no es una columna `tenant_id` en cada tabla. Es una decisión de diseño que tiene que vivir en las consultas, los índices y las pruebas.
