// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  // `@nuxt/image` no se activa: el sitio sirve todas las imágenes con `<img>`
  // plano y recursos estáticos de `public/`, sin transformaciones IPX. Activar
  // el módulo solo añadiría los binarios de `sharp` al build (con el aviso de
  // arquitectura `linux-x64`) sin que ninguna ruta los use.
  modules: ['@nuxt/content', '@nuxt/eslint'],
  css: ['~/assets/css/main.css'],
  // Tailwind v4 se integra como plugin de Vite: con el plugin de PostCSS, Vite 8
  // resuelve los `@import` antes de que Tailwind pueda expandir sus directivas.
  vite: {
    plugins: [tailwindcss()],
    // Permite acceder al dev server desde los túneles efímeros de Cloudflare
    // (`*.trycloudflare.com`), que cambian de subdominio en cada arranque. Sin
    // esto Vite bloquea la petición con "Blocked request. This host ... is not
    // allowed". El punto inicial cubre cualquier subdominio de trycloudflare.com.
    server: {
      allowedHosts: ['.trycloudflare.com'],
    },
    // DevTools flotante en la esquina inferior izquierda para no tapar los
    // controles de idioma y tema del sitio, fijados abajo a la derecha.
    devtools: {
      dockPreferences: {
        defaultMode: 'float',
        defaultPosition: 'left',
      },
    },
  },
  devtools: { enabled: true },
  // Fecha de compatibilidad recomendada para Nuxt 4.7 (ver fallback en nuxt/dist).
  compatibilityDate: '2025-07-15',
  // View Transitions nativas de Nuxt (API del navegador) para el cambio de página.
  experimental: {
    viewTransition: true,
  },
  runtimeConfig: {
    public: {
      // Clave del CV cifrado. Si se deja vacía, la clave llega en el fragmento
      // de la URL (`/cv#<clave>`), igual que en el sitio original.
      cvKey: process.env.CV_KEY ?? '',
    },
  },
  routeRules: {
    // La sección de afiliados pasó a llamarse `/resources`. Las rutas viejas
    // se mantienen con redirección permanente para no perder enlaces ni SEO.
    '/affiliate': { redirect: { to: '/resources', statusCode: 301 } },
    '/affiliate/why': { redirect: { to: '/resources/how-i-choose', statusCode: 301 } },
    '/affiliate/**': { redirect: { to: '/resources/**', statusCode: 301 } },
    // Equivalentes a `public/_redirects` para servidores Nitro/Node, donde el
    // hosting estático de Cloudflare Pages no lee ese archivo.
    '/work': { redirect: { to: '/works', statusCode: 301 } },
    '/work/**': { redirect: { to: '/works/**', statusCode: 301 } },
    '/privacy': { redirect: { to: '/p/privacy', statusCode: 301 } },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Sergio Jurado — Fullstack Developer · Logistics · Content Creator',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'color-scheme', content: 'light dark' },
        { name: 'theme-color', content: '#f3f1ec' },
        { name: 'author', content: 'Sergio Jurado' },
      ],
      link: [
        {
          rel: 'preload',
          href: '/fonts/bricolage-grotesque/bricolage-grotesque-latin.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: '',
        },
        {
          rel: 'preload',
          href: '/fonts/instrument-sans/instrument-sans-latin.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: '',
        },
        { rel: 'icon', href: '/icons/favicon.svg', type: 'image/svg+xml' },
        { rel: 'icon', href: '/icons/favicon-32.png', sizes: '32x32', type: 'image/png' },
        { rel: 'icon', href: '/icons/favicon-192.png', sizes: '192x192', type: 'image/png' },
        { rel: 'icon', href: '/icons/favicon.ico', sizes: '32x32' },
        {
          rel: 'apple-touch-icon',
          href: '/icons/apple-touch-icon.png',
          sizes: '180x180',
        },
      ],
      script: [
        {
          // Aplica el tema guardado antes del primer pintado para evitar parpadeos.
          innerHTML: `(function(){var k='sk-theme';var s=null;try{s=localStorage.getItem(k)}catch(e){}var t=s==='light'||s==='dark'?s:'light';var r=document.documentElement;r.classList.toggle('dark',t==='dark');r.setAttribute('data-theme',t);r.style.colorScheme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='dark'?'#0d0d0c':'#f3f1ec')})();`,
          tagPosition: 'head',
        },
      ],
    },
  },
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
