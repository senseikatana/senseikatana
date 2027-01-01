#!/usr/bin/env bun
/**
 * Cifra un PDF de CV para la página privada `/cv`.
 *
 * El navegador (`app/components/CvView.vue`) descarga `public/cv-data/cv.enc` y
 * lo descifra con AES-256-GCM usando la clave de `CV_KEY` (base64url, 32
 * bytes). El fichero resultante es `IV (12 bytes) || ciphertext || tag`,
 * exactamente lo que espera WebCrypto.
 *
 * Uso:
 *   bun scripts/cv-encrypt.ts ruta/al/cv.pdf [clave-base64url]
 *
 * Si no se pasa clave, usa `CV_KEY` del entorno (`.env`). Si tampoco existe,
 * genera una nueva y la imprime para que la guardes en `.env` y en el secreto
 * `CV_KEY` del build. Después hay que reconstruir y desplegar el sitio.
 */
import { createCipheriv, randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const OUTPUT = resolve(process.cwd(), 'public/cv-data/cv.enc')
const SITE = 'https://senseikatana.com'

function fail(message: string): never {
  console.error(`\n  ✗ ${message}\n`)
  process.exit(1)
}

function decodeKey(value: string): Buffer {
  let key: Buffer
  if (/^(?:[0-9a-fA-F]{2}){16,32}$/.test(value)) {
    key = Buffer.from(value, 'hex')
  } else if (/^[A-Za-z0-9_-]+$/.test(value)) {
    const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
    key = Buffer.from(padded, 'base64')
  } else {
    fail('La clave debe ser hexadecimal o base64url (AES de 128, 192 o 256 bits).')
  }
  if (![16, 24, 32].includes(key.length)) {
    fail('La clave debe decodificar a 16, 24 o 32 bytes (AES-128, AES-192 o AES-256).')
  }
  return key
}

function encodeKey(key: Buffer): string {
  return key.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

const [, , inputPath, keyArg] = process.argv

if (!inputPath) {
  fail('Falta la ruta del PDF. Uso: bun scripts/cv-encrypt.ts <cv.pdf> [clave]')
}

const pdf = readFileSync(resolve(process.cwd(), inputPath))
if (pdf.subarray(0, 5).toString('latin1') !== '%PDF-') {
  fail('El archivo no parece un PDF válido (falta la cabecera %PDF-).')
}

let keyValue = keyArg || (process.env.CV_KEY ?? '').trim()
let generatedKey = false
let key: Buffer

if (keyValue) {
  key = decodeKey(keyValue)
} else {
  key = randomBytes(32)
  keyValue = encodeKey(key)
  generatedKey = true
}

const algorithm =
  key.length === 16 ? 'aes-128-gcm' : key.length === 24 ? 'aes-192-gcm' : 'aes-256-gcm'
const iv = randomBytes(12)
const cipher = createCipheriv(algorithm, key, iv)
const ciphertext = Buffer.concat([cipher.update(pdf), cipher.final()])
const tag = cipher.getAuthTag()
const packed = Buffer.concat([iv, ciphertext, tag])

writeFileSync(OUTPUT, packed)

console.log(
  `\n  ✓ CV cifrado en public/cv-data/cv.enc (${packed.byteLength} bytes, PDF de ${pdf.byteLength} bytes).`,
)
if (generatedKey) {
  console.log(`\n  Nueva clave CV_KEY: ${keyValue}`)
  console.log(
    '  Guárdala en .env y en el secreto CV_KEY del build; si no, el sitio no podrá descifrar el PDF.',
  )
}
console.log(`\n  Enlace de la página: ${SITE}/cv`)
console.log(`  Enlace con la clave en el fragmento: ${SITE}/cv#${keyValue}`)
console.log('\n  Para publicarlo: commit + build + deploy (con CV_KEY en el entorno del build).')
console.log(
  '  Si has cambiado la clave, el build debe usar la nueva para que /cv funcione sin #clave.\n',
)
