# All-In-One Downloader

Situs pengunduh responsif untuk tautan TikTok, Instagram, Spotify, Apple Music, CapCut, MediaFire, dan Pinterest. Antarmuka menggunakan Bahasa Indonesia, ikon aplikasi dari Google Play, pratinjau media, antrean hingga 8 tautan, dan riwayat lokal tanpa akun.

## Jalankan secara lokal

```bash
npm install
npm run dev
```

Buka alamat lokal yang ditampilkan Vite.

## Build

```bash
npm run build
```

## Deploy ke Vercel

Proyek memakai Vite + React + TypeScript. Vercel menggunakan `npm run build` dan direktori keluaran `dist`. Rute API serverless berada di `api/`:

- `api/download.ts` meneruskan permintaan ke layanan API pengunduh.
- `api/preview.ts` melakukan streaming media untuk pratinjau inline dengan dukungan rentang byte dan validasi hostname.

Tidak ada kredensial yang perlu dimasukkan ke repositori. Riwayat tautan disimpan di penyimpanan lokal peramban pengguna.

## Catatan

Tautan media dari layanan sumber dapat bersifat sementara. Hasil dan ketersediaan unduhan bergantung pada API pihak ketiga. Gunakan hanya untuk konten yang kamu miliki atau yang penggunaannya diizinkan.
