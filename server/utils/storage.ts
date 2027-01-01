import { AwsClient } from 'aws4fetch'

/**
 * Cliente mínimo de Neon Object Storage (compatible con S3, path-style).
 *
 * Se usa `aws4fetch` en lugar del SDK completo de AWS para que el worker de
 * Cloudflare Pages no cargue un paquete enorme. Las credenciales y el endpoint
 * salen de las variables estándar `AWS_*` (las inyecta Neon) y el bucket se
 * configura con `S3_BUCKET` (por defecto `site-media`).
 */

interface StorageConfig {
  endpoint: string
  region: string
  accessKeyId: string
  secretAccessKey: string
  bucket: string
}

export function storageConfig(): StorageConfig {
  const config = useRuntimeConfig()
  const env = process.env
  return {
    endpoint: String(config.s3Endpoint || env.AWS_ENDPOINT_URL_S3 || '')
      .trim()
      .replace(/\/+$/, ''),
    region: String(config.s3Region || env.AWS_REGION || 'eu-central-1').trim(),
    accessKeyId: String(config.s3AccessKeyId || env.AWS_ACCESS_KEY_ID || '').trim(),
    secretAccessKey: String(config.s3SecretAccessKey || env.AWS_SECRET_ACCESS_KEY || '').trim(),
    bucket: String(config.s3Bucket || env.S3_BUCKET || 'site-media').trim(),
  }
}

export function storageConfigured(): boolean {
  const cfg = storageConfig()
  return Boolean(cfg.endpoint && cfg.accessKeyId && cfg.secretAccessKey && cfg.bucket)
}

function s3Client(cfg: StorageConfig): AwsClient {
  return new AwsClient({
    accessKeyId: cfg.accessKeyId,
    secretAccessKey: cfg.secretAccessKey,
    service: 's3',
    region: cfg.region,
  })
}

function encodedKey(key: string): string {
  return key
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/')
}

/** URL pública de un objeto en un bucket `public_read`. */
export function publicUrlFor(bucket: string, key: string): string {
  const cfg = storageConfig()
  return `${cfg.endpoint}/${encodeURIComponent(bucket)}/${encodedKey(key)}`
}

/** Sube un objeto al bucket y devuelve su URL pública. */
export async function putStorageObject(input: {
  key: string
  body: Uint8Array
  contentType: string
}): Promise<{ bucket: string; key: string; url: string }> {
  const cfg = storageConfig()
  if (!storageConfigured()) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Neon Object Storage no está configurado (AWS_* / S3_BUCKET)',
    })
  }

  const url = `${cfg.endpoint}/${encodeURIComponent(cfg.bucket)}/${encodedKey(input.key)}`
  const client = s3Client(cfg)
  const response = await client.fetch(url, {
    method: 'PUT',
    body: input.body as BodyInit,
    headers: {
      'content-type': input.contentType,
      'cache-control': 'public, max-age=31536000, immutable',
    },
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw createError({
      statusCode: 502,
      statusMessage: `No se pudo subir el archivo al almacenamiento (${response.status}${detail ? `: ${detail.slice(0, 120)}` : ''})`,
    })
  }

  return { bucket: cfg.bucket, key: input.key, url: publicUrlFor(cfg.bucket, input.key) }
}

/** Borra un objeto del bucket (operación idempotente). */
export async function deleteStorageObject(key: string, bucketOverride?: string): Promise<void> {
  const cfg = storageConfig()
  if (!storageConfigured()) return
  const bucket = bucketOverride || cfg.bucket
  const url = `${cfg.endpoint}/${encodeURIComponent(bucket)}/${encodedKey(key)}`
  const client = s3Client(cfg)
  const response = await client.fetch(url, { method: 'DELETE' })
  if (!response.ok && response.status !== 404) {
    console.error('[storage] no se pudo borrar el objeto', key, response.status)
  }
}
