---
title: 'Static Nuxt on Cloudflare Pages Without Surprises'
date: '2026-04-09'
readingTime: '5 min'
description: 'Headers, redirects and route rules that keep a generated Nuxt site predictable in production.'
tags: ['nuxt', 'cloudflare', 'deployment', 'typescript']
cover: '/img/blog/cloudflare-pages-nuxt.svg'
coverAlt: 'A generated Nuxt build uploading to edge nodes together with redirect and header cards'
pinned: false
draft: false
---

# Static Nuxt on Cloudflare Pages Without Surprises

A static Nuxt build is fast and cheap to host. Most production surprises do not come from Nuxt itself: they come from the files around the build and the places where redirects, headers and canonical URLs disagree.

## Decide on static output explicitly

Prerender the routes you know at build time and keep the output portable. A static deployment should not depend on a Node server being awake for every request.

```typescript
// nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    '/work': { redirect: { to: '/works', statusCode: 301 } },
    '/work/**': { redirect: { to: '/works/**', statusCode: 301 } },
  },
})
```

If the site also runs on a Node/Nitro server, those rules handle redirects there. On Cloudflare Pages, the static host reads `public/_redirects` instead.

## Mirror redirects in both places

`public/_redirects` and `routeRules` are easy to let drift. Keep them side by side in the same repository and review both whenever an old URL changes.

```text
# public/_redirects
/work /works 301
/work/* /works/:splat 301
/affiliate/* /resources/:splat 301
```

The static file uses Cloudflare's syntax while `routeRules` uses Nuxt's. They describe the same contract: external links and search results should never land on a 404 after a rename.

## Put headers at the edge

Security and cache headers belong in `public/_headers` for static deployments. Keep the rules small and explicit instead of copying a long generic template.

```text
# public/_headers
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/_nuxt/*
  Cache-Control: public, max-age=31536000, immutable
```

Hashed assets can be cached aggressively. HTML should keep a shorter cache so a deploy becomes visible without waiting for an old copy to expire.

## Keep canonical URLs and i18n in sync

Every localized route needs its own canonical URL, not the English one. Generate the path from the same locale helpers the UI uses so the header, sitemap and internal links cannot disagree.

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

## Smoke-check the built output

Before deploying, build locally and check the files that will actually ship:

```bash
bun run build
ls .output/public
grep -R "301" .output/public/_redirects
```

Then check a few real URLs after the deploy: a renamed route, a localized page and a hashed asset. If the redirect status, the cache header and the canonical tag all agree, a static Nuxt deploy is refreshingly boring.
