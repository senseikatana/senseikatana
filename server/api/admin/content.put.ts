import { requireAdmin } from '../../utils/admin'
import { writeContentDocument } from '../../utils/contentRepository'

/** Guarda un JSON del contenido en Neon. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const body = await readBody<{ path?: unknown; content?: unknown }>(event)

  const path = typeof body?.path === 'string' ? body.path : ''
  if (!path) {
    throw createError({ statusCode: 400, statusMessage: 'Falta la ruta del archivo' })
  }

  // `content` puede llegar ya como objeto; si es texto, se intenta parsear.
  let content = body?.content
  if (typeof content === 'string') {
    try {
      content = JSON.parse(content)
    } catch {
      throw createError({ statusCode: 400, statusMessage: 'El JSON no es válido' })
    }
  }

  return await writeContentDocument(path, content, user.email ?? '')
})
