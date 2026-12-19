CREATE TABLE "admin_owner" (
	"id" integer PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"email" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_owner_id_check" CHECK ("admin_owner"."id" = 1)
);
--> statement-breakpoint
CREATE TABLE "contact_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"message" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"is_read" boolean DEFAULT false NOT NULL,
	CONSTRAINT "contact_messages_name_check" CHECK (length(trim("contact_messages"."name")) between 2 and 120),
	CONSTRAINT "contact_messages_email_check" CHECK (length(trim("contact_messages"."email")) between 5 and 254 and "contact_messages"."email" like '%_@_%.__%'),
	CONSTRAINT "contact_messages_message_check" CHECK (length(trim("contact_messages"."message")) between 20 and 4000)
);
--> statement-breakpoint
CREATE TABLE "data_version" (
	"id" integer PRIMARY KEY NOT NULL,
	"version" bigint DEFAULT 1 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "data_version_id_check" CHECK ("data_version"."id" = 1)
);
--> statement-breakpoint
CREATE TABLE "project_shots" (
	"id" serial PRIMARY KEY NOT NULL,
	"project_id" integer NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"caption" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"summary" text NOT NULL,
	"description" text NOT NULL,
	"tags" text DEFAULT '[]' NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"image_alt" text DEFAULT '' NOT NULL,
	"live_url" text DEFAULT '' NOT NULL,
	"source_url" text DEFAULT '' NOT NULL,
	"year" text DEFAULT '' NOT NULL,
	"role" text DEFAULT '' NOT NULL,
	"client" text DEFAULT '' NOT NULL,
	"challenge" text DEFAULT '' NOT NULL,
	"approach" text DEFAULT '' NOT NULL,
	"outcome" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "projects_slug_unique" UNIQUE("slug"),
	CONSTRAINT "projects_title_check" CHECK (length(trim("projects"."title")) between 2 and 120),
	CONSTRAINT "projects_slug_check" CHECK (length("projects"."slug") between 2 and 80 and "projects"."slug" not like '% %'),
	CONSTRAINT "projects_summary_check" CHECK (length(trim("projects"."summary")) between 10 and 400),
	CONSTRAINT "projects_description_check" CHECK (length(trim("projects"."description")) between 10 and 8000)
);
--> statement-breakpoint
CREATE TABLE "resume_downloads" (
	"id" serial PRIMARY KEY NOT NULL,
	"source" text DEFAULT 'hero' NOT NULL,
	"downloaded_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "resume_downloads_source_check" CHECK ("resume_downloads"."source" in ('hero', 'contact', 'footer', 'admin'))
);
--> statement-breakpoint
CREATE TABLE "resume_file" (
	"id" integer PRIMARY KEY NOT NULL,
	"file_url" text NOT NULL,
	"file_name" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "resume_file_id_check" CHECK ("resume_file"."id" = 1),
	CONSTRAINT "resume_file_url_check" CHECK (length(trim("resume_file"."file_url")) > 0),
	CONSTRAINT "resume_file_name_check" CHECK (length(trim("resume_file"."file_name")) > 0)
);
--> statement-breakpoint
CREATE TABLE "skills" (
	"id" serial PRIMARY KEY NOT NULL,
	"category" text NOT NULL,
	"name" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "skills_category_check" CHECK ("skills"."category" in ('frontend', 'backend', 'design', 'tooling')),
	CONSTRAINT "skills_name_check" CHECK (length(trim("skills"."name")) between 1 and 40)
);
--> statement-breakpoint
ALTER TABLE "project_shots" ADD CONSTRAINT "project_shots_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "contact_messages_created_idx" ON "contact_messages" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "project_shots_order_idx" ON "project_shots" USING btree ("project_id","sort_order");--> statement-breakpoint
CREATE INDEX "projects_order_idx" ON "projects" USING btree ("featured","sort_order","created_at");--> statement-breakpoint
CREATE INDEX "resume_downloads_time_idx" ON "resume_downloads" USING btree ("downloaded_at");--> statement-breakpoint
CREATE INDEX "skills_order_idx" ON "skills" USING btree ("category","sort_order");
-- Neon-specific wiring: owner FK points at the Managed Better Auth user id.
ALTER TABLE "admin_owner" ADD CONSTRAINT "admin_owner_user_id_neon_auth_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "neon_auth"."user"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint

-- Live-update inbox: a single version row bumped by triggers on content tables.
INSERT INTO "data_version" ("id", "version") VALUES (1, 1) ON CONFLICT ("id") DO NOTHING;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION "public"."bump_data_version"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE "public"."data_version" SET "version" = "version" + 1, "updated_at" = now() WHERE "id" = 1;
  RETURN NULL;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER "projects_data_version" AFTER INSERT OR UPDATE OR DELETE ON "projects" FOR EACH STATEMENT EXECUTE FUNCTION "public"."bump_data_version"();
--> statement-breakpoint
CREATE TRIGGER "project_shots_data_version" AFTER INSERT OR UPDATE OR DELETE ON "project_shots" FOR EACH STATEMENT EXECUTE FUNCTION "public"."bump_data_version"();
--> statement-breakpoint
CREATE TRIGGER "skills_data_version" AFTER INSERT OR UPDATE OR DELETE ON "skills" FOR EACH STATEMENT EXECUTE FUNCTION "public"."bump_data_version"();
--> statement-breakpoint
CREATE TRIGGER "contact_messages_data_version" AFTER INSERT OR UPDATE OR DELETE ON "contact_messages" FOR EACH STATEMENT EXECUTE FUNCTION "public"."bump_data_version"();
--> statement-breakpoint

-- Seeded portfolio projects (same content as the previous production database).
INSERT INTO "projects" ("id", "title", "slug", "summary", "description", "tags", "image_url", "image_alt", "live_url", "source_url", "year", "role", "client", "challenge", "approach", "outcome", "sort_order", "featured", "created_at", "updated_at") VALUES
  (1, 'Empresa Plana', 'empresaplana', 'Public site and internal panel over one data model: the team publishes, the site serves static.', 'The public site and internal content management lived in two worlds: duplicated content, hand-made changes and no single source of truth.

An Astro site with ES/CA i18n and a private panel over the same data model (Prisma + InsForge): server-side auth, content management and deployment on Cloudflare.', '["astro", "typescript", "prisma", "insforge", "cloudflare", "tailwind"]', '', '', 'https://empresaplana.cat', 'https://github.com/senseikatana/empresaplana.cat', '2026', 'Technical design & full-stack implementation', 'Empresa Plana · transport and logistics', 'The public site and internal content management lived in two worlds: duplicated content, hand-made changes and no single source of truth.', 'An Astro site with ES/CA i18n and a private panel over the same data model (Prisma + InsForge): server-side auth, content management and deployment on Cloudflare.', 'One model for site and back office: the team publishes from the panel while the site serves static content, with no manual rebuilds.', 1, true, '2026-12-19T18:37:43.153+00:00', '2026-12-19T18:37:43.153+00:00'),
  (2, 'ERP-Lite', 'erp-lite', 'Multi-company ERP with a FastAPI API and Nuxt front end: sales, purchasing, warehouse and transport in one system.', 'Several companies, one ERP: sales, purchasing, warehouse and transport without mixing data between legal entities.

A FastAPI API with SQLAlchemy and JWT, a Nuxt front end with Pinia and i18n, Docker Compose for development and versioned migrations.', '["fastapi", "python", "nuxt", "typescript", "postgresql", "docker"]', '', '', '', 'https://github.com/senseikatana/erp-lite-dashboard', '2026', 'Architecture & full-stack development', 'ERP-Lite · ERP / operations', 'Several companies, one ERP: sales, purchasing, warehouse and transport without mixing data between legal entities.', 'A FastAPI API with SQLAlchemy and JWT, a Nuxt front end with Pinia and i18n, Docker Compose for development and versioned migrations.', 'A multi-company base with separated modules and one front end for sales, purchasing and stock operations.', 2, true, '2026-12-19T18:37:43.153+00:00', '2026-12-19T18:37:43.153+00:00'),
  (3, 'POS System', 'pos-system', 'Point of sale configurable per business domain, with a hexagonal core and atomic transactions.', 'A point of sale that works equally well for hardware, retail and electronics without forking the codebase for every client.

A framework-agnostic domain core, ports and adapters, Prisma with atomic transactions, RBAC and domain events. Barcode scanner and customer account credit.', '["nuxt", "vue", "typescript", "prisma", "postgresql", "tailwind"]', '', '', '', 'https://github.com/senseikatana/pos-system', '2026', 'Architecture & full-stack development', 'POS System · retail / point of sale', 'A point of sale that works equally well for hardware, retail and electronics without forking the codebase for every client.', 'A framework-agnostic domain core, ports and adapters, Prisma with atomic transactions, RBAC and domain events. Barcode scanner and customer account credit.', 'A core configurable through product and unit metadata, with sales, customer debt and cash closing in the same transaction.', 3, true, '2026-12-19T18:37:43.153+00:00', '2026-12-19T18:37:43.153+00:00'),
  (4, 'KatanaKit JS', 'katanakit-js', 'Framework-agnostic TypeScript service toolkit built on hexagonal architecture, with safe results and adapter subpath exports.', 'KatanaKit JS is a framework-agnostic TypeScript service toolkit. It gives applications a small core with clear boundaries instead of another wrapper around a framework.

The core depends on nothing: domain rules and use cases expose ports, and adapters live behind subpath exports.', '["typescript", "bun", "architecture", "open source"]', '', '', '', 'https://github.com/senseikatana/katanakit-js', '2026', 'Author & maintainer', 'Open source · KatanaKit', 'Service code often couples business rules to the framework, the HTTP client and the database, so swapping any of them becomes a rewrite.', 'A hexagonal core with explicit ports, safe result types instead of thrown exceptions, singleton facades for infrastructure and adapter subpath exports so applications only load what they use.', 'A reusable TypeScript toolkit documented as code, with architecture decision records covering hexagonal boundaries, adapters and WordPress role handling.', 4, false, '2026-12-19T18:37:43.153+00:00', '2026-12-19T18:37:43.153+00:00'),
  (5, 'Hueplay', 'hueplay', 'Interactive tool for reading the difference between HSL and OKLCH.', 'An interactive playground that puts both colour models side by side so you can move a colour and see how the numbers and the perceived result change.', '["typescript", "color", "tooling", "open source"]', '', '', '', 'https://github.com/senseikatana/hueplay', '2026', 'Build', 'Open source · personal tool', 'HSL is familiar but perceptually uneven, while OKLCH is more consistent but harder to reason about when you are coming from HSL values.', 'An interactive playground that puts both colour models side by side so you can move a colour and see how the numbers and the perceived result change.', 'A small tool for designers and developers to compare HSL and OKLCH in practice instead of reading definitions.', 5, false, '2026-12-19T18:37:43.153+00:00', '2026-12-19T18:37:43.153+00:00'),
  (6, 'Plate Numerology', 'numplate', 'Numerology plate generator, built as a side project.', 'A numerology plate generator built for the fun of shipping something small from start to finish.', '["side project", "typescript", "open source"]', '', '', '', 'https://github.com/senseikatana/numplate', '2026', 'Build', 'Personal project', 'A small experiment in turning a playful idea into a working generator without over-engineering it.', 'A focused side project with a small domain model and a simple interface, built to stay maintainable.', 'A working generator released as an open-source side project.', 6, false, '2026-12-19T18:37:43.153+00:00', '2026-12-19T18:37:43.153+00:00')
on conflict ("id") do nothing;
--> statement-breakpoint
SELECT setval(pg_get_serial_sequence('projects', 'id'), GREATEST((SELECT COALESCE(MAX(id), 1) FROM projects), 1), true);
--> statement-breakpoint

-- Seeded stack list.
INSERT INTO "skills" ("id", "category", "name", "sort_order") VALUES
  (1, 'frontend', 'astro', 1),
  (2, 'frontend', 'nuxt 4', 2),
  (3, 'frontend', 'vue', 3),
  (4, 'frontend', 'react', 4),
  (5, 'frontend', 'typescript', 5),
  (6, 'frontend', 'tailwind css', 6),
  (7, 'frontend', 'scss', 7),
  (8, 'backend', 'node.js', 1),
  (9, 'backend', 'bun', 2),
  (10, 'backend', 'python', 3),
  (11, 'backend', 'fastapi', 4),
  (12, 'backend', 'postgresql', 5),
  (13, 'backend', 'prisma', 6),
  (14, 'backend', 'sqlalchemy', 7),
  (15, 'design', 'design tokens', 1),
  (16, 'design', 'data modelling', 2),
  (17, 'design', 'accessibility', 3),
  (18, 'design', 'technical seo', 4),
  (19, 'design', 'photography & audiovisual', 5),
  (20, 'design', 'multimedia & 3D', 6),
  (21, 'design', 'i18n (es · ca · en)', 7),
  (22, 'tooling', 'git', 1),
  (23, 'tooling', 'docker', 2),
  (24, 'tooling', 'vitest', 3),
  (25, 'tooling', 'cloudflare', 4),
  (26, 'tooling', 'github actions', 5),
  (27, 'tooling', 'inventory control', 6),
  (28, 'tooling', 'forklift operation', 7),
  (29, 'tooling', 'office software', 8),
  (30, 'tooling', 'maintenance & gardening', 9)
on conflict ("id") do nothing;
--> statement-breakpoint
SELECT setval(pg_get_serial_sequence('skills', 'id'), GREATEST((SELECT COALESCE(MAX(id), 1) FROM skills), 1), true);
