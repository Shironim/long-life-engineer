---
type: Learning Lesson
title: 04 — Abstraction (Abstraksi)
description: Abstraction adalah proses menyaring dan menyembunyikan detail yang tidak relevan untuk tujuan saat ini, sambil mempertahankan esensi, aturan penting (invariants), dan kontrak antarmuka yang benar-benar menentukan keputus
tags:
  - computational-thinking
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 04 — Abstraction (Abstraksi)

**Abstraction** adalah proses **menyaring dan menyembunyikan detail yang tidak relevan untuk tujuan saat ini, sambil mempertahankan esensi, aturan penting (*invariants*), dan kontrak antarmuka yang benar-benar menentukan keputusan atau perilaku sistem**.

Dunia nyata memiliki detail yang nyaris tak terbatas. Jika Anda mencoba memodelkan seluruh detail sekaligus, pikiran dan sistem akan lumpuh. Abstraksi adalah alasan manusia bisa mengemudikan mobil hanya lewat setir dan pedal tanpa harus mengatur pembakaran bensin di tiap silinder secara manual.

---

## 1. Teori & Cara Kerja

Abstraksi yang baik bukan berarti "membuang informasi sembarangan", melainkan **memilih tingkat resolusi yang tepat bagi audiens dan tujuan tertentu**.

### Tiga Prinsip Inti Abstraksi

| Prinsip | Penjelasan | Contoh Konkret |
| :--- | :--- | :--- |
| **1. Information Hiding** | Sembunyikan *bagaimana* sesuatu bekerja di dalam, tampilkan hanya *apa* yang bisa dilakukan dari luar (*interface / kontrak*). | Mesin ATM menyembunyikan protokol perbankan dan enkripsi HSM; nasabah hanya melihat *"Tarik Tunai / Transfer / Cek Saldo"*. |
| **2. Layered Abstraction** | Sistem besar dibangun berlapis; tiap lapisan hanya berinteraksi dengan lapisan tepat di bawahnya. | Aplikasi Web → HTTP → TCP → IP → Wi-Fi/Kabel Fisik. Programmer web tidak perlu menghitung gelombang radio Wi-Fi. |
| **3. Kesadaran akan *Leaky Abstraction*** | Tidak ada abstraksi yang 100% sempurna; dalam kondisi ekstrem (skala besar, error jaringan), detail lapisan bawah akan "bocor" ke atas. | ORM menyembunyikan SQL, tetapi saat muncul masalah *N+1 query* atau *deadlock*, developer tetap harus paham SQL dan indexing di bawahnya. |

```mermaid
flowchart TB
    L1["Lapisan Bisnis / Pengguna: 'Kirim Tagihan ke Pelanggan'"]
    L2["Lapisan Kontrak (Abstraksi): InvoiceSender.send(invoiceId, email)"]
    L3["Lapisan Detail Implementasi: SMTP / AWS SES / SendGrid + Retry + Template HTML"]

    L1 --> L2
    L2 --> L3
```

Jika besok perusahaan pindah dari SendGrid ke AWS SES, **Lapisan Bisnis (L1)** tidak perlu diubah satu baris pun karena bergantung pada **Abstraksi (L2)**, bukan detail (L3).

---

## 2. Bagaimana Cara Menerapkannya? (Langkah Praktis)

1. **Tetapkan Pertanyaan / Keputusan yang Ingin Dijawab:** Abstraksi selalu kontekstual. Peta yang tepat untuk penumpang kereta berbeda dengan peta untuk insinyur rel.
2. **Daftar Semua Atribut, Lalu Klasifikasikan:**
   - **Esensial (*Signal*):** Jika dihilangkan, keputusan menjadi salah. **Pertahankan.**
   - **Insidental (*Noise*):** Tidak mengubah keputusan pada level ini. **Sembunyikan / tunda.**
3. **Definisikan Kontrak yang Stabil (*Input, Output, Aturan Wajib*):** Pastikan pengguna abstraksi tahu jaminan apa yang diberikan dan batasan apa yang berlaku.
4. **Uji Kebocoran (*Leak Check*):** Tanyakan *"Kapan detail yang saya sembunyikan bisa meledak dan memaksa pengguna tahu?"* (misal: biaya, latensi, kegagalan jaringan). Dokumentasikan atau tangani batas itu secara eksplisit.

---

## 3. Contoh & Use Case di Luar Software Development (Umum)

### Use Case 1: Peta Jalur MRT / KRL vs Peta Satelit
- **Masalah:** Penumpang di stasiun hanya punya 15 detik untuk menentukan kereta mana yang dinaiki dan di mana harus transit. Jika diberi foto satelit atau peta topografi penuh jalan raya, penumpang akan kebingungan.
- **Cara penerapan Abstraksi:**
  - **Disembunyikan:** Belokan rel yang sebenarnya, jarak kilometer presisi, nama gedung, kontur tanah.
  - **Dipertahankan:** Urutan stasiun, warna jalur, dan titik persimpangan transit.
- **Dampak:** Jutaan penumpang (termasuk turis asing) bisa bernavigasi dalam hitungan detik tanpa pelatihan.

### Use Case 2: Laporan Keuangan Laba-Rugi (*P&L*) vs Buku Jurnal Harian
- **Masalah:** Sebuah perusahaan memiliki 250.000 baris transaksi kas per bulan (beli kertas, bayar listrik, jual barang, refund). Jika CEO membaca jurnal mentah baris demi baris, ia tidak akan pernah bisa mengambil keputusan strategis.
- **Cara penerapan Abstraksi:**
  - Ratusan ribu transaksi diabstraksikan ke beberapa baris agregat: **Pendapatan**, **HPP (COGS)**, **Margin Kotor**, **Biaya Operasional**, dan **Laba Bersih**.
  - Detail transaksi tetap ada di lapisan bawah (buku besar) jika auditor perlu menelusuri (*drill-down*).
- **Dampak:** Keputusan ekspansi, efisiensi biaya, atau penetapan harga dapat diambil cepat berdasarkan sinyal keuangan yang jernih.

### Use Case 3: Resep Standar & *Standard Operating Procedure* (SOP) Bisnis Waralaba
- **Masalah:** Jaringan kedai kopi memiliki 100 cabang; rasa kopi harus sama tanpa bergantung pada bakat masing-masing barista.
- **Cara penerapan Abstraksi:**
  - Pemilik resep tidak menjelaskan reaksi kimia ekstraksi kafein di setiap cangkir, melainkan mengabstraksikannya menjadi parameter terukur: **18 gram bubuk, suhu air 93°C, tekanan 9 bar, waktu ekstraksi 27 detik**.
- **Dampak:** Kualitas produk konsisten di semua cabang dan pelatihan karyawan baru selesai dalam hari, bukan bulan.

### Use Case 4: Ringkasan Eksekutif & Presentasi Pengambilan Keputusan
- **Masalah:** Seorang analis mempresentasikan 40 slide penuh tabel mentah dan detail teknis pengumpulan data kepada direksi dalam rapat 15 menit. Rapat selesai tanpa keputusan.
- **Cara penerapan Abstraksi:**
  - Sesuaikan level abstraksi dengan audiens: untuk direksi, tampilkan **masalah inti → 3 opsi keputusan → estimasi biaya/risiko/dampak → rekomendasi**. Taruh 35 slide data mentah di lampiran (*appendix*).
- **Dampak:** Keputusan disetujui dalam 1 rapat karena pengambil keputusan tidak tenggelam dalam *noise*.

### Use Case 5: Kurikulum & Peta Konsep dalam Pendidikan
- **Masalah:** Buku referensi setebal 900 halaman membuat pemula kewalahan dan kehilangan gambaran besar.
- **Cara penerapan Abstraksi:**
  - Pelajaran disusun berlapis: mulai dari model sederhana yang mudah dicerna (misal model atom Bohr), baru masuk ke detail mekanika kuantum di tingkat lanjut.
- **Dampak:** Pembelajar membangun fondasi mental yang kokoh lebih cepat sebelum masuk ke kompleksitas penuh.

---

## 4. Contoh & Use Case di Software Development

### Use Case A: Pemodelan Domain (*Domain Modeling*) — Memilih Field yang Esensial
Bayangkan entitas **"Pengguna (User)"** di aplikasi e-commerce. Seorang manusia nyata punya warna rambut, golongan darah, tinggi badan, riwayat sekolah, dll.
- Untuk modul **Autentikasi**, abstraksi `AuthUser` cukup `{ id, email, passwordHash, roles }`.
- Untuk modul **Pengiriman**, abstraksi `Recipient` cukup `{ fullName, phone, streetAddress, postalCode }`.
- **Kesalahan umum:** Menaruh 60 kolom campuran ke satu objek `User` raksasa yang dikirim ke mana-mana (bocor data sensitif seperti `passwordHash` dan membebani payload API).

### Use Case B: Kontrak Interface / Port untuk Melindungi Bisnis dari Perubahan Vendor

**Masalah:** Kode checkout langsung memanggil SDK Midtrans di 12 file berbeda. Saat bisnis ingin menambah Stripe untuk pelanggan internasional, seluruh modul checkout harus dibongkar.

**Cara penerapan Abstraksi:**
Definisikan kontrak `PaymentGateway` yang hanya menampilkan perilaku esensial domain pembayaran, lalu sembunyikan detail HTTP/SDK tiap vendor di balik implementasi terpisah.

```ts
// Abstraksi stabil: logika bisnis hanya berbicara dengan kontrak ini
export interface ChargeRequest {
  idempotencyKey: string
  amountCents: number
  currency: 'IDR' | 'USD'
  customerEmail: string
}

export interface ChargeResult {
  providerTransactionId: string
  status: 'SUCCEEDED' | 'PENDING' | 'FAILED'
}

export interface PaymentGateway {
  charge(req: ChargeRequest): Promise<ChargeResult>
}

// Implementasi detail vendor disembunyikan di lapisan adapter
export class StripeGateway implements PaymentGateway {
  async charge(req: ChargeRequest): Promise<ChargeResult> {
    // Detail pemanggilan SDK Stripe, mapping error, header Idempotency-Key ada di sini
    const response = await callStripeApi(req)
    return { providerTransactionId: response.id, status: mapStripeStatus(response.status) }
  }
}

export class MidtransGateway implements PaymentGateway {
  async charge(req: ChargeRequest): Promise<ChargeResult> {
    // Detail Snap/Core API Midtrans terisolasi di sini
    const response = await callMidtransApi(req)
    return { providerTransactionId: response.transaction_id, status: mapMidtransStatus(response.transaction_status) }
  }
}
```

### Use Case C: Mengenali *Leaky Abstraction* pada ORM & Jaringan
- **Abstraksi ORM:** `order.customer.name` terlihat seperti akses properti objek biasa di memori (`O(1)`).
- **Kebocoran di dunia nyata:** Jika `orders` berisi 1.000 baris dan ORM melakukan *lazy loading*, kode `for (const o of orders) console.log(o.customer.name)` diam-diam menembakkan **1.001 query SQL** ke database (*N+1 query problem*)!
- **Penerapan CT yang matang:** Gunakan abstraksi untuk produktivitas, tetapi pahami kontrak biaya di bawahnya (`JOIN` / *eager loading* `include: { customer: true }`) agar aplikasi tidak melambat di produksi.

---

## 5. Perbandingan Dampak (Sebelum vs Sesudah)

| Dimensi | Abstraksi Buruk / Tanpa Abstraksi | Abstraksi Tepat Sasaran |
| :--- | :--- | :--- |
| **Kejelasan Keputusan** | Pengambil keputusan tenggelam dalam detail operasional mentah | Variabel penentu terlihat jelas dalam hitungan detik |
| **Fleksibilitas Perubahan** | Ganti 1 vendor/alat memaksa rombak seluruh sistem (*tight coupling*) | Cukup ganti implementasi di balik kontrak tanpa menyentuh pemanggil |
| **Skalabilitas Tim** | Setiap orang harus paham seluruh detail sistem untuk bekerja | Tiap tim cukup menyepakati kontrak antarmuka (*API/SOP*) lalu bekerja mandiri |
| **Keterbacaan Kode** | Logika bisnis terkubur di antara boilerplate teknis | Kode membaca seperti alur bisnis yang jernih |

---

## 6. Apa yang Akan Didapatkan Jika Menguasai Abstraksi Secara Mendalam?

1. **Ketajaman membedakan *signal* dari *noise*:** Di tengah banjir data, rapat, dan opini, Anda cepat menangkap 20% faktor yang menentukan 80% hasil.
2. **Desain API, modul, dan sistem yang awet bertahun-tahun:** Abstraksi yang tepat membuat kode mudah diganti implementasinya tanpa merusak pengguna di atasnya.
3. **Kemampuan berkomunikasi lintas level:** Anda bisa menjelaskan masalah yang sama kepada direktur (abstraksi dampak bisnis), product manager (abstraksi alur user), dan engineer (abstraksi arsitektur/kode) tanpa miskomunikasi.
4. **Terhindar dari jebakan "ilusi kesederhanaan":** Karena paham *leaky abstraction*, Anda tahu kapan boleh percaya pada alat/framework dan kapan harus turun memeriksa lapisan bawah (SQL, jaringan, memori).

---

## 7. Cek Pemahaman

1. Mengapa peta MRT sengaja "berbohong" tentang jarak geografis dan lekukan rel sebenarnya, namun tetap disebut abstraksi yang sangat baik?
2. Jelaskan dengan contoh nyata apa yang dimaksud dengan **leaky abstraction** di dunia software development.
3. Jika Anda merancang objek `Product` untuk halaman **Katalog Web** vs sistem **Gudang (WMS)**, atribut apa yang esensial di masing-masing konteks dan atribut apa yang sebaiknya disembunyikan?
