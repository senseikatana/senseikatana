# Nuxt Content Starter

Look at the [Nuxt Content documentation](https://content.nuxt.com) to learn more.

## Proyectos

Aplicaciones en producción bajo `senseikatana.com`. Son proyectos independientes
(no viven en este repositorio), están hechos con **Astro** y funcionan hoy; se
mantienen como candidatos a mejoras de rendimiento, diseño y accesibilidad.

| Proyecto  | URL                                | Stack | Notas                                                |
| --------- | ---------------------------------- | ----- | ---------------------------------------------------- |
| Mi Suite  | https://suite.senseikatana.com     | Astro | Suite de herramientas de IA; requiere iniciar sesión |
| EightBull | https://eightbull.senseikatana.com | Astro | Torneos con premios en USDC                          |
| NumPlate  | https://numplate.senseikatana.com  | Astro | Calculadora de numerología de matrículas españolas   |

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

La configuración de despliegue estático vive en `public/_headers`, `public/_redirects`
y `public/robots.txt`; las redirecciones también están en `routeRules` de
`nuxt.config.ts`. La identidad de marca de referencia está en `public/brand/BRAND.md`.

## Tailwind CSS

Tailwind v4 está integrado como plugin de Vite (`@tailwindcss/vite`) y se carga desde
`app/assets/css/main.css`. Las fuentes se declaran a mano con `@source` en ese archivo:
si añades un directorio nuevo con clases de Tailwind, actualiza las rutas `@source`.
