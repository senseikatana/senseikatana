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

- Identidad de marca de referencia: `public/brand/BRAND.md` (logotipo `(SK:)`, paleta OKLCH y tipografía). El monograma vectorial está en `app/assets/svg/sk-mark.ts` y `app/components/SiteMark.vue`.
- Iconos y tarjeta social en `public/icons/` (incluye `og-image.png`, usado en los metadatos de la portada). La portada mantiene el sistema visual Lucenta definido en `app/assets/css/main.css`.
- `public/_headers`, `public/_redirects` y `public/robots.txt` son la configuración de despliegue estático (Cloudflare Pages). Las redirecciones de `_redirects` están replicadas en `routeRules` de `nuxt.config.ts` para servidores Nitro/Node.
