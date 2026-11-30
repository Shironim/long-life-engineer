# Panduan Deployment Website Statis System Design

Dokumentasi ini menjelaskan langkah-langkah menjalankan dan mendeploy aplikasi website statis **System Design Course** yang dibangun dengan **Vue 3 + Vite + Bun (SSR Off)**.

---

## 1. Prasyarat & Perintah Lokal

Aplikasi ini menggunakan **Bun** sebagai runtime dan package manager.

| Perintah | Deskripsi |
| :--- | :--- |
| `bun install` | Mengunduh seluruh dependensi proyek |
| `bun run dev` | Menjalankan server development lokal dengan hot-reload |
| `bun run build` | Menjalankan parser data dan mengompilasi output statis ke folder `dist/` |
| `bun run preview` | Menjalankan server lokal untuk menguji build produksi di folder `dist/` |

---

## 2. Deploy ke Vercel via CLI (Tanpa GitHub / Tanpa Repo Baru)

Metode ini paling direkomendasikan jika Anda meng-clone repository ini dan ingin langsung memiliki URL live tanpa perlu membuat repository GitHub baru.

### Langkah-langkah:

1. **Jalankan Vercel CLI via Bun:**
   ```bash
   bun x vercel
   ```

2. **Jawab Prompt Konfirmasi di Terminal:**
   - **Login:** Jika baru pertama kali, browser akan terbuka untuk login/autentikasi akun Vercel Anda.
   - `Set up and deploy?` ➔ Ketik **`y`** lalu Enter.
   - `Which scope do you want to deploy to?` ➔ Tekan **Enter** (pilih akun pribadi Anda).
   - `Link to existing project?` ➔ Ketik **`n`** lalu Enter.
   - `What’s your project’s name?` ➔ Beri nama proyek, contoh: **`system-design-guide`** lalu Enter.
   - `In which directory is your code located?` ➔ Tekan **Enter** (`./`).
   - `Want to modify these settings?` ➔ Ketik **`n`** lalu Enter (konfigurasi sudah otomatis dibaca dari `vercel.json`).

3. **Deploy Langsung ke URL Production:**
   Setelah preview build sukses, rilis ke URL domain utama proyek Anda:
   ```bash
   bun x vercel --prod
   ```

> [!NOTE]
> Proyek ini sudah dilengkapi file [`vercel.json`](./vercel.json) dengan aturan `rewrites` ke `/index.html`. Ini memastikan navigasi URL bersih (HTML5 History Mode seperti `/topic/chapter-i--caching`) tidak akan menghasilkan error 404 saat di-refresh di browser.

---

## 3. Deploy ke Vercel via GitHub (Opsi Git Integration)

Jika Anda ingin menghubungkan ke GitHub agar setiap commit otomatis memicu auto-deploy:

1. Buat repository baru di GitHub akun Anda (misal: `my-system-design-web`).
2. Ganti remote git lokal ke repository Anda:
   ```bash
   git remote set-url origin https://github.com/<username-anda>/<nama-repo-anda>.git
   git add .
   git commit -m "feat: setup custom vue 3 static site with bun"
   git push -u origin main
   ```
3. Buka dashboard [vercel.com](https://vercel.com) ➔ Klik **Add New Project** ➔ Import repository tersebut.
4. Vercel akan otomatis mengenali framework **Vite**, package manager **Bun** dari file `bun.lock`, dan menjalankan build secara otomatis.

---

## 4. Alternatif Platform Hosting Statis Lainnya

Karena hasil build aplikasi ini murni berupa berkas statis di direktori `dist/`, Anda juga dapat menggunakan platform berikut:

### A. Cloudflare Pages
1. Build aplikasi terlebih dahulu:
   ```bash
   bun run build
   ```
2. Deploy langsung menggunakan Wrangler CLI:
   ```bash
   bun x wrangler pages deploy dist --project-name=system-design-app
   ```
   *(Atau unggah folder `dist/` langsung melalui Dashboard Cloudflare Pages ➔ Direct Upload).*

### B. Netlify Drop (Tanpa CLI / Drag & Drop)
1. Jalankan `bun run build`.
2. Buka [app.netlify.com/drop](https://app.netlify.com/drop).
3. Drag-and-drop folder `dist/` ke browser. Website akan langsung aktif dalam hitungan detik.

---

## 5. Troubleshooting & FAQ

- **Q: Mengapa saya mendapatkan 404 saat merefresh halaman di sub-bab materi?**
  - **A:** Pada static hosting SPA dengan History Mode, server membutuhkan rewrite rule agar semua path merujuk ke `index.html`. Pastikan [`vercel.json`](./vercel.json) ada di root proyek jika menggunakan Vercel.
- **Q: Apakah ada materi yang perlu diubah saat README.md diperbarui?**
  - **A:** Cukup jalankan kembali `bun run build`. Script [`scripts/parse-readme.mjs`](./scripts/parse-readme.mjs) akan otomatis memperbarui seluruh konten materi di folder `public/content/` dan `dist/content/`.
