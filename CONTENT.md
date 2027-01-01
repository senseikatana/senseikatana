# Contenido del sitio

Todo el texto y los datos del sitio viven en **ficheros JSON**: uno por página
y por idioma, en `app/data/content/<idioma>/<pagina>.json`. No hay que tocar
ningún `.vue` para cambiar un texto.

## Dónde está cada cosa

```
app/data/content/
├── en/    es/    ca/          los tres idiomas (el inglés vive en la raíz del sitio)
│   ├── site.json             chrome del sitio: menú, etiquetas, botones, perfil, SEO
│   ├── home.json             portada: secciones, cifras, manifiesto
│   ├── about.json            datos del perfil, experiencia y formación
│   ├── works.json            índice de proyectos + los 8 casos de estudio
│   ├── services.json         índice de servicios + los 6 servicios
│   ├── blog.json             journal + las 11 entradas
│   ├── contact.json          formulario, canales y copy de contacto
│   ├── resources.json        recursos, enlaces y preguntas
│   ├── cv.json               página del curriculum
│   ├── legal.json            aviso legal + los 4 documentos
│   ├── developers.json       página de developers
│   ├── auth.json             acceso, registro y recuperación de contraseña
│   └── admin.json            panel privado
├── dictionaries.ts           importa el apartado `copy` de cada JSON y fusiona los tres idiomas
├── collections.ts            importa el apartado `items` y normaliza las colecciones (servidor)
├── types.ts                  las formas de los datos (copy, items, colecciones)
├── registry.ts               registro servidor de los 39 JSON (fallback y lista del panel admin)
└── content.test.ts           vigila que los tres idiomas no se desincronicen
```

Cada fichero tiene dos apartados:

```jsonc
{
  "copy": {
    // La copia de la página: un fragmento del diccionario del idioma.
    "pages": {
      "services": {
        "title": "Servicios pensados para operaciones reales.",
        "intro": "De la nave del almacén al front end…",
      },
    },
  },
  "items": [
    // Los elementos de la colección (solo en las páginas que listan contenido).
    {
      "slug": "web-and-ecommerce",
      "title": "Web y comercio electrónico",
      "summary": "Webs y tiendas que cargan rápido…",
      "body": [
        "## Qué construyo",
        "",
        "- Webs corporativas y portfolios con marcado limpio y semántico.",
      ],
    },
  ],
}
```

- `copy` es la parte editable de la página.
- `items` son los servicios, proyectos, entradas o documentos legales.
- `body` es el cuerpo largo en Markdown, guardado como **array de líneas**: en
  JSON se lee y se edita mucho mejor que una sola cadena con `\n`.

## Cómo se usa en el código

| Qué                | Dónde                                                              |
| ------------------ | ------------------------------------------------------------------ |
| Texto de la página | `t('pages.services.title')` (composable `useI18n`)                 |
| Datos del perfil   | `useSiteData()` (`profile`, `timeline`, `education`…)              |
| Servicios          | `fetchServices(locale)` (`app/composables/useLocalizedContent.ts`) |
| Proyectos          | `fetchWorks(locale)` · `fetchWork(locale, slug)`                   |
| Journal            | `fetchBlogPosts(locale)` · `fetchBlogPost(locale, slug)`           |
| Legales            | `fetchLegalPages(locale)` · `fetchLegalPage(locale, slug)`         |

Las colecciones devuelven cada elemento con su `path` (la ruta en el idioma
activo) y con `slug` (la parte final de la URL).

### Dónde vive cada cosa en el navegador

- El **contenido empaquetado** (`dictionaries.ts`, `collections.ts` y
  `registry.ts`) es el respaldo del build: se usa si Neon no está configurado
  o falla. Las páginas públicas son SSR dinámico y el middleware
  `server/middleware/site-content.ts` lee de Neon en cada petición el
  contenido vigente, con una caché de 10 segundos y fallback a los JSON.
- La **copia** del idioma activo (y el inglés como respaldo) se inyecta en el
  payload de la página; al cambiar de idioma en el navegador se pide el
  diccionario a `/api/site-dictionary`. El resto de idiomas no viaja en cada
  HTML.
- Las **colecciones** las sirve el servidor en `/api/content/<coleccion>`:
  las lee `server/api/content/[collection].get.ts` del repositorio Neon
  (`server/utils/contentRepository.ts`). El navegador las pide al navegar (por
  ejemplo, al ir del índice del journal a una entrada sin recargar).

## Cómo se edita

1. Edita el JSON del idioma y de la página en el repositorio, o desde el panel
   privado en `/admin/content` (guardar allí escribe en `public.site_documents`
   de Neon y el sitio lo sirve sin reconstruir).
2. `bun run dev` y mira la página.
3. `bun run test` — el test `app/data/content/content.test.ts` avisa si:
   - un idioma tiene una clave que otro no tiene,
   - la app pide una clave que no existe,
   - un idioma tiene un servicio o un proyecto que otro no tiene.

### Panel admin y archivos

- `/admin/content` lista los 39 JSON por idioma y permite editarlos; los
  guardados viven en Neon (`site_documents`) por encima del contenido del
  build, y `bun run seed:neon` prepara las tablas.
- `/admin/files` sube imágenes y PDFs a Neon Object Storage (bucket
  `site-media`, claves `uploads/<año>/<mes>/...`) y los registra en
  `site_files`. La URL pública se copia desde el panel y se puede pegar en
  cualquier JSON (`cover`, galerías, enlaces…).
- Solo el propietario configurado en `NUXT_ADMIN_EMAILS`/`ADMIN_EMAILS` o en
  `public.admin_owner` puede abrir `/admin/**` y llamar a `/api/admin/**`.

## Reglas

- **Los tres idiomas tienen las mismas claves.** Si añades una clave en
  `en/site.json`, añádela también en `es/` y `ca/`: el test lo exige.
- **El `slug` es la URL.** Cambiarlo cambia la dirección de la página (y
  rompe los enlaces olds: conviene dejar una redirección en `nuxt.config.ts`).
- **Portada genérica.** Si un proyecto o una entrada no tiene `cover`, las
  tarjetas usan `public/img/cover-generico.jpg`. Para poner una portada propia,
  añade `cover` y `coverAlt` al elemento; las imágenes de portada viven en
  `public/img/works/` y `public/img/blog/`.
- **Los cuerpos son Markdown.** Se renderizan con `MDC`, así que valen los
  títulos (`##`), las listas, el `código` y los enlaces.
- **El contenido del sitio no vive en `content/`.** Esa carpeta solo conserva
  un clon local de otro repositorio (`content/works/katanakit-js/`, ignorado
  por git).

## Galería de imágenes en el blog

Un artículo puede incluir una galería de varias imágenes dentro de su `body`
con un bloque MDC. El componente es `app/components/content/Gallery.vue` y se
escribe así en el array de líneas del JSON:

```jsonc
"::gallery",
"---",
"images:",
"  - src: /img/blog/mi-articulo/1.webp",
"    alt: Qué se ve en la foto",
"    caption: Pie de foto opcional",
"  - src: /img/blog/mi-articulo/2.webp",
"    alt: Otra foto",
"---",
"::"
```

- `images` es obligatorio: cada imagen necesita `src` y conviene que lleve
  `alt` (y `caption` si quieres pie de foto).
- Opcionalmente cada imagen admite `thumb` (miniatura ligera para la
  cuadrícula) y `full` (versión grande para el visor) y `width`/`height`.
  Si no se indican, se usa `src` para todo.
- `columns` (1 a 4, por defecto 2) y `caption` son opcionales y van fuera de
  `images`, en el mismo YAML:

```jsonc
"::gallery",
"---",
"columns: 3",
"images:",
"  - src: /img/blog/mi-articulo/1.webp",
"    alt: Primera",
"---",
"::"
```

Al pulsar una miniatura se abre un visor a pantalla completa con navegación
con flechas, botones, contador y gesto de deslizar. Usa el `<dialog>` nativo
del navegador, así que no añade ninguna librería al bundle.

## Datos de contacto y recursos

- Los canales de contacto (Telegram, WhatsApp, Signal, correo, LinkedIn,
  GitHub) viven en `contact.json`, dentro de `copy.sections.contact.info`, y
  se leen con `useContact()` (`app/composables/useContact.ts`).
- Los cursos, infoproductos y material de segunda mano viven en
  `resources.json`, dentro de `copy.resourceCatalog`.
