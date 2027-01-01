// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

/**
 * Recursos estáticos que Pages sirve desde su propio servidor de archivos.
 *
 * El worker también sabe servirlos (los lleva en su manifiesto y usa el
 * binding `ASSETS`), pero excluirlos del `_routes.json` evita una invocación
 * por cada imagen, fuente o icono. El resto de rutas (incluidas todas las
 * páginas públicas) las renderiza el worker en cada petición para leer el
 * contenido actualizado de Neon sin necesidad de reconstruir el sitio.
 */
const STATIC_ASSET_ROUTES = [
  '/_nuxt/*',
  '/brand/*',
  '/fonts/*',
  '/icons/*',
  '/img/*',
  '/cv-data/*',
  '/robots.txt',
  '/404.html',
]

export default defineNuxtConfig({
  // `@nuxt/image` no se activa: el sitio sirve todas las imágenes con `<img>`
  // plano y recursos estáticos de `public/`, sin transformaciones IPX. Activar
  // el módulo solo añadiría los binarios de `sharp` al build (con el aviso de
  // arquitectura `linux-x64`) sin que ninguna ruta los use.
  modules: ['@nuxtjs/mdc', '@nuxt/eslint'],
  // El contenido del sitio vive en `app/data/content/<idioma>/<pagina>.json`
  // (ver `CONTENT.md`). Los cuerpos largos son Markdown y se pintan con MDC:
  // `@nuxtjs/mdc` es el renderizador que los convierte en HTML.
  mdc: {
    // Shiki con los mismos temas que usa el resto del sitio; sin la ruta
    // `/api/_mdc/highlight` porque el resaltado se hace en el servidor.
    highlight: { noApiRoute: true },
    // Componentes `Prose*` para el HTML del Markdown.
    components: { prose: true },
    // Enlaces ancla en los titulos de segundo a cuarto nivel.
    headings: { anchorLinks: { h2: true, h3: true, h4: true } },
  },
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
  // El contenido ya no vive en `content/`: solo queda el clon local de
  // KatanaKit JS (otro repositorio). Se ignora para que ni el watcher ni el
  // build lo recorran.
  ignore: ['content/**'],
  // Fecha de compatibilidad recomendada para Nuxt 4.7 (ver fallback en nuxt/dist).
  compatibilityDate: '2025-07-15',
  // View Transitions nativas de Nuxt (API del navegador) para el cambio de página.
  experimental: {
    viewTransition: true,
    // La página de error 404 se prerenderiza a `404.html`: el resto de
    // páginas se renderizan en el worker (para leer el contenido de Neon) y,
    // cuando una ruta no existe, Pages necesita un `404.html` en el
    // despliegue (si no, devuelve la portada con un 200).
    prerenderErrorPages: [404],
  },
  runtimeConfig: {
    // Base URL de la instancia de Neon Auth (Managed Better Auth) del proyecto
    // `senseikatana`. Solo se usa en el servidor: el navegador siempre habla
    // con `/api/auth/**` y el servidor reenvía las llamadas.
    neonAuthBaseUrl: process.env.NUXT_NEON_AUTH_BASE_URL ?? '',
    // Neon (Lakebase Postgres) para el contenido dinámico y los metadatos de
    // los archivos subidos. Los valores se dejan vacíos a propósito: Nitro los
    // lee en runtime desde `NUXT_DATABASE_URL` (Cloudflare Pages) sin hornear
    // secretos en el worker durante el build. En local, los helpers de
    // servidor caen a `DATABASE_URL`.
    databaseUrl: '',
    // Correo(s) del propietario del panel, separados por coma.
    adminEmails: '',
    // Neon Object Storage (compatible con S3, path-style). En Cloudflare
    // Pages se configuran como `NUXT_S3_*` en runtime; en local se leen de
    // `AWS_*` y `S3_BUCKET` (ver `server/utils/storage.ts`).
    s3Endpoint: '',
    s3Region: '',
    s3AccessKeyId: '',
    s3SecretAccessKey: '',
    s3Bucket: '',
    public: {
      // Clave del CV cifrado. Si se deja vacía, la clave llega en el fragmento
      // de la URL (`/cv#<clave>`), igual que en el sitio original.
      cvKey: process.env.CV_KEY ?? '',
      // Origen del sitio (enlaces absolutos, correos de recuperación…).
      siteOrigin: process.env.NUXT_PUBLIC_SITE_ORIGIN ?? 'https://senseikatana.com',
    },
  },
  nitro: {
    // El preset `cloudflare_pages` deja el resultado en `dist/`; el proyecto
    // lo publica en `.output/` (es lo que consume `wrangler pages deploy`).
    output: {
      dir: '.output',
    },
    // Qué rutas se sirven de forma estática y cuál pasa por el worker.
    // `defaultRoutes: false` desactiva la lista automática de Nitro (que se
    // truncaba en las 100 reglas de Cloudflare Pages) y deja solo la nuestra.
    cloudflare: {
      pages: {
        defaultRoutes: false,
        routes: {
          include: ['/*'],
          exclude: STATIC_ASSET_ROUTES,
        },
      },
    },
    prerender: {
      // El sitio entero es SSR dinámico: el contenido se lee de Neon en cada
      // petición para que los cambios del panel se vean sin reconstruir.
      //
      // Solo se prerenderiza `/404.html`: Pages lo necesita para devolver un
      // 404 real cuando una ruta no existe (si no, sirve la portada con 200).
      crawlLinks: false,
      routes: ['/404.html'],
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
    // Las páginas legales pasaron de `/p/…` a `/legal/…`.
    '/privacy': { redirect: { to: '/legal/privacy', statusCode: 301 } },
    '/p': { redirect: { to: '/legal', statusCode: 301 } },
    '/p/**': { redirect: { to: '/legal/**', statusCode: 301 } },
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
    /**
     * `app/components/content` sustituye a los componentes `Prose*` de MDC.
     *
     * Sin `pathPrefix: false` el componente se llamaria `ContentProsePre` y
     * no pisaria al `ProsePre` de MDC, que es el que usa el Markdown. Con
     * `global: true` se registra en la aplicación: el renderizador de MDC
     * busca los componentes `Prose*` por nombre entre los globales.
     */
    'components:dirs'(dirs) {
      dirs.unshift({
        path: fileURLToPath(new URL('./app/components/content', import.meta.url)),
        pathPrefix: false,
        prefix: '',
        global: true,
      })
    },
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
