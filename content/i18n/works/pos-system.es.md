---
locale: es
slug: pos-system
title: POS System
summary: Punto de venta configurable por sector, con núcleo hexagonal y transacciones
  atómicas.
description: Punto de venta configurable por sector, con núcleo hexagonal y transacciones
  atómicas.
tags:
- nuxt
- vue
- typescript
- prisma
- postgresql
- tailwind
liveUrl: ''
sourceUrl: https://github.com/senseikatana/pos-system
year: '2026'
role: Arquitectura y desarrollo fullstack
client: POS System · retail / punto de venta
category: retail / punto de venta
disciplines: ['Web app', 'ERP']
sortOrder: 6
featured: true
results:
  - label: 'Sectores'
    value: '3'
  - label: 'Transacciones atómicas'
    value: 'Sí'
sections:
- title: el reto
  body: Un punto de venta que funcione igual de bien para ferretería, retail y electrónica
    sin bifurcar el código para cada cliente.
- title: el enfoque
  body: Un núcleo de dominio agnóstico de framework, puertos y adaptadores, Prisma
    con transacciones atómicas, RBAC y eventos de dominio. Lector de códigos de barras
    y crédito en cuenta de cliente.
- title: el resultado
  body: Un núcleo configurable mediante metadatos de producto y unidad, con ventas,
    deuda de cliente y cierre de caja en la misma transacción.
shots: []
---

## Contexto

Cada negocio llama a las mismas cosas de forma distinta: unidad, kilo, caja, metro. Un TPV cerrado te obliga a duplicar el proyecto para cada sector.

## Decisión

El dominio no sabe nada de Vue ni de Prisma. Los casos de uso orquestan puertos, y la infraestructura implementa esos puertos con Prisma. Cobrar, descontar stock y generar deuda de cliente ocurre en una única transacción atómica.

## Detalles técnicos

- Arquitectura hexagonal con puertos y adaptadores.
- RBAC para administrador y cajero, verificado en el servidor.
- Eventos de dominio para venta completada y stock bajo.
- Estrategias de pago intercambiables: efectivo, tarjeta y crédito en cuenta.

## Qué aprendí

La configurabilidad real no está en los formularios: está en el modelo. Si el producto puede describir sus unidades y metadatos, el TPV no necesita un `if` por sector.
