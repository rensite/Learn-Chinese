import http from 'node:http'
import https from 'node:https'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST      = path.join(__dirname, 'dist')

const PORT       = parseInt(process.env.APP_PORT       ?? 58326, 10)
const HTTPS_PORT = parseInt(process.env.APP_HTTPS_PORT ?? 48326, 10)

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript',
  '.mjs':  'application/javascript',
  '.css':  'text/css',
  '.json': 'application/json',
  '.svg':  'image/svg+xml',
  '.png':  'image/png',
  '.ico':  'image/x-icon',
  '.woff2':'font/woff2',
  '.woff': 'font/woff',
}

function handler(req, res) {
  // Strip query string
  let urlPath = req.url.split('?')[0]

  // Resolve file on disk
  let filePath = path.join(DIST, urlPath)

  // SPA fallback: any path not found → serve index.html
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST, 'index.html')
  }

  const ext  = path.extname(filePath)
  const mime = MIME[ext] ?? 'application/octet-stream'
  const data = fs.readFileSync(filePath)

  // Aggressive caching for hashed assets, no-cache for HTML
  const cacheControl = ext === '.html'
    ? 'no-cache, no-store, must-revalidate'
    : 'public, max-age=31536000, immutable'

  res.writeHead(200, {
    'Content-Type':  mime,
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
  })
  res.end(data)
}

// HTTP server
http.createServer(handler).listen(PORT, '0.0.0.0', () => {
  console.log(`RadicalIQ HTTP  → http://0.0.0.0:${PORT}`)
})

// HTTPS server (only if certs exist — hosting panel usually provides them)
const certDir = path.join(path.dirname(__dirname), 'ssl')
const certPath = path.join(certDir, 'cert.pem')
const keyPath  = path.join(certDir, 'key.pem')

if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
  https.createServer({
    cert: fs.readFileSync(certPath),
    key:  fs.readFileSync(keyPath),
  }, handler).listen(HTTPS_PORT, '0.0.0.0', () => {
    console.log(`RadicalIQ HTTPS → https://0.0.0.0:${HTTPS_PORT}`)
  })
} else {
  console.log('No SSL certs found — HTTPS server skipped (reverse proxy handles TLS)')
}
