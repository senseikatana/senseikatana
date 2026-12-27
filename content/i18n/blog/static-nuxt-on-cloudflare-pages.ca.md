---
locale: ca
slug: static-nuxt-on-cloudflare-pages
title: 'Nuxt estàtic a Cloudflare Pages sense sorpreses'
date: '2026-04-09'
readingTime: '5 min de lectura'
description: 'Capçaleres, redireccions i route rules que mantenen previsible un lloc Nuxt generat en producció.'
tags: ['nuxt', 'cloudflare', 'deployment', 'typescript']
cover: '/img/blog/cloudflare-pages-nuxt.svg'
coverAlt: 'Un build de Nuxt pujant a nodes perimetrals al costat de targetes de redireccions i capçaleres'
pinned: false
draft: false
---

# Nuxt estàtic a Cloudflare Pages sense sorpreses

Un build estàtic de Nuxt és ràpid i barat d’allotjar. La majoria de sorpreses en producció no venen de Nuxt: venen dels fitxers que envolten el build i dels llocs on redireccions, capçaleres i URL canòniques no coincideixen.

## Decideix l’output estàtic de forma explícita

Prerenderitza les rutes que coneixes en temps de build i mantén el resultat portable. Un desplegament estàtic no hauria de dependre que un servidor Node estigui despert a cada petició.

```typescript
// nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    '/work': { redirect: { to: '/works', statusCode: 301 } },
    '/work/**': { redirect: { to: '/works/**', statusCode: 301 } },
  },
})
```

Si el lloc també corre en un servidor Node/Nitro, aquestes regles gestionen les redireccions allà. A Cloudflare Pages, l’allotjament estàtic llegeix `public/_redirects`.

## Reflecteix les redireccions als dos llocs

És fàcil que `public/_redirects` i `routeRules` se separin amb el temps. Mantén-los junts al mateix repositori i revisa tots dos cada vegada que canviï una URL antiga.

```text
# public/_redirects
/work /works 301
/work/* /works/:splat 301
/affiliate/* /resources/:splat 301
```

El fitxer estàtic fa servir la sintaxi de Cloudflare i `routeRules` la de Nuxt. Describen el mateix contracte: els enllaços externs i els resultats de cerca no han d’acabar mai en un 404 després d’un canvi de nom.

## Posa les capçaleres al perímetre

Les capçaleres de seguretat i memòria cau pertanyen a `public/_headers` en desplegaments estàtics. Mantén les regles petites i explícites en lloc de copiar una plantilla genèrica enorme.

```text
# public/_headers
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/_nuxt/*
  Cache-Control: public, max-age=31536000, immutable
```

Els assets amb hash es poden posar en memòria cau de forma agressiva. L’HTML ha de mantenir una memòria cau més curta perquè un desplegament es vegi sense esperar que caduqui una còpia antiga.

## Mantén sincronitzades les URL canòniques i l’i18n

Cada ruta localitzada necessita la seva pròpia URL canònica, no l’anglesa. Genera la ruta amb els mateixos helpers d’idioma que fa servir la interfície perquè capçalera, sitemap i enllaços interns no es puguin contradir.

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

## Comprova l’output abans de desplegar

Abans de desplegar, construeix en local i revisa els fitxers que s’enviaran de debò:

```bash
bun run build
ls .output/public
grep -R "301" .output/public/_redirects
```

Després comprova unes quantes URL reals després del desplegament: una ruta canviada de nom, una pàgina localitzada i un asset amb hash. Si l’estat de redirecció, la capçalera de memòria cau i l’etiqueta canònica coincideixen, un desplegament estàtic de Nuxt és avorridament refrescant.
