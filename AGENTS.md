# AGENTS.md

Contexto para agentes que trabajen en `senseikatana-vue` (Nuxt 4).

## Comandos

- `bun run dev` — servidor en http://localhost:3000
- `bun run build` — build de producción (preset `cloudflare_pages` → `.output`)
- `bun run preview` — preview del build (sirve `.output` con `wrangler pages dev`)
- `bun run test` / `test:watch` — Vitest
- `bun run typecheck` — vue-tsc
- `bun run lint` / `lint:fix`
- `bun run format` — Prettier
- `bun run release` / `release:publish` / `release:check` — flujo de versión y changelog (`scripts/release.ts`)
- `bun run deploy` — despliegue en Cloudflare Pages (`.output` → proyecto `senseikatana`)
- `bun run seed:neon` — prepara esquema y propietario en Neon (idempotente)

## Un solo despliegue: SSR en Cloudflare Pages

| Sitio              | Tipo | Build                       | Proyecto Pages |
| ------------------ | ---- | --------------------------- | -------------- |
| `senseikatana.com` | SSR  | `bun run build` → `.output` | `senseikatana` |

- El sitio es **SSR dinámico**, no estático: el panel, la autenticación y el
  contenido editado en Neon necesitan servidor. `nuxt.config.ts` fija
  `nitro.output.dir: '.output'` y el preset `cloudflare_pages`; el despliegue
  es `wrangler pages deploy .output`. Solo se prerenderiza `/404.html`; todas
  las páginas públicas las renderiza el worker en cada petición.
- El subdominio `devs.senseikatana.com` **ya no existe** (borrados el CNAME y
  el proyecto de Pages `senseikatana-developers`). La página `/developers` vive
  ahora en el dominio principal.
- Los recursos estáticos que Cloudflare sirve desde el sistema de archivos se
  declaran a mano en `nitro.cloudflare.pages.routes` (`defaultRoutes: false`,
  porque la lista automática de Nitro se truncaba a 100 reglas);
  `experimental.prerenderErrorPages: [404]` + `/404.html` en
  `prerender.routes` para que Pages sirva una 404 real.
- La autenticación usa **Neon Auth (Managed Better Auth)** del proyecto Neon
  `senseikatana`. El navegador nunca habla con el proveedor: todo pasa por el
  proxy `server/api/auth/[...path].ts` → `/api/auth/**`, que reenvía las cookies
  httpOnly a nuestro dominio. Configuración: `NUXT_NEON_AUTH_BASE_URL`,
  `NUXT_PUBLIC_SITE_ORIGIN` (ver `.env.example`).
- **Contenido y archivos en Neon**: `server/middleware/site-content.ts` lee
  `public.site_documents` en cada petición SSR (caché de 10 s con fallback a
  los JSON empaquetados); `/api/admin/content` y `/api/admin/files` editan el
  contenido y suben PDFs/imágenes a Neon Object Storage (`S3_BUCKET`, bucket
  `site-media`). El propietario se autoriza por `NUXT_ADMIN_EMAILS` o
  `public.admin_owner` (`server/utils/admin.ts`); cualquier otra sesión recibe
  403 también en el middleware `auth`.
- Rutas y vistas: `/admin/**` usa el layout `panel` (sidebar) y el middleware
  `auth`; las páginas de auth usan el layout por defecto (con la cabecera del
  sitio, no una aplicación aparte). El panel tiene Resumen, Contenido, Archivos,
  Seguridad, Miembros y Notificaciones; el editor de Contenido incluye
  `developers.json` y enlaza a `/developers`. Todo está en en/es/ca.

## Estructura de rutas

`app/pages/` está dividido en dos grupos:

- `(publics)` — todo lo público: portada, about, blog, contact, cv, developers,
  legal, resources, services, works y sus variantes `es/`/`ca/`. La URL pública
  no cambia: el grupo es invisible en la URL.
- `(dashboard)` — lo privado: `auth/**` (signin, signup, forgot/reset password,
  verify-email) y `admin/**`, con sus variantes `es/`/`ca/`.

Herramientas:

- `app/utils/routes.ts` — `TOP_LEVEL_ROUTES`, `APP_ROUTES`, `stripLocalePrefix`,
  `isAppRoute`. Sirve para distinguir un proyecto (`/[lang]/[slug]`) de una
  sección del sitio (`/es/about`).
- `app/i18n/paths.ts` — `localePathFor`, `projectPathFor`, `parseProjectPath`.
- `server/middleware/legacy-project-redirects.ts` — 301 de `/works/<slug>` (y
  `/es|ca/works/<slug>`) a `/[lang]/<slug>`. El regex es solo de slugs para no
  capturar los `_payload.json`.

## Proyectos en producción

Aplicaciones **funcionales y en uso**, hechas con **Astro** y desplegadas bajo
`senseikatana.com`. No pertenecen a este repositorio. Se pueden mejorar, pero
cualquier cambio debe ser incremental y verificado: no se rompe lo que ya funciona.

| Proyecto  | URL                                | Notas                                                                                                                   |
| --------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Mi Suite  | https://suite.senseikatana.com     | Suite de herramientas de IA. La raíz redirige a `/login`.                                                               |
| EightBull | https://eightbull.senseikatana.com | Torneos con premios en USDC. **Incidencia:** `api.eightbull.senseikatana.com` devuelve 530 (túnel de Cloudflare caído). |
| NumPlate  | https://numplate.senseikatana.com  | Calculadora de matrículas españolas. Repo: `senseikatana/numplate`.                                                     |

## Convenciones

- Nuxt 4 con `app/` como raíz. El contenido del sitio vive en ficheros JSON
  (`app/data/content/<idioma>/<pagina>.json`) y el Markdown se renderiza con
  `@nuxtjs/mdc`. La guía de edición está en `CONTENT.md`.
- Tailwind v4 se integra como plugin de Vite desde `app/assets/css/main.css`: si añades carpetas con clases, actualiza los `@source`.
- Comentarios y textos de UI en español; el sitio es multiidioma (`en`, `es`, `ca`).
- La **copia** de cada idioma son los apartados `copy` de
  `app/data/content/<idioma>/*.json`, fusionados en `app/data/content/dictionaries.ts`.
  Las **colecciones** (servicios, works, blog y legal) son los `items` de los
  JSON de esa página, normalizados en `app/data/content/collections.ts`: es un
  módulo de servidor y el navegador las pide a `/api/content/<coleccion>`.
  Los canales de contacto y el catálogo de recursos ya viven en
  `contact.json` (`copy.sections.contact.info`, leído con `useContact()`) y
  `resources.json` (`copy.resourceCatalog`); `app/data/` solo contiene `content/`.
- Los proyectos y el blog viven en esos JSON (los cuerpos son Markdown como
  array de líneas). `content/` solo conserva el clon local de
  `content/works/katanakit-js/`, que es otro repositorio (ignorado por git).
- **Galerías en el blog**: un artículo puede incluir un bloque MDC `::gallery`
  dentro de su `body` (ver `app/components/content/Gallery.vue` y `CONTENT.md`).
  Usa el `<dialog>` nativo así que no añade dependencias al bundle.
- Dominio canónico único: `https://senseikatana.com`.

## Identidad y despliegue

- Identidad de marca de referencia: `public/brand/BRAND.md` y `public/brand/DESIGN.md`
  (emblema de kabuto definitivo en `public/brand/logo-brand-1.png`, paleta definitiva
  en `public/brand/brand-palette.jpeg`). La UI usa el recurso web optimizado
  `public/brand/logo-senseikatana.png` en `app/components/SiteMark.vue`. La paleta Tailwind
  de 9 sombras (Vermell Base / Blau Capsule / Groc Senyera / Escala de Grisos) se expone en
  `app/assets/css/main.css` como variables CSS (`--vermell-*`, `--blau-*`, `--groc-*`,
  `--gris-*`) y utilidades Tailwind.
- Iconos del navegador y tarjeta social en `public/icons/` (`favicon.svg`, `favicon.ico`,
  `favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png` e `og-image.png`, usado en
  los metadatos de la portada). La portada mantiene el sistema visual Lucenta definido en `app/assets/css/main.css`.
- `public/_headers`, `public/_redirects` y `public/robots.txt` son la configuración de borde de Cloudflare Pages. Las redirecciones de `_redirects` están replicadas en `routeRules` de `nuxt.config.ts` para servidores Nitro/Node: mantén ambos en sincronía (Pages usa `:splat`, Nitro usa `**`).
