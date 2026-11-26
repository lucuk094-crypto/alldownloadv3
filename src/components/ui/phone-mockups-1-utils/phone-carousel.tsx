import React, { useEffect, useState } from 'react'
import './phone-carousel.css'

export type ImageItem = { src: string; alt: string }
export type PhonePreviewItem = {
  service: string
  title: string
  kind: 'video' | 'audio' | 'image' | 'file'
  image?: string
  previewUrl?: string
  downloadUrl?: string
  filename?: string
  details?: string
}

const EMPTY_IMAGES: ImageItem[] = []
export function InlineVideoPreview({ source, poster, onRetry, retryCount = 0, maxAutoRetries = 2 }: { source: string; poster?: string; onRetry?: (force?: boolean) => Promise<string | null>; retryCount?: number; maxAutoRetries?: number }) {
  const [failed, setFailed] = useState(false)
  const [retrying, setRetrying] = useState(false)
  useEffect(() => { setFailed(false); setRetrying(false) }, [source])
  async function retry(force = false) {
    if (!onRetry) { setFailed(true); return }
    setRetrying(true)
    try {
      const freshUrl = await onRetry(force)
      if (!freshUrl || freshUrl === source) setFailed(true)
    } catch { setFailed(true) }
    finally { setRetrying(false) }
  }
  if (retrying) return <div className="video-preview-loading"><span className="video-preview-spinner"/><b>Mencoba membuat pratinjau baru…</b><small>Meminta tautan media yang masih aktif.</small></div>
  if (failed) return <div className="video-preview-fallback">
    {poster && <img src={poster} alt="" onError={event => { event.currentTarget.style.display = 'none' }}/>}<div className="video-fallback-shade"/>
    <div className="video-fallback-content"><span>▶</span><b>Pratinjau belum bisa diputar</b><small>Tautan media sementara mungkin kedaluwarsa atau tidak mendukung pemutaran di halaman ini.</small>
      <div><a href={source} target="_blank" rel="noreferrer">Unduh berkas ↓</a>{onRetry && <button type="button" onClick={() => retry(true)}>Ambil tautan baru ↻</button>}</div>
    </div>
  </div>
  return <video className="video-preview" controls preload="metadata" poster={poster} src={`/api/preview?url=${encodeURIComponent(source)}`} onError={() => retryCount < maxAutoRetries ? retry(false) : setFailed(true)}>Perambanmu tidak mendukung pratinjau video.</video>
}

const iconFiles: Record<string, string> = {
  Spotify: 'spotify.webp', Instagram: 'instagram.webp', TikTok: 'tiktok.webp',
  'Apple Music': 'apple-music.webp', Pinterest: 'pinterest.webp',
  MediaFire: 'mediafire.webp', CapCut: 'capcut.webp',
}

export function PhoneCarousel({ items = [], images = EMPTY_IMAGES, emptyTitle = 'Pratinjau hasil unduhan', emptyText = 'Setelah tautan diproses, kontennya akan tampil di sini.', onDownload }: {
  items?: PhonePreviewItem[]
  images?: ImageItem[]
  emptyTitle?: string
  emptyText?: string
  onDownload?: (item: PhonePreviewItem) => void
}) {
  const [active, setActive] = useState(0)
  const [mediaFailed, setMediaFailed] = useState(false)
  const slides: PhonePreviewItem[] = items.length ? items : images.map(image => ({ service: 'Pratinjau', title: image.alt, kind: 'image', image: image.src }))
  useEffect(() => { setActive(0); setMediaFailed(false) }, [items, images])
  const current = slides[active]
  useEffect(() => { setMediaFailed(false) }, [active, current?.image, current?.downloadUrl])
  const appIcon = current ? iconFiles[current.service] : undefined

  return <div className="phone-carousel-stage">
    <div className="phone-orbit phone-orbit-one"/><div className="phone-orbit phone-orbit-two"/>
    <div className="phone-floating-tag"><span className={current ? 'phone-live' : 'phone-live idle'}/>{current ? 'HASIL TAUTAN' : 'SIAP DIGUNAKAN'}<span>{current ? `${active + 1} / ${slides.length}` : 'PRATINJAU'}</span></div>
    <div className="phone-frame" aria-label="Pratinjau hasil tautan dalam bingkai ponsel">
      <div className="phone-bezel">
        <div className="phone-island"/>
        <div className="phone-screen">
          <div className="phone-statusbar"><span>9:41</span><span className="phone-status-icons"><i/><i/><i/></span></div>
          <div className="phone-appbar">
            {appIcon ? <img src={`/platform-icons/${appIcon}`} alt=""/> : <span className="phone-app-symbol">✳</span>}
            <span>{current?.service || 'All-In-One'}</span><b>···</b>
          </div>
          {current ? <>
            <div className={`phone-media phone-media-${current.kind}`}>
              {current.kind === 'video' && current.downloadUrl && !mediaFailed ? <video src={`/api/preview?url=${encodeURIComponent(current.downloadUrl)}`} poster={current.image} controls playsInline preload="metadata" aria-label={`Pratinjau ${current.title}`} onError={() => setMediaFailed(true)}/> : current.image && !mediaFailed ? <img src={current.image} alt={`Pratinjau ${current.title}`} onError={() => setMediaFailed(true)}/> : <div className={`phone-media-placeholder placeholder-${current.kind}`}><span>{current.kind === 'audio' ? '♫' : current.kind === 'file' ? 'ZIP' : '▶'}</span><small>{current.kind === 'audio' ? 'AUDIO' : current.kind === 'file' ? 'BERKAS' : 'VIDEO'}</small></div>}
            </div>
            <div className="phone-result-copy"><small className="phone-result-eyebrow">HASIL DITEMUKAN · {current.kind.toUpperCase()}</small><strong title={current.title}>{current.title}</strong><span>{current.details || current.filename || `Konten dari ${current.service}`}</span></div>
            {current.kind === 'audio' && current.previewUrl && <audio className="phone-audio" controls src={`/api/preview?url=${encodeURIComponent(current.previewUrl)}`} aria-label="Putar pratinjau audio"/>}
            {current.downloadUrl ? <a className="phone-download-button" href={current.downloadUrl} target="_blank" rel="noreferrer" download={current.filename} onClick={() => onDownload?.(current)}><span>Unduh sekarang</span><span aria-hidden="true">↓</span></a> : <button className="phone-download-button disabled" type="button" disabled><span>Unduh sekarang</span><span aria-hidden="true">↓</span></button>}
            <div className="phone-bottom-nav"><span>⌂<small>Beranda</small></span><span>◉<small>Jelajahi</small></span><span>▢<small>Tersimpan</small></span></div>
          </> : <>
            <div className="phone-empty-art"><div className="phone-empty-sun"/><div className="phone-empty-wave wave-one"/><div className="phone-empty-wave wave-two"/><div className="phone-empty-spark">✳</div></div>
            <div className="phone-result-copy empty-copy"><small className="phone-result-eyebrow">PRATINJAU LANGSUNG</small><strong>{emptyTitle}</strong><span>{emptyText}</span></div>
            <button className="phone-download-button disabled" type="button" disabled><span>Unduh akan tersedia di sini</span><span aria-hidden="true">↓</span></button>
            <div className="phone-bottom-nav"><span>⌂<small>Beranda</small></span><span>◉<small>Jelajahi</small></span><span>▢<small>Tersimpan</small></span></div>
          </>}
        </div>
      </div>
      <div className="phone-frame-glint"/>
    </div>
    {slides.length > 1 && <div className="phone-carousel-controls"><button type="button" onClick={() => setActive(index => (index - 1 + slides.length) % slides.length)} aria-label="Hasil sebelumnya">←</button><div className="phone-dots">{slides.map((item, index) => <button key={`${item.downloadUrl || item.image}-${index}`} type="button" className={index === active ? 'active' : ''} onClick={() => setActive(index)} aria-label={`Lihat hasil ${index + 1}`}/>)}</div><button type="button" onClick={() => setActive(index => (index + 1) % slides.length)} aria-label="Hasil berikutnya">→</button></div>}
    <div className="phone-stage-caption">PRATINJAU HASIL · TOMBOL UNDUH ADA DI DALAM</div>
  </div>
}
