/**
 * Tipos compartidos entre el cliente y el servidor de autenticación.
 */
export interface AuthUser {
  id: string
  email: string
  name?: string | null
  emailVerified?: boolean
  image?: string | null
  role?: string | null
  banned?: boolean
}

export interface AuthSession {
  session: {
    id: string
    userId: string
    expiresAt: string
    createdAt?: string
  }
  user: AuthUser
}
