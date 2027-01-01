import { describe, expect, it } from 'vitest'
import { flagFor, flagSrc } from './flags'

describe('banderas del selector de idioma', () => {
  it('mapea cada idioma a su bandera', () => {
    expect(flagFor('en')).toBe('us')
    expect(flagFor('es')).toBe('es')
    expect(flagFor('ca')).toBe('ca')
  })

  it('cae en la bandera por defecto si el idioma no existe', () => {
    expect(flagFor('fr')).toBe('us')
    expect(flagFor('')).toBe('us')
  })

  it('devuelve la ruta publica de la bandera', () => {
    expect(flagSrc('en')).toBe('/flags/us.svg')
    expect(flagSrc('es')).toBe('/flags/es.svg')
    expect(flagSrc('ca')).toBe('/flags/ca.svg')
  })
})
