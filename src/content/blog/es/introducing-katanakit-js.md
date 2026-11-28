---
title: Presentamos KatanaKit JS
description: Un toolkit de TypeScript agnóstico de framework para los servicios que todo proyecto acaba escribiendo dos veces.
date: 2026-11-28
tags:
  - TypeScript
  - Open source
  - Herramientas
readingTime: 4
---

KatanaKit JS nació como una carpeta privada de helpers que se copiaba de proyecto en proyecto: llamadas HTTP tipadas, objetos de resultado, validación en el borde, formato de fechas y comprobaciones de autorización.

## Una sola forma de fallar

Cada operación que puede fallar devuelve la misma unión discriminada: `ok: true` con datos, u `ok: false` con un error. Sin excepciones para fallos esperados y sin adivinar qué devuelve cada servicio.

## Adapters, no lock-in

El núcleo no depende de ningún framework. Astro recibe helpers para rutas estáticas, etiquetas SEO y un endpoint RSS; Vue, React y los runtimes de servidor tienen su propio entry point de adapter. El bundle solo incluye lo que el proyecto importa.

## Lo que viene

La documentación cubre el adapter de Astro, las content collections y las guías de servicios. El siguiente hito es publicar el primer major estable en todos los adapters.
