import type { AuthUser } from '~/types/auth'

/**
 * Sesión del usuario y acciones de autenticación.
 *
 * El navegador nunca habla directamente con el proveedor: todo pasa por
 * `/api/auth/**`, que el servidor reenvía a Neon Auth. Así las cookies de
 * sesión (httpOnly) quedan en nuestro dominio y las rutas protegidas se
 * pueden comprobar en el servidor.
 */
export function useAuth() {
  const user = useState<AuthUser | null>('auth:user', () => null)
  const checked = useState<boolean>('auth:checked', () => false)
  const pending = useState<boolean>('auth:pending', () => false)

  /** Lee la sesión actual (en el servidor reenvía la cookie de la petición). */
  async function refresh(): Promise<AuthUser | null> {
    const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
    try {
      const data = await $fetch<{ user: AuthUser } | null>('/api/auth/get-session', { headers })
      user.value = data?.user ?? null
    } catch {
      user.value = null
    }
    checked.value = true
    return user.value
  }

  /** Inicia sesión con email y contraseña. */
  async function signIn(email: string, password: string): Promise<void> {
    pending.value = true
    try {
      await $fetch('/api/auth/sign-in/email', {
        method: 'POST',
        body: { email, password },
      })
      await refresh()
    } finally {
      pending.value = false
    }
  }

  /** Crea una cuenta y abre sesión. */
  async function signUp(name: string, email: string, password: string): Promise<void> {
    pending.value = true
    try {
      await $fetch('/api/auth/sign-up/email', {
        method: 'POST',
        body: { name, email, password },
      })
      await refresh()
    } finally {
      pending.value = false
    }
  }

  /** Cierra la sesión en el servidor y borra la cookie. */
  async function signOut(): Promise<void> {
    pending.value = true
    try {
      // Cuerpo JSON vacío: el proveedor exige `application/json` para el POST.
      await $fetch('/api/auth/sign-out', { method: 'POST', body: {} })
    } catch {
      // Si el proveedor falla, la sesión local se limpia igualmente.
    } finally {
      user.value = null
      checked.value = true
      pending.value = false
    }
  }

  /** Cambia la contraseña del usuario con sesión activa. */
  async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await $fetch('/api/auth/change-password', {
      method: 'POST',
      body: { currentPassword, newPassword, revokeOtherSessions: true },
    })
  }

  /** Pide el correo de recuperación de contraseña. */
  async function requestPasswordReset(email: string, redirectTo: string): Promise<void> {
    await $fetch('/api/auth/request-password-reset', {
      method: 'POST',
      body: { email, redirectTo },
    })
  }

  /** Envía el correo de verificación de la cuenta. */
  async function sendVerificationEmail(email: string, callbackURL: string): Promise<void> {
    await $fetch('/api/auth/send-verification-email', {
      method: 'POST',
      body: { email, callbackURL },
    })
  }

  return {
    user,
    checked,
    pending,
    refresh,
    signIn,
    signUp,
    signOut,
    changePassword,
    requestPasswordReset,
    sendVerificationEmail,
  }
}
