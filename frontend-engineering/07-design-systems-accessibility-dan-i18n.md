---
type: Learning Lesson
title: 07 — Design Systems, Accessibility (WCAG 2.2) & i18n
description: "Membangun UI berskala organisasi menuntut konsistensi visual, aksesibilitas bagi semua pengguna, dan dukungan multibahasa/RTL. Pelajari arsitektur Design Tokens 3-lapis, Headless Primitives, WCAG 2.2 AA, manajemen fokus keyboard, dan i18n modern dengan Intl."
tags:
  - frontend-engineering
  - design-systems
  - accessibility
  - i18n
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 07 — Design Systems, Accessibility (WCAG 2.2) & i18n

Ketika sebuah aplikasi tumbuh dari 2 developer menjadi 50 engineer lintas produk, menyalin CSS antar komponen menyebabkan kekacauan visual, tombol yang tidak bisa diakses keyboard, dan tata letak yang hancur saat diterjemahkan ke bahasa Jerman atau Arab (RTL). Tiga pilar yang menjaga kualitas UI tetap berkelanjutan adalah **Design Systems (Tokens + Headless Primitives)**, **Accessibility (a11y)**, dan **Internationalization (i18n)**.

---

## 1. Teori & Arsitektur UI Skala Besar

```mermaid
flowchart TB
    subgraph Tokens["Design Tokens (3-Tier Architecture)"]
        T1["1. Primitive Tokens<br/>--blue-600: #2563eb, --space-4: 16px"]
        T2["2. Semantic Tokens<br/>--color-action-primary, --surface-elevated"]
        T3["3. Component Tokens<br/>--btn-primary-bg, --modal-radius"]
        T1 --> T2 --> T3
    end

    subgraph Behavior["Headless Primitives (Radix / React Aria / Ark)"]
        H1["Keyboard Navigation (Roving Tabindex)<br/>Focus Trap & Return Focus<br/>ARIA Roles & Live Regions"]
    end

    T3 --> UI["Product UI Components<br/>(Themeable, Accessible, RTL-Ready)"]
    H1 --> UI
```

### A. Design Tokens 3-Lapis (*Primitive -> Semantic -> Component*)
Menyimpan warna langsung sebagai `#2563eb` di ratusan komponen membuat *Dark Mode*, *High-Contrast Mode*, atau *multi-brand theming* menjadi mimpi buruk.
1. **Primitive (Global) Tokens:** Nilai mentah tanpa konteks (`--color-slate-900`, `--radius-md`). Jangan dipakai langsung di kode fitur!
2. **Semantic (Alias) Tokens:** Menjelaskan **maksud/peran** (`--bg-surface`, `--text-danger`, `--border-focus`). Saat berpindah ke *Dark Mode*, cukup ganti mapping di lapisan ini!
3. **Component Tokens (Opsional):** Kontrak khusus komponen kompleks (`--button-bg-hover`) agar perubahan global tidak merusak komponen spesifik.

### B. Headless Primitives vs Styled UI Library
Membangun `Combobox`, `Dialog`, `DropdownMenu`, atau `Tabs` dari nol yang benar-benar memenuhi spesifikasi **WAI-ARIA Authoring Practices** membutuhkan ribuan baris logika edge-case (focus trap, Escape key, scroll lock, screen reader announcement, touch/pointer handling).

| Pendekatan | Contoh | Kelebihan | Kekurangan / Trade-off |
| :--- | :--- | :--- | :--- |
| **Styled UI Library** | MUI, Ant Design, Chakra | Cepat di awal, lengkap *out-of-the-box* | Sulit dikustomisasi ekstrem (*CSS override wars*), ukuran bundle besar |
| **Headless Primitives** | Radix UI, React Aria, Headless UI | **Memisahkan perilaku + a11y dari styling**; kontrol penuh atas Design Tokens & CSS | Butuh investasi awal menyusun lapisan styling/komponen internal |
| **Build From Scratch** | Native `<dialog>` + custom JS | Zero dependency, kontrol total | Biaya maintenance a11y & cross-browser *screen reader* sangat tinggi |

### C. Accessibility (WCAG 2.2 AA), Manajemen Fokus & Jebakan ARIA
1. **Standar Kunci WCAG 2.2 Level AA:**
   - **Kontras Warna:** Minimal `4.5:1` untuk teks normal, `3:1` untuk teks besar (`≥18pt` / `14pt bold`) dan komponen UI (border input, ikon aksi).
   - **Target Size (Minimum — Baru di WCAG 2.2):** Elemen interaktif minimal `24×24 CSS px` (idealnya `44×44 px` di mobile) agar ramah pengguna motorik dan layar sentuh.
   - **Focus Visible & Focus Not Obscured:** Jangan pernah menulis `outline: none` tanpa pengganti yang jelas (`:focus-visible`). Elemen yang sedang fokus tidak boleh tertutup *sticky header/footer*.
   - **Motion Preference:** Hormati `@media (prefers-reduced-motion: reduce)` untuk mencegah mual/vestibular disorder.
2. **Manajemen Fokus Keyboard:**
   - **Modal / Dialog:** Saat dibuka, pindahkan fokus ke dalam modal dan pasang **Focus Trap** (`Tab` / `Shift+Tab` berputar di dalam modal). Saat ditutup (`Esc` atau klik tombol tutup), **kembalikan fokus ke tombol pemicu awal**.
   - **Roving Tabindex:** Untuk komponen komposit (`Tabs`, `Menu`, `Toolbar`), hanya item aktif yang memiliki `tabindex="0"`, sisanya `tabindex="-1"`, dan perpindahan antar-item memakai tombol panah (`ArrowLeft`/`ArrowRight`).
3. **Aturan Emas ARIA (*"No ARIA is better than bad ARIA"*):**
   - Selalu prioritaskan elemen HTML semantik (`<button>`, `<a href>`, `<input>`, `<dialog>`) daripada `<div role="button">` yang tidak punya dukungan `Enter`/`Space` bawaan.
   - Gunakan `aria-live="polite"` untuk notifikasi status (mis. *"3 hasil ditemukan"*) dan `aria-live="assertive"` hanya untuk error kritis.

### D. Internationalization (i18n): RTL, Pluralization & `Intl` API
1. **CSS Logical Properties (Wajib untuk RTL seperti Arab/Ibrani):**
   - Hindari `margin-left`, `padding-right`, `text-align: left`.
   - Gunakan **`margin-inline-start`**, **`padding-inline-end`**, **`inset-inline-start`**, **`text-align: start`**. Saat `<html dir="rtl">`, seluruh tata letak otomatis terbalik dengan rapi!
2. **Pluralization & Grammar (ICU MessageFormat):**
   - Bahasa Inggris punya 2 bentuk jamak (`1 item`, `2 items`), bahasa Indonesia 1 bentuk, bahasa Arab punya **6 kategori jamak** (`zero`, `one`, `two`, `few`, `many`, `other`)! Jangan pernah menulis `count === 1 ? 'item' : 'items'` di kode.
3. **Native `Intl` API:** Gunakan `Intl.NumberFormat`, `Intl.DateTimeFormat`, `Intl.RelativeTimeFormat`, dan `Intl.ListFormat`—0 KB library tambahan dan selalu akurat mengikuti standar CLDR.

---

## 2. Contoh Konkret: Semantic Tokens + Logical CSS, Focus Trap & `Intl`

### A. Semantic Design Tokens & CSS Logical Properties
```css
:root {
  /* Primitive */
  --blue-600: #2563eb;
  --blue-400: #60a5fa;
  --slate-50: #f8fafc;
  --slate-900: #0f172a;

  /* Semantic (Light default) */
  --surface-page: var(--slate-50);
  --text-primary: var(--slate-900);
  --action-primary: var(--blue-600);
}

[data-theme="dark"] {
  --surface-page: var(--slate-900);
  --text-primary: var(--slate-50);
  --action-primary: var(--blue-400);
}

.alert-banner {
  background: var(--surface-page);
  color: var(--text-primary);
  /* Logical properties: otomatis menyesuaikan LTR dan RTL */
  border-inline-start: 4px solid var(--action-primary);
  padding-inline: 1rem;
  padding-block: 0.75rem;
}

button:focus-visible {
  outline: 2px solid var(--action-primary);
  outline-offset: 2px;
}
```

### B. Format Harga, Tanggal & Pluralization Aman Lintas Bahasa (TypeScript)
```ts
export function formatCurrency(amount: number, currency: string, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'IDR' || currency === 'JPY' ? 0 : 2,
  }).format(amount)
}

// Memilih aturan jamak sesuai CLDR bahasa (en-US, id-ID, ar-EG, pl-PL)
export function formatUnreadCount(count: number, locale: string): string {
  const pluralRule = new Intl.PluralRules(locale).select(count)
  const templates: Record<string, Partial<Record<Intl.LDMLPluralRule, string>>> = {
    'en-US': { one: `${count} unread message`, other: `${count} unread messages` },
    'id-ID': { other: `${count} pesan belum dibaca` },
  }
  const dict = templates[locale] ?? templates['en-US']
  return dict[pluralRule] ?? dict.other ?? `${count}`
}
```

---

## 3. Production Failure Modes & Mitigasinya

1. **Modal Tidak Mengembalikan Fokus (*Lost Focus*):**
   - *Penyebab:* User menekan `Enter` pada tombol di baris ke-45 tabel untuk membuka modal detail, lalu menekan `Esc`—fokus melompat kembali ke `<body>` paling atas!
   - *Mitigasi:* Simpan `const opener = document.activeElement as HTMLElement` sebelum modal terbuka (atau gunakan `<dialog>` / Radix Dialog yang menanganinya otomatis) dan panggil `opener?.focus()` saat ditutup.
2. **String Concatenation Merusak Tata Bahasa Terjemahan:**
   - *Penyebab:* Menulis `t('you_have') + ' ' + count + ' ' + t('items')`. Di bahasa Jepang atau Turki, urutan subjek-objek-kata kerja berbeda total.
   - *Mitigasi:* Selalu gunakan *interpolated full-sentence message* (`t('cart_summary', { count })`).
3. **Ekspansi Teks Memecah Layout (*Text Truncation / Overflow*):**
   - *Penyebab:* Tombol dengan lebar tetap `width: 80px` cukup untuk `"Save"` (Inggris), tetapi terpotong parah saat diterjemahkan ke `"Speichern"` (Jerman) atau `"Simpan Perubahan"` (Indonesia).
   - *Mitigasi:* Gunakan `min-width`, `flex-wrap`, dan uji UI dengan *pseudo-localization* (perpanjang string +35% dan tambahkan karakter beraksen) di CI/Storybook.
4. **Screen Reader Membaca Ikon Dekoratif atau Membisu pada Tombol Ikon:**
   - *Penyebab:* `<button><svg>...</svg></button>` tanpa label membuat screen reader hanya membacakan *"button"* tanpa konteks.
   - *Mitigasi:* Beri `aria-hidden="true"` pada SVG dekoratif dan `aria-label="Tutup dialog"` (atau teks `.sr-only`) pada tombol berbasis ikon.

---

## 4. Checklist Praktis

- [ ] Seluruh halaman bisa dinavigasi 100% hanya dengan keyboard (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Esc`, panah).
- [ ] Audit otomatis a11y (`axe-core` / Playwright `@axe-core/playwright`) berjalan di CI untuk mencegah regresi kontras & ARIA.
- [ ] Styling tidak memakai *hardcoded hex color*; semua merujuk ke **Semantic Design Tokens**.
- [ ] Layout memakai **CSS Logical Properties** (`margin-inline-start`, `padding-block`) dan diuji dengan `<html dir="rtl">`.
- [ ] Semua format angka, mata uang, tanggal, dan pluralisasi memakai `Intl` / ICU MessageFormat (bukan `toFixed()` atau string concat manual).

---

## 5. Cek Pemahaman

1. Mengapa memisahkan **Primitive Tokens** dan **Semantic Tokens** jauh lebih penting daripada langsung menaruh `--blue-600` di setiap komponen UI?
2. Apa bahayanya memakai `<div onClick={...}>` untuk elemen tombol, dan mengapa semboyan *"No ARIA is better than bad ARIA"* sering dikutip dalam rekayasa aksesibilitas?
3. Mengapa `padding-left: 16px` dianggap *anti-pattern* pada aplikasi internasional, dan apa penggantinya di CSS modern?
