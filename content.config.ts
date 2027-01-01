import { defineCollection, defineContentConfig, z } from '@nuxt/content'

const workSchema = z.object({
  title: z.string(),
  summary: z.string(),
  description: z.string().default(''),
  tags: z.array(z.string()).default([]),
  liveUrl: z.string().default(''),
  sourceUrl: z.string().default(''),
  year: z.string().default(''),
  role: z.string().default(''),
  client: z.string().default(''),
  category: z.string().default(''),
  // Tipos de proyecto (filtros del índice de works). Son etiquetas estables,
  // iguales en todos los idiomas: Web app, Platform, ERP, Tool, Open source…
  disciplines: z.array(z.string()).default([]),
  sortOrder: z.number().default(99),
  featured: z.boolean().default(false),
  cover: z.string().default(''),
  coverAlt: z.string().default(''),
  sections: z
    .array(
      z.object({
        title: z.string(),
        body: z.string(),
      }),
    )
    .default([]),
  // Métricas de resultado del caso de estudio (bloque "resultados").
  results: z
    .array(
      z.object({
        label: z.string(),
        value: z.string(),
      }),
    )
    .default([]),
  shots: z
    .array(
      z.object({
        src: z.string(),
        alt: z.string().default(''),
      }),
    )
    .default([]),
})

const serviceSchema = z.object({
  title: z.string(),
  description: z.string().default(''),
  summary: z.string().default(''),
  icon: z.string().default(''),
  // Promesa concreta del servicio, en el idioma del documento. El hero del
  // home la hace rotar bajo su CTA: por eso los servicios son la fuente de
  // las frases del hero y no los diccionarios.
  heroLine: z.string().default(''),
  order: z.number().default(99),
})

const blogSchema = z.object({
  title: z.string(),
  date: z.string().default(''),
  readingTime: z.string().default(''),
  // `excerpt` está reservado en Nuxt Content (se genera desde el
  // cuerpo), así que el resumen vive en `description`.
  description: z.string().default(''),
  tags: z.array(z.string()).default([]),
  cover: z.string().default(''),
  coverAlt: z.string().default(''),
  pinned: z.boolean().default(false),
  draft: z.boolean().default(false),
})

const legalSchema = z.object({
  title: z.string(),
  description: z.string().default(''),
  kicker: z.string().default(''),
  // Orden de los documentos en el índice legal (aviso, privacidad, cookies…).
  order: z.number().default(99),
  draft: z.boolean().default(false),
})

const localized = <T extends z.ZodRawShape>(shape: T) =>
  z.object({
    locale: z.enum(['es', 'ca']),
    slug: z.string(),
    ...shape,
  })

/**
 * Colecciones del sitio. Cada una refleja la misma estructura de datos que
 * usa senseikatana.com: works (casos de estudio), services, blog y legal.
 * Las variantes `*I18n` guardan las traducciones (español y catalán) con el
 * mismo esquema y el idioma/slug original como claves.
 */
export default defineContentConfig({
  collections: {
    works: defineCollection({
      type: 'page',
      source: 'works/*.md',
      schema: workSchema,
    }),
    worksI18n: defineCollection({
      type: 'page',
      source: 'i18n/works/*.md',
      schema: localized(workSchema.shape),
    }),
    services: defineCollection({
      type: 'page',
      source: 'services/*.md',
      schema: serviceSchema,
    }),
    servicesI18n: defineCollection({
      type: 'page',
      source: 'i18n/services/*.md',
      schema: localized(serviceSchema.shape),
    }),
    blog: defineCollection({
      type: 'page',
      source: 'blog/*.md',
      schema: blogSchema,
    }),
    blogI18n: defineCollection({
      type: 'page',
      source: 'i18n/blog/*.md',
      schema: localized(blogSchema.shape),
    }),
    legal: defineCollection({
      type: 'page',
      source: 'legal/*.md',
      schema: legalSchema,
    }),
    legalI18n: defineCollection({
      type: 'page',
      source: 'i18n/legal/*.md',
      schema: localized(legalSchema.shape),
    }),
  },
})
