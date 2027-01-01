import { requireAdmin } from '../../utils/admin'
import { listContentFiles, readContentDocument } from '../../utils/contentRepository'

/**
 * Lista los JSON editables de `app/data/content` o devuelve uno concreto con
 * `?path=content/<idioma>/<pagina>.json`.
 */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const path = getQuery(event).path
  if (typeof path === 'string' && path.length > 0) {
    return await readContentDocument(path)
  }

  return { files: await listContentFiles() }
})
