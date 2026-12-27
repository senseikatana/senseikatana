---
locale: es
slug: static-nuxt-on-cloudflare-pages
title: 'Nuxt estático en Cloudflare Pages sin sorpresas'
date: '2026-04-09'
readingTime: '5 min de lectura'
description: 'Cabeceras, redirecciones y route rules que mantienen predecible un sitio Nuxt generado en producción.'
tags: ['nuxt', 'cloudflare', 'deployment', 'typescript']
cover: '/img/blog/cloudflare-pages-nuxt.svg'
coverAlt: 'Un build de Nuxt subiendo a nodos perimetrales junto a tarjetas de redirecciones y cabeceras'
pinned: false
draft: false
---

# Nuxt estático en Cloudflare Pages sin sorpresas

Un build estático de Nuxt es rápido y barato de alojar. La mayoría de sorpresas en producción no vienen de Nuxt: vienen de los archivos que rodean al build y de los lugares donde redirecciones, cabeceras y URLs canónicas no coinciden.

## Decide el output estático de forma explícita

Prerenderiza las rutas que conoces en tiempo de build y mantén el resultado portable. Un despliegue estático no debería depender de que un servidor Node esté despierto en cada petición.

```typescript
// nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    '/work': { redirect: { to: '/works', statusCode: 301 } },
    '/work/**': { redirect: { to: '/works/**', statusCode: 301 } },
  },
})
```

Si el sitio también corre en un servidor Node/Nitro, esas reglas gestionan las redirecciones ahí. En Cloudflare Pages, el hosting estático lee `public/_redirects`.

## Refleja las redirecciones en ambos sitios

Es fácil que `public/_redirects` y `routeRules` se separen con el tiempo. Mantenlos juntos en el mismo repositorio y revisa ambos cada vez que cambie una URL antigua.

```text
# public/_redirects
/work /works 301
/work/* /works/:splat 301
/affiliate/* /resources/:splat 301
```

El archivo estático usa la sintaxis de Cloudflare y `routeRules` la de Nuxt. Describen el mismo contrato: los enlaces externos y los resultados de búsqueda nunca deben acabar en un 404 después de un renombrado.

## Pon las cabeceras en el perímetro

Las cabeceras de seguridad y caché pertenecen a `public/_headers` en despliegues estáticos. Mantén las reglas pequeñas y explícitas en lugar de copiar una plantilla genérica enorme.

```text
# public/_headers
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/_nuxt/*
  Cache-Control: public, max-age=31536000, immutable
```

Los assets con hash pueden cachearse de forma agresiva. El HTML debe mantener una caché más corta para que un despliegue se vea sin esperar a que caduque una copia antigua.

## Mantén sincronizadas las URLs canónicas y el i18n

Cada ruta localizada necesita su propia URL canónica, no la inglesa. Genera la ruta con los mismos helpers de idioma que usa la interfaz para que cabecera, sitemap y enlaces internos no puedan contradecirse.

```typescript
const { locale } = useI18n()

useHead({
  link: [
    {
      rel: 'canonical',
      href: `https://senseikatana.com${localePathFor(locale.value, '/works')}`,
    },
  ],
})
```

## Comprueba el output antes de desplegar

Antes de desplegar, construye en local y revisa los archivos que se enviarán de verdad:

```bash
bun run build
ls .output/public
grep -R "301" .output/public/_redirects
```

Después comprueba unas cuantas URLs reales tras el despliegue: una ruta renombrada, una página localizada y un asset con hash. Si el estado de redirección, la cabecera de caché y la etiqueta canónica coinciden, un despliegue estático de Nuxt es aburridamente refrescante.
