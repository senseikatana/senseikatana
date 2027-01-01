import { describe, expect, it } from 'vitest'
import { coverOr, DEFAULT_COVER } from './cover'

describe('coverOr', () => {
  it('devuelve la portada propia si existe', () => {
    expect(coverOr('/img/works/eightbull.png')).toBe('/img/works/eightbull.png')
  })

  it('cae en la portada genérica cuando falta o está vacía', () => {
    expect(coverOr(undefined)).toBe(DEFAULT_COVER)
    expect(coverOr('')).toBe(DEFAULT_COVER)
    expect(coverOr('   ')).toBe(DEFAULT_COVER)
  })
})
