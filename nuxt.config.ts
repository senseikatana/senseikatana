// https://nuxt.com/docs/api/configuration/nuxt-config
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

// Rutas que no se pueden prerenderizar: el panel comprueba la sesión en el
// servidor y, durante el build, no hay cookie; el middleware redirigiría al
// acceso y se publicaría una página rota en `/admin`.
//
// Ojo: Nitro compara estas rutas por prefijo (`path.startsWith`), así que
// aquí van sin `/**`: el prefijo ya cubre toda la rama.
const PROTECTED_ROUTES = ['/admin', '/es/admin', '/ca/admin']

/** Secciones del sitio, en los tres idiomas. */
const SITE_SECTIONS = [
  'about',
  'blog',
  'contact',
  'cv',
  'developers',
  'legal',
  'resources',
  'services',
  'works',
]

/** Secciones con páginas hijas (entradas, detalles, subpáginas). */
const SITE_SECTIONS_WITH_CHILDREN = ['blog', 'legal', 'resources', 'services']

/**
 * Slugs de los casos de estudio.
 *
 * Se leen del propio contenido (el JSON de works) para que la lista de rutas
 * que se sirven de forma estática no se quede atrás cuando se añada un
 * proyecto nuevo.
 */
function projectSlugs(): string[] {
  const file = fileURLToPath(new URL('./app/data/content/en/works.json', import.meta.url))
  try {
    const { items } = JSON.parse(readFileSync(file, 'utf8')) as { items: Array<{ slug: string }> }
    return items.map((item) => item.slug).sort()
  } catch {
    return []
  }
}

/**
 * Rutas que Cloudflare Pages sirve como HTML prerenderizado, sin invocar el
 * worker.
 *
 * El sitio es una aplicación SSR (el panel necesita el servidor para la
 * sesión), pero todas las páginas públicas se prerenderizan en el build. La
 * lista se declara a mano en lugar de dejar que Nitro la genere porque Cloud
 *flare Pages admite un máximo de 100 reglas en `_routes.json` y la generación
 * automática se truncaba (y dejaba fuera los recursos estáticos).
 *
 * Lo que no esté en la lista no se rompe: lo atiende el worker, que renderiza
 * la misma página. Y lo que sí está en la lista siempre tiene su archivo
 * prerenderizado.
 */
function prerenderedRoutes(): string[] {
  const routes = ['/', '/es', '/ca']

  for (const prefix of ['', '/es', '/ca']) {
    for (const section of SITE_SECTIONS) {
      routes.push(`${prefix}/${section}`)
    }
    for (const section of SITE_SECTIONS_WITH_CHILDREN) {
      routes.push(`${prefix}/${section}/*`)
    }
    routes.push(`${prefix}/auth/*`)
  }

  // Los casos de estudio llevan el idioma en la URL: en inglés cuelgan de
  // `/en/*` y en los demás idiomas van uno a uno (los proyectos en español y
  // catalán comparten el prefijo con las secciones del sitio).
  routes.push('/en/*')
  for (const prefix of ['/es', '/ca']) {
    for (const slug of projectSlugs()) {
      routes.push(`${prefix}/${slug}`)
    }
  }

  return routes
}

/**
 * Recursos estáticos que Pages sirve desde su propio servidor de archivos.
 *
 * El worker también sabe servirlos (los lleva en su manifiesto y usa el
 * binding `ASSETS`), pero excluirlos del `_routes.json` evita una invocación
 * por cada imagen, fuente o icono.
 */
const STATIC_ASSET_ROUTES = [
  '/_nuxt/*',
  '/brand/*',
  '/fonts/*',
  '/icons/*',
  '/img/*',
  '/cv/*',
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
    // La página de error 404 se prerenderiza a `404.html`: las páginas
    // públicas se sirven como archivos estáticos y, cuando una ruta no
    // existe, Pages necesita un `404.html` en el despliegue (si no, devuelve
    // la portada con un 200).
    prerenderErrorPages: [404],
  },
  runtimeConfig: {
    // Base URL de la instancia de Neon Auth (Managed Better Auth) del proyecto
    // `senseikatana`. Solo se usa en el servidor: el navegador siempre habla
    // con `/api/auth/**` y el servidor reenvía las llamadas.
    neonAuthBaseUrl: process.env.NUXT_NEON_AUTH_BASE_URL ?? '',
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
          exclude: [...STATIC_ASSET_ROUTES, ...prerenderedRoutes()],
        },
      },
    },
    prerender: {
      // El sitio es una aplicación SSR (el panel necesita servidor para la
      // sesión), pero las páginas públicas se prerenderizan: se sirven como
      // HTML estático desde el edge y solo el worker atiende `/api/auth/**`
      // y el panel.
      //
      // `/404.html` se prerenderiza a propósito: Pages lo necesita para
      // devolver un 404 real cuando una ruta no existe (si no, sirve la
      // portada con un 200).
      crawlLinks: true,
      routes: ['/', '/404.html'],
      ignore: PROTECTED_ROUTES,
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
