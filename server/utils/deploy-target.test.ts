import { describe, expect, it } from 'vitest'
import {
  developersRoot,
  isAppRoute,
  isStaticPath,
  resolveDeployDecision,
  stripLocalePrefix,
} from './deploy-target'

describe('guard del despliegue de developers', () => {
  it('quita el prefijo de idioma', () => {
    expect(stripLocalePrefix('/es/admin')).toBe('/admin')
    expect(stripLocalePrefix('/ca/developers')).toBe('/developers')
    expect(stripLocalePrefix('/admin')).toBe('/admin')
    expect(stripLocalePrefix('/es')).toBe('/')
  })

  it('deja pasar los recursos estáticos', () => {
    expect(isStaticPath('/_nuxt/entry.js')).toBe(true)
    expect(isStaticPath('/icons/favicon.svg')).toBe(true)
    expect(isStaticPath('/fonts/font.woff2')).toBe(true)
    expect(isStaticPath('/api/auth/get-session')).toBe(true)
    expect(isStaticPath('/robots.txt')).toBe(true)
    expect(isStaticPath('/developers')).toBe(false)
  })

  it('acepta el panel y el flujo de autenticación en los tres idiomas', () => {
    for (const path of [
      '/login',
      '/register',
      '/forgot-password',
      '/reset-password',
      '/verify-email',
      '/admin',
      '/admin/security',
      '/admin/members',
      '/admin/notifications',
      '/developers',
      '/es/login',
      '/ca/admin/security',
    ]) {
      expect(isAppRoute(path), path).toBe(true)
    }
  })

  it('rechaza las páginas del sitio público', () => {
    for (const path of ['/blog', '/works', '/services', '/about', '/legal/privacy']) {
      expect(isAppRoute(path), path).toBe(false)
      expect(resolveDeployDecision(path), path).toBe('reject')
    }
  })

  it('redirige la raíz del subdominio a developers', () => {
    expect(resolveDeployDecision('/')).toBe('redirect')
    expect(resolveDeployDecision('/es')).toBe('redirect')
    expect(resolveDeployDecision('/ca')).toBe('redirect')
    expect(developersRoot('/')).toBe('/developers')
    expect(developersRoot('/es')).toBe('/es/developers')
    expect(developersRoot('/ca')).toBe('/ca/developers')
  })

  it('deja pasar las rutas del panel', () => {
    expect(resolveDeployDecision('/developers')).toBe('allow')
    expect(resolveDeployDecision('/es/admin')).toBe('allow')
    expect(resolveDeployDecision('/api/auth/sign-in/email')).toBe('allow')
  })
})
