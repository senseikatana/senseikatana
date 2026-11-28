// @ts-check
/// <reference types="node" />
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';
import remarkDirective from 'remark-directive';
import { remarkAdmonitions } from './src/plugins/remark-admonitions.mjs';

const mode = process.env.NODE_ENV ?? 'development';
const env = loadEnv(mode, process.cwd(), '');
const siteUrl = env.PUBLIC_SITE_URL || 'https://senseikatana.com';
const port = Number(env.NODE_PORT) || 4321;

// https://astro.build/config
export default defineConfig({
  site: siteUrl,
  server: { port },
  markdown: {
    remarkPlugins: [remarkDirective, remarkAdmonitions],
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      wrap: true,
    },
  },
  i18n: {
    locales: ['en', 'es', 'ca', 'fr'],
    defaultLocale: 'en',
    routing: {
      prefixDefaultLocale: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
