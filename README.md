# Nuxt Content Starter

Look at the [Nuxt Content documentation](https://content.nuxt.com) to learn more.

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

## Tailwind CSS

Tailwind v4 está integrado como plugin de Vite (`@tailwindcss/vite`) y se carga desde
`app/assets/css/main.css`. Las fuentes se declaran a mano con `@source` en ese archivo:
si añades un directorio nuevo con clases de Tailwind, actualiza las rutas `@source`.
