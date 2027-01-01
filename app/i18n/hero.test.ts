import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { dictionaries, localeCodes } from './dictionaries'

/**
 * El hero tiene dos piezas: el CTA fijo (`ui.heroLead`) y la cola rotativa,
 * que no vive en los diccionarios sino en el contenido: cada servicio
 * declara su promesa en `heroLine` (ver `content.config.ts`). El test
 * comprueba que las tres traducciones siguen sincronizadas para que el hero
 * nunca se quede corto ni descolocado en un idioma.
 */

/** Rutas de los ficheros de servicio de cada idioma. */
function serviceDir(locale: string): string {
  if (locale === 'en') return join(process.cwd(), 'content/services')
  return join(process.cwd(), 'content/i18n/services')
}

/**
 * Promesas declaradas por los servicios de un idioma, indexadas por slug.
 * Los ficheros traducidos llevan el idioma en el nombre (`slug.es.md`).
 */
function heroLines(locale: string): Map<string, string> {
  const dir = serviceDir(locale)
  const suffix = locale === 'en' ? '' : `.${locale}`
  const lines = new Map<string, string>()

  for (const file of readdirSync(dir)) {
    if (!file.endsWith('.md')) continue
    // En la carpeta traducida conviven los tres idiomas: solo se leen los
    // ficheros del idioma pedido.
    if (suffix && !file.endsWith(`${suffix}.md`)) continue
    const source = readFileSync(join(dir, file), 'utf8')
    const slug = file.replace(/\.md$/, '').replace(suffix, '')
    const match = /^heroLine:\s*'(.*)'$/m.exec(source)
    lines.set(slug, match?.[1] ?? '')
  }

  return lines
}

describe('textos del hero', () => {
  it('cada idioma tiene CTA fijo', () => {
    for (const code of localeCodes) {
      const ui = dictionaries[code].ui
      expect(typeof ui.heroLead).toBe('string')
      expect(ui.heroLead.length).toBeGreaterThan(0)
    }
  })

  it('todos los servicios declaran su promesa del hero', () => {
    for (const code of localeCodes) {
      for (const [slug, line] of heroLines(code)) {
        expect(line, `${code}/${slug} sin heroLine`).not.toBe('')
      }
    }
  })

  it('los tres idiomas declaran los mismos servicios', () => {
    const slugs = localeCodes.map((code) => [...heroLines(code).keys()].sort().join(','))
    expect(new Set(slugs).size).toBe(1)
  })

  it('las promesas terminan en punto y empiezan en mayuscula', () => {
    for (const code of localeCodes) {
      for (const [slug, line] of heroLines(code)) {
        expect(line.endsWith('.'), `${code}/${slug}`).toBe(true)
        expect(line.charAt(0), `${code}/${slug}`).toBe(line.charAt(0).toUpperCase())
      }
    }
  })
})
