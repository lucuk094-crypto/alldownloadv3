import React, { useMemo, useState } from 'react'
import PhoneMockupBasic, { type PhonePreviewItem } from '@/components/ui/phone-mockups-1'
import { InlineVideoPreview } from '@/components/ui/phone-mockups-1-utils/phone-carousel'
import './downloader.css'

type Service = 'apple' | 'instagram' | 'capcut' | 'tiktok' | 'spotify' | 'mediafire' | 'pinterest'
type Item = { url: string; title?: string; filename?: string; kind?: string; image?: string; meta?: string }
type HistoryEntry = { id: string; url: string; service: Service; title: string; thumb?: string; savedAt: number; pinned: boolean }
type BatchEntry = { url: string; service: Service; status: 'menunggu' | 'memproses' | 'selesai' | 'gagal'; title?: string; items?: Item[]; error?: string }
const HISTORY_KEY = 'all-in-one-history-v1'
function readHistory(): HistoryEntry[] { try { const value = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); return Array.isArray(value) ? value.slice(0, 20) : [] } catch { return [] } }
const services: { id: Service; name: string; short: string; description: string; example: string; mark: string; tint: string }[] = [
  { id: 'tiktok', name: 'TikTok', short: 'VIDEO', description: 'Video · tanpa tanda air', example: 'https://vt.tiktok.com/ZSXXAnbkc/', mark: '♪', tint: '#d8e9e6' },
  { id: 'instagram', name: 'Instagram', short: 'SOSIAL', description: 'Reel, kiriman & gambar', example: 'https://www.instagram.com/p/DfvoTYkSoqa/', mark: '◎', tint: '#f0dfe0' },
  { id: 'spotify', name: 'Spotify', short: 'MUSIK', description: 'Info lagu & audio', example: 'https://open.spotify.com/track/5vQSU3pxA9atqN6zMrcTU7', mark: '◖', tint: '#d9e8d9' },
  { id: 'apple', name: 'Apple Music', short: 'MUSIK', description: 'Pratinjau lagu & audio', example: 'https://music.apple.com/us/song/unholy-confessions/898356745', mark: '♫', tint: '#f0dce0' },
  { id: 'capcut', name: 'CapCut', short: 'VIDEO', description: 'Video templat', example: 'https://www.capcut.com/tv2/ZSXXSAX2q/', mark: '⌁', tint: '#e5e3f0' },
  { id: 'mediafire', name: 'MediaFire', short: 'BERKAS', description: 'Unduh berkas langsung', example: 'https://www.mediafire.com/file/v7rlj8ngxj1621f/Nexa_Bot_v1.0.0.zip/file', mark: '↧', tint: '#dce5ef' },
  { id: 'pinterest', name: 'Pinterest', short: 'GAMBAR', description: 'Unduh gambar', example: 'https://pin.it/5TJ3CCrNF', mark: 'P', tint: '#efdfe0' },
]

const playStoreIcons: Record<Service, { file: string; label: string }> = {
  spotify: { file: 'spotify.webp', label: 'Spotify' },
  instagram: { file: 'instagram.webp', label: 'Instagram' },
  tiktok: { file: 'tiktok.webp', label: 'TikTok' },
  apple: { file: 'apple-music.webp', label: 'Apple Music' },
  pinterest: { file: 'pinterest.webp', label: 'Pinterest' },
  mediafire: { file: 'mediafire.webp', label: 'MediaFire' },
  capcut: { file: 'capcut.webp', label: 'CapCut' },
}
function BrandIcon({ service }: { service: Service }) {
  const icon = playStoreIcons[service]
  return <img src={`/platform-icons/${icon.file}`} alt={`Ikon aplikasi ${icon.label}`} />
}

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const }
  const paths: Record<string, React.ReactNode> = {
    arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
    download: <><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></>,
    link: <><path d="M10 13a5 5 0 0 0 7.1 0l2-2A5 5 0 0 0 12 3.9l-1.1 1.1"/><path d="M14 11a5 5 0 0 0-7.1 0l-2 2A5 5 0 0 0 12 20.1l1.1-1.1"/></>,
    spark: <><path d="m12 3 1.6 6.4L20 11l-6.4 1.6L12 19l-1.6-6.4L4 11l6.4-1.6L12 3Z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z"/></>,
    play: <><path d="m9 6 10 6-10 6V6Z" fill="currentColor" stroke="none"/></>,
    close: <><path d="m18 6-12 12M6 6l12 12"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></>,
    trash: <><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/></>,
    star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>,
    external: <><path d="M14 3h7v7M21 3l-9 9"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></>,
    refresh: <><path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M5.6 9A7 7 0 0 1 17 6l3 6"/><path d="M18.4 15A7 7 0 0 1 7 18l-3-6"/></>,
  }
  return <svg {...common}>{paths[name] || paths.spark}</svg>
}

function detectService(value: string): Service | null {
  try {
    const host = new URL(value).hostname.toLowerCase().replace(/^www\./, '')
    if (host.includes('instagram.com') || host === 'instagr.am') return 'instagram'
    if (host.includes('tiktok.com')) return 'tiktok'
    if (host.includes('capcut.com')) return 'capcut'
    if (host.includes('spotify.com') || host === 'spotify.link') return 'spotify'
    if (host.includes('music.apple.com')) return 'apple'
    if (host.includes('mediafire.com')) return 'mediafire'
    if (host === 'pin.it' || host.includes('pinterest.')) return 'pinterest'
  } catch { /* incomplete URL */ }
  return null
}
const mediaNames: Record<string, string> = { video: 'video', image: 'gambar', audio: 'audio' }
function getItems(service: Service, json: any): Item[] {
  const result: Item[] = []
  const add = (item: Item) => { if (item?.url && /^https?:\/\//i.test(item.url)) result.push(item) }
  if (service === 'apple') {
    const d = json?.data || {}
    add({ url: d.audio?.url, title: d.title || 'Audio Apple Music', filename: d.audio?.filename, kind: 'audio', image: d.thumbnail, meta: [d.album, d.published, d.audio?.size].filter(Boolean).join(' · ') })
  } else if (service === 'spotify') {
    const d = json?.data || {}
    add({ url: d.url, title: d.title || 'Lagu Spotify', filename: `${d.title || 'lagu-spotify'}.mp3`, kind: 'audio', image: d.thumbnail, meta: [d.artist, d.duration].filter(Boolean).join(' · ') })
  } else if (service === 'instagram') {
    const media = json?.media || {}
    for (const x of [...(media.video || []), ...(media.image || []), ...(media.audio || [])]) add({ url: x.url, title: x.filename || `Unduhan ${mediaNames[x.type] || 'Instagram'}`, filename: x.filename, kind: x.type || (media.video?.includes(x) ? 'video' : 'image'), image: x.type === 'image' ? x.url : undefined })
  } else if (service === 'tiktok') {
    const uniqueUrls = new Set<string>()
    for (const x of json?.download_links || []) {
      if (!x?.url || uniqueUrls.has(x.url)) continue
      uniqueUrls.add(x.url)
      let mime = ''
      try { mime = new URL(x.url).searchParams.get('mime_type')?.toLowerCase() || '' } catch { /* use the API label */ }
      const label = String(x.type || '').toLowerCase()
      const kind = mime.startsWith('audio/') || mime.includes('audio_mpeg') || label.includes('mp3') ? 'audio' : mime.startsWith('image/') ? 'image' : 'video'
      const title = kind === 'audio' ? 'Audio MP3' : kind === 'image' ? 'Gambar' : label.includes('hd') ? 'Video MP4 HD (tanpa tanda air)' : 'Video MP4 (tanpa tanda air)'
      add({ url: x.url, title, kind, image: json?.thumbnail, meta: json?.title })
    }
  } else if (service === 'capcut') {
    add({ url: json?.data?.url, title: json?.caption || 'Video CapCut', kind: 'video' })
  } else if (service === 'mediafire') {
    const d = json?.data || {}
    add({ url: d.url, title: d.title || 'Berkas MediaFire', filename: d.title, kind: d.mime?.startsWith('image/') ? 'image' : 'file', meta: [d.size, d.extension].filter(Boolean).join(' · ') })
  } else if (service === 'pinterest') {
    for (const x of json?.data || []) add({ url: x.url, title: 'Gambar Pinterest', filename: x.filename, kind: 'image', image: x.url, meta: x.width && x.height ? `${x.width} × ${x.height}` : '' })
  }
  return result
}
function formatSize(bytes?: number) { if (!bytes || !Number.isFinite(bytes)) return ''; const units = ['B', 'KB', 'MB', 'GB']; let n = bytes, i = 0; while (n >= 1024 && i < units.length - 1) { n /= 1024; i++ }; return `${n.toFixed(i ? 1 : 0)} ${units[i]}` }
function resultTitleFor(service: Service, data: any) { return data?.data?.title || data?.title || data?.meta?.caption || (service === 'instagram' ? 'Media Instagram' : `Unduhan ${services.find(s => s.id === service)?.name || ''}`) }
function resultThumbFor(data: any, items: Item[]) { return data?.data?.thumbnail || data?.thumbnail || data?.media?.image?.[0]?.url || items.find(item => item.image)?.image }
async function requestDownload(service: Service, sourceUrl: string) {
  const r = await fetch(`/api/download?service=${service}&url=${encodeURIComponent(sourceUrl)}`)
  let data: any
  try { data = await r.json() } catch { throw new Error('Layanan pengunduh mengirim respons yang tidak dapat dibaca.') }
  if (!r.ok || data?.error) throw new Error(data?.error || 'Layanan pengunduh sedang tidak tersedia. Coba lagi nanti.')
  const ok = data?.status === true || data?.ok === true || data?.status === 200 || Boolean(data?.data || data?.media || data?.download_links)
  if (!ok) throw new Error('Konten tidak ditemukan atau tautan tidak dapat diproses. Pastikan tautan bersifat publik.')
  const items = getItems(service, data)
  if (!items.length) throw new Error('Respons diterima, tetapi tautan unduhan tidak ditemukan. Coba tautan lain.')
  return { data, items }
}

export default function DownloaderApp() {
  const [selected, setSelected] = useState<Service>('tiktok')
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [response, setResponse] = useState<any>(null)
  const [copied, setCopied] = useState(false)
  const [historyEntries, setHistoryEntries] = useState<HistoryEntry[]>(readHistory)
  const [batchInput, setBatchInput] = useState('')
  const [batchEntries, setBatchEntries] = useState<BatchEntry[]>([])
  const [batchRunning, setBatchRunning] = useState(false)
  const [batchMessage, setBatchMessage] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [previewRetryCount, setPreviewRetryCount] = useState(0)
  const current = services.find(s => s.id === selected)!
  const items = useMemo(() => response ? getItems(selected, response) : [], [response, selected])
  const resultTitle = resultTitleFor(selected, response)
  const thumbnail = response ? resultThumbFor(response, items) : undefined
  const phoneSlides: PhonePreviewItem[] = response ? items.map(item => ({
    service: current.name,
    title: item.title || item.filename || resultTitle,
    kind: (['video', 'audio', 'image', 'file'].includes(item.kind || '') ? item.kind : 'file') as PhonePreviewItem['kind'],
    image: item.image || thumbnail,
    previewUrl: item.kind === 'audio' ? response?.data?.preview || item.url : undefined,
    downloadUrl: item.url,
    filename: item.filename,
    details: item.meta || item.filename || current.name,
  })) : []

  function remember(urlToSave: string, service: Service, title: string, thumb?: string) {
    const entry: HistoryEntry = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, url: urlToSave, service, title, thumb, savedAt: Date.now(), pinned: historyEntries.find(h => h.url === urlToSave)?.pinned || false }
    setHistoryEntries(previous => {
      const next = [entry, ...previous.filter(h => h.url !== urlToSave)].slice(0, 20)
      try { localStorage.setItem(HISTORY_KEY, JSON.stringify(next)) } catch { /* local storage may be disabled */ }
      return next
    })
  }
  async function refreshPreviewLink(force = false): Promise<string | null> {
    if (!force && previewRetryCount >= 2) return null
    const source = url.trim()
    const detected = detectService(source)
    if (!source || !detected) return null
    setPreviewRetryCount(count => count + 1)
    try {
      const { data, items: freshItems } = await requestDownload(detected, source)
      setSelected(detected); setResponse(data)
      remember(source, detected, resultTitleFor(detected, data), resultThumbFor(data, freshItems))
      return freshItems.find(item => item.kind === 'video')?.url || null
    } catch { return null }
  }
  function removeHistory(id: string) {
    setHistoryEntries(previous => { const next = previous.filter(h => h.id !== id); try { localStorage.setItem(HISTORY_KEY, JSON.stringify(next)) } catch {}; return next })
  }
  function togglePinned(id: string) {
    setHistoryEntries(previous => { const next = previous.map(h => h.id === id ? { ...h, pinned: !h.pinned } : h); try { localStorage.setItem(HISTORY_KEY, JSON.stringify(next)) } catch {}; return next })
  }
  function clearHistory() {
    if (!window.confirm('Hapus semua riwayat unduhan dari perangkat ini?')) return
    setHistoryEntries([]); try { localStorage.removeItem(HISTORY_KEY) } catch { /* local storage may be disabled */ }
  }
  async function submit(e?: React.FormEvent) {
    e?.preventDefault()
    setError(''); setResponse(null); setPreviewRetryCount(0)
    const source = url.trim()
    const detected = detectService(source)
    if (!source) { setError('Tempel tautan terlebih dahulu.'); return }
    if (!detected) { setError('Tautan belum dikenali. Pastikan tautan berasal dari platform yang didukung.'); return }
    setSelected(detected); setLoading(true)
    try {
      const { data, items: found } = await requestDownload(detected, source)
      setResponse(data)
      remember(source, detected, resultTitleFor(detected, data), resultThumbFor(data, found))
      window.setTimeout(() => document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100)
    } catch (err: any) { const message = err?.message; setError(message === 'Failed to fetch' ? 'Koneksi ke layanan pengunduh terputus. Periksa internetmu, lalu coba lagi.' : message || 'Terjadi kendala saat mengambil tautan. Coba lagi.') }
    finally { setLoading(false) }
  }
  function choose(id: Service) { setSelected(id); setUrl(''); setError(''); setResponse(null); setPreviewRetryCount(0) }
  async function runBatch(e?: React.FormEvent) {
    e?.preventDefault(); setBatchMessage(''); setBatchEntries([])
    const links = [...new Set(batchInput.split(/[\\n,;]+/).map(x => x.trim()).filter(Boolean))]
    if (!links.length) { setBatchMessage('Masukkan satu atau beberapa tautan, masing-masing pada baris terpisah.'); return }
    if (links.length > 8) { setBatchMessage('Maksimal 8 tautan dalam satu antrean.'); return }
    const initial: BatchEntry[] = links.map(source => ({ url: source, service: detectService(source) || 'tiktok', status: detectService(source) ? 'menunggu' : 'gagal', error: detectService(source) ? undefined : 'Tautan tidak dikenali.' }))
    setBatchEntries(initial); setBatchRunning(true)
    for (let i = 0; i < initial.length; i++) {
      const job = initial[i]
      if (job.status === 'gagal') continue
      setBatchEntries(previous => previous.map((x, index) => index === i ? { ...x, status: 'memproses' } : x))
      try {
        const { data, items: found } = await requestDownload(job.service, job.url)
        setBatchEntries(previous => previous.map((x, index) => index === i ? { ...x, status: 'selesai', title: resultTitleFor(job.service, data), items: found } : x))
        setSelected(job.service); setUrl(job.url); setResponse(data)
        remember(job.url, job.service, resultTitleFor(job.service, data), resultThumbFor(data, found))
      } catch (err: any) {
        setBatchEntries(previous => previous.map((x, index) => index === i ? { ...x, status: 'gagal', error: err?.message || 'Tidak dapat memproses tautan.' } : x))
      }
    }
    setBatchRunning(false)
  }
  function restoreHistory(entry: HistoryEntry) { setSelected(entry.service); setUrl(entry.url); setResponse(null); setError(''); document.getElementById('downloader')?.scrollIntoView({ behavior: 'smooth' }) }
  async function copyText(value: string) { try { await navigator.clipboard.writeText(value); setCopied(true); window.setTimeout(() => setCopied(false), 1500) } catch { setError('Tidak dapat menyalin tautan. Silakan salin secara manual.') } }
  async function pasteLink() { try { const value = await navigator.clipboard.readText(); setUrl(value); const detected = detectService(value); if (detected) setSelected(detected); setResponse(null); setError(''); setCopied(true); setTimeout(() => setCopied(false), 1600) } catch { setError('Browser tidak mengizinkan membaca papan klip. Tempel tautan langsung ke kolom.') } }
  return <main className="allin-shell">
    <div className="allin-page">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Beranda Pengunduh Serbaguna"><span className="brand-mark"><Icon name="spark" size={19}/></span><span>all-in-one<span className="brand-dot">.</span></span></a>
        <nav className={`topnav ${mobileMenuOpen ? 'open' : ''}`} aria-label="Navigasi utama"><a href="#platforms" onClick={() => setMobileMenuOpen(false)}>Platform</a><a href="#how" onClick={() => setMobileMenuOpen(false)}>Cara kerja</a><a href="#history" onClick={() => setMobileMenuOpen(false)}>Riwayat</a><a href="#faq" onClick={() => setMobileMenuOpen(false)}>Tanya jawab</a></nav>
        <div className="topbar-actions"><a className="top-cta" href="#downloader" onClick={() => setMobileMenuOpen(false)}>Mulai mengunduh <Icon name="arrow" size={15}/></a><button className="mobile-menu-button" type="button" aria-label={mobileMenuOpen ? 'Tutup navigasi' : 'Buka navigasi'} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(open => !open)}><Icon name={mobileMenuOpen ? 'close' : 'menu'} size={18}/></button></div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-pip"/> SEMUA TAUTAN DI SATU TEMPAT <span className="eyebrow-line"/></div>
          <h1>Semua yang<br/>ingin <em>disimpan.</em></h1>
          <p className="hero-description">Satu tempat praktis untuk menyimpan hal menarik yang kamu temukan. Simpan video, musik, gambar, dan berkas dari platform favoritmu.</p>
          <div className="hero-actions"><a className="button button-dark" href="#downloader">Coba sekarang <Icon name="arrow" size={17}/></a><a className="quiet-link" href="#platforms">Lihat platform <span>↓</span></a></div>
          <div className="hero-proof"><span className="avatar-stack"><i>♪</i><i>▶</i><i>◎</i></span><span>Masukkan tautan. Dapatkan berkasnya.</span><span className="proof-divider"/><span className="proof-check"><Icon name="check" size={12}/></span><span>Tanpa perlu akun</span></div>
        </div>
        <div className="hero-visual" aria-label="Pratinjau hasil tautan yang diproses">
          <PhoneMockupBasic items={phoneSlides}/>
        </div>
        <div className="hero-index"><span>01 / 03</span><span className="index-track"><i/></span><span>DIBUAT UNTUK YANG INGIN MENYIMPAN</span></div>
      </section>

      <section className="download-section" id="downloader">
        <div className="section-head"><div><div className="eyebrow eyebrow-dark"><span className="eyebrow-number">01</span> PENGUNDUH</div><h2>Tempel tautan.<br/><em>Simpan yang berharga.</em></h2></div><p>Pilih platform, tempel tautan, lalu kami carikan berkasnya. Mudah dan tanpa langkah tambahan.</p></div>
        <div className="download-workspace">
          <div className="workspace-top"><span className="workspace-title"><span className="workspace-icon"><Icon name="link" size={17}/></span> Unduhan baru</span><span className="secure-label"><Icon name="shield" size={14}/> PRIVASI TERJAGA</span></div>
          <div className="platform-tabs" role="tablist" aria-label="Pilih platform">
            {services.map(s => <button key={s.id} className={`platform-tab ${selected === s.id ? 'selected' : ''}`} onClick={() => choose(s.id)} role="tab" aria-selected={selected === s.id}><span className="platform-mark" style={{ background: s.tint }}><BrandIcon service={s.id}/></span><span>{s.name}</span></button>)}
          </div>
          <div className="selected-hint"><span className="selected-dot"/> {current.description}<span className="hint-spacer"/>SUMBER TAUTAN <b>{current.name.toUpperCase()}</b></div>
          <form className="link-form" onSubmit={submit}>
            <div className="input-wrap"><Icon name="link" size={18}/><input aria-label="Tempel tautan" value={url} onChange={e => { setUrl(e.target.value); setPreviewRetryCount(0); const d = detectService(e.target.value); if (d) setSelected(d); setError(''); setResponse(null) }} placeholder={`Tempel tautan ${current.name} di sini…`} type="url"/><button type="button" className="paste-button" onClick={pasteLink} title="Tempel tautan dari papan klip">{copied ? <><Icon name="check" size={14}/> Tertempel</> : 'TEMPEL'}</button></div>
            <button className="button button-dark submit-button" type="submit" disabled={loading}>{loading ? <><span className="spinner"/> Sedang mencari berkas…</> : <>Dapatkan unduhan <Icon name="arrow" size={17}/></>}</button>
          </form>
          {error && <div className="error-note" role="alert"><span>!</span>{error}</div>}
          <div className="form-foot"><span><Icon name="shield" size={13}/> Tautan hanya digunakan untuk mengambil berkas.</span><button type="button" onClick={() => setUrl(current.example)}>Coba contoh <Icon name="arrow" size={13}/></button></div>
          {response && <div className="result-panel" id="result">
            <div className="result-heading"><div className="result-thumb"><div className="result-thumb-fallback">{current.mark}</div>{thumbnail && <img src={thumbnail} alt="" onError={e => { e.currentTarget.style.display = 'none' }}/>}<span className="result-ready"><Icon name="check" size={12}/></span></div><div className="result-title"><span className="result-kicker">BERKAS SIAP DIUNDUH</span><strong>{resultTitle}</strong><small>{response?.data?.artist || response?.meta?.author || current.name}{response?.data?.album ? ` · ${response.data.album}` : ''}</small></div><span className="ready-badge"><span/> SIAP</span></div>
            {(response?.data?.preview || (items[0]?.kind === 'audio' ? items[0].url : undefined)) && <audio className="audio-preview" controls src={`/api/preview?url=${encodeURIComponent(response?.data?.preview || items[0]?.url || '')}`} />}
            {items[0]?.kind === 'video' && <InlineVideoPreview source={items[0].url} poster={thumbnail} onRetry={refreshPreviewLink} retryCount={previewRetryCount} maxAutoRetries={2}/> }
            <div className="result-actions"><button type="button" onClick={() => copyText(url)}><Icon name="copy" size={14}/>{copied ? 'Tersalin' : 'Salin tautan sumber'}</button><button type="button" onClick={() => navigator.share ? navigator.share({ title: resultTitle, url }).catch(() => {}) : copyText(url)}><Icon name="external" size={14}/>Bagikan</button></div>
            <div className="result-files">{items.map((item, i) => <div className="file-row" key={`${item.url}-${i}`}>
              <div className="file-kind"><span>{item.kind === 'audio' ? '♫' : item.kind === 'image' ? '▧' : item.kind === 'file' ? 'ZIP' : '▶'}</span></div><div className="file-details"><b>{item.title || item.filename || `Berkas ${current.name}`}</b><small>{item.meta || item.filename || ({ audio: 'AUDIO', video: 'VIDEO', image: 'GAMBAR', file: 'BERKAS' } as Record<string, string>)[item.kind || ''] || 'Siap diunduh'}{item.kind === 'file' && response?.data?.bytes ? ` · ${formatSize(response.data.bytes)}` : ''}</small></div><a className="file-download" href={item.url} target="_blank" rel="noreferrer" download={item.filename}><Icon name="download" size={15}/><span>Unduh</span></a>
            </div>)}</div>
            {selected === 'instagram' && response?.meta?.caption && <p className="result-caption">“{response.meta.caption}”</p>}
            <div className="result-foot"><Icon name="clock" size={13}/> Tautan unduhan dapat kedaluwarsa. Simpan berkasmu sekarang.<button className="result-refresh" onClick={() => submit()}><Icon name="refresh" size={13}/> Perbarui tautan</button><button onClick={() => { setResponse(null); setUrl('') }}>Hapus hasil</button></div>
          </div>}
          <details className="batch-panel">
            <summary><span><Icon name="spark" size={15}/> Unduh beberapa tautan sekaligus</span><small>MAKSIMAL 8 TAUTAN</small></summary>
            <p>Tempel satu tautan per baris. Setiap tautan akan dikenali otomatis dan diproses bergiliran.</p>
            <form onSubmit={runBatch}>
              <textarea value={batchInput} onChange={e => setBatchInput(e.target.value)} placeholder={'Tempel tautan di sini, satu per baris…\nhttps://www.instagram.com/p/…\nhttps://vt.tiktok.com/…'} aria-label="Daftar tautan untuk antrean" disabled={batchRunning}/>
              <div className="batch-controls"><button className="button button-dark" type="submit" disabled={batchRunning}>{batchRunning ? 'Sedang memproses antrean…' : 'Mulai antrean'}</button><button className="batch-clear" type="button" onClick={() => { setBatchInput(''); setBatchEntries([]); setBatchMessage('') }}>Kosongkan</button></div>
            </form>
            {batchMessage && <div className="error-note">{batchMessage}</div>}
            {batchEntries.length > 0 && <div className="batch-results">{batchEntries.map((job, i) => <div className="batch-row" key={`${job.url}-${i}`}><span className={`batch-status ${job.status}`}>{job.status === 'menunggu' ? 'Antre' : job.status === 'memproses' ? 'Memproses' : job.status === 'selesai' ? 'Selesai' : 'Gagal'}</span><div className="batch-detail"><b>{job.title || services.find(s => s.id === job.service)?.name || 'Tautan'}</b><small>{job.error || job.url}</small></div>{job.status === 'selesai' && job.items?.map((it, j) => <a key={it.url + j} className="batch-download" href={it.url} target="_blank" rel="noreferrer"><Icon name="download" size={13}/>{job.items!.length > 1 ? `Unduh ${j + 1}` : 'Unduh'}</a>)}</div>)}</div>}
          </details>
        </div>
        <div className="section-trust"><span className="trust-star">✳</span><span><b>Dibuat agar mudah digunakan.</b> Kami tidak menyimpan berkasmu; unduhan berasal langsung dari sumbernya.</span><span className="trust-spacer"/><span className="trust-count">07 <small>PLATFORM</small></span></div>
      </section>

      <section className="history-section" id="history">
        <div className="history-header"><div><div className="eyebrow eyebrow-dark"><span className="eyebrow-number">RIWAYAT</span> TERSIMPAN DI PERANGKAT INI</div><h2>Unduhan <em>terakhir.</em></h2><p>Riwayat hanya tersimpan di peramban ini, tanpa akun.</p></div>{historyEntries.length > 0 && <button className="history-clear" onClick={clearHistory}><Icon name="trash" size={14}/> Hapus semua</button>}</div>
        {historyEntries.length ? <div className="history-grid">{[...historyEntries].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.savedAt - a.savedAt).slice(0, 8).map(entry => <article className="history-card" key={entry.id}>
          <button className="history-open" onClick={() => restoreHistory(entry)}><span className="history-app"><BrandIcon service={entry.service}/></span><span className="history-info"><b>{entry.title}</b><small>{services.find(s => s.id === entry.service)?.name} · {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(entry.savedAt))}</small></span><Icon name="arrow" size={15}/></button>
          <div className="history-actions"><button className={entry.pinned ? 'pinned' : ''} aria-label={entry.pinned ? 'Lepas sematan' : 'Sematkan riwayat'} title={entry.pinned ? 'Lepas sematan' : 'Sematkan'} onClick={() => togglePinned(entry.id)}><Icon name="star" size={14}/>{entry.pinned ? 'Disematkan' : 'Sematkan'}</button><button aria-label="Salin tautan" title="Salin tautan" onClick={() => copyText(entry.url)}><Icon name="copy" size={14}/></button><button aria-label="Hapus riwayat ini" title="Hapus riwayat ini" onClick={() => removeHistory(entry.id)}><Icon name="trash" size={14}/></button></div>
        </article>)}</div> : <div className="history-empty"><span><Icon name="clock" size={20}/></span><div><b>Belum ada riwayat unduhan</b><small>Setelah tautan berhasil diproses, tautan itu akan tersimpan di sini pada perangkat ini.</small></div></div>}
      </section>

      <section className="platform-section" id="platforms">
        <div className="eyebrow eyebrow-dark"><span className="eyebrow-number">02</span> SIAP MENEMANIMU</div><div className="platform-heading"><h2>Dunia internetmu.<br/><em>Dalam genggaman.</em></h2><p>Tujuh platform favorit, satu alat praktis. Pilih sumber untuk memulai.</p></div>
        <div className="platform-grid">{services.map((s, i) => <button key={s.id} className="platform-card" onClick={() => { choose(s.id); document.getElementById('downloader')?.scrollIntoView({ behavior: 'smooth' }) }}><span className="platform-card-icon" style={{ background: s.tint }}><BrandIcon service={s.id}/></span><span className="platform-card-info"><small>{s.short} · 0{i + 1}</small><b>{s.name}</b><span>{s.description}</span></span><span className="card-arrow"><Icon name="arrow" size={17}/></span></button>)}</div>
      </section>

      <section className="how-section" id="how"><div className="how-intro"><div className="eyebrow"><span className="eyebrow-number">03</span> TIGA LANGKAH MUDAH</div><h2>Tak perlu repot mencari.<br/><em>Langsung nikmati.</em></h2><p>Kami membuat prosesnya jadi mudah. Begini langkah-langkahnya.</p></div><div className="steps-list"><article className="step"><span className="step-no">01</span><span className="step-icon"><Icon name="link" size={20}/></span><div><h3>Salin tautan</h3><p>Temukan sesuatu yang kamu suka di platform yang didukung, lalu salin tautannya.</p></div><Icon name="arrow" size={18}/></article><article className="step"><span className="step-no">02</span><span className="step-icon"><Icon name="spark" size={20}/></span><div><h3>Tempel tautan</h3><p>Tempel tautanmu. Kami akan mengenali sumbernya dan mencarikan berkas.</p></div><Icon name="arrow" size={18}/></article><article className="step"><span className="step-no">03</span><span className="step-icon"><Icon name="download" size={20}/></span><div><h3>Simpan berkas</h3><p>Pilih berkas yang tersedia dan unduh langsung dari sumbernya.</p></div><Icon name="arrow" size={18}/></article></div></section>

      <section className="faq-section" id="faq"><div><div className="eyebrow eyebrow-dark"><span className="eyebrow-number">04</span> INFO PENTING</div><h2>Beberapa hal<br/><em>yang perlu diketahui.</em></h2><p>Masih penasaran? Simak jawabannya di sini.</p></div><div className="faq-list"><details><summary>Apakah layanan ini gratis?<span>+</span></summary><p>Ya. Kamu tidak perlu membuat akun atau berlangganan. Ketersediaan unduhan bergantung pada layanan sumber.</p></details><details><summary>Dari mana berkas unduhan berasal?<span>+</span></summary><p>Tautan unduhan disediakan oleh layanan platform terkait dan dibuka langsung dari sumbernya. Sebagian tautan hanya berlaku sementara, jadi segera simpan berkasnya.</p></details><details><summary>Mengapa tautan mungkin tidak berfungsi?<span>+</span></summary><p>Konten privat, sudah dihapus, dibatasi wilayah, atau kedaluwarsa mungkin tidak tersedia. Layanan sumber juga bisa sedang mengalami gangguan.</p></details><details><summary>Apakah situs ini terafiliasi dengan platform tersebut?<span>+</span></summary><p>Tidak. All-In-One Downloader adalah alat independen dan tidak terafiliasi dengan Apple, Meta, TikTok, Spotify, Pinterest, CapCut, maupun MediaFire.</p></details><details><summary>Apakah saya boleh mengunduh konten apa saja?<span>+</span></summary><p>Unduh hanya konten milikmu atau konten yang penggunaannya telah diizinkan. Hormati hak cipta, privasi, dan ketentuan layanan dari masing-masing platform.</p></details></div></section>

      <section className="closing-cta"><div className="cta-orbit cta-orbit-a"/><div className="cta-orbit cta-orbit-b"/><span className="cta-mark"><Icon name="spark" size={20}/></span><div className="eyebrow"><span className="status-pip"/> SIAP KAPAN PUN</div><h2>Menemukan sesuatu<br/>yang ingin <em>disimpan?</em></h2><a href="#downloader" className="button button-light">Ayo unduh <Icon name="arrow" size={16}/></a><p>SATU TAUTAN. TAK ADA LAGI YANG TERLEWAT.</p></section>
      <footer className="footer"><a className="brand footer-brand" href="#top"><span className="brand-mark"><Icon name="spark" size={18}/></span><span>all-in-one<span className="brand-dot">.</span></span></a><span>Untuk semua hal yang ingin kamu simpan.</span><div><a href="#platforms">Platform</a><a href="#faq">Tanya jawab</a><a href="#top">Kembali ke atas ↑</a></div><small>© 2026 ALL-IN-ONE DOWNLOADER</small></footer>
    </div>
  </main>
}
