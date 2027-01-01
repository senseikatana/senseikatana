import { describe, expect, it } from 'vitest'
import {
  detectMedia,
  formatBytes,
  isUploadKey,
  MAX_UPLOAD_BYTES,
  safeFilename,
  uploadKey,
} from './media'

describe('media del panel admin', () => {
  it('acepta imágenes raster y PDFs con MIME y extensión coherentes', () => {
    expect(detectMedia('foto.png', 'image/png')).toEqual({
      kind: 'image',
      ext: 'png',
      mime: 'image/png',
    })
    expect(detectMedia('documento.PDF', 'application/pdf')?.kind).toBe('pdf')
    expect(detectMedia('foto.jpeg', 'image/jpeg')?.ext).toBe('jpg')
  })

  it('rechaza SVG, HTML y extensiones que no casan con el MIME', () => {
    expect(detectMedia('logo.svg', 'image/svg+xml')).toBeNull()
    expect(detectMedia('pagina.html', 'text/html')).toBeNull()
    expect(detectMedia('foto.png', 'image/jpeg')).toBeNull()
  })

  it('normaliza nombres de archivo a un slug seguro', () => {
    expect(safeFilename('Mi Foto (1).PNG')).toBe('mi-foto-1')
    expect(safeFilename('canción de verano.mp3')).toBe('cancion-de-verano')
    expect(safeFilename('???')).toBe('archivo')
  })

  it('genera claves uploads/YYYY/MM válidas y sin rutas arbitrarias', () => {
    const key = uploadKey('Foto de perfil.png', new Date('2027-01-02T10:00:00Z'))
    expect(key).toMatch(/^uploads\/2027\/01\/foto-de-perfil-[a-z0-9]+\.png$/)
    expect(isUploadKey(key)).toBe(true)
    expect(isUploadKey('uploads/../secreto.png')).toBe(false)
    expect(isUploadKey('uploads/2027/01/foto.png')).toBe(false)
    expect(isUploadKey('otros/2027/01/foto-abc.png')).toBe(false)
  })

  it('formatea tamaños para la interfaz', () => {
    expect(formatBytes(0)).toBe('0 B')
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(1024)).toBe('1 KB')
    expect(formatBytes(MAX_UPLOAD_BYTES)).toBe('10 MB')
  })
})
