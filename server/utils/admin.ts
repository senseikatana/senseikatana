import { neon } from '@neondatabase/serverless'
import type { H3Event } from 'h3'
import type { AuthUser } from '~/types/auth'
import { fetchAuthSession } from './auth'

/**
 * Autorización del panel admin.
 *
 * Solo el propietario del sitio puede acceder: se acepta si su correo está en
 * `ADMIN_EMAILS` (lista separada por comas) o si figura en la tabla
 * `public.admin_owner` de Neon. Cualquier otra sesión autenticada recibe 403.
 */

function adminEmails(): string[] {
  const config = useRuntimeConfig()
  const raw = String(config.adminEmails || process.env.ADMIN_EMAILS || '')
  return raw
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
}

/** ¿El usuario de la sesión es el propietario del panel? */
export async function isAdminUser(user: AuthUser): Promise<boolean> {
  const email = (user.email ?? '').trim().toLowerCase()
  if (email && adminEmails().includes(email)) return true

  const config = useRuntimeConfig()
  const url = String(config.databaseUrl || process.env.DATABASE_URL || '').trim()
  if (!url) return false

  try {
    const sql = neon(url)
    const rows = (await sql`
      select 1
      from public.admin_owner
      where lower(email) = lower(${user.email ?? ''}) or user_id::text = ${user.id}
      limit 1
    `) as unknown[]
    return rows.length > 0
  } catch {
    return false
  }
}

/** Sesión actual con su estado de administrador (no lanza error). */
export async function getAdminStatus(
  event: H3Event,
): Promise<{ authenticated: boolean; admin: boolean; email: string | null }> {
  const session = await fetchAuthSession(event)
  if (!session) return { authenticated: false, admin: false, email: null }
  return {
    authenticated: true,
    admin: await isAdminUser(session.user),
    email: session.user.email ?? null,
  }
}

/** Exige sesión de propietario; devuelve el usuario o lanza 401/403. */
export async function requireAdmin(event: H3Event): Promise<AuthUser> {
  const session = await fetchAuthSession(event)
  if (!session) {
    throw createError({ statusCode: 401, statusMessage: 'Sesión requerida' })
  }
  if (!(await isAdminUser(session.user))) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Solo el propietario puede acceder al panel',
    })
  }
  return session.user
}
