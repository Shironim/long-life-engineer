---
type: Learning Lesson
title: 06 — Evaluation, Debugging & Generalization
description: "Merancang solusi hanyalah setengah perjalanan. Solusi yang terlihat rapi di atas kertas sering kali gagal ketika bertemu kenyataan: beban naik 100x, input datang dalam format tak terduga, atau kebutuhan berubah sedikit d"
tags:
  - computational-thinking
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 06 — Evaluation, Debugging & Generalization

Merancang solusi hanyalah setengah perjalanan. Solusi yang terlihat rapi di atas kertas sering kali gagal ketika bertemu kenyataan: beban naik 100x, input datang dalam format tak terduga, atau kebutuhan berubah sedikit di bulan depan.

**Evaluation, Debugging & Generalization** adalah siklus yang memastikan solusi Anda **benar secara logika, efisien secara sumber daya, cepat diperbaiki saat gagal, dan dapat diperluas untuk menyelesaikan kelas masalah yang lebih luas**.

---

## 1. Teori & Cara Kerja

### A. Evaluation (Evaluasi Multi-Dimensi)
Setiap solusi dievaluasi pada 5 dimensi utama—bukan sekadar *"yang penting jalan"*:

| Dimensi Evaluasi | Pertanyaan Kunci | Contoh Ukuran Nyata |
| :--- | :--- | :--- |
| **1. Correctness (Kebenaran)** | Apakah output selalu sesuai spesifikasi pada kasus normal, batas (*boundary*), dan ekstrem? | 0 selisih pembukuan, 0 status ilegal |
| **2. Efficiency (Efisiensi)** | Berapa waktu, biaya, tenaga, CPU, atau memori yang dikonsumsi? | Latensi p95 `< 150 ms`, waktu antre `< 5 menit` |
| **3. Scalability (Skalabilitas)** | Apa yang terjadi jika volume naik 10x atau 100x? | Tetap jalan saat flash sale 10.000 RPS atau 500 pesanan/jam |
| **4. Reliability & Safety** | Apa yang terjadi saat komponen gagal di tengah jalan? Apakah bisa pulih (*rollback/retry*)? | Tidak terjadi double-charge saat jaringan putus |
| **5. Maintainability (Keterawatan)** | Bisakah orang lain memahami dan mengubah solusi ini 6 bulan lagi tanpa merusaknya? | SOP 1 halaman jelas, kode modular dengan tes otomatis |

### B. Systematic Debugging (Metode Ilmiah, Bukan Tebak-Tebakan)
Debugging adalah penerapan **metode ilmiah** untuk menemukan selisih antara *apa yang Anda kira terjadi* dan *apa yang sebenarnya terjadi*:

```mermaid
flowchart LR
    R["1. Reproduksi Gejala (Tulis langkah pasti)"] --> H["2. Bentuk Hipotesis (Dugaan akar penyebab)"]
    H --> I["3. Isolasi & Uji (Bukti log / metrik / eksperimen)"]
    I --> C{"Hipotesis Terbukti?"}
    C -- Tidak --> H
    C -- Ya --> F["4. Perbaiki Akar Masalah"]
    F --> V["5. Verifikasi & Cegah Terulang (Tes / Guardrail)"]
```

### C. Generalization (Generalisasi & Parameterisasi)
Setelah satu solusi berhasil untuk kasus khusus (misal: *"kirim laporan penjualan bulan Januari untuk cabang Jakarta"*), **Generalization** bertanya: *"Bagian mana yang tetap (*konstanta logika*) dan bagian mana yang berubah (*parameter*)?"*
Dengan mengganti nilai tetap menjadi parameter (`bulan`, `cabang`), satu solusi kini dapat melayani seluruh cabang sepanjang tahun.

---

## 2. Bagaimana Cara Menerapkannya? (Langkah Praktis)

1. **Tetapkan Kriteria Keberhasilan Sebelum Mengeksekusi:** Tentukan metrik terukur (waktu, biaya, tingkat kesalahan) agar evaluasi bersifat objektif, bukan perasaan.
2. **Lakukan *Pre-Mortem*:** Sebelum merilis sistem atau menjalankan rencana, bayangkan 6 bulan dari sekarang rencana ini **gagal total**—daftar 3 penyebab paling mungkin, lalu pasang pengamannya sekarang.
3. **Saat Gagal, Kumpulkan Bukti Sebelum Mengubah Apa Pun:** Catat kondisi pasti saat gagal, ubah **satu variabel saja** per eksperimen agar tahu perubahan mana yang benar-benar memperbaiki masalah.
4. **Tanyakan *"Bagaimana Agar Ini Tidak Pernah Terjadi Lagi?"*:** Jangan berhenti setelah masalah sembuh; ubah pelajaran menjadi tes otomatis, checklist, atau aturan validasi.

---

## 3. Contoh & Use Case di Luar Software Development (Umum)

### Use Case 1: *Blameless Post-Mortem* di Operasional Bisnis / Rumah Sakit
- **Masalah:** Terjadi kesalahan pengiriman 30 paket ke alamat yang salah pada hari promo besar.
- **Tanpa CT:** Menyalahkan staf gudang (*"lain kali lebih teliti!"*). Bulan depan kesalahan sama terulang lagi saat staf baru masuk.
- **Dengan Evaluation & Debugging:**
  - *Debugging (5 Whys):* Paket tertukar → label alamat dicetak terpisah dari resi barang → staf menempel label secara manual di meja sempit saat terburu-buru.
  - *Perbaikan struktural:* Gabungkan daftar barang dan alamat pengiriman dalam **satu stiker tunggal** + scan barcode verifikasi sebelum segel dus.
- **Dampak:** Kesalahan pengiriman turun mendekati 0% secara permanen tanpa bergantung pada ingatan staf.

### Use Case 2: Pengujian A/B (*A/B Testing*) pada Bisnis & Pemasaran
- **Masalah:** Tim ingin tahu apakah mengubah tata letak halaman produk atau kemasan fisik meningkatkan penjualan.
- **Cara penerapan Evaluation:**
  - Alih-alih mengubah semuanya serentak berdasarkan selera pribadi, uji dua varian (A: lama, B: baru) pada kelompok pelanggan sebanding di periode yang sama, lalu ukur rasio konversi secara objektif.
- **Dampak:** Keputusan berbasis data nyata; anggaran tidak terbuang pada perubahan kosmetik yang ternyata menurunkan konversi.

### Use Case 3: Generalisasi Resep / Proses Produksi UMKM Kuliner
- **Masalah:** Pemilik usaha katering berhasil membuat rendang enak untuk 10 porsi, tetapi saat mendapat pesanan 200 porsi, rasanya hambar dan dagingnya alot.
- **Cara penerapan Evaluation & Generalization:**
  - *Evaluation:* Menggandakan porsi 20x **tidak linear** untuk semua variabel—bumbu dan daging naik 20x, tetapi waktu penguapan santan dan perpindahan panas di wajan besar berubah secara non-linear.
  - *Generalization:* Buat formula berbasis **rasio berat** (persentase bumbu terhadap kg daging) serta batas ukuran batch maksimum per wajan (misal maks 25 porsi/batch × 8 batch paralel).
- **Dampak:** Bisnis dapat menerima pesanan skala besar dengan kualitas rasa identik tanpa risiko gagal produksi.

### Use Case 4: Audit Rantai Pasok & *Bottleneck*
- **Masalah:** Perusahaan membeli mesin jahit 2x lebih cepat seharga Rp200 juta, tetapi total baju yang selesai per hari tidak bertambah.
- **Cara penerapan Evaluation:**
  - Evaluasi seluruh jalur proses (*Theory of Constraints*): ternyata leher botol (*bottleneck*) bukan di mesin jahit, melainkan di bagian pemotongan kain dan *quality control* akhir.
- **Dampak:** Investasi dialihkan tepat ke titik bottleneck sehingga kapasitas produksi benar-benar naik.

---

## 4. Contoh & Use Case di Software Development

### Use Case A: Evaluasi Kompleksitas Sebelum Kode Masuk Produksi
**Masalah:** Developer menulis fitur pengecekan daftar blacklist email saat registrasi:
```ts
// Terlihat rapi saat data uji cuma 100 baris, tetapi berbahaya di skala besar:
// Jika blockedEmails berisi 200.000 item dan dicek untuk 50.000 registrasi import:
// O(N * M) = 10 miliar perbandingan!
function filterAllowedEmailsSlow(incoming: string[], blockedEmails: string[]): string[] {
  return incoming.filter(email => !blockedEmails.includes(email))
}

// Setelah evaluasi kompleksitas: ubah struktur data ke Set -> O(N + M)
function filterAllowedEmailsFast(incoming: string[], blockedEmails: string[]): string[] {
  const blockedSet = new Set(blockedEmails)
  return incoming.filter(email => !blockedSet.has(email))
}
```
- **Dampak:** Waktu eksekusi pada 50.000 × 200.000 data turun dari **menit (timeout)** menjadi **< 25 milidetik** dengan hanya mengubah 1 baris struktur data.

### Use Case B: Generalisasi Aturan Validasi / Diskon (Konfigurasi vs Hardcode)
**Masalah:** Setiap kali tim marketing membuat promo baru (*"Diskon 15% untuk kategori Elektronik minimal belanja Rp500rb"*), engineer harus menulis `if/else` baru, deploy ulang aplikasi, dan menumpuk kode mati setelah promo berakhir.

**Cara penerapan Generalization:**
Pisahkan **mesin evaluasi aturan (generik)** dari **data aturan promo (parameter)**:
```ts
interface DiscountRule {
  code: string
  minSubtotalCents: number
  category?: string
  discountPercent: number
  expiresAt: Date
}

// Satu fungsi generik menangani ratusan kampanye promo tanpa deploy ulang kode
function applyDiscountRule(
  cart: { subtotalCents: number; category: string },
  rule: DiscountRule,
  now: Date,
): number {
  if (now > rule.expiresAt) return cart.subtotalCents
  if (cart.subtotalCents < rule.minSubtotalCents) return cart.subtotalCents
  if (rule.category && rule.category !== cart.category) return cart.subtotalCents

  const discount = Math.floor((cart.subtotalCents * rule.discountPercent) / 100)
  return cart.subtotalCents - discount
}
```
- **Dampak:** Tim bisnis dapat meluncurkan promo dalam 5 menit lewat konfigurasi/dashboard tanpa menunggu siklus rilis engineering; bug `if/else` bertumpuk hilang.

### Use Case C: *Regression Testing* sebagai Pengunci Hasil Debugging
Setiap kali bug ditemukan di produksi:
1. Tulis **tes otomatis yang gagal** untuk mereproduksi bug tersebut terlebih dahulu.
2. Perbaiki akar masalahnya sampai tes berubah menjadi **hijau (lulus)**.
3. Simpan tes tersebut di CI/CD selamanya—sehingga bug yang sama tidak mungkin diam-diam muncul lagi 1 tahun kemudian saat kode direfaktor.

---

## 5. Perbandingan Dampak (Sebelum vs Sesudah)

| Dimensi | Tanpa Siklus Evaluasi & Generalisasi | Dengan Evaluation, Debugging & Generalization |
| :--- | :--- | :--- |
| **Kualitas di Skala Besar** | Jalan di laptop/skala kecil, roboh saat trafik nyata datang | Batas skala dan bottleneck terukur sebelum rilis |
| **Kecepatan Perbaikan Bug** | Ganti-ganti kode secara acak (*trial & error* buta) | Hipotesis berbasis bukti langsung mengarah ke akar penyebab |
| **Kekambuhan Masalah** | Masalah yang sama terulang setiap beberapa bulan | Masalah dikunci secara struktural (tes regresi / perubahan SOP) |
| **Nilai Pakai Solusi** | Sekali pakai (*hardcoded*), harus tulis ulang untuk kasus mirip | Tergeneralisasi lewat parameter sehingga nilai pakainya berlipat ganda |

---

## 6. Apa yang Akan Didapatkan Jika Menguasai Tahap Ini Secara Mendalam?

1. **Mentalitas *Engineering Rigor*:** Anda tidak mudah puas dengan jawaban *"sepertinya sudah jalan"*; Anda menuntut bukti terukur pada skala dan *edge cases*.
2. **Efisiensi waktu luar biasa saat menghadapi error:** Keterampilan debugging ilmiah memangkas jam-jam frustrasi menebak sumber masalah menjadi proses investigasi yang tenang dan terarah.
3. **Kemampuan membangun sistem yang "menggandakan diri":** Generalisasi yang tepat mengubah usaha satu kali menjadi alat yang menyelesaikan puluhan atau ribuan kasus serupa tanpa tambahan tenaga.

---

## 7. Cek Pemahaman

1. Mengapa mengubah 3 hal sekaligus saat melakukan debugging justru memperlambat pencarian akar masalah?
2. Kapan **Generalization** menjadi jebakan (*over-generalization*)? Bagaimana cara tahu apakah suatu solusi sebaiknya dibuat generik atau dibiarkan sederhana dulu?
3. Ambil satu masalah yang pernah terjadi berulang di tim atau rutinitas Anda—apa perbaikan struktural yang bisa mencegahnya terulang selamanya?
