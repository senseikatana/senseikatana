import { describe, expect, it } from 'vitest'
import { cn } from './utils'

describe('cn', () => {
  it('concatena clases', () => {
    expect(cn('a', 'b')).toBe('a b')
  })

  it('descarta valores falsy', () => {
    expect(cn('a', undefined, false, '', 'b')).toBe('a b')
  })

  it('resuelve conflictos con tailwind-merge (última gana)', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4')
    expect(cn('text-sm text-red-500', 'text-lg')).toBe('text-red-500 text-lg')
  })
})
