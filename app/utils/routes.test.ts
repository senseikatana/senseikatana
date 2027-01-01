import { describe, expect, it } from 'vitest'
import { APP_ROUTES, isAppRoute, stripLocalePrefix } from './routes'

describe('registro de rutas', () => {
  it('reconoce el panel y el flujo de autenticación', () => {
    expect(isAppRoute('/admin')).toBe(true)
    expect(isAppRoute('/admin/security')).toBe(true)
    expect(isAppRoute('/es/admin')).toBe(true)
    expect(isAppRoute('/auth/signin')).toBe(true)
    expect(isAppRoute('/es/auth/signup')).toBe(true)
  })

  it('deja fuera el resto del sitio', () => {
    expect(isAppRoute('/')).toBe(false)
    expect(isAppRoute('/works')).toBe(false)
    expect(isAppRoute('/developers')).toBe(false)
    expect(isAppRoute('/en/numplate')).toBe(false)
    expect(isAppRoute('/authenticacion')).toBe(false)
  })

  it('quita el prefijo de idioma', () => {
    expect(stripLocalePrefix('/es/admin')).toBe('/admin')
    expect(stripLocalePrefix('/ca')).toBe('/')
    expect(stripLocalePrefix('/works')).toBe('/works')
  })

  it('mantiene el acceso y el panel dentro de las rutas de la aplicación', () => {
    expect(APP_ROUTES).toContain('/auth/signin')
    expect(APP_ROUTES).toContain('/auth/signup')
    expect(APP_ROUTES).toContain('/admin')
    expect(APP_ROUTES).not.toContain('/developers')
  })
})
