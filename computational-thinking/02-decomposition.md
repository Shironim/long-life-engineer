---
type: Learning Lesson
title: 02 — Decomposition (Dekomposisi)
description: Decomposition adalah teknik memecah masalah, sistem, atau pekerjaan yang besar dan rumit menjadi bagian-bagian kecil (sub-problems) yang lebih mudah dipahami, dikerjakan secara paralel, diuji secara terpisah, dan digabun
tags:
  - computational-thinking
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 02 — Decomposition (Dekomposisi)

**Decomposition** adalah teknik memecah masalah, sistem, atau pekerjaan yang besar dan rumit menjadi **bagian-bagian kecil (*sub-problems*) yang lebih mudah dipahami, dikerjakan secara paralel, diuji secara terpisah, dan digabungkan kembali menjadi solusi utuh**.

Otak manusia memiliki kapasitas *working memory* terbatas (rata-rata hanya dapat memegang 4–7 potongan informasi sekaligus). Ketika Anda mencoba memecahkan masalah raksasa dalam satu napas, kapasitas kognitif langsung penuh—hasilnya adalah kebuntuan, estimasi meleset, dan banyak detail terlewat. Dekomposisi menyelesaikan keterbatasan itu.

---

## 1. Teori & Cara Kerja

Dekomposisi bukan sekadar memotong masalah secara acak. Dekomposisi yang baik mengikuti tiga aturan struktural:

| Aturan | Penjelasan | Tanda Pelanggaran |
| :--- | :--- | :--- |
| **1. MECE (*Mutually Exclusive, Collectively Exhaustive*)** | Setiap sub-masalah **tidak saling tumpang tindih** (*mutually exclusive*) dan jika digabung **menutup 100% ruang lingkup masalah** (*collectively exhaustive*). | Dua orang mengerjakan validasi yang sama dengan aturan berbeda, sementara kasus refund tidak diurus siapa pun. |
| **2. Dependensi Eksplisit (*Dependency Graph*)** | Bedakan sub-tugas yang harus **berurutan** (B butuh output A) dari sub-tugas yang bisa dikerjakan **paralel** (C dan D independen). | Tim menunggu satu orang selesai padahal 3 pekerjaan lain sebenarnya bisa jalan bersamaan. |
| **3. Granularitas Tepat (*Right-Sized Units*)** | Berhenti memecah ketika satu unit sudah bisa dikerjakan, diestimasi, dan diverifikasi hasilnya tanpa ambiguitas. | **Under-decomposed:** tugas *"Buat sistem pembayaran"* (terlalu kabur). **Over-decomposed:** memecah 1 fungsi sederhana menjadi 15 file kecil sehingga alur justru makin sulit dibaca. |

```mermaid
flowchart TD
    Root["Masalah Besar: Bangun Fitur Checkout E-Commerce"]
    Root --> A["1. Validasi Keranjang & Stok"]
    Root --> B["2. Kalkulasi Harga, Diskon & Pajak"]
    Root --> C["3. Pengiriman & Ongkir"]
    Root --> D["4. Pembayaran (Payment Gateway)"]
    Root --> E["5. Pencatatan Order & Notifikasi"]

    A --> B
    B --> D
    C --> D
    D --> E
```

Perhatikan diagram di atas: **Kalkulasi Harga (B)** dan **Ongkir (C)** dapat dirancang dan dikerjakan secara paralel begitu **Keranjang (A)** valid, lalu keduanya bertemu di **Pembayaran (D)**.

---

## 2. Bagaimana Cara Menerapkannya? (Langkah Praktis)

1. **Tulis Batas Akhir Masalah (*Boundary*):** Apa yang masuk cakupan dan apa yang secara sadar dikeluarkan (*out of scope*).
2. **Pilih Sumbu Pemecahan (*Axis of Decomposition*):**
   - *Berdasarkan Tahapan Waktu / Alur:* Input → Proses → Output (cocok untuk operasional & pipeline data).
   - *Berdasarkan Domain / Tanggung Jawab:* Stok, Harga, Pembayaran, Pengiriman (cocok untuk arsitektur software & pembagian tim).
   - *Berdasarkan Lapisan Risiko / Komponen:* Jaringan, Aplikasi, Database (cocok untuk debugging & audit).
3. **Uji Setiap Sub-Masalah dengan Pertanyaan:** *"Apakah sub-masalah ini punya input jelas, output jelas, dan bisa diuji sendirian?"* Jika belum, pecah satu level lagi.
4. **Petakan Dependensi & Jalur Kritis:** Tandai bagian mana yang menghambat bagian lain (*blocker*) agar dikerjakan paling dulu.

---

## 3. Contoh & Use Case di Luar Software Development (Umum)

### Use Case 1: Dapur Restoran Sibuk (*Mise en Place* & Pembagian Stasiun)
- **Masalah:** Saat jam makan siang, 60 pesanan datang dalam 30 menit. Jika satu koki memasak tiap pesanan dari mengupas bawang sampai menyajikan piring, antrean langsung lumpuh.
- **Cara penerapan Dekomposisi:**
  - *Pecah berdasarkan waktu:* Persiapan bahan (*prep*: potong sayur, marinasi daging, buat saus dasar) dipisah ke pagi hari sebelum restoran buka.
  - *Pecah berdasarkan stasiun:* Stasiun pembakaran (*grill*), stasiun tumis (*sauté*), stasiun minuman, dan *expediter* (pengecek kualitas akhir sebelum diantar).
- **Dampak:** Waktu saji turun dari 35 menit menjadi 8–12 menit; koki baru cukup menguasai 1 stasiun dulu tanpa harus menghafal seluruh menu sekaligus.

### Use Case 2: Renovasi Rumah Tanpa Pembengkakan Biaya
- **Masalah:** *"Saya mau renovasi rumah dengan budget Rp150 juta."* Tanpa dekomposisi, pemilik rumah membeli keramik dan cat dulu sebelum atap bocor diperbaiki—akibatnya cat rusak dan dana habis di tengah jalan.
- **Cara penerapan Dekomposisi:**
  - Pecah berdasarkan **lapisan struktural & urutan dependensi**: (1) Struktur & atap anti-bocor → (2) Jalur pipa air & kabel listrik tertanam → (3) Plester & aci dinding → (4) Lantai & plafon → (5) Pengecatan & furnitur.
  - Alokasikan budget dan cadangan 15% per blok pekerjaan.
- **Dampak:** Tidak ada bongkar-ulang akibat pipa lupa ditanam; pembengkakan biaya di satu blok langsung terdeteksi sejak minggu pertama, bukan saat uang sudah habis.

### Use Case 3: Menyelenggarakan Konferensi 500 Peserta
- **Masalah:** Acara besar memiliki ratusan detail yang mudah terlewat (pembicara, tiket, katering, audio-visual, registrasi).
- **Cara penerapan Dekomposisi:**
  - Pecah menjadi 5 divisi MECE dengan kontrak serah-terima (*handoff*) yang jelas: **Konten/Pembicara**, **Registrasi & Tiket**, **Venue & AV**, **Konsumsi & Logistik**, **Komunikasi & Sponsor**.
  - Definisikan kontrak antar-divisi: Divisi Registrasi wajib menyerahkan angka final peserta H-5 ke Divisi Konsumsi.
- **Dampak:** Ketua panitia tidak menjadi *single point of failure*; 50 panitia bisa bergerak paralel tanpa saling tunggu.

### Use Case 4: Mempelajari Keterampilan Kompleks (Misal: Bahasa Asing atau Instrumen Musik)
- **Masalah:** *"Saya ingin fasih bahasa Inggris dalam 6 bulan"* terlalu abstrak sehingga sering berhenti di minggu ke-2.
- **Cara penerapan Dekomposisi:**
  - Pecah menjadi 4 sub-keterampilan terukur: **Listening** (20 menit podcast harian), **Vocabulary** (15 kata kontekstual/hari), **Speaking** (10 menit *shadowing* + 2x/minggu percakapan), **Writing** (1 paragraf jurnal/hari).
- **Dampak:** Kemajuan menjadi terukur per komponen; jika *listening* sudah lancar tetapi *speaking* tertinggal, porsi latihan bisa digeser secara presisi.

### Use Case 5: Riset Bisnis & Penurunan Penjualan Retail
- **Masalah:** *"Penjualan toko bulan ini turun 25%."*
- **Cara penerapan Dekomposisi (Pohon Metrik / *KPI Tree*):**
  - $\text{Pendapatan} = \text{Jumlah Pengunjung} \times \text{Tingkat Konversi} \times \text{Rata-rata Nilai Transaksi}$
  - Pecah lagi tiap cabang: apakah pengunjung turun karena lokasi/iklan? Apakah konversi turun karena stok barang populer habis? Apakah nilai transaksi turun karena tidak ada paket bundling?
- **Dampak:** Pemilik bisnis berhenti menebak. Jika ternyata pengunjung tetap tetapi konversi turun karena 3 produk terlaris kosong di gudang, solusi langsung tepat sasaran tanpa buang anggaran iklan.

---

## 4. Contoh & Use Case di Software Development

### Use Case A: Memecah Fungsi Monolitik (*God Function*) Menjadi Modul yang Dapat Diuji

**Masalah:** Satu fungsi `handleCheckout` sepanjang 400 baris mencampur validasi HTTP, cek stok database, hitung diskon promo, panggilan HTTP ke payment gateway, simpan transaksi, dan kirim email. Saat aturan diskon berubah, ada risiko merusak integrasi payment gateway, dan tidak mungkin membuat unit test cepat.

**Cara penerapan Dekomposisi:**
Pisahkan berdasarkan **alasan perubahan** dan **batas I/O vs logika murni**:
1. `validateCartInput` — validasi format dan batas jumlah barang (murni).
2. `calculateOrderPricing` — hitung subtotal, diskon, pajak dalam satuan integer/sen (murni, 0 dependensi DB/HTTP).
3. `reserveInventory` — kunci stok secara atomik di database (I/O DB).
4. `chargePayment` — panggil payment gateway dengan *idempotency key* (I/O eksternal).
5. `emitOrderConfirmed` — kirim event notifikasi secara asinkron (I/O queue).

```ts
// Setiap sub-masalah punya input, output, dan tanggung jawab tunggal
interface CartItem {
  sku: string
  unitPriceCents: number
  quantity: number
}

interface PricingBreakdown {
  subtotalCents: number
  discountCents: number
  taxCents: number
  totalCents: number
}

// 1. Sub-masalah murni: mudah diuji dalam < 1 ms tanpa DB atau mock HTTP
function calculateOrderPricing(
  items: CartItem[],
  discountRatePercent: number,
  taxRatePercent: number,
): PricingBreakdown {
  const subtotalCents = items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0)
  const discountCents = Math.floor((subtotalCents * discountRatePercent) / 100)
  const taxableCents = subtotalCents - discountCents
  const taxCents = Math.floor((taxableCents * taxRatePercent) / 100)

  return {
    subtotalCents,
    discountCents,
    taxCents,
    totalCents: taxableCents + taxCents,
  }
}

// 2. Orkestrator: hanya merangkai urutan dependensi antar sub-masalah
async function executeCheckout(deps: CheckoutDeps, cmd: CheckoutCommand): Promise<OrderReceipt> {
  deps.validateInput(cmd)
  const pricing = calculateOrderPricing(cmd.items, cmd.discountPercent, cmd.taxPercent)
  const reservationId = await deps.inventory.reserve(cmd.items)

  try {
    const payment = await deps.payment.charge({
      idempotencyKey: cmd.requestId,
      amountCents: pricing.totalCents,
    })
    const order = await deps.orders.save({ cmd, pricing, reservationId, paymentId: payment.id })
    await deps.events.publishOrderConfirmed(order.id)
    return order
  } catch (err) {
    // Dekomposisi memudahkan kompensasi gagal secara terarah
    await deps.inventory.release(reservationId)
    throw err
  }
}
```

### Use Case B: Debugging Insiden Produksi dengan *Binary-Search Decomposition*
- **Masalah:** User melapor *"Halaman profil gagal dimuat."*
- **Tanpa dekomposisi:** Developer mengacak-acak kode frontend, lalu mengecek CSS, lalu restart server tanpa bukti.
- **Dengan dekomposisi jalur request:**
  `Browser -> CDN/DNS -> Load Balancer -> API Server -> Auth Middleware -> Query Database`
  - Cek di titik tengah (**API Server logs**): apakah request sampai ke API?
    - Jika **tidak sampai**: eliminasi 100% kode backend & database; fokus pada Browser/DNS/Load Balancer.
    - Jika **sampai dan status 500**: eliminasi frontend & jaringan; fokus pada Auth/Aplikasi/Database.
- **Dampak:** Ruang pencarian menyusut **50% di setiap langkah** ($O(\log n)$ pengecekan, bukan menebak acak). Waktu pemulihan (*MTTR*) turun dari hitungan jam menjadi menit.

### Use Case C: Perencanaan Sprint & Estimasi Proyek
- **Masalah:** Tiket *"Implementasi Sistem Role & Permission"* sering meleset 3x dari estimasi karena terlalu besar.
- **Dengan dekomposisi vertikal:** Pecah menjadi 4 tiket kecil yang masing-masing bisa di-merge dan diuji terpisah:
  1. Skema DB tabel `roles`, `permissions`, `user_roles` + migrasi.
  2. Middleware pengecekan permission + unit test.
  3. API CRUD manajemen role + integration test.
  4. UI pengaturan role di dashboard admin.
- **Dampak:** Code review jadi kecil (100–250 baris per PR), konflik Git berkurang drastis, dan progres proyek transparan setiap hari.

---

## 5. Perbandingan Dampak (Sebelum vs Sesudah)

| Dimensi | Tanpa Dekomposisi | Dengan Dekomposisi Terstruktur |
| :--- | :--- | :--- |
| **Beban Kognitif** | Tinggi; seluruh detail bercampur di kepala sekaligus | Rendah; fokus 100% pada satu sub-masalah kecil pada satu waktu |
| **Kolaborasi & Paralelisme** | Serial; semua orang saling tunggu atau saling tabrak | Paralel; sub-masalah independen dikerjakan bersamaan |
| **Akurasi Estimasi** | Meleset jauh karena kompleksitas tersembunyi | Akurat karena tiap unit kecil mudah diukur |
| **Isolasi Kegagalan** | Satu error meruntuhkan atau membingungkan seluruh sistem | Kegagalan terlokalisasi di satu komponen spesifik dan mudah diperbaiki |
| **Kemudahan Pengujian** | Harus menjalankan seluruh sistem untuk menguji 1 aturan | Tiap komponen dapat diuji secara terisolasi dalam milidetik |

---

## 6. Apa yang Akan Didapatkan Jika Menguasai Dekomposisi Secara Mendalam?

1. **Anti-prokrastinasi & anti-kewalahan:** Masalah raksasa tidak lagi terasa menakutkan karena Anda selalu bisa memotongnya menjadi langkah 15–30 menit yang konkret.
2. **Kemampuan merancang arsitektur bersih (*Clean Boundaries*):** Dalam software engineering, kualitas arsitektur (modularitas, *Single Responsibility*, batas *microservice*) pada dasarnya adalah cerminan kualitas dekomposisi Anda.
3. **Delegasi yang efektif:** Baik sebagai *tech lead*, manajer, maupun anggota tim, Anda mampu membagi kerja tanpa *micromanagement* karena batas input-output tiap bagian sudah jelas.
4. **Kecepatan *troubleshooting* jauh di atas rata-rata:** Anda terbiasa memotong ruang masalah menjadi dua secara sistematis alih-alih menebak secara emosional.

---

## 7. Cek Pemahaman

1. Apa perbedaan antara **dekomposisi yang baik** dan **over-decomposition**? Berikan satu contoh di kode atau kehidupan nyata.
2. Bagaimana prinsip **MECE** mencegah pekerjaan ganda (*duplicated effort*) sekaligus mencegah celah yang terlewat (*blind spots*)?
3. Coba pecah masalah *"Membangun sistem absensi karyawan berbasis lokasi GPS"* menjadi 4–5 sub-masalah dan tentukan mana yang bisa dikerjakan paralel.
