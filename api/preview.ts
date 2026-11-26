import { Readable } from 'node:stream'

const allowedHosts = ['secure-signed.pages.dev', '3bic.com', 'tiktokcdn-us.com', 'tiktokcdn.com', 'rapidcdn.app', 'cdninstagram.com', 'itunes.apple.com', 'scdn.co', 'neoxr.eu']
const isAllowed = (hostname: string) => allowedHosts.some(host => hostname === host || hostname.endsWith(`.${host}`))

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'private, max-age=60')
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).end()
  const rawUrl = typeof req.query?.url === 'string' ? req.query.url : ''
  let target: URL
  try { target = new URL(rawUrl) } catch { return res.status(400).end('Tautan pratinjau tidak valid.') }
  if (target.protocol !== 'https:' || !isAllowed(target.hostname)) return res.status(400).end('Tautan pratinjau tidak diizinkan.')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 90_000)
  try {
    const headers: Record<string, string> = { Accept: 'video/*,audio/*,image/*;q=0.9,*/*;q=0.1', 'User-Agent': 'Mozilla/5.0' }
    if (typeof req.headers.range === 'string') headers.Range = req.headers.range
    const upstream = await fetch(target, { method: req.method, headers, signal: controller.signal, redirect: 'follow' })
    const finalUrl = new URL(upstream.url)
    const contentType = upstream.headers.get('content-type') || 'application/octet-stream'
    if (!isAllowed(finalUrl.hostname) || !/^(video|audio|image)\//i.test(contentType)) return res.status(502).end('Media pratinjau tidak tersedia.')
    res.statusCode = upstream.status
    for (const header of ['content-type', 'content-length', 'content-range', 'accept-ranges', 'etag', 'last-modified']) {
      const value = upstream.headers.get(header)
      if (value) res.setHeader(header, value)
    }
    res.setHeader('Content-Disposition', 'inline')
    if (req.method === 'HEAD' || !upstream.body) return res.end()
    Readable.fromWeb(upstream.body).pipe(res)
  } catch (error: any) {
    res.statusCode = error?.name === 'AbortError' ? 504 : 502
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.end(error?.name === 'AbortError' ? 'Pratinjau memerlukan waktu terlalu lama.' : 'Tidak dapat memuat pratinjau media.')
  } finally { clearTimeout(timer) }
}
