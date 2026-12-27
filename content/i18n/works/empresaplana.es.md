---
locale: es
slug: empresaplana
title: Empresa Plana
summary: 'Web pública y panel interno sobre un mismo modelo de datos: el equipo publica,
  la web sirve contenido estático.'
description: 'Web pública y panel interno sobre un mismo modelo de datos: el equipo
  publica, la web sirve contenido estático.'
tags:
- astro
- typescript
- prisma
- insforge
- cloudflare
- tailwind
liveUrl: https://empresaplana.cat
sourceUrl: https://github.com/senseikatana/empresaplana.cat
year: '2026'
role: Diseño técnico e implementación fullstack
client: Empresa Plana · transporte y logística
category: transporte y logística
disciplines: ['Web app']
sortOrder: 4
featured: true
results:
  - label: 'Idiomas'
    value: 'ES / CA'
  - label: 'Editores de contenido'
    value: '1'
sections:
- title: el reto
  body: 'La web pública y la gestión de contenidos interna vivían en dos mundos: contenido
    duplicado, cambios a mano y ninguna fuente única de verdad.'
- title: el enfoque
  body: 'Una web Astro con i18n ES/CA y un panel privado sobre el mismo modelo de
    datos (Prisma + InsForge): autenticación en servidor, gestión de contenidos y
    despliegue en Cloudflare.'
- title: el resultado
  body: 'Un modelo para web y back office: el equipo publica desde el panel mientras
    la web sirve contenido estático, sin recompilaciones manuales.'
shots: []
---

## Contexto

Empresa Plana necesitaba una web corporativa con contenido en catalán y castellano, además de una herramienta interna para que el equipo pudiera editar ese contenido sin depender de desarrollo.

## Decisión

En lugar de dos aplicaciones con dos bases de datos, el proyecto usa un único esquema Prisma. El panel escribe; la web lee y genera HTML estático. Los idiomas son rutas, no copias del contenido.

## Detalles técnicos

- Rutas con prefijo de idioma y `hreflang` coherente.
- Autenticación y sesiones en el servidor.
- Migraciones versionadas y semillas reproducibles.
- Build estático desplegado en Cloudflare.

## Qué aprendí

El panel y la web comparten más de lo que parece. Cuando el modelo de datos es el mismo, la mitad de los bugs de sincronización desaparecen antes de existir.
