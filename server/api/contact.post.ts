/**
 * Endpoint del formulario de contacto.
 *
 * Valida la carga útil y descarta los envíos con el campo honeypot `website`
 * relleno. El envío real de correo no está conectado: conectarlo aquí (por
 * ejemplo con un proveedor transaccional) es el único paso pendiente.
 */
interface ContactPayload {
  name?: string
  email?: string
  message?: string
  website?: string
}

export default defineEventHandler(async (event) => {
  const body = await readBody<ContactPayload>(event)

  // Honeypot: los bots rellenan todos los campos.
  if (body?.website) {
    return { ok: true }
  }

  const name = (body?.name ?? '').trim()
  const email = (body?.email ?? '').trim()
  const message = (body?.message ?? '').trim()

  if (!name || name.length > 120) {
    throw createError({ statusCode: 400, statusMessage: 'Please provide a valid name.' })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw createError({ statusCode: 400, statusMessage: 'Please provide a valid email.' })
  }
  if (message.length < 20 || message.length > 4000) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Please write at least 20 characters so I can answer properly.',
    })
  }

  console.info('[contact] nuevo mensaje', { name, email, length: message.length })

  return { ok: true }
})
