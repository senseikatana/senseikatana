---
locale: es
slug: katanakit-js
title: KatanaKit JS
summary: Toolkit de servicios en TypeScript agnóstico de framework, basado en arquitectura
  hexagonal, con resultados seguros y exportaciones de adaptadores por subruta.
description: Toolkit de servicios en TypeScript agnóstico de framework, basado en
  arquitectura hexagonal, con resultados seguros y exportaciones de adaptadores por
  subruta.
tags:
- typescript
- bun
- architecture
- open source
- npm
liveUrl: https://www.npmjs.com/package/katanakit-js
sourceUrl: https://github.com/senseikatana/katanakit-js
year: '2026'
role: Autor y mantenedor
client: Código abierto · KatanaKit
category: KatanaKit
disciplines: ['Open source']
sortOrder: 7
featured: false
results:
  - label: 'Exports de subruta'
    value: '4'
  - label: 'Documentos ADR'
    value: '3'
sections:
- title: el encargo
  body: 'KatanaKit JS es un toolkit de servicios en TypeScript agnóstico de framework.
    Da a las aplicaciones un núcleo pequeño con límites claros en lugar de otro envoltorio
    alrededor de un framework. El núcleo no depende de nada: las reglas de dominio
    y los casos de uso exponen puertos, y los adaptadores viven detrás de exportaciones
    por subruta.'
- title: el reto
  body: El código de servicio suele acoplar las reglas de negocio al framework, al
    cliente HTTP y a la base de datos, así que cambiar cualquiera de ellos se convierte
    en reescribir todo.
- title: el enfoque
  body: Un núcleo hexagonal con puertos explícitos, tipos de resultado seguros en
    lugar de excepciones lanzadas, fachadas singleton para la infraestructura y exportaciones
    de adaptadores por subruta para que las aplicaciones solo carguen lo que usan.
- title: el resultado
  body: Un toolkit de TypeScript reutilizable documentado como código, con registros
    de decisiones de arquitectura que cubren límites hexagonales, adaptadores y manejo
    de roles de WordPress.
shots: []
---

## Contexto

KatanaKit JS es un toolkit de servicios en TypeScript agnóstico de framework. Da a las aplicaciones un núcleo pequeño con límites claros en lugar de otro envoltorio alrededor de un framework.

## Decisión

El núcleo no depende de nada: las reglas de dominio y los casos de uso exponen puertos, y los adaptadores viven detrás de exportaciones por subruta. Los resultados son explícitos y seguros, y la infraestructura se alcanza mediante fachadas singleton.

## Detalles técnicos

- Núcleo hexagonal con puertos y adaptadores.
- Resultados seguros para operaciones que pueden fallar.
- Exportaciones de adaptadores por subruta para mantener los bundles pequeños.
- Registros de decisiones de arquitectura versionados con el código.
- Documentación como código, generada junto al paquete.

## Qué aprendí

Un toolkit se gana su sitio cuando hace que el camino aburrido sea el fácil. Los límites explícitos y los errores predecibles importan más que las abstracciones ingeniosas.
