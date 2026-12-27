/**
 * Servidor estático de desarrollo para previsualizar el build de Cloudflare
 * Pages (`nuxt generate` -> `.output/public`).
 *
 * `nuxt preview` es para builds `node-server`; este sitio se despliega como
 * estático (Cloudflare Pages), así que aquí se sirve `.output/public` con un
 * servidor de archivos plano (sin SPA fallback: las rutas están prerenderizadas).
 *
 * Uso: node scripts/serve-static.mjs [puerto]
 */
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../.output/public', import.meta.url))
const port = Number(process.argv[2] ?? process.env.PORT ?? 3000)

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://localhost')
    // Limpia el path, evita traversal y trata `/` como `/index.html`.
    const clean = normalize(url.pathname).replace(/^(\.\.[/\\])+/, '')
    let filePath = join(root, clean === '/' ? 'index.html' : clean)

    let info = await stat(filePath).catch(() => null)
    // Redirecciones y extensiones limpias: /works -> /works/index.html.
    if (!info || info.isDirectory()) {
      filePath = join(filePath, 'index.html')
      info = await stat(filePath).catch(() => null)
    }
    if (!info) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('404 Not Found')
      return
    }

    const body = await readFile(filePath)
    res.writeHead(200, {
      'Content-Type': MIME[extname(filePath)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    })
    res.end(body)
  } catch {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('500 Internal Server Error')
  }
})

server.listen(port, () => {
  console.log(`Static preview en http://localhost:${port} (desde ${root})`)
})
