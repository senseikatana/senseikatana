---
locale: es
slug: content-collections-in-three-languages
title: Colecciones de contenido en tres idiomas
date: '2025-10-12'
readingTime: 4 min de lectura
description: Cómo modelar, consultar y renderizar contenido traducido en Nuxt Content v3 sin duplicar páginas ni perder rutas.
tags:
  - nuxt
  - content
  - i18n
  - typescript
cover: /img/blog/i18n-content-collections.svg
coverAlt: Tres tarjetas de contenido superpuestas con las etiquetas EN, ES y CA conectadas por líneas finas
pinned: false
draft: false
---

# Colecciones de contenido en tres idiomas

Un portfolio en un solo idioma es sencillo. En cuanto añades castellano y catalán la pregunta difícil no es la traducción: es mantener un único modelo mientras las rutas, las consultas y los componentes siguen siendo previsibles.

## Un esquema, tres archivos

En vez de duplicar páginas o inventar un segundo CMS, la colección en inglés sigue siendo la fuente de verdad y cada traducción vive en una colección paralela `*I18n` con dos claves extra: `locale` y `slug`.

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

Compartir la forma mediante un helper hace que un campo nuevo aterrice en inglés y en las dos traducciones a la vez. Sin deriva entre esquemas ni columnas olvidadas.

## Consultar por idioma, enlazar por ruta

La interfaz nunca enlaza a `/i18n/blog/...`. Un helper pequeño elige la colección del idioma activo y restaura la ruta pública antes de devolver el documento:

```typescript
async function getPosts(locale: LocaleCode) {
  if (locale === 'en') return await queryCollection('blog').all()

  const rows = await queryCollection('blogI18n')
    .where('locale', '=', locale)
    .all()

  return rows.map((row) => ({ ...row, path: `/blog/${row.slug}` }))
}
```

Con ese mapeo en su sitio, las tarjetas, las migas y los atributos `data-testid` siguen funcionando sin un solo condicional en las plantillas.

## Las páginas no se mueven, el contenido cambia

En páginas sin URL traducida el selector de idioma solo guarda la preferencia y vuelve a consultar la colección activa. La ruta no cambia, la posición de scroll no salta y el navegador no recarga.

Hay una trampa que conviene señalar: las claves de los datos asíncronos tienen que incluir el idioma. Si no, Nuxt reutiliza la carga en inglés después del cambio.

```typescript
const { t, locale } = useI18n()

const { data: posts } = await useAsyncData(
  'blog-index',
  () => fetchBlogPosts(locale.value),
  { watch: [locale] },
)
```

## Lo que me quedaría

- Un esquema para todos los idiomas, con un helper compartido en vez de copiar y pegar.
- Rutas lógicas restauradas en un solo sitio, nunca repartidas por componentes.
- Fallback al inglés cuando falta una traducción, para que un borrador nunca rompa una ruta.
- Fechas formateadas con el idioma activo, no cocinadas dentro del contenido.

Tres idiomas no son tres webs. Son una sola web eligiendo el archivo correcto en cada petición.
