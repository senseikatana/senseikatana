---
title: KatanaKit JS
description: Un toolkit de servicios en TypeScript agnóstico de framework, con HTTP tipado, validación, caché y adapters de primera clase para Astro, Vue, React y runtimes de servidor.
client: Open source
year: 2026
role: Diseño y desarrollo
timeline: En curso
team: Solo
readingTime: 8
tags:
  - TypeScript
  - Herramientas para developers
  - Open source
---

KatanaKit JS es un toolkit para los servicios que todo producto necesita antes de ser un producto: llamadas HTTP tipadas, objetos de resultado, validación en el borde, comprobaciones de autorización, caché y fechas.

## Un contrato, todos los runtimes

El núcleo es agnóstico de framework y seguro para importar durante el SSR. Una operación que puede fallar devuelve una unión discriminada en lugar de lanzar, así quien la llama decide una vez y sigue.

## El adapter de Astro

Este sitio lo usa: `useAstroPathsFrom` genera las rutas estáticas de las colecciones de blog, servicios y works, y el endpoint RSS y los helpers de SEO viven en el mismo entry point del adapter.

## Documentación

La documentación completa está en [senseikatana.com/en/docs](https://senseikatana.com/en/docs/). El código y el issue tracker están en [GitHub](https://github.com/senseikatana/katanakit-js).
