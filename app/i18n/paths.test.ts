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

  it('prefija solo las páginas traducidas', () => {
    expect(localePathFor('en', '/')).toBe('/')
    expect(localePathFor('es', '/')).toBe('/es')
    expect(localePathFor('ca', '/about')).toBe('/ca/about')
    expect(localePathFor('es', '/works')).toBe('/works')
    expect(localePathFor('es', '/blog/hola')).toBe('/blog/hola')
  })

  it('lleva a la portada cuando la página no está traducida', () => {
    expect(switchLocalePathFor('es', '/')).toBe('/es')
    expect(switchLocalePathFor('ca', '/es')).toBe('/ca')
    expect(switchLocalePathFor('en', '/ca')).toBe('/')
    expect(switchLocalePathFor('es', '/about')).toBe('/es/about')
    expect(switchLocalePathFor('es', '/works')).toBe('/es')
  })
})
