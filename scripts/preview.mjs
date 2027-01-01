/**
 * Previsualiza el build que haya en `.output/`.
 *
 * Hay dos builds posibles y cada uno se sirve de su forma:
 *
 * - `bun run build` genera el build de Cloudflare Pages (preset
 *   `cloudflare_pages`): las páginas prerenderizadas y el worker (`_worker.js`)
 *   están en `.output/`. Se previsualiza con `wrangler pages dev`, que es lo
 *   que hace Cloudflare en producción.
 * - `nuxt build` a secas genera un `node-server`: se arranca el servidor
 *   Nitro de `.output/server/index.mjs`.
 *
 * Antes esto fallaba con `Cannot find module .output/server/index.mjs` cuando
 * se mezclaban `build` y `generate` (ambos borran `.output/`), así que ahora
 * el script decide según lo que haya realmente en disco y avisa con un
 * mensaje claro cuando no hay nada que servir.
 *
 * Uso: node scripts/preview.mjs [puerto]
 */
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const outputDir = `${root}.output`
const workerEntry = `${outputDir}/_worker.js`
const serverEntry = `${outputDir}/server/index.mjs`
const publicIndex = `${outputDir}/public/index.html`

// Puerto por defecto 3100: el 3000 lo usa `nuxt dev` y ambos no pueden
// escuchar a la vez. Se puede forzar con `node scripts/preview.mjs <puerto>`
// o con la variable de entorno `PORT`.
const port = process.argv[2] ?? process.env.PORT ?? '3100'
process.env.PORT = String(port)

if (existsSync(workerEntry)) {
  console.log(`Preview de Cloudflare Pages en http://localhost:${port}`)
  const child = spawn(
    'bunx',
    ['wrangler@4.145.0', 'pages', 'dev', outputDir, '--port', String(port)],
    { cwd: root, stdio: 'inherit' },
  )
  child.on('exit', (code) => process.exit(code ?? 0))
} else if (existsSync(serverEntry)) {
  // Nitro lee `HOST`/`PORT` del entorno. `0.0.0.0` deja el preview accesible
  // desde los tuneles de Cloudflare (`*.trycloudflare.com`).
  process.env.HOST = process.env.HOST ?? '0.0.0.0'
  console.log(`Preview node-server en http://localhost:${port}`)
  await import(serverEntry)
} else if (existsSync(publicIndex)) {
  await import('./serve-static.mjs')
} else {
  console.error(
    'No hay nada que previsualizar: falta el build en .output/.\n' +
      '  - `bun run build`     -> build de Cloudflare Pages (worker + prerender)\n' +
      '  - `nuxt build`        -> build node-server (arranca Nitro)',
  )
  process.exit(1)
}
