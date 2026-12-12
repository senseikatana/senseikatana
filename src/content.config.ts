import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'zod';

/**
 * Case studies shipped with the site. The live `projects` table in autobase
 * takes over on the client whenever it has rows; these files are the build
 * output and the fallback when the backend is empty or unreachable.
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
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

export const collections = { projects, blog, services };
