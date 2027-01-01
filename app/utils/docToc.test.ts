import { describe, expect, it } from 'vitest'
import { buildDocToc, flattenDocToc, slugifyHeading } from './docToc'

describe('buildDocToc', () => {
  it('devuelve una lista vacía cuando no hay encabezados', () => {
    expect(buildDocToc()).toEqual([])
    expect(buildDocToc([])).toEqual([])
  })

  it('convierte la lista plana en un árbol por niveles', () => {
    const toc = buildDocToc([
      { id: 'contexto', depth: 2, text: 'Contexto' },
      { id: 'decision', depth: 2, text: 'Decisión' },
      { id: 'detalles', depth: 3, text: 'Detalles' },
      { id: 'aprendido', depth: 2, text: 'Qué aprendí' },
    ])

    expect(toc.map((entry) => entry.id)).toEqual(['contexto', 'decision', 'aprendido'])
    expect(toc[1]?.children.map((entry) => entry.id)).toEqual(['detalles'])
  })

  it('ignora los encabezados sin identificador o sin texto', () => {
    const toc = buildDocToc([
      { id: '', depth: 2, text: 'Sin id' },
      { id: 'sin-texto', depth: 2, text: '' },
      { id: 'ok', depth: 2, text: 'Con texto' },
    ])

    expect(toc).toHaveLength(1)
    expect(toc[0]?.id).toBe('ok')
  })

  it('trata cualquier nivel distinto de 3 como nivel 2', () => {
    const toc = buildDocToc([
      { id: 'h1', depth: 1, text: 'H1' },
      { id: 'h4', depth: 4, text: 'H4' },
    ])

    expect(toc.map((entry) => entry.depth)).toEqual([2, 2])
  })

  it('respeta el índice que Nuxt Content ya devuelve anidado', () => {
    const toc = buildDocToc([
      {
        id: 'a',
        depth: 2,
        text: 'A',
        children: [{ id: 'a-1', depth: 3, text: 'A.1' }],
      },
      { id: 'b', depth: 2, text: 'B' },
    ])

    expect(toc.map((entry) => entry.id)).toEqual(['a', 'b'])
    expect(toc[0]?.children.map((entry) => entry.id)).toEqual(['a-1'])
    expect(toc[1]?.children).toEqual([])
  })
})

describe('flattenDocToc', () => {
  it('apila el árbol en el orden de lectura', () => {
    const toc = buildDocToc([
      { id: 'a', depth: 2, text: 'A' },
      { id: 'b', depth: 3, text: 'B' },
      { id: 'c', depth: 2, text: 'C' },
    ])

    expect(flattenDocToc(toc).map((entry) => entry.id)).toEqual(['a', 'b', 'c'])
  })
})

describe('slugifyHeading', () => {
  it('normaliza el texto a un ancla', () => {
    expect(slugifyHeading('Qué aprendí')).toBe('que-aprendi')
    expect(slugifyHeading('Technical details')).toBe('technical-details')
    expect(slugifyHeading('  API & MCP  ')).toBe('api-mcp')
  })
})
