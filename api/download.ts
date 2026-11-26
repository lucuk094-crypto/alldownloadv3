const endpointByService: Record<string, string> = {
  apple: 'https://api.nexadev.my.id/api/applemusic',
  instagram: 'https://api.nexadev.my.id/api/sanapsave',
  capcut: 'https://api.nexadev.my.id/api/capcut',
  tiktok: 'https://api.nexadev.my.id/api/snaptik/',
  spotify: 'https://api.nexadev.my.id/api/spotify',
  mediafire: 'https://api.nexadev.my.id/api/mediafire',
  pinterest: 'https://api.nexadev.my.id/api/pin',
}
const allowedHosts: Record<string, string[]> = {
  apple: ['music.apple.com'],
  instagram: ['instagram.com', 'instagr.am'],
  capcut: ['capcut.com'],
  tiktok: ['tiktok.com'],
  spotify: ['spotify.com', 'spotify.link'],
  mediafire: ['mediafire.com'],
  pinterest: ['pinterest.com', 'pin.it'],
}

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'GET') return res.status(405).json({ error: 'Gunakan metode GET.' })
  const service = typeof req.query?.service === 'string' ? req.query.service : ''
  const sourceUrl = typeof req.query?.url === 'string' ? req.query.url : ''
  const endpoint = endpointByService[service]
  if (!endpoint || !sourceUrl) return res.status(400).json({ error: 'Platform atau tautan tidak valid.' })
  let parsed: URL
  try { parsed = new URL(sourceUrl) } catch { return res.status(400).json({ error: 'Format tautan tidak valid.' }) }
  const accepted = allowedHosts[service].some(host => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`))
  if (parsed.protocol !== 'https:' || !accepted) return res.status(400).json({ error: 'Tautan tidak sesuai dengan platform yang dipilih.' })
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 25_000)
  try {
    const upstreamUrl = new URL(endpoint)
    upstreamUrl.searchParams.set('url', sourceUrl)
    const upstream = await fetch(upstreamUrl, { signal: controller.signal, headers: { Accept: 'application/json' } })
    const text = await upstream.text()
    let data: any
    try { data = JSON.parse(text) } catch { return res.status(502).json({ error: 'Layanan pengunduh mengembalikan respons yang tidak valid.' }) }
    return res.status(upstream.ok ? 200 : upstream.status).json(data)
  } catch (error: any) {
    const timeout = error?.name === 'AbortError'
    return res.status(timeout ? 504 : 502).json({ error: timeout ? 'Layanan memerlukan waktu terlalu lama. Coba lagi.' : 'Tidak dapat menghubungi layanan pengunduh.' })
  } finally { clearTimeout(timer) }
}
