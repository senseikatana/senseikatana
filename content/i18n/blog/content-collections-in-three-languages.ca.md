---
locale: ca
slug: content-collections-in-three-languages
title: Col·leccions de contingut en tres idiomes
date: '2025-10-12'
readingTime: 4 min de lectura
description: Com modelar, consultar i renderitzar contingut traduït a Nuxt Content v3 sense duplicar pàgines ni perdre rutes.
tags:
  - nuxt
  - content
  - i18n
  - typescript
cover: /img/blog/i18n-content-collections.svg
coverAlt: Tres targetes de contingut superposades amb les etiquetes EN, ES i CA connectades per línies fines
pinned: false
draft: false
---

# Col·leccions de contingut en tres idiomes

Un portfolio en un sol idioma és senzill. En el moment en què afegeixes castellà i català la pregunta difícil no és la traducció: és mantenir un únic model mentre les rutes, les consultes i els components continuen sent previsibles.

## Un esquema, tres fitxers

En lloc de duplicar pàgines o inventar un segon CMS, la col·lecció en anglès continua sent la font de veritat i cada traducció viu en una col·lecció paral·lela `*I18n` amb dues claus extra: `locale` i `slug`.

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

Compartir la forma mitjançant un helper fa que un camp nou arribi a l’anglès i a les dues traduccions alhora. Sense deriva entre esquemes ni columnes oblidades.

## Consultar per idioma, enllaçar per ruta

La interfície mai enllaça a `/i18n/blog/...`. Un helper petit tria la col·lecció de l’idioma actiu i restaura la ruta pública abans de retornar el document:

```typescript
async function getPosts(locale: LocaleCode) {
  if (locale === 'en') return await queryCollection('blog').all()

  const rows = await queryCollection('blogI18n')
    .where('locale', '=', locale)
    .all()

  return rows.map((row) => ({ ...row, path: `/blog/${row.slug}` }))
}
```

Amb aquest mapatge al seu lloc, les targetes, els fils d’Ariadna i els atributs `data-testid` continuen funcionant sense cap condicional a les plantilles.

## Les pàgines no es mouen, el contingut canvia

A les pàgines sense URL traduïda el selector d’idioma només desa la preferència i torna a consultar la col·lecció activa. La ruta no canvia, la posició de scroll no salta i el navegador no recarrega.

Hi ha una trampa que val la pena assenyalar: les claus de les dades asíncrones han d’incloure l’idioma. Si no, Nuxt reutilitza la càrrega en anglès després del canvi.

```typescript
const { t, locale } = useI18n()

const { data: posts } = await useAsyncData(
  'blog-index',
  () => fetchBlogPosts(locale.value),
  { watch: [locale] },
)
```

## El que em quedaria

- Un esquema per a tots els idiomes, amb un helper compartit en lloc de copiar i enganxar.
- Rutes lògiques restaurades en un sol lloc, mai repartides per components.
- Fallback a l’anglès quan falta una traducció, perquè un esborrany no trenqui mai una ruta.
- Dates formatades amb l’idioma actiu, no cuinades dins del contingut.

Tres idiomes no són tres webs. Són una sola web triant el fitxer correcte a cada petició.
