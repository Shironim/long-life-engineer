# Menjalankan dan deploy viewer

Viewer ini adalah SPA Vue + Vite yang dibuild menjadi situs statis. Seluruh materi Markdown di `README.md`, `computational-thinking/`, `data-structure/`, `algorithm/`, `math/`, `design-pattern/`, `system-design/`, dan `study-case/` diimpor saat build (termasuk diagram Mermaid, rumus KaTeX, dan *syntax highlighting*), sehingga perubahan materi otomatis masuk ke hasil deploy berikutnya. Viewer tidak memerlukan server aplikasi, database, atau secret; progres baca dan tema hanya tersimpan di `localStorage` browser yang dipakai.

## Lokal

Pastikan memakai Node.js `22.16.0` (sesuai `.node-version`), lalu jalankan:

```sh
npm ci
npm run dev
```

Buka alamat lokal yang dicetak Vite. Untuk memeriksa tipe TypeScript dan hasil produksi secara lokal:

```sh
npm run typecheck
npm run build
npm run preview
```

Hasil build berada di `dist/`. Jangan mengedit `dist/` langsung; ubah file Markdown atau source Vue di `src/`, lalu build ulang.

## Cloudflare Pages

Jika workspace sudah berada di repositori Git yang terhubung ke Cloudflare Pages, pilih preset **Vue** dan gunakan:

| Pengaturan | Nilai |
| --- | --- |
| Root directory | root workspace ini |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node.js | `22.16.0` (melalui `.node-version`) |

Jika belum memakai Git integration, build lokal lalu gunakan Direct Upload melalui dashboard Cloudflare Pages atau Wrangler:

```sh
npm ci
npm run build
npx wrangler pages deploy dist --project-name=NAMA_PROYEK
```

Jalankan perintah deploy setelah login Wrangler ke akun Cloudflare yang kamu pilih. Perintah itu menerbitkan situs ke akunmu, jadi belum dijalankan di workspace ini. Petunjuk resmi: [konfigurasi build Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/build-configuration/) dan [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/).

Viewer memakai URL hash (`#/materi/...`). Karena rute halaman berada setelah `#`, refresh dan tautan langsung tidak memerlukan aturan rewrite server. Aset Vite memakai path relatif agar hasil statis dapat disajikan dari subpath; uji URL akhir setelah deploy. Layout disiapkan untuk browser desktop dan mobile.
