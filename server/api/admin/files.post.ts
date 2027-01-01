import { detectMedia, MAX_UPLOAD_BYTES, uploadKey } from '~/utils/media'
import { requireAdmin } from '../../utils/admin'
import { recordSiteFile } from '../../utils/contentRepository'
import { putStorageObject } from '../../utils/storage'

/**
 * Sube un PDF o una imagen al bucket de Neon Object Storage.
 *
 * Recibe `multipart/form-data` con el campo `file`. Valida tipo (MIME +
 * extensión) y tamaño (10 MB) antes de tocar el almacenamiento.
 */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)

  const form = await readMultipartFormData(event)
  const part = form?.find((item) => item.name === 'file' && item.filename)
  if (!part || !part.filename) {
    throw createError({ statusCode: 400, statusMessage: 'Falta el archivo' })
  }

  const media = detectMedia(part.filename, part.type ?? '')
  if (!media) {
    throw createError({
      statusCode: 415,
      statusMessage: 'Solo se admiten imágenes (PNG, JPG, WebP, AVIF, GIF) o PDFs',
    })
  }

  const bytes = new Uint8Array(part.data)
  if (bytes.byteLength === 0) {
    throw createError({ statusCode: 400, statusMessage: 'El archivo está vacío' })
  }
  if (bytes.byteLength > MAX_UPLOAD_BYTES) {
    throw createError({ statusCode: 413, statusMessage: 'El archivo supera el límite de 10 MB' })
  }

  const key = uploadKey(part.filename)
  const uploaded = await putStorageObject({ key, body: bytes, contentType: media.mime })

  const file = await recordSiteFile({
    key: uploaded.key,
    bucket: uploaded.bucket,
    url: uploaded.url,
    mime: media.mime,
    size: bytes.byteLength,
    originalName: part.filename,
    uploadedBy: user.email ?? '',
  })

  return file
})
