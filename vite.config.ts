import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { Readable } from 'node:stream'
import type { IncomingMessage, ServerResponse } from 'node:http'

const root = dirname(fileURLToPath(import.meta.url))
const allowedHosts: Record<string, string[]> = {
  apple: ['music.apple.com'], instagram: ['instagram.com', 'instagr.am'], capcut: ['capcut.com'],
  tiktok: ['tiktok.com'], spotify: ['spotify.com', 'spotify.link'], mediafire: ['mediafire.com'],
  pinterest: ['pinterest.com', 'pin.it'],
}
const allowedPreviewHosts = ['secure-signed.pages.dev', '3bic.com', 'tiktokcdn-us.com', 'tiktokcdn.com', 'rapidcdn.app', 'cdninstagram.com', 'itunes.apple.com', 'scdn.co', 'neoxr.eu']
const endpoints: Record<string, string> = {
  apple: 'https://api.nexadev.my.id/api/applemusic',
  instagram: 'https://api.nexadev.my.id/api/sanapsave',
  capcut: 'https://api.nexadev.my.id/api/capcut',
  tiktok: 'https://api.nexadev.my.id/api/snaptik/',
  spotify: 'https://api.nexadev.my.id/api/spotify',
  mediafire: 'https://api.nexadev.my.id/api/mediafire',
  pinterest: 'https://api.nexadev.my.id/api/pin',
}

function downloaderProxy(): Plugin {
  return {
    name: 'all-in-one-downloader-api-proxy',
    configureServer(server) {
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        if (req.url?.startsWith('/api/preview')) {
          if (req.method !== 'GET' && req.method !== 'HEAD') { res.statusCode = 405; res.end(); return }
          const previewUrl = new URL(req.url, 'http://vite.local').searchParams.get('url') || ''
          try {
            const target = new URL(previewUrl)
            const allowed = allowedPreviewHosts.some(host => target.hostname === host || target.hostname.endsWith(`.${host}`))
            if (target.protocol !== 'https:' || !allowed) { res.statusCode = 400; res.end('Tautan pratinjau tidak diizinkan.'); return }
            const controller = new AbortController()
            const timer = setTimeout(() => controller.abort(), 90_000)
            const headers: Record<string, string> = { Accept: 'video/*,audio/*,image/*;q=0.9,*/*;q=0.1', 'User-Agent': 'Mozilla/5.0' }
            if (req.headers.range) headers.Range = req.headers.range
            const upstream = await fetch(target, { method: req.method, headers, signal: controller.signal, redirect: 'follow' }).finally(() => clearTimeout(timer))
            const final = new URL(upstream.url)
            const finalAllowed = allowedPreviewHosts.some(host => final.hostname === host || final.hostname.endsWith(`.${host}`))
            const mime = upstream.headers.get('content-type') || 'application/octet-stream'
            if (!finalAllowed || !/^(video|audio|image)\//i.test(mime)) { res.statusCode = 502; res.setHeader('Content-Type', 'text/plain; charset=utf-8'); res.end('Media pratinjau tidak tersedia.'); return }
            res.statusCode = upstream.status
            for (const header of ['content-type', 'content-length', 'content-range', 'accept-ranges', 'etag', 'last-modified']) { const value = upstream.headers.get(header); if (value) res.setHeader(header, value) }
            res.setHeader('Content-Disposition', 'inline')
            res.setHeader('Cache-Control', 'private, max-age=60')
            if (req.method === 'HEAD' || !upstream.body) { res.end(); return }
            Readable.fromWeb(upstream.body).pipe(res)
          } catch (error: any) {
            res.statusCode = error?.name === 'AbortError' ? 504 : 502
            res.setHeader('Content-Type', 'text/plain; charset=utf-8')
            res.end(error?.name === 'AbortError' ? 'Pratinjau memerlukan waktu terlalu lama.' : 'Tidak dapat memuat pratinjau media.')
          }
          return
        }
        if (!req.url?.startsWith('/api/download')) return next()
        const requestUrl = new URL(req.url, 'http://vite.local')
        const service = requestUrl.searchParams.get('service') || ''
        const sourceUrl = requestUrl.searchParams.get('url') || ''
        const endpoint = endpoints[service]
        if (!endpoint || !sourceUrl) {
          res.statusCode = 400
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ error: 'Platform atau tautan tidak valid.' }))
          return
        }
        try {
          const parsed = new URL(sourceUrl)
          const accepted = allowedHosts[service].some(host => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`))
          if (parsed.protocol !== 'https:' || !accepted) throw new Error('Tautan tidak sesuai dengan platform yang dipilih.')
          const upstreamUrl = new URL(endpoint)
          upstreamUrl.searchParams.set('url', sourceUrl)
          const controller = new AbortController()
          const timer = setTimeout(() => controller.abort(), 30_000)
          const upstream = await fetch(upstreamUrl, { signal: controller.signal, headers: { Accept: 'application/json' } }).finally(() => clearTimeout(timer))
          const body = await upstream.text()
          res.statusCode = upstream.ok ? 200 : upstream.status
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.setHeader('Cache-Control', 'no-store')
          try { res.end(JSON.stringify(JSON.parse(body))) }
          catch { res.end(JSON.stringify({ error: 'Layanan pengunduh mengembalikan respons yang tidak valid.' })) }
        } catch (error: any) {
          res.statusCode = error?.name === 'AbortError' ? 504 : 502
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ error: error?.name === 'AbortError' ? 'Layanan memerlukan waktu terlalu lama. Coba lagi.' : (error?.message || 'Tidak dapat menghubungi layanan pengunduh.') }))
        }
      })
    },
  }
}

export default defineConfig({ plugins: [react(), downloaderProxy()], resolve: { alias: { '@': resolve(root, 'src') } }, server: { host: '0.0.0.0', allowedHosts: true } })
