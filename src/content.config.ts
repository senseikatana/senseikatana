import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'zod';

const workSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  client: z.string().min(1),
  year: z.number().int().min(2000).max(2100),
  role: z.string().min(1),
  timeline: z.string().min(1),
  team: z.string().min(1),
  readingTime: z.number().int().positive(),
  tags: z.array(z.string().min(1)).min(1),
  cover: z.url().optional(),
  testimonial: z
    .object({
      quote: z.string().min(1),
      author: z.string().min(1),
    })
    .optional(),
  results: z
    .array(
      z.object({
        value: z.string().min(1),
        label: z.string().min(1),
      }),
    )
    .default([]),
  draft: z.boolean().default(false),
});

const works = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/works' }),
  schema: workSchema,
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    date: z.coerce.date(),
    tags: z.array(z.string().min(1)).default([]),
    readingTime: z.number().int().positive(),
    draft: z.boolean().default(false),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
    features: z.array(z.string().min(1)).min(1),
    order: z.number().int().default(0),
    draft: z.boolean().default(false),
  }),
});

const docs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/docs' }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().optional(),
    group: z.string().min(1),
    order: z.number().int().default(0),
    draft: z.boolean().default(false),
  }),
});

export const collections = { works, blog, services, docs };
