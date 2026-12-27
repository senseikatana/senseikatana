import { describe, expect, it } from 'vitest'
import { formatPostDate, formatShortDate } from './formatPostDate'

describe('formato de fechas del journal', () => {
  it('devuelve cadena vacia cuando no hay fecha', () => {
    expect(formatPostDate(undefined)).toBe('')
    expect(formatPostDate('')).toBe('')
    expect(formatShortDate(undefined)).toBe('')
  })

  it('formatea la fecha larga en ingles', () => {
    expect(formatPostDate('2025-08-15', 'en')).toBe('15 August 2025')
  })

  it('formatea la fecha larga en espanol y catalan', () => {
    expect(formatPostDate('2025-08-15', 'es')).toBe('15 de agosto de 2025')
    expect(formatPostDate('2025-08-15', 'ca')).toBe('15 d’agost del 2025')
  })

  it('formatea la fecha corta en los tres idiomas', () => {
    expect(formatShortDate('2026-03-18', 'en')).toBe('18 Mar 2026')
    expect(formatShortDate('2026-03-18', 'es')).toBe('18 mar 2026')
    expect(formatShortDate('2026-03-18', 'ca')).toBe('18 de març del 2026')
  })

  it('no desplaza el dia por zona horaria', () => {
    // Con una zona horaria negativa, `new Date('2025-01-01')` seria el dia
    // anterior; el formateo debe quedarse en UTC.
    expect(formatPostDate('2025-01-01', 'en')).toBe('1 January 2025')
  })

  it('devuelve cadena vacia con una fecha invalida', () => {
    expect(formatPostDate('no-es-una-fecha', 'en')).toBe('')
  })
})
