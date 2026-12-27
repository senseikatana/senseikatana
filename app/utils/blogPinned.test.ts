import { describe, expect, it } from 'vitest'
import { isPinnedPost, latestPostDate } from './blogPinned'

describe('entradas fijadas del journal', () => {
  const posts = [
    { date: '2025-08-15', pinned: false },
    { date: '2026-04-09', pinned: false },
    { date: '2025-10-12', pinned: true },
  ]

  it('encuentra la fecha mas reciente', () => {
    expect(latestPostDate(posts)).toBe('2026-04-09')
  })

  it('devuelve cadena vacia si no hay fechas', () => {
    expect(latestPostDate([])).toBe('')
    expect(latestPostDate([{ date: '' }])).toBe('')
  })

  it('fija la entrada mas reciente aunque no lo pida el frontmatter', () => {
    expect(isPinnedPost({ date: '2026-04-09' }, '2026-04-09')).toBe(true)
  })

  it('respeta las entradas fijadas a mano', () => {
    expect(isPinnedPost({ date: '2025-10-12', pinned: true }, '2026-04-09')).toBe(true)
  })

  it('no fija las entradas antiguas', () => {
    expect(isPinnedPost({ date: '2025-08-15' }, '2026-04-09')).toBe(false)
  })

  it('permite varias entradas fijadas a la vez', () => {
    const pinned = posts.filter((post) => isPinnedPost(post, latestPostDate(posts)))
    expect(pinned).toHaveLength(2)
  })

  it('no fija nada sin fecha', () => {
    expect(isPinnedPost({ date: '' }, '')).toBe(false)
  })
})
