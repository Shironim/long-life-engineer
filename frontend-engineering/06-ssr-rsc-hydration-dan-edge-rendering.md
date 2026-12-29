---
type: Learning Lesson
title: 06 — SSR, RSC, Hydration & Edge Rendering
description: "Memilih strategi rendering yang tepat menentukan TTFB, LCP, INP, dan biaya server. Bedah tuntas CSR vs SSR vs SSG vs ISR vs Streaming SSR, React Server Components, biaya hydration & mismatch, Islands architecture, hingga jebakan edge caching."
tags:
  - frontend-engineering
  - ssr
  - rsc
  - edge-rendering
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 06 — SSR, RSC, Hydration & Edge Rendering

Aplikasi web modern tidak lagi sekadar memilih antara "HTML statis" atau "SPA". Salah memilih strategi rendering dapat menyebabkan **layar putih lama (LCP buruk)**, **halaman terlihat muncul tapi tombol tidak bisa diklik (*uncanny valley* / INP buruk)**, atau bahkan **kebocoran data antar-user di CDN Edge**. Memahami siklus hidup *Server Rendering*, *Hydration*, dan *Edge Caching* adalah fondasi penting *Frontend Engineer* tingkat lanjut.

---

## 1. Teori & Evolusi Strategi Rendering

```mermaid
sequenceDiagram
    participant B as Browser
    participant E as Edge CDN
    participant S as Origin / RSC Server
    participant DB as Database

    B->>E: GET /products/42
    E->>S: Cache Miss (Forward Request)
    S-->>B: Chunk 1: HTML Shell + Navbar + Suspense Fallback (TTFB cepat)
    par Streaming Parallel
        S->>DB: Query Detail Produk (40ms)
        S->>DB: Query Rekomendasi Personal (280ms)
    end
    S-->>B: Chunk 2: RSC Payload + HTML Detail Produk (LCP selesai!)
    B->>B: Selective Hydration (Hanya Client Components interaktif)
    S-->>B: Chunk 3: Stream Rekomendasi (<template> + inline script swap)
```

### A. Perbandingan Strategi Rendering

| Strategi | Di Mana HTML Dibuat? | TTFB | LCP & SEO | Biaya JS Client (*Hydration*) | Cocok Untuk |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CSR (SPA)** | Di Browser via JS | Sangat cepat (shell statis) | Lambat (tunggu JS + fetch API) | Tinggi (seluruh aplikasi) | Dashboard internal di balik login, editor interaktif |
| **SSG** | Saat *Build Time* | Tercepat (langsung dari CDN) | Sangat baik | Sedang–Tinggi | Dokumentasi, blog, *landing page* |
| **ISR** | Build + *Revalidate* periodik/on-demand | Cepat (CDN *stale-while-revalidate*) | Sangat baik | Sedang | Katalog e-commerce dengan jutaan halaman |
| **Classic SSR** | Per-request di server (tunggu semua data) | Lambat (terkunci query terlambat) | Baik | Tinggi (monolitik: semua atau tidak sama sekali) | Halaman dinamis personalisasi tanpa streaming |
| **Streaming SSR + RSC** | Server streaming per `<Suspense>` + Server Components (0 KB JS ke client) | Cepat (shell dikirim duluan) | Sangat baik | **Rendah** (hanya komponen `'use client'`) | E-commerce, portal konten + interaksi kompleks |
| **Islands Architecture** (Astro, Fresh) | HTML statis/SSR; hanya "pulau" interaktif yang di-hydrate | Sangat cepat | Terbaik | **Sangat Rendah** (terisolasi per pulau) | Situs konten, media, marketing dengan sedikit widget |

### B. React Server Components (RSC) vs SSR Klasik
Banyak engineer keliru menganggap RSC sama dengan SSR. Keduanya saling melengkapi, bukan saling menggantikan:
- **SSR** mengubah komponen React menjadi **HTML string** di server untuk kunjungan awal, tetapi kode JS komponen tersebut **tetap dikirim ke browser** untuk *hydration*.
- **RSC** dieksekusi **hanya di server** (tidak pernah masuk *client bundle*!). Library berat seperti parser Markdown, *syntax highlighter*, atau SDK database (`prisma`) yang hanya dipakai di Server Component menghasilkan **0 KB JavaScript** di browser. Hasil RSC dikirim sebagai format biner/teks terstruktur (*RSC Flight Payload*) yang di-merge ke DOM tanpa menghapus state *Client Component* yang sudah ada.

### C. Biaya *Hydration*, *Uncanny Valley*, & *Hydration Mismatch*
1. **Apa itu Hydration?** Proses browser mengunduh JS, mengeksekusi ulang seluruh pohon komponen di memori, lalu menempelkan *event listener* ke DOM hasil SSR.
2. **Uncanny Valley:** Saat HTML sudah tampil (FCP cepat), tetapi *Main Thread* sibuk 1,5 detik menjalankan *hydration*, klik user tidak direspons (**INP buruk**).
   - **Solusi Modern:** *Selective Hydration* (React 18+ memprioritaskan batas `<Suspense>` yang baru saja diklik user), *Islands* (`client:visible` / `client:idle`), atau *Resumability* (Qwik, menserialisasi *event listener* langsung ke atribut HTML tanpa eksekusi ulang saat load).
3. **Hydration Mismatch:** Terjadi jika HTML yang dirender server berbeda dengan hasil render pertama di client (mis. `new Date().toLocaleTimeString()`, `Math.random()`, atau membaca `window.innerWidth` saat render). Akibatnya, React membuang DOM server dan merender ulang dari nol—menghancurkan performa dan menyebabkan *layout shift* (CLS).

### D. Edge Rendering & Jebakan Caching
Menjalankan SSR di **Edge** (Cloudflare Workers, Vercel Edge, Fastly Compute) mendekatkan komputasi ke user (`TTFB < 50ms`), tetapi membawa 3 jebakan besar:
1. **Edge-to-Origin DB Waterfall:** Jika Edge berjalan di Jakarta tetapi database utama ada di `us-east-1` (RTT ~220ms), 5 query berurutan akan memakan `5 × 220ms = 1.100ms`—jauh lebih lambat daripada SSR di region yang dekat dengan DB!
2. **Kebocoran HTML Personalisasi di CDN:** Memasang `Cache-Control: public, s-maxage=60` pada halaman SSR yang merender `Halo, Budi (Saldo Rp5.000.000)` akan menyajikan HTML milik Budi kepada user lain!
3. **Runtime Terbatas:** Edge runtime umumnya berbasis V8 Isolate (bukan Node.js penuh), sehingga tidak mendukung modul native C++ atau koneksi TCP mentah tanpa driver HTTP/WebSocket.

---

## 2. Contoh Konkret: RSC Boundary + Streaming Suspense & Safe Cache Header

### A. Memisahkan Server Component & Client Component dengan Benar
```tsx
// app/products/[id]/page.tsx — Server Component (0 KB JS dikirim ke browser)
import { Suspense } from 'react'
import { db } from '@/lib/db'
import { AddToCartButton } from './AddToCartButton' // 'use client'
import { Recommendations } from './Recommendations'

export default async function ProductPage({ params }: { params: { id: string } }) {
  // Query langsung di server tanpa ekspos API key atau waterfall client
  const product = await db.products.findById(params.id)

  return (
    <main>
      <h1>{product.name}</h1>
      {/* Hanya tombol interaktif yang menjadi Client Component */}
      <AddToCartButton productId={product.id} priceCents={product.priceCents} />

      {/* Bagian lambat di-stream menyusul agar LCP judul & tombol tidak tertahan */}
      <Suspense fallback={<div aria-busy="true">Memuat rekomendasi...</div>}>
        <Recommendations productId={product.id} />
      </Suspense>
    </main>
  )
}
```

### B. Menghindari Hydration Mismatch untuk Data Waktu / Browser
```tsx
'use client'
import { useEffect, useState } from 'react'

export function LocalTimestamp({ isoDate }: { isoDate: string }) {
  // Render awal server & client identik (UTC / fallback stabil), baru ubah ke zona waktu lokal setelah mount
  const [formatted, setFormatted] = useState(() => isoDate.slice(0, 10))

  useEffect(() => {
    setFormatted(new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(isoDate)))
  }, [isoDate])

  return <time dateTime={isoDate}>{formatted}</time>
}
```

### C. Header Caching Edge yang Aman untuk Konten Publik vs Personal
```http
# 1. Halaman katalog publik (aman di-cache CDN Edge + background refresh):
Cache-Control: public, max-age=0, s-maxage=60, stale-while-revalidate=300
Vary: Accept-Encoding, Accept-Language

# 2. Halaman yang membaca Cookie sesi / data user (DILARANG di-cache shared CDN):
Cache-Control: private, no-store
```

---

## 3. Production Failure Modes & Mitigasinya

1. **Bencana `'use client'` di Root Layout:**
   - *Penyebab:* Developer menaruh `'use client'` di komponen paling atas demi memakai `ThemeProvider` atau Redux, sehingga tidak sengaja menarik seluruh *subtree* dan library berat ke *client bundle*.
   - *Mitigasi:* Gunakan pola **Donut / Children Composition**: biarkan `Provider` menjadi Client Component yang menerima `{children}` (Server Components tetap dirender di server dan diteruskan sebagai props).
2. **CDN Cache Poisoning / Session Leak:**
   - *Penyebab:* CDN meng-cache respons HTML yang mengandung `Set-Cookie` atau data user karena rule cache terlalu agresif.
   - *Mitigasi:* Pastikan respons terautentikasi selalu mengirim `Cache-Control: private, no-store`, dan gunakan *static shell + client/edge ESI* jika halaman publik perlu menampilkan badge keranjang belanja user.
3. **Edge SSR Lebih Lambat dari Regional SSR:**
   - *Penyebab:* Melakukan 4–6 serial query dari Edge POP di Asia ke PostgreSQL tunggal di US.
   - *Mitigasi:* Letakkan compute sedekat mungkin dengan database (*data gravity*), gunakan read-replica regional, atau cache data katalog di Edge KV/Redis dengan TTL jelas.
4. **Double Data Serialization (HTML + `__NEXT_DATA__` / RSC Payload Membengkak):**
   - *Penyebab:* Mengirim objek database mentah berisi 80 kolom ke *Client Component* padahal UI hanya butuh 3 field (`id`, `title`, `price`).
   - *Mitigasi:* Lakukan *projection/DTO mapping* di server sebelum mengirim props melintasi batas Server -> Client.

---

## 4. Checklist Praktis

- [ ] Batas `'use client'` didorong serendah mungkin (*leaf components*) agar *client JS bundle* tetap ramping.
- [ ] Props yang melintasi Server -> Client hanya berisi field minimal (tanpa token rahasia atau kolom DB berlebih).
- [ ] Bagian lambat (rekomendasi, ulasan, analitik) dibungkus `<Suspense>` agar tidak memblokir TTFB dan LCP.
- [ ] Tidak ada pemanggilan `window`, `localStorage`, `Math.random()`, atau `Date.now()` secara langsung di body render komponen SSR.
- [ ] Audit header `Cache-Control` dan `Vary` pada CDN dilakukan sebelum meluncurkan halaman ber-autentikasi.

---

## 5. Cek Pemahaman

1. Apa perbedaan fundamental antara **SSR** dan **React Server Components (RSC)** terhadap ukuran *JavaScript bundle* yang harus diunduh dan di-hydrate oleh browser?
2. Mengapa menjalankan SSR di **Edge** justru bisa memperburuk TTFB jika aplikasi melakukan beberapa query database secara sekuensial ke satu database terpusat?
3. Bagaimana cara mencegah **Hydration Mismatch** saat menampilkan tanggal dalam zona waktu lokal user pada halaman yang dirender di server?
