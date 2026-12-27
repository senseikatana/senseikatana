import { describe, expect, it } from 'vitest'
import { blogTagPath, blogTagSlug } from './blogTags'

describe('slug de etiquetas del blog', () => {
  it('normaliza a minusculas y guiones', () => {
    expect(blogTagSlug('Clean Architecture')).toBe('clean-architecture')
    expect(blogTagSlug('typescript')).toBe('typescript')
    expect(blogTagSlug('  nuxt  ')).toBe('nuxt')
  })

  it('quita acentos y signos', () => {
    expect(blogTagSlug('Diseño')).toBe('diseno')
    expect(blogTagSlug('C# & .NET')).toBe('c-net')
  })

  it('colapsa separadores', () => {
    expect(blogTagSlug('a  --  b')).toBe('a-b')
    expect(blogTagSlug('-edge-')).toBe('edge')
  })

  it('falla con un texto vacio', () => {
    expect(() => blogTagSlug('')).toThrow()
  })

  it('construye la ruta de la etiqueta', () => {
    expect(blogTagPath('Clean Architecture')).toBe('/blog/tag/clean-architecture')
  })
})
