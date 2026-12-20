// @ts-check
/// <reference types="node" />
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';

const mode = process.env.NODE_ENV ?? 'development';
const env = loadEnv(mode, process.cwd(), '');
// The apex is the one and only canonical origin. Keep it fixed so previews,
// environment drift or a missing PUBLIC_SITE_URL can never leak another host
// into canonicals, Open Graph URLs or sitemaps.
const siteUrl = 'https://senseikatana.com';
const port = Number(env.NODE_PORT) || 4321;

// https://astro.build/config
export default defineConfig({
  site: siteUrl,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  server: { port },
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    // Public runtime configuration is exposed via PUBLIC_* and VITE_*.
    envPrefix: ['PUBLIC_', 'VITE_'],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  },
});
