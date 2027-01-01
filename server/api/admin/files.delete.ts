import { isUploadKey } from '~/utils/media'
import { requireAdmin } from '../../utils/admin'
import { deleteSiteFileRecord } from '../../utils/contentRepository'
import { deleteStorageObject } from '../../utils/storage'

/** Borra un archivo subido (objeto del bucket + registro en Neon). */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  // La clave viaja en la query (`?key=...`). Leer un cuerpo JSON en un DELETE
  // hacía que el runtime de Cloudflare Workers cancelara la petición por
  // quedarse esperando el body.
  const queryKey = getQuery(event).key
  const key = typeof queryKey === 'string' ? queryKey : ''

  if (!isUploadKey(key)) {
    throw createError({ statusCode: 400, statusMessage: 'Clave de archivo no válida' })
  }

  // Primero el registro (nos da el bucket); si no existe, 404.
  const record = await deleteSiteFileRecord(key)
  if (!record) {
    // Puede que el objeto exista sin fila; se intenta borrar igualmente.
    await deleteStorageObject(key)
    return { deleted: false, key }
  }

  await deleteStorageObject(record.key, record.bucket)
  return { deleted: true, key: record.key }
})
