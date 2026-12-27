import { describe, expect, it } from 'vitest'
import { localePathFor, resolveLocale, stripLocale, switchLocalePathFor } from './paths'

describe('rutas de idioma', () => {
  it('deduce el idioma del prefijo de la ruta', () => {
    expect(resolveLocale('/')).toBe('en')
    expect(resolveLocale('/about')).toBe('en')
    expect(resolveLocale('/es')).toBe('es')
    expect(resolveLocale('/es/about')).toBe('es')
    expect(resolveLocale('/ca/about')).toBe('ca')
    expect(resolveLocale('/works/empresaplana')).toBe('en')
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
