/**
 * Build del subdominio de desarrolladores (`devs.senseikatana.com`).
 *
 * La web pública (`senseikatana.com`) es estática: `nuxt generate`. El panel
 * de developers necesita servidor (sesiones httpOnly, rutas protegidas), así
 * que se compila aparte con Nitro en modo SSR y se despliega como proyecto
 * Cloudflare Pages independiente (`senseikatana-developers`).
 *
 * El build:
 *   1. marca el destino con `NUXT_DEPLOY_TARGET=developers`, que activa el
 *      guard de `server/middleware/deploy-target.ts` (el subdominio solo sirve
 *      `/developers`, el login y `/admin/**`);
 *   2. compila con Nitro (`nuxt build`), no genera estático;
 *   3. deja el resultado en `.output-developers/` (preset `cloudflare_pages`:
 *      `_worker.js` + assets), que es lo que consume `wrangler pages deploy`.
 *
 * Variables de entorno:
 *   NUXT_NEON_AUTH_BASE_URL   base URL de Neon Auth (obligatoria)
 *   NUXT_PUBLIC_PANEL_ORIGIN  origen público del panel (por defecto
 *                              `https://devs.senseikatana.com`)
 *
 * Uso: node scripts/build-developers.mjs
 */
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const outputDir = fileURLToPath(new URL('../.output-developers', import.meta.url))

/**
 * Lee el `.env` del repo como respaldo: los scripts de npm no cargan los
 * archivos `.env` por su cuenta (solo lo hace el runtime de Nuxt).
 */
function readDotEnv() {
  const path = fileURLToPath(new URL('../.env', import.meta.url))
  if (!existsSync(path)) return {}
  const values = {}
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (!match) continue
    const [, key, raw] = match
    values[key] = raw.replace(/^["']|["']$/g, '')
  }
  return values
}

const dotEnv = readDotEnv()
const authBaseUrl = (
  process.env.NUXT_NEON_AUTH_BASE_URL ??
  dotEnv.NUXT_NEON_AUTH_BASE_URL ??
  ''
).trim()

if (!authBaseUrl) {
  console.error(
    [
      '[build-developers] Falta NUXT_NEON_AUTH_BASE_URL.',
      '',
      'Es la base URL de la instancia de Neon Auth (Managed Better Auth) del',
      'proyecto `senseikatana`, por ejemplo:',
      '',
      '  NUXT_NEON_AUTH_BASE_URL=https://<instancia>.neonauth.<region>.aws.neon.tech/neondb/auth',
      '',
      'Sin ella el panel no puede autenticar a nadie.',
    ].join('\n'),
  )
  process.exit(1)
}

if (existsSync(outputDir)) rmSync(outputDir, { recursive: true, force: true })

const env = {
  ...process.env,
  NUXT_DEPLOY_TARGET: 'developers',
  NUXT_NEON_AUTH_BASE_URL: authBaseUrl,
  NUXT_PUBLIC_PANEL_ORIGIN:
    process.env.NUXT_PUBLIC_PANEL_ORIGIN ??
    dotEnv.NUXT_PUBLIC_PANEL_ORIGIN ??
    'https://devs.senseikatana.com',
  NUXT_PUBLIC_SITE_ORIGIN:
    process.env.NUXT_PUBLIC_SITE_ORIGIN ??
    dotEnv.NUXT_PUBLIC_SITE_ORIGIN ??
    'https://senseikatana.com',
  NITRO_PRESET: 'cloudflare_pages',
  NITRO_OUTPUT_DIR: outputDir,
}

const result = spawnSync('bunx', ['nuxt', 'build'], {
  cwd: root,
  env,
  stdio: 'inherit',
})

if (result.status !== 0) {
  console.error('[build-developers] El build ha fallado.')
  process.exit(result.status ?? 1)
}

const publicDir = outputDir
if (!existsSync(`${publicDir}/_worker.js`)) {
  console.error(`[build-developers] No se ha generado el worker en ${publicDir}.`)
  process.exit(1)
}

console.log(`[build-developers] Build listo en ${publicDir}`)
console.log('[build-developers] Despliegue: bun run deploy:developers')
