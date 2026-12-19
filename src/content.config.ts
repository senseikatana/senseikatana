import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'zod';

/**
 * Case studies (WORKS) shipped with the site. The live `projects` table in
 * autobase takes over on the client whenever it has rows; these files are the
 * build output and the fallback when the backend is empty or unreachable.
 */
const works = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/works' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    /** Plain-text brief shown at the top of the project page. Falls back to the Markdown body. */
    description: z.string().default(''),
    tags: z.array(z.string()).default([]),
    image: z.string().default(''),
    imageAlt: z.string().default(''),
    liveUrl: z.string().default(''),
    sourceUrl: z.string().default(''),
    year: z.string().default(''),
    role: z.string().default(''),
    client: z.string().default(''),
    challenge: z.string().default(''),
    approach: z.string().default(''),
    outcome: z.string().default(''),
    sortOrder: z.number().int().default(0),
    featured: z.boolean().default(false),
    shots: z.array(z.object({ imageUrl: z.string(), caption: z.string().default('') })).default([]),
  }),
});

/** Journal posts, rendered at /blog and /blog/[slug]. */
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    readingTime: z.string(),
    excerpt: z.string(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

/** Services: cards on the home page and detail pages at /services/[slug]. */
const services = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** A key of SERVICE_ICONS in src/lib/portfolio-data.ts. */
    icon: z.string().default('compass'),
    order: z.number().int().default(0),
  }),
});

/** Static content pages rendered at /p/[slug] from Markdown. */
const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(''),
    kicker: z.string().default('page'),
    updated: z.coerce.date().optional(),
    draft: z.boolean().default(false),
  }),
});

/**
 * Hotmart courses and infoproducts promoted on /affiliate. Drafts stay hidden
 * from the listing, the dropdown and /affiliate/[slug].
 */
const affiliate = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/affiliate' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    category: z.string().default('infoproduct'),
    image: z.string().default(''),
    imageAlt: z.string().default(''),
    hotmartUrl: z.string().default(''),
    price: z.string().default(''),
    commission: z.string().default(''),
    featured: z.boolean().default(false),
    order: z.number().int().default(0),
    draft: z.boolean().default(false),
  }),
});

export const collections = { works, blog, services, pages, affiliate };
