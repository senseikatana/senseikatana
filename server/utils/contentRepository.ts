import { neon } from '@neondatabase/serverless'
import { normalizeCollections } from '~/data/content/collections'
import { mergeDictionaryParts, type Dictionary } from '~/data/content/dictionaries'
import {
  bundledContentDocuments,
  contentDocumentPaths,
  contentPageNames,
  type ContentPageName,
} from '~/data/content/registry'
import { localeCodes, type Collections, type LocaleCode } from '~/data/content/types'

/**
 * Repositorio de contenido del sitio.
 *
 * La fuente de verdad en producción es Neon (tabla `site_documents`): el panel
 * admin edita ahí cada JSON de `app/data/content/<idioma>/<pagina>.json` y el
 * sitio lo lee en cada render SSR. Si Neon no está configurado o falla, se usa
 * el contenido empaquetado en el build (las mismas rutas de `registry.ts`).
 *
 * Las lecturas se cachean unos segundos por isolate para que una página no
 * consulte Neon varias veces; los guardados invalidan la caché al momento.
 */

export type ContentDocument = Record<string, unknown>

export interface ContentFileInfo {
  path: string
  name: string
  folder: string
  locale: LocaleCode
  page: ContentPageName
  updatedAt: string | null
  updatedBy: string | null
  source: 'neon' | 'built'
}

export interface SiteFileInfo {
  key: string
  bucket: string
  url: string
  mime: string
  size: number
  originalName: string
  uploadedAt: string
  uploadedBy: string | null
}

const CACHE_TTL_MS = 10_000

let documentCache: { at: number; docs: Record<string, ContentDocument> } | null = null

/** URL de conexión a Neon (Lakebase Postgres). */
export function databaseUrl(): string {
  const config = useRuntimeConfig()
  return String(config.databaseUrl || process.env.DATABASE_URL || '').trim()
}

function sqlClient() {
  const url = databaseUrl()
  if (!url) return null
  return neon(url)
}

/** ¿Hay base de datos configurada? */
export function hasDatabase(): boolean {
  return databaseUrl().length > 0
}

function cloneDefaults(): Record<string, ContentDocument> {
  return { ...bundledContentDocuments }
}

/** Normaliza una marca de tiempo de Postgres a ISO 8601 para la API. */
function isoTime(value: string | Date | null | undefined): string {
  if (!value) return new Date().toISOString()
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? String(value) : date.toISOString()
}

/** Todos los documentos de contenido (Neon encima de los del build). */
export async function getContentDocuments(
  options: { fresh?: boolean } = {},
): Promise<Record<string, ContentDocument>> {
  if (!options.fresh && documentCache && Date.now() - documentCache.at < CACHE_TTL_MS) {
    return documentCache.docs
  }

  const docs = cloneDefaults()
  const sql = sqlClient()

  if (sql) {
    try {
      const rows = (await sql`select path, content from public.site_documents`) as Array<{
        path: string
        content: unknown
      }>
      for (const row of rows) {
        if (row.path in docs && row.content && typeof row.content === 'object') {
          docs[row.path] = row.content as ContentDocument
        }
      }
    } catch (error) {
      console.error(
        '[content] no se pudo leer site_documents; se usa el contenido del build',
        error,
      )
    }
  }

  documentCache = { at: Date.now(), docs }
  return docs
}

/** Invalida la caché tras un guardado. */
export function invalidateContentCache(): void {
  documentCache = null
}

/** Diccionarios de copia (los tres idiomas) a partir de los documentos. */
function buildDictionaries(docs: Record<string, ContentDocument>): Record<LocaleCode, Dictionary> {
  const result = {} as Record<LocaleCode, Dictionary>

  for (const locale of localeCodes) {
    const parts: Record<string, unknown>[] = []
    for (const page of contentPageNames) {
      const doc = docs[`content/${locale}/${page}.json`]
      const copy = doc?.copy
      if (copy && typeof copy === 'object' && !Array.isArray(copy)) {
        parts.push(copy as Record<string, unknown>)
      }
    }
    result[locale] = mergeDictionaryParts(parts)
  }

  return result
}

/** Colecciones normalizadas (servicios, works, blog y legal) por idioma. */
function buildCollections(docs: Record<string, ContentDocument>): Record<LocaleCode, Collections> {
  const result = {} as Record<LocaleCode, Collections>

  for (const locale of localeCodes) {
    result[locale] = normalizeCollections({
      services: docs[`content/${locale}/services.json`],
      works: docs[`content/${locale}/works.json`],
      blog: docs[`content/${locale}/blog.json`],
      legal: docs[`content/${locale}/legal.json`],
    })
  }

  return result
}

/** Diccionarios de copia (los tres idiomas) a partir de los documentos. */
export async function getDictionaries(): Promise<Record<LocaleCode, Dictionary>> {
  return buildDictionaries(await getContentDocuments())
}

/** Colecciones normalizadas (servicios, works, blog y legal) por idioma. */
export async function getCollections(): Promise<Record<LocaleCode, Collections>> {
  return buildCollections(await getContentDocuments())
}

/**
 * Copia y colecciones en una sola lectura de Neon.
 * Es lo que carga el middleware de cada petición SSR.
 */
export async function getSiteContent(): Promise<{
  dictionaries: Record<LocaleCode, Dictionary>
  collections: Record<LocaleCode, Collections>
}> {
  const docs = await getContentDocuments()
  return {
    dictionaries: buildDictionaries(docs),
    collections: buildCollections(docs),
  }
}

/** ¿Es una ruta de fichero editable del contenido? */
export function isEditableContentPath(path: string): boolean {
  return contentDocumentPaths.includes(path)
}

/** Lista de ficheros editables con su metadato de última edición. */
export async function listContentFiles(): Promise<ContentFileInfo[]> {
  const docs = await getContentDocuments({ fresh: true })
  const meta = new Map<string, { updated_at: string | Date; updated_by: string | null }>()
  const sql = sqlClient()

  if (sql) {
    try {
      const rows = (await sql`
        select path, updated_at, updated_by
        from public.site_documents
      `) as Array<{ path: string; updated_at: string | Date; updated_by: string | null }>
      for (const row of rows) meta.set(row.path, row)
    } catch (error) {
      console.error('[content] no se pudo leer el metadato de site_documents', error)
    }
  }

  return contentDocumentPaths.map((path) => {
    const [locale, page] = path.replace(/^content\//, '').split('/')
    const info = meta.get(path)
    return {
      path,
      name: path.split('/').pop() ?? path,
      folder: `app/data/content/${locale}`,
      locale: locale as LocaleCode,
      page: (page ?? '').replace(/\.json$/, '') as ContentPageName,
      updatedAt: info ? isoTime(info.updated_at) : null,
      updatedBy: info?.updated_by ?? null,
      source: info && docs[path] ? 'neon' : 'built',
    }
  })
}

/** Lee un documento por ruta editable. */
export async function readContentDocument(path: string): Promise<{
  path: string
  content: ContentDocument
  updatedAt: string | null
  updatedBy: string | null
}> {
  if (!isEditableContentPath(path)) {
    throw createError({ statusCode: 404, statusMessage: 'Archivo de contenido desconocido' })
  }

  const docs = await getContentDocuments({ fresh: true })
  const content = docs[path]
  if (!content) {
    throw createError({ statusCode: 404, statusMessage: 'Archivo de contenido no encontrado' })
  }

  let updatedAt: string | null = null
  let updatedBy: string | null = null
  const sql = sqlClient()
  if (sql) {
    const rows = (await sql`
      select updated_at, updated_by
      from public.site_documents where path = ${path} limit 1
    `) as Array<{ updated_at: string | Date; updated_by: string | null }>
    updatedAt = rows[0]?.updated_at ? isoTime(rows[0].updated_at) : null
    updatedBy = rows[0]?.updated_by ?? null
  }

  return { path, content, updatedAt, updatedBy }
}

/** Guarda un documento JSON en Neon. */
export async function writeContentDocument(
  path: string,
  content: unknown,
  userEmail: string,
): Promise<{ path: string; content: ContentDocument; updatedAt: string; updatedBy: string }> {
  if (!isEditableContentPath(path)) {
    throw createError({ statusCode: 400, statusMessage: 'Ruta de archivo no permitida' })
  }
  if (!content || typeof content !== 'object' || Array.isArray(content)) {
    throw createError({ statusCode: 400, statusMessage: 'El contenido debe ser un objeto JSON' })
  }

  const serialized = JSON.stringify(content)
  if (serialized.length > 2_000_000) {
    throw createError({ statusCode: 413, statusMessage: 'El archivo supera el límite de 2 MB' })
  }

  const sql = sqlClient()
  if (!sql) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Neon no está configurado (DATABASE_URL)',
    })
  }

  const rows = (await sql`
    insert into public.site_documents (path, content, updated_at, updated_by)
    values (${path}, ${serialized}::jsonb, now(), ${userEmail})
    on conflict (path) do update
      set content = excluded.content,
          updated_at = now(),
          updated_by = excluded.updated_by
    returning updated_at
  `) as Array<{ updated_at: string | Date }>

  try {
    await sql`
      update public.data_version
      set version = version + 1, updated_at = now()
      where id = 1
    `
  } catch {
    // La versión es informativa: un fallo aquí no invalida el guardado.
  }

  invalidateContentCache()

  return {
    path,
    content: content as ContentDocument,
    updatedAt: isoTime(rows[0]?.updated_at ?? new Date()),
    updatedBy: userEmail,
  }
}

/** Lista los archivos subidos registrados en `site_files`. */
export async function listSiteFiles(): Promise<SiteFileInfo[]> {
  const sql = sqlClient()
  if (!sql) return []

  try {
    const rows = (await sql`
      select key, bucket, url, mime, size, original_name, uploaded_at, uploaded_by
      from public.site_files
      order by uploaded_at desc
    `) as Array<{
      key: string
      bucket: string
      url: string
      mime: string
      size: string | number
      original_name: string
      uploaded_at: string | Date
      uploaded_by: string | null
    }>

    return rows.map((row) => ({
      key: row.key,
      bucket: row.bucket,
      url: row.url,
      mime: row.mime,
      size: Number(row.size),
      originalName: row.original_name,
      uploadedAt: isoTime(row.uploaded_at),
      uploadedBy: row.uploaded_by,
    }))
  } catch (error) {
    console.error('[content] no se pudo leer site_files', error)
    return []
  }
}

/** Registra un archivo subido al bucket. */
export async function recordSiteFile(input: {
  key: string
  bucket: string
  url: string
  mime: string
  size: number
  originalName: string
  uploadedBy: string
}): Promise<SiteFileInfo> {
  const sql = sqlClient()
  if (!sql) {
    throw createError({ statusCode: 503, statusMessage: 'Neon no está configurado (DATABASE_URL)' })
  }

  const rows = (await sql`
    insert into public.site_files (key, bucket, url, mime, size, original_name, uploaded_by)
    values (
      ${input.key}, ${input.bucket}, ${input.url}, ${input.mime},
      ${input.size}, ${input.originalName}, ${input.uploadedBy}
    )
    returning key, bucket, url, mime, size, original_name, uploaded_at, uploaded_by
  `) as Array<{
    key: string
    bucket: string
    url: string
    mime: string
    size: string | number
    original_name: string
    uploaded_at: string | Date
    uploaded_by: string | null
  }>

  const row = rows[0]!
  return {
    key: row.key,
    bucket: row.bucket,
    url: row.url,
    mime: row.mime,
    size: Number(row.size),
    originalName: row.original_name,
    uploadedAt: isoTime(row.uploaded_at),
    uploadedBy: row.uploaded_by,
  }
}

/** Borra el registro de un archivo subido. */
export async function deleteSiteFileRecord(key: string): Promise<SiteFileInfo | null> {
  const sql = sqlClient()
  if (!sql) return null
  const rows = (await sql`
    delete from public.site_files where key = ${key}
    returning key, bucket, url, mime, size, original_name, uploaded_at, uploaded_by
  `) as Array<{
    key: string
    bucket: string
    url: string
    mime: string
    size: string | number
    original_name: string
    uploaded_at: string | Date
    uploaded_by: string | null
  }>
  const row = rows[0]
  if (!row) return null
  return {
    key: row.key,
    bucket: row.bucket,
    url: row.url,
    mime: row.mime,
    size: Number(row.size),
    originalName: row.original_name,
    uploadedAt: isoTime(row.uploaded_at),
    uploadedBy: row.uploaded_by,
  }
}
