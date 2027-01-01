/**
 * Validación de ficheros que se suben desde el panel admin.
 *
 * Solo se admiten imágenes raster y PDFs. El tipo se valida por MIME y por
 * extensión para que no se cuele un archivo con un `Content-Type` falso.
 */

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024

export interface MediaKind {
  kind: 'image' | 'pdf'
  ext: string
  mime: string
}

const ALLOWED: Record<string, MediaKind> = {
  'image/png': { kind: 'image', ext: 'png', mime: 'image/png' },
  'image/jpeg': { kind: 'image', ext: 'jpg', mime: 'image/jpeg' },
  'image/webp': { kind: 'image', ext: 'webp', mime: 'image/webp' },
  'image/avif': { kind: 'image', ext: 'avif', mime: 'image/avif' },
  'image/gif': { kind: 'image', ext: 'gif', mime: 'image/gif' },
  'application/pdf': { kind: 'pdf', ext: 'pdf', mime: 'application/pdf' },
}

const EXTENSIONS: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
  pdf: 'application/pdf',
}

/** Detecta si un fichero es un tipo permitido; `null` si no lo es. */
export function detectMedia(filename: string, mime: string): MediaKind | null {
  const cleanMime = (mime || '').split(';')[0]?.trim().toLowerCase() ?? ''
  const ext = filename.includes('.') ? filename.split('.').pop()!.toLowerCase() : ''
  const byMime = ALLOWED[cleanMime]
  if (!byMime) return null
  if (EXTENSIONS[ext] !== cleanMime) return null
  return byMime
}

/** Normaliza un nombre de archivo a un slug seguro para la clave de storage. */
export function safeFilename(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, '')
  const slug = base
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
  return slug || 'archivo'
}

/** Patrón de las claves que genera `uploadKey` (sin rutas arbitrarias). */
const UPLOAD_KEY_PATTERN =
  /^uploads\/\d{4}\/\d{2}\/[a-z0-9]+(?:-[a-z0-9]+)*-[a-z0-9]{1,16}\.(png|jpg|webp|avif|gif|pdf)$/

/** ¿La clave es una clave válida de `uploads/` generada por el panel? */
export function isUploadKey(key: string): boolean {
  return UPLOAD_KEY_PATTERN.test(key)
}

/** Genera una clave única para el objeto en el bucket. */
export function uploadKey(filename: string, now = new Date()): string {
  const media = detectMedia(
    filename,
    EXTENSIONS[filename.split('.').pop()?.toLowerCase() ?? ''] ?? '',
  )
  const ext = media?.ext ?? filename.split('.').pop()?.toLowerCase() ?? 'bin'
  const year = String(now.getUTCFullYear())
  const month = String(now.getUTCMonth() + 1).padStart(2, '0')
  const random = Math.random().toString(36).slice(2, 10)
  return `uploads/${year}/${month}/${safeFilename(filename)}-${random}.${ext}`
}

/** Formatea bytes para la interfaz del panel. */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const value = bytes / 1024 ** index
  const rounded =
    value >= 10 || index === 0 ? String(Math.round(value)) : value.toFixed(1).replace(/\.0$/, '')
  return `${rounded} ${units[index]}`
}
