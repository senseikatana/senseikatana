# AGENTS.md

Contexto para agentes que trabajen en `senseikatana-vue` (Nuxt 4).

## Comandos

- `bun run dev` — servidor en http://localhost:3000
- `bun run build` — build de producción
- `bun run preview` — preview del build
- `bun run test` / `test:watch` — Vitest
- `bun run typecheck` — vue-tsc
- `bun run lint` / `lint:fix`
- `bun run format` — Prettier
- `bun run release` / `release:publish` / `release:check` — flujo de versión y changelog (`scripts/release.ts`)
- `bun run generate` — build estático de la web pública (Cloudflare Pages)
- `bun run generate:developers` — build SSR del subdominio de developers (`.output-developers/`)
- `bun run deploy` / `deploy:developers` — despliegue en Cloudflare Pages de cada proyecto

## Dos despliegues: web pública y developers

| Sitio                   | Tipo     | Build                                                | Proyecto Pages            |
| ----------------------- | -------- | ---------------------------------------------------- | ------------------------- |
| `senseikatana.com`      | Estático | `bun run generate` → `.output/public`                | `senseikatana`            |
| `devs.senseikatana.com` | SSR      | `bun run generate:developers` → `.output-developers` | `senseikatana-developers` |

- La web pública es estática: **no puede autenticar a nadie**. Por eso las rutas
  de auth y de panel (`/login`, `/register`, `/forgot-password`, `/reset-password`,
  `/verify-email`, `/admin/**` en los tres idiomas) se excluyen del prerender con
  `nitro.prerender.ignore` en `nuxt.config.ts` (Ojo: Nitro compara por prefijo,
  sin `/**`).
- El subdominio de developers se compila aparte con `NUXT_DEPLOY_TARGET=developers`.
  Con esa variable, `server/middleware/deploy-target.ts` limita el subdominio a
  `/developers`, las rutas de auth y `/admin/**` (el resto responde 404 y la raíz
  redirige a `/developers`). La lógica está en `server/utils/deploy-target.ts`
  y tiene tests.
- La autenticación usa **Neon Auth (Managed Better Auth)** del proyecto Neon
  `senseikatana`. El navegador nunca habla con el proveedor: todo pasa por el
  proxy `server/api/auth/[...path].ts` → `/api/auth/**`, que reenvía las cookies
  httpOnly a nuestro dominio. Configuración: `NUXT_NEON_AUTH_BASE_URL`,
  `NUXT_PUBLIC_SITE_ORIGIN`, `NUXT_PUBLIC_PANEL_ORIGIN` (ver `.env.example`).
- Rutas y vistas: `/admin/**` usa el layout `panel` (sidebar) y el middleware
  `auth`; las páginas de auth usan el layout por defecto (con la cabecera del
  sitio, no una aplicación aparte). Todo está en en/es/ca.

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

- Nuxt 4 con `app/` como raíz y contenido en `content/` (colecciones en `content.config.ts`).
- Tailwind v4 se integra como plugin de Vite desde `app/assets/css/main.css`: si añades carpetas con clases, actualiza los `@source`.
- Comentarios y textos de UI en español; el sitio es multiidioma (`en`, `es`, `ca`) en `app/i18n/locales`.
- Los diccionarios de `app/i18n/locales` son la fuente de verdad de los datos de perfil y la UI. `app/data/` solo contiene los módulos TS que importa la app (`contact.ts`, `resources.ts`, `stack.ts`).
- Los proyectos y el blog viven en `content/` (fuente en inglés + variantes `es`/`ca` en `content/i18n/`).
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
- `public/_headers`, `public/_redirects` y `public/robots.txt` son la configuración de despliegue estático (Cloudflare Pages). Las redirecciones de `_redirects` están replicadas en `routeRules` de `nuxt.config.ts` para servidores Nitro/Node.
