import { describe, expect, it } from 'vitest'
import {
  localePathFor,
  parseProjectPath,
  projectPathFor,
  resolveLocale,
  stripLocale,
  switchLocalePathFor,
} from './paths'

describe('rutas de idioma', () => {
  it('deduce el idioma del prefijo de la ruta', () => {
    expect(resolveLocale('/')).toBe('en')
    expect(resolveLocale('/about')).toBe('en')
    expect(resolveLocale('/es')).toBe('es')
    expect(resolveLocale('/es/about')).toBe('es')
    expect(resolveLocale('/ca/about')).toBe('ca')
    expect(resolveLocale('/en/numplate')).toBe('en')
    expect(resolveLocale('/es/numplate')).toBe('es')
  })

  it('quita el prefijo de idioma', () => {
    expect(stripLocale('/es')).toBe('/')
    expect(stripLocale('/es/about')).toBe('/about')
    expect(stripLocale('/about')).toBe('/about')
    expect(stripLocale('/works/empresaplana')).toBe('/works/empresaplana')
  })

  it('prefija cualquier ruta del sitio', () => {
    expect(localePathFor('en', '/')).toBe('/')
    expect(localePathFor('es', '/')).toBe('/es')
    expect(localePathFor('ca', '/about')).toBe('/ca/about')
    expect(localePathFor('es', '/works')).toBe('/es/works')
    expect(localePathFor('es', '/blog/hola')).toBe('/es/blog/hola')
    expect(localePathFor('ca', '/legal/privacy')).toBe('/ca/legal/privacy')
  })

  it('es idempotente: prefijar una ruta ya prefijada no la duplica', () => {
    expect(localePathFor('es', '/es/works')).toBe('/es/works')
    expect(localePathFor('ca', '/es/about')).toBe('/ca/about')
    expect(localePathFor('en', '/ca/works')).toBe('/works')
  })

  it('mantiene la página actual al cambiar de idioma', () => {
    expect(switchLocalePathFor('es', '/')).toBe('/es')
    expect(switchLocalePathFor('ca', '/es')).toBe('/ca')
    expect(switchLocalePathFor('en', '/ca')).toBe('/')
    expect(switchLocalePathFor('es', '/about')).toBe('/es/about')
    expect(switchLocalePathFor('es', '/works')).toBe('/es/works')
    expect(switchLocalePathFor('ca', '/es/works/empresaplana')).toBe('/ca/works/empresaplana')
  })
})

describe('rutas de proyecto', () => {
  it('construye la ruta con el idioma siempre explícito', () => {
    expect(projectPathFor('en', 'numplate')).toBe('/en/numplate')
    expect(projectPathFor('es', 'numplate')).toBe('/es/numplate')
    expect(projectPathFor('ca', 'numplate')).toBe('/ca/numplate')
  })

  it('reconoce las rutas de proyecto', () => {
    expect(parseProjectPath('/en/numplate')).toEqual({ lang: 'en', slug: 'numplate' })
    expect(parseProjectPath('/es/mi-suite')).toEqual({ lang: 'es', slug: 'mi-suite' })
  })

  it('no confunde una sección del sitio con un proyecto', () => {
    expect(parseProjectPath('/about')).toBeNull()
    expect(parseProjectPath('/es/about')).toBeNull()
    expect(parseProjectPath('/es/works')).toBeNull()
    expect(parseProjectPath('/works/numplate')).toBeNull()
    expect(parseProjectPath('/xx/numplate')).toBeNull()
    expect(parseProjectPath('/')).toBeNull()
  })

  it('traduce la ruta cambiando solo el idioma', () => {
    expect(localePathFor('es', '/en/numplate')).toBe('/es/numplate')
    expect(localePathFor('ca', '/es/numplate')).toBe('/ca/numplate')
    expect(localePathFor('en', '/ca/numplate')).toBe('/en/numplate')
    expect(switchLocalePathFor('ca', '/en/numplate')).toBe('/ca/numplate')
  })
})
