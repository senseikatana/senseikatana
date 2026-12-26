// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@nuxt/content', '@nuxt/eslint', '@nuxt/image'],
  css: ['~/assets/css/main.css'],
  // Tailwind v4 se integra como plugin de Vite: con el plugin de PostCSS, Vite 8
  // resuelve los `@import` antes de que Tailwind pueda expandir sus directivas.
  vite: {
    plugins: [tailwindcss()],
  },
  devtools: { enabled: true },
  // Fecha de compatibilidad recomendada para Nuxt 4.7 (ver fallback en nuxt/dist).
  compatibilityDate: '2025-07-15',
  hooks: {
    'vite:extendConfig'(config) {
      // Vite 8 deprecó `css.devSourcemap` en favor de `dev.sourcemap.css`.
      // @nuxt/vite-builder todavía envía la opción antigua, así que la migramos
      // aquí para que el build no emita avisos.
      const mutable = config as {
        css?: { devSourcemap?: boolean }
        dev?: { sourcemap?: boolean | { css?: boolean } }
      }
      const legacy = mutable.css?.devSourcemap
      if (!mutable.css || legacy === undefined) return

      const dev = (mutable.dev ??= {})
      if (typeof dev.sourcemap === 'boolean') {
        dev.sourcemap = { css: dev.sourcemap }
      }
      dev.sourcemap ??= {}
      dev.sourcemap.css ??= legacy

      delete mutable.css.devSourcemap
    },
  },
})
