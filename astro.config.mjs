// @ts-check
/// <reference types="node" />
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';

const mode = process.env.NODE_ENV ?? 'development';
const env = loadEnv(mode, process.cwd(), '');
const siteUrl = env.PUBLIC_SITE_URL || 'https://senseikatana.com';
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
    // The autobase client reads VITE_AUTOBASE_* (managed by Automo Build).
    envPrefix: ['PUBLIC_', 'VITE_'],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  },
});
