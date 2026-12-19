import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

/**
 * Portfolio data model on Neon Postgres.
 *
 * The auth-owned tables live in the `neon_auth` schema and are managed by Neon
 * Auth (Managed Better Auth). `admin_owner.user_id` references
 * `neon_auth."user"(id)`; that foreign key is added in the SQL migration so
 * drizzle-kit never tries to create the auth schema itself.
 *
 * Column names intentionally match the previous REST rows (snake_case) so the
 * frontend row shapes stay unchanged.
 */

export const contactMessages = pgTable(
  'contact_messages',
  {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    message: text('message').notNull(),
    created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    is_read: boolean('is_read').notNull().default(false),
  },
  (table) => [
    check('contact_messages_name_check', sql`length(trim(${table.name})) between 2 and 120`),
    check(
      'contact_messages_email_check',
      sql`length(trim(${table.email})) between 5 and 254 and ${table.email} like '%_@_%.__%'`,
    ),
    check(
      'contact_messages_message_check',
      sql`length(trim(${table.message})) between 20 and 4000`,
    ),
    index('contact_messages_created_idx').on(table.created_at),
  ],
);

export const adminOwner = pgTable(
  'admin_owner',
  {
    id: integer('id').primaryKey(),
    user_id: uuid('user_id').notNull(),
    email: text('email').notNull(),
    created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [check('admin_owner_id_check', sql`${table.id} = 1`)],
);

export const projects = pgTable(
  'projects',
  {
    id: serial('id').primaryKey(),
    title: text('title').notNull(),
    slug: text('slug').notNull().unique(),
    summary: text('summary').notNull(),
    description: text('description').notNull(),
    tags: text('tags').notNull().default('[]'),
    image_url: text('image_url').notNull().default(''),
    image_alt: text('image_alt').notNull().default(''),
    live_url: text('live_url').notNull().default(''),
    source_url: text('source_url').notNull().default(''),
    year: text('year').notNull().default(''),
    role: text('role').notNull().default(''),
    client: text('client').notNull().default(''),
    challenge: text('challenge').notNull().default(''),
    approach: text('approach').notNull().default(''),
    outcome: text('outcome').notNull().default(''),
    sort_order: integer('sort_order').notNull().default(0),
    featured: boolean('featured').notNull().default(false),
    created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check('projects_title_check', sql`length(trim(${table.title})) between 2 and 120`),
    check(
      'projects_slug_check',
      sql`length(${table.slug}) between 2 and 80 and ${table.slug} not like '% %'`,
    ),
    check('projects_summary_check', sql`length(trim(${table.summary})) between 10 and 400`),
    check(
      'projects_description_check',
      sql`length(trim(${table.description})) between 10 and 8000`,
    ),
    index('projects_order_idx').on(table.featured, table.sort_order, table.created_at),
  ],
);

export const projectShots = pgTable(
  'project_shots',
  {
    id: serial('id').primaryKey(),
    project_id: integer('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    image_url: text('image_url').notNull().default(''),
    caption: text('caption').notNull().default(''),
    sort_order: integer('sort_order').notNull().default(0),
    created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('project_shots_order_idx').on(table.project_id, table.sort_order)],
);

export const resumeFile = pgTable(
  'resume_file',
  {
    id: integer('id').primaryKey(),
    file_url: text('file_url').notNull(),
    file_name: text('file_name').notNull(),
    updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check('resume_file_id_check', sql`${table.id} = 1`),
    check('resume_file_url_check', sql`length(trim(${table.file_url})) > 0`),
    check('resume_file_name_check', sql`length(trim(${table.file_name})) > 0`),
  ],
);

export const resumeDownloads = pgTable(
  'resume_downloads',
  {
    id: serial('id').primaryKey(),
    source: text('source').notNull().default('hero'),
    downloaded_at: timestamp('downloaded_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'resume_downloads_source_check',
      sql`${table.source} in ('hero', 'contact', 'footer', 'admin')`,
    ),
    index('resume_downloads_time_idx').on(table.downloaded_at),
  ],
);

export const skills = pgTable(
  'skills',
  {
    id: serial('id').primaryKey(),
    category: text('category').notNull(),
    name: text('name').notNull(),
    sort_order: integer('sort_order').notNull().default(0),
    created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'skills_category_check',
      sql`${table.category} in ('frontend', 'backend', 'design', 'tooling')`,
    ),
    check('skills_name_check', sql`length(trim(${table.name})) between 1 and 40`),
    index('skills_order_idx').on(table.category, table.sort_order),
  ],
);

/**
 * Single-row version counter bumped by triggers on every content table. The
 * SSE endpoint polls this instead of relying on LISTEN/NOTIFY, which needs an
 * always-on compute.
 */
export const dataVersion = pgTable(
  'data_version',
  {
    id: integer('id').primaryKey(),
    version: bigint('version', { mode: 'number' }).notNull().default(1),
    updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [check('data_version_id_check', sql`${table.id} = 1`)],
);
