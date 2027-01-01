# senseikatana

Sitio de Sergio Jurado (SenseiKatana). Nuxt 4 + Nuxt Content + Tailwind v4,
desplegado como una única aplicación SSR en Cloudflare Pages.

## Arquitectura

Un solo despliegue para `senseikatana.com` (y `www`):

- **Build**: `nuxt build` con el preset `cloudflare_pages` → `.output`
  (páginas prerenderizadas + worker de Nitro).
- **Despliegue**: `wrangler pages deploy .output` al proyecto `senseikatana`.
- **SSR obligatorio**: el panel `/admin/**` y las rutas de autenticación
  necesitan servidor; por eso el sitio ya no es un build estático puro.

Rutas de interés:

| Ruta                           | Qué es                                              |
| ------------------------------ | --------------------------------------------------- |
| `/`                            | Portada (inglés); `/es` y `/ca` para los idiomas    |
| `/[lang]/[slug]`               | Ficha de un proyecto, con formato de documentación  |
| `/blog`, `/blog/[slug]`        | Journal                                             |
| `/auth/signin`, `/auth/signup` | Autenticación (Neon Auth vía proxy)                 |
| `/admin/**`                    | Panel privado (`layout: panel`, `middleware: auth`) |
| `/developers`                  | API, servidor MCP y panel de developers             |

Los idiomas siguen el modelo _inglés en la raíz_: `/es/...` y `/ca/...`.

### Contenido en JSON

Todo el texto y los datos del sitio viven en ficheros JSON: uno por página y
por idioma, en `app/data/content/<idioma>/<pagina>.json` (`site.json`,
`home.json`, `works.json`, `services.json`, `blog.json`, `legal.json`…).
Cada fichero lleva la copia de la página (`copy`) y, cuando la página lista
contenido, sus elementos (`items`).

Los textos se leen con `t('pages.services.title')` y las colecciones con los
ayudantes de `app/composables/useLocalizedContent.ts` (`fetchServices`,
`fetchWorks`, `fetchBlogPosts`, `fetchLegalPages`). Los cuerpos largos van en
Markdown dentro del JSON, como array de líneas. Las colecciones las sirve el
servidor en `/api/content/<coleccion>`, así que no viajan en el bundle.

La guía completa de edición está en **[CONTENT.md](CONTENT.md)**.

### Casos de estudio como documentación

La ficha de cada proyecto (`app/components/WorkDetailView.vue`) se lee como
documentación: el bloque `sections` del elemento (en
`app/data/content/<idioma>/works.json`) es la fuente de verdad y cada sección
se pinta como un apartado numerado.

## Proyectos

Aplicaciones en producción bajo `senseikatana.com`. Son proyectos independientes
(no viven en este repositorio), están hechos con **Astro** y funcionan hoy; se
mantienen como candidatos a mejoras de rendimiento, diseño y accesibilidad.

| Proyecto  | URL                                | Stack | Notas                                                |
| --------- | ---------------------------------- | ----- | ---------------------------------------------------- |
| Mi Suite  | https://suite.senseikatana.com     | Astro | Suite de herramientas de IA; requiere iniciar sesión |
| EightBull | https://eightbull.senseikatana.com | Astro | Torneos con premios en USDC                          |
| NumPlate  | https://numplate.senseikatana.com  | Astro | Calculadora de numerología de matrículas españolas   |

## Correo

Direcciones comerciales de `senseikatana.com` gestionadas con Cloudflare Email
Service (Email Routing para recibir y Email Sending para enviar):

| Dirección                  | Uso                |
| -------------------------- | ------------------ |
| `support@senseikatana.com` | Soporte            |
| `billing@senseikatana.com` | Facturación        |
| `contact@senseikatana.com` | Contacto general   |
| `hello@senseikatana.com`   | Primer contacto    |
| `sales@senseikatana.com`   | Ventas             |
| `noreply@senseikatana.com` | Envíos automáticos |

La recepción usa los MX de Cloudflare (`route1/2/3.mx.cloudflare.net`) y el
envío está verificado con DKIM (`cf-bounce`), SPF en `cf-bounce` y DMARC
(`p=reject`).

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.

## Quality checks

```bash
bun run test        # vitest run (entorno nuxt)
bun run test:watch  # vitest en modo watch
bun run typecheck   # vue-tsc sobre los tipos generados por Nuxt
bun run lint        # eslint
bun run format      # prettier
```

## Versiones y despliegue

```bash
bun run release         # analiza los commits y prepara la siguiente versión
bun run release:publish # publica la release en GitHub
bun run release:check   # comprueba package, changelog, tag y release
```

La configuración de borde (cabeceras, redirecciones y robots) vive en
`public/_headers`, `public/_redirects` y `public/robots.txt`; las redirecciones
también están en `routeRules` de `nuxt.config.ts`, y hay que mantener ambos
sitios en sincronía (Pages usa la sintaxis `:splat`, Nitro usa `**`). La
identidad de marca de referencia está en `public/brand/BRAND.md`.

Variables de entorno: `NUXT_NEON_AUTH_BASE_URL`, `NUXT_PUBLIC_SITE_ORIGIN`,
`NUXT_PUBLIC_PANEL_ORIGIN` y `CV_KEY` (ver `.env.example`).

### CV privado

La página del CV está en `/cv` (también `/es/cv` y `/ca/cv`), excluida de
buscadores y sin enlaces desde el resto del sitio. El PDF viaja cifrado
(AES-GCM) en `public/cv-data/cv.enc` y se descifra en el navegador con
`CV_KEY` (hex o base64url); el enlace para compartir es
`https://senseikatana.com/cv` (la clave va embebida en el build) o
`/cv#<clave>` si se deja `CV_KEY` vacía.

Para sustituir el PDF:

```bash
bun run cv:encrypt ruta/al/cv.pdf   # usa CV_KEY de .env o genera una nueva
bun run build && bun run deploy     # publica el PDF cifrado actualizado
```

El directorio `public/cv-data/` no puede llamarse `cv` porque choca con la ruta
de la página en Cloudflare Pages.

## Tailwind CSS

Tailwind v4 está integrado como plugin de Vite (`@tailwindcss/vite`) y se carga desde
`app/assets/css/main.css`. Las fuentes se declaran a mano con `@source` en ese archivo:
si añades un directorio nuevo con clases de Tailwind, actualiza las rutas `@source`.
