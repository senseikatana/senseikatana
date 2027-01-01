import { describe, expect, it } from 'vitest'
import { dictionaries, localeCodes } from '~/data/content/dictionaries'

/**
 * El hero tiene un solo texto: el tagline que explica a qué se dedica
 * (`ui.heroTagline`). Se edita desde el JSON del idioma
 * (`app/data/content/<idioma>/site.json`) y tiene que estar en los tres
 * idiomas.
 */

describe('textos del hero', () => {
  it('cada idioma tiene tagline', () => {
    for (const code of localeCodes) {
      const ui = dictionaries[code].ui
      expect(typeof ui.heroTagline, code).toBe('string')
      expect(ui.heroTagline.length, code).toBeGreaterThan(0)
    }
  })

  it('el tagline no pasa de tres frases', () => {
    for (const code of localeCodes) {
      const tagline = dictionaries[code].ui.heroTagline
      const sentences = tagline.split('.').filter((part) => part.trim().length > 0)
      expect(sentences.length, code).toBeLessThanOrEqual(3)
    }
  })

  it('el tagline termina en punto', () => {
    for (const code of localeCodes) {
      expect(dictionaries[code].ui.heroTagline.trim().endsWith('.'), code).toBe(true)
    }
  })
})
