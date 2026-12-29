---
type: Learning Lesson
title: 08 — Frontend Architecture, Micro-Frontends & Testing Trophy
description: "Skalabilitas kode frontend lintas banyak tim membutuhkan batas modul yang tegas dan strategi pengujian yang cepat sekaligus meyakinkan. Pelajari Feature-Sliced Architecture, monorepo boundaries, trade-off Micro-Frontends, Testing Trophy, Playwright E2E, dan Visual Regression."
tags:
  - frontend-engineering
  - architecture
  - micro-frontends
  - testing
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 08 — Frontend Architecture, Micro-Frontends & Testing Trophy

Aplikasi frontend yang awalnya bersih sering berubah menjadi *Big Ball of Mud* dalam 18 bulan: mengubah komponen `Cart` tiba-tiba merusak halaman `Checkout`, CI berjalan 45 menit karena ratusan tes E2E yang rapuh, dan 4 tim saling menunggu giliran *deploy*. Memahami **arsitektur modular**, kapan (dan kapan **tidak**) memakai **Micro-Frontends**, serta menyeimbangkan **Testing Trophy** adalah pembeda antara *coder* dan *Staff Frontend Engineer*.

---

## 1. Teori & Arsitektur Frontend Skala Organisasi

```mermaid
flowchart TB
    subgraph FSD["Feature-Sliced / Modular Architecture (Unidirectional Flow)"]
        App["app/<br/>(Routing, Providers, Global Config)"]
        Pages["pages/<br/>(Komposisi Halaman)"]
        Features["features/<br/>(checkout/, search/, auth/ — Public API via index.ts)"]
        Entities["entities/<br/>(user/, product/, order/)"]
        Shared["shared/<br/>(ui-kit/, api-client/, utils/)"]
        App --> Pages --> Features --> Entities --> Shared
    end

    subgraph Trophy["The Testing Trophy (ROI Tertinggi di Integration)"]
        E2E["E2E (Playwright)<br/>Alur bisnis kritis lintas-sistem"]
        Int["Integration / Component Tests<br/>(Porsi Terbesar — Testing Library)"]
        Unit["Unit Tests<br/>(Pure functions, kalkulasi kompleks)"]
        Static["Static Analysis<br/>(TypeScript strict, ESLint boundaries)"]
        E2E --- Int --- Unit --- Static
    end
```

### A. Feature-Sliced Architecture & Monorepo Boundaries
Mengelompokkan file berdasarkan **jenis teknis** (`components/`, `hooks/`, `reducers/`, `utils/`) gagal di skala besar karena satu fitur tersebar di 6 folder dan semua file saling mengimpor (*circular dependency*).
- **Feature-Based / Feature-Sliced Design (FSD):** Kelompokkan berdasarkan domain bisnis (`features/checkout/`, `features/search/`).
- **Aturan Public API (Barrel Boundary):** Fitur `A` hanya boleh mengimpor dari `features/B/index.ts` (atau dilarang mengimpor lintas-fitur sama sekali, cukup dikomposisi di lapisan `pages/`).
- **Monorepo Boundaries (Turborepo / Nx + ESLint):** Memecah kode menjadi `apps/web`, `apps/admin`, `packages/ui`, `packages/api-client`, lalu **menegakkan batas impor secara otomatis di CI** menggunakan `eslint-plugin-boundaries` atau `@nx/enforce-module-boundaries` sehingga pelanggaran arsitektur langsung gagal *lint*.

### B. Micro-Frontends (MFE): Trade-Off Nyata
**Micro-Frontends** adalah solusi **masalah organisasi** (banyak tim otonom yang ingin *deploy* independen), **bukan** solusi masalah performa!
- **Mekanisme Integrasi:**
  1. **Build-Time Packages:** Monorepo npm packages (paling sederhana, tapi tetap 1 deploy).
  2. **Runtime Module Federation (Webpack/Rspack/Vite):** Memuat bundle remote JS saat runtime dengan *shared singleton* (mis. React).
  3. **Edge / Server Composition (ESI / Nginx / Multi-Zone Next.js):** Memisahkan per rute URL (`/shop/*` -> Tim A, `/account/*` -> Tim B). Paling bersih isolasinya dengan *full-page navigation* antar zona.
  4. **Web Components / iframe:** Isolasi CSS & JS terkuat, tetapi komunikasi state, routing, dan aksesibilitas lebih rumit.

| Dimensi | Modular Monolith (Monorepo) | Multi-Zone / Edge MFE | Runtime Module Federation MFE |
| :--- | :--- | :--- | :--- |
| **Deploy Independen per Tim** | Tidak (1 pipeline, bisa pakai *affected builds*) | **Ya** (per prefix URL) | **Ya** (per remote micro-app) |
| **Performa & Ukuran Bundle** | **Terbaik** (tree-shaking & deduplikasi penuh) | Baik (transisi antar zona reload halaman) | Berisiko bengkak jika *shared deps* tidak sinkron |
| **Isolasi Kegagalan & CSS** | Rendah (butuh disiplin lint/CSS Modules) | **Tinggi** (dokumen terpisah) | Sedang (1 uncaught error bisa menjatuhkan shell tanpa Error Boundary) |
| **Kompleksitas Operasional** | Rendah | Sedang | **Tinggi** (version skew, shared router, contract testing) |

### C. The Testing Trophy & Playwright E2E
Berbeda dengan piramida tes backend klasik, di frontend modern (Kent C. Dodds — **Testing Trophy**), nilai kepercayaan tertinggi dengan biaya perawatan terendah ada di **Integration / Component Tests**:
1. **Static Analysis (Fondasi):** TypeScript `strict: true`, ESLint boundary rules—menangkap ribuan typo & kontrak prop dalam `< 2 detik`.
2. **Unit Tests:** Fokus pada *pure logic* (parser, kalkulator diskon, state reducer, formatter). Jangan menulis unit test untuk mengecek detail internal state React.
3. **Integration / Component Tests (Porsi Terbesar):** Render komponen utuh bersama router/context dan mock hanya di batas jaringan (**MSW — Mock Service Worker**). Uji perilaku seperti user nyata (`getByRole('button', { name: 'Bayar' })`), bukan detail implementasi.
4. **End-to-End (Playwright):** Uji 5–15 alur bisnis paling kritis (*login -> cari -> checkout*) di browser nyata (Chromium/WebKit/Firefox) dengan auto-waiting bawaan Playwright.
5. **Visual Regression Testing:** Mengambil *screenshot* komponen (Storybook + Chromatic) atau halaman (Playwright `toHaveScreenshot()`) untuk mendeteksi pergeseran CSS, font, atau layout yang tidak tertangkap oleh assertion DOM biasa.

---

## 2. Contoh Konkret: Batas Arsitektur & Playwright E2E + Visual Regression

### A. Menegakkan Batas Modul di `eslint.config.mjs`
```js
// Mencegah fitur saling mengimpor internal atau lapisan bawah mengimpor lapisan atas
export default [
  {
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/*/*'],
              message: 'Impor fitur lain hanya melalui public API (index.ts), bukan internal file.',
            },
          ],
        },
      ],
    },
  },
]
```

### B. Playwright E2E + Visual Regression yang Anti-Flaky
```ts
import { test, expect } from '@playwright/test'

test('alur checkout berhasil dan tampilan ringkasan tidak regresi', async ({ page }) => {
  // 1. Bekukan jam browser agar tanggal/countdown deterministik untuk visual diff
  await page.clock.install({ time: new Date('2026-12-29T10:00:00Z') })
  await page.goto('/checkout')

  // 2. Gunakan role-based locator (tahan refactor CSS + sekaligus verifikasi a11y!)
  await page.getByRole('radio', { name: /QRIS/i }).check()
  await page.getByRole('button', { name: 'Bayar Sekarang' }).click()

  // 3. Auto-waiting assertion (jangan pernah pakai waitForTimeout!)
  await expect(page.getByRole('heading', { name: 'Pembayaran Berhasil' })).toBeVisible()

  // 4. Visual regression dengan masking area dinamis (mis. ID transaksi acak)
  await expect(page).toHaveScreenshot('checkout-success.png', {
    animations: 'disabled',
    mask: [page.getByTestId('transaction-id')],
    maxDiffPixelRatio: 0.01,
  })
})
```

---

## 3. Production Failure Modes & Mitigasinya

1. **Distributed Frontend Monolith (*Version Skew* di Micro-Frontends):**
   - *Penyebab:* Tim Shell menaikkan Design System v3 sementara 4 remote MFE masih di v2; hasilnya dua versi React/CSS dimuat bersamaan dan React Hooks meledak (`Invalid hook call`).
   - *Mitigasi:* Kunci *singleton* React/Router di Module Federation, terapkan *backward-compatible contract*, atau pilih **Modular Monorepo** jika jumlah tim `< 5` dan masih bisa berbagi jadwal rilis.
2. **E2E Test Suite Lambat & Flaky (CI 40 Menit Merah Terus):**
   - *Penyebab:* Menggunakan selector rapuh (`.btn-primary > div:nth-child(2)`), memakai `sleep(3000)`, dan berbagi 1 akun database antar tes paralel.
   - *Mitigasi:* Gunakan locator semantik (`getByRole`, `getByLabel`), isolasi state per *worker* (API seed akun unik), dan jalankan *sharding* Playwright di CI.
3. **Visual Regression "Cry Wolf" (False Positive Setiap PR):**
   - *Penyebab:* Perbedaan rendering font antara macOS lokal developer dan Linux CI, ditambah animasi spinner/tanggal `now()`.
   - *Mitigasi:* Selalu generate & bandingkan *baseline screenshot* di lingkungan Linux container yang identik (Docker/CI), matikan animasi CSS (`animations: 'disabled'`), dan gunakan `mask` untuk elemen dinamis.
4. **Over-Mocking di Component Test:**
   - *Penyebab:* Meng-mock semua *child component* dan custom hook sehingga tes lulus meski integrasi prop antar komponen sebenarnya rusak.
   - *Mitigasi:* Render pohon komponen nyata, dan hanya mock batas HTTP/GraphQL dengan **MSW**.

---

## 4. Checklist Praktis

- [ ] Struktur folder berbasis fitur/domain dengan aturan batas impor yang ditegakkan otomatis oleh ESLint/Nx/Turborepo.
- [ ] Keputusan memakai **Micro-Frontends** didorong oleh kebutuhan otonomi banyak tim (bukan tren), dengan *Error Boundary* di setiap batas remote.
- [ ] Strategi pengujian mengikuti **Testing Trophy**: TypeScript strict + MSW integration tests + Playwright E2E hanya untuk *critical user journeys*.
- [ ] Locator tes menggunakan `getByRole` / `getByLabel` (bukan class CSS atau struktur DOM rapuh).
- [ ] Visual regression dijalankan di OS/container konsisten dengan jam & animasi dibekukan.

---

## 5. Cek Pemahaman

1. Mengapa **Micro-Frontends** sering disebut sebagai solusi masalah *organisasi* ketimbang masalah *teknis*, dan risiko performa apa yang muncul jika diterapkan pada tim kecil?
2. Mengapa **Testing Trophy** menempatkan porsi terbesar pada *Integration/Component Tests* dengan MSW dibandingkan *Unit Tests* yang meng-mock setiap sub-komponen?
3. Bagaimana cara mencegah *false positive* pada **Visual Regression Testing** ketika halaman memiliki animasi loading, timestamp real-time, dan perbedaan OS antara laptop developer dan runner CI?
