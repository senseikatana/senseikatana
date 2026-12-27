---
title: 'Predictable Slugs Across Locales'
date: '2025-11-19'
readingTime: '3 min'
description: 'Decoupling file paths from public URLs so renaming a translation never breaks external links.'
tags: ['nuxt', 'content', 'i18n', 'typescript']
cover: '/img/blog/locale-slug-routing.svg'
coverAlt: 'Three language nodes mapping into a single canonical slug route'
pinned: false
draft: false
---

# Predictable Slugs Across Locales

Translated filenames drift fast. Canonical slugs keep redirects, sitemaps and analytics aligned across every locale.

## Store the route key in frontmatter

Treat `slug` as a contract rather than a folder artifact. Localized entries can adapt phrasing while preserving the same route identifier.

```typescript
interface RouteTarget {
  locale: LocaleCode
  slug: string
}

// Centraliza la ruta pública para evitar enlaces rotos entre idiomas
export function toBlogPath({ slug }: RouteTarget): string {
  return `/blog/${slug}`
}