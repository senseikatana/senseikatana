---
title: 'Content Collections in Three Languages'
date: '2025-10-12'
readingTime: '4 min'
description: 'How to model, query and render translated content in Nuxt Content v3 without duplicating pages or losing routes.'
tags: ['nuxt', 'content', 'i18n', 'typescript']
cover: '/img/blog/i18n-content-collections.svg'
coverAlt: "Three overlapping content cards labelled EN, ES and CA connected by thin lines"
pinned: true
draft: false
---

# Content Collections in Three Languages

A portfolio in one language is simple. The moment you add Spanish and Catalan the hard question is not translation — it is keeping one model while routes, queries and components stay predictable.

## One schema, three files

Instead of duplicating pages or inventing a second CMS, the English collection stays as the source of truth and every translation lives in a parallel `*I18n` collection with two extra keys: `locale` and `slug`.

```typescript
// content.config.ts
const localized = <T extends z.ZodRawShape>(shape: T) =>
  z.object({
    locale: z.enum(['es', 'ca']),
    slug: z.string(),
    ...shape,
  })

export default defineContentConfig({
  collections: {
    blog: defineCollection({ type: 'page', source: 'blog/*.md', schema: blogSchema }),
    blogI18n: defineCollection({
      type: 'page',
      source: 'i18n/blog/*.md',
      schema: localized(blogSchema.shape),
    }),
  },
})
```

Keeping the same shape through a helper means a new field lands in English and in both translations at once. No drift between schemas, no forgotten column.

## Query by locale, link by route

The UI never links to `/i18n/blog/...`. A small helper picks the collection for the active locale and restores the public path before returning the document:

```typescript
async function getPosts(locale: LocaleCode) {
  if (locale === 'en') return await queryCollection('blog').all()

  const rows = await queryCollection('blogI18n')
    .where('locale', '=', locale)
    .all()

  return rows.map((row) => ({ ...row, path: `/blog/${row.slug}` }))
}
```

With that mapping in place, cards, breadcrumbs and `data-testid` attributes keep working without a single conditional in the templates.

## Pages stay still, content changes

On pages without translated URLs the language switch only writes the preference and re-queries the active collection. The route does not change, the scroll position does not jump and the browser never reloads.

There is one trap worth calling out: async data keys must include the locale. Otherwise Nuxt reuses the English payload after the switch.

```typescript
const { t, locale } = useI18n()

const { data: posts } = await useAsyncData(
  'blog-index',
  () => fetchBlogPosts(locale.value),
  { watch: [locale] },
)
```

## What I would keep

- One schema for every locale, with a shared helper rather than copy-paste.
- Logical paths restored in one place, never scattered across components.
- Fallback to English when a translation is missing, so a draft never breaks a route.
- Dates formatted with the active locale, not baked into the content.

Three languages are not three websites. They are one site choosing the right file at request time.
