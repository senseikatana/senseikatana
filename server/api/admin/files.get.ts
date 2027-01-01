import { requireAdmin } from '../../utils/admin'
import { listSiteFiles } from '../../utils/contentRepository'

/** Lista los PDFs e imágenes subidos al almacenamiento. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return { files: await listSiteFiles() }
})
