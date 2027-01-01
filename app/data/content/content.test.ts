import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { collections } from './collections'
import { buildDictionary, dictionaries, localeCodes } from './dictionaries'
import { bundledContentDocuments, contentDocumentPaths, contentPageNames } from './registry'

/**
 * El contenido del sitio son los ficheros JSON de `app/data/content`. Estos
 * tests vigilan que la copia no se desincronice:
 *
 *   · los tres idiomas tienen exactamente las mismas claves,
 *   · todas las claves que pide la app existen en los tres idiomas, y
 *   · las colecciones tienen los mismos elementos en los tres idiomas.
 *
 * Así, editar un JSON y olvidar el resto salta aquí en vez de en producción.
 */

/** Raíz del proyecto (dos niveles por encima de `app/data/content`). */
const ROOT = join(process.cwd())

/** Carpetas donde se busca el uso de `t('...')`. */
const SOURCE_DIRS = ['app/components', 'app/pages', 'app/composables', 'app/utils']

/** Ficheros de código que pueden pedir textos. */
const CODE_EXTENSIONS = ['.vue', '.ts']

/** Todas las rutas de texto de un diccionario (notación de puntos). */
function keyPaths(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object') return [prefix]
  if (Array.isArray(value)) return [prefix]

  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    keyPaths(child, prefix ? `${prefix}.${key}` : key),
  )
}

/** Claves de un diccionario, sin las de los arrays. */
function textKeys(dictionary: Record<string, unknown>): string[] {
  return keyPaths(dictionary).filter((path) => {
    const value = path
      .split('.')
      .reduce<unknown>(
        (current, part) =>
          current && typeof current === 'object'
            ? (current as Record<string, unknown>)[part]
            : undefined,
        dictionary,
      )
    return typeof value === 'string'
  })
}

/** Ficheros de código del proyecto. */
function sourceFiles(): string[] {
  const files: string[] = []

  for (const dir of SOURCE_DIRS) {
    const walk = (current: string) => {
      for (const entry of readdirSync(current)) {
        const path = join(current, entry)
        if (statSync(path).isDirectory()) {
          walk(path)
        } else if (CODE_EXTENSIONS.some((extension) => path.endsWith(extension))) {
          files.push(path)
        }
      }
    }
    walk(join(ROOT, dir))
  }

  return files
}

/** Claves de texto que la app pide con `t('...')`. */
function requestedKeys(): string[] {
  const keys = new Set<string>()
  const pattern = /\bt\(\s*'([a-zA-Z0-9_.]+)'/g

  for (const file of sourceFiles()) {
    const source = readFileSync(file, 'utf8')
    for (const match of source.matchAll(pattern)) {
      if (match[1]) keys.add(match[1])
    }
  }

  return [...keys]
}

describe('contenido estatico', () => {
  it('los tres idiomas tienen las mismas claves de texto', () => {
    const reference = textKeys(dictionaries.en).sort()

    for (const code of localeCodes) {
      expect(textKeys(dictionaries[code]).sort(), code).toEqual(reference)
    }
  })

  it('todas las claves que pide la app existen en los tres idiomas', () => {
    for (const key of requestedKeys()) {
      for (const code of localeCodes) {
        const value = key
          .split('.')
          .reduce<unknown>(
            (current, part) =>
              current && typeof current === 'object'
                ? (current as Record<string, unknown>)[part]
                : undefined,
            dictionaries[code],
          )

        expect(typeof value, `${code}: ${key}`).toBe('string')
      }
    }
  })

  it('las colecciones tienen los mismos elementos en los tres idiomas', () => {
    for (const collection of ['services', 'works', 'blog', 'legal'] as const) {
      const reference = collections.en[collection].map((item) => item.slug).sort()

      for (const code of localeCodes) {
        const slugs = collections[code][collection].map((item) => item.slug).sort()
        expect(slugs, `${code}/${collection}`).toEqual(reference)
      }
    }
  })

  it('cada elemento tiene titulo y cuerpo', () => {
    for (const code of localeCodes) {
      for (const collection of ['services', 'works', 'blog', 'legal'] as const) {
        for (const item of collections[code][collection]) {
          expect(item.title, `${code}/${collection}/${item.slug}`).not.toBe('')
          expect(item.body.length, `${code}/${collection}/${item.slug}`).toBeGreaterThan(0)
        }
      }
    }
  })

  it('fusionar diccionarios clona los fragmentos y no deja claves viejas', () => {
    const first = {
      pages: { home: { title: 'Hola', nested: { keep: true } } },
      list: ['a', 'b'],
    }
    const second = { pages: { about: { title: 'About' } }, list: ['c'] }
    const merged = buildDictionary([first, second]) as {
      pages: { home: { title: string }; about: { title: string } }
      list: string[]
    }

    expect(merged.pages).toEqual({
      home: { title: 'Hola', nested: { keep: true } },
      about: { title: 'About' },
    })
    expect(merged.list).toEqual(['c'])
    expect(first.pages).toEqual({ home: { title: 'Hola', nested: { keep: true } } })
    expect(second.pages).toEqual({ about: { title: 'About' } })

    merged.pages.home.title = 'Cambiado'
    expect(first.pages.home.title).toBe('Hola')
  })

  it('el registro de servidor incluye los 39 JSON editables', () => {
    expect(contentDocumentPaths).toHaveLength(localeCodes.length * contentPageNames.length)

    for (const code of localeCodes) {
      for (const page of contentPageNames) {
        const path = `content/${code}/${page}.json`
        expect(contentDocumentPaths, path).toContain(path)
        expect(bundledContentDocuments[path], path).toBeTypeOf('object')
      }
    }
  })

  it('el contenido vive en app/data/content', () => {
    for (const code of localeCodes) {
      const folder = join(ROOT, 'app/data/content', code)
      expect(statSync(folder).isDirectory(), code).toBe(true)
      expect(readdirSync(folder).length, code).toBeGreaterThan(0)
    }
  })
})
