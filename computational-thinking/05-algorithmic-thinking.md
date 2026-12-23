---
type: Learning Lesson
title: 05 — Algorithmic Thinking (Berpikir Algoritmik)
description: Algorithmic Thinking adalah kemampuan menyusun serangkaian instruksi yang eksplisit, terurut, deterministik, dan dapat diulang untuk mengubah input menjadi output yang diinginkan—lengkap dengan penanganan kondisi cabang,
tags:
  - computational-thinking
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 05 — Algorithmic Thinking (Berpikir Algoritmik)

**Algorithmic Thinking** adalah kemampuan menyusun **serangkaian instruksi yang eksplisit, terurut, deterministik, dan dapat diulang** untuk mengubah input menjadi output yang diinginkan—lengkap dengan penanganan kondisi cabang, pengulangan, kondisi berhenti (*termination*), serta skenario pengecualian (*edge cases*).

Banyak kesalahan di pekerjaan maupun perangkat lunak terjadi bukan karena niat yang buruk, melainkan karena **instruksi yang ambigu** (*"proses kalau datanya bagus, kalau bermasalah kabari saja"*). Berpikir algoritmik menghapus ruang tebak-tebakan tersebut.

---

## 1. Teori & Cara Kerja

Setiap algoritma—baik berupa SOP rumah sakit, panduan operasional gudang, maupun fungsi kode—dibangun dari lima elemen dasar:

| Elemen | Fungsi | Risiko Jika Diabaikan |
| :--- | :--- | :--- |
| **1. Sequence (Urutan)** | Langkah dijalankan dalam urutan pasti (`A -> B -> C`). | Mengirim notifikasi "Pembayaran Berhasil" sebelum transaksi benar-benar tersimpan di DB. |
| **2. Selection (Percabangan)** | Keputusan eksplisit berbasis kondisi (`IF ... ELSE IF ... ELSE`). | Kasus di antara batas (misal: tepat sama dengan `0` atau tepat di ambang batas) tidak tertangani. |
| **3. Iteration (Pengulangan)** | Menjalankan langkah berulang sampai kondisi selesai tercapai (`FOR / WHILE`). | Melakukan pekerjaan manual satu per satu atau terjebak *infinite loop* tanpa batas retry. |
| **4. Termination & Invariant** | Jaminan bahwa prosedur **pasti berhenti** dan aturan inti tetap terjaga di setiap langkah. | Proses *hang* selamanya atau saldo rekening bisa menjadi negatif di tengah proses. |
| **5. Edge Cases & Failure Paths** | Penanganan eksplisit saat input kosong, duplikat, ekstrem, atau langkah gagal di tengah jalan. | Sistem berjalan lancar pada kasus normal (*happy path*) tetapi rusak parah saat kondisi nyata menyimpang sedikit. |

```mermaid
flowchart TD
    Start(["Terima Permintaan Refund"]) --> Check1{"Status order = PAID?"}
    Check1 -- Tidak --> Reject1["Tolak: Order belum dibayar"]
    Check1 -- Ya --> Check2{"Sudah lewat 14 hari?"}
    Check2 -- Ya --> Reject2["Tolak: Melewati batas waktu"]
    Check2 -- Tidak --> Check3{"Nominal > Rp5 juta?"}
    Check3 -- Ya --> Manual["Antrekan ke Approval Finance (SLA 24 jam)"]
    Check3 -- Tidak --> Auto["Proses Refund Otomatis (Idempotent)"]
    Auto --> Check4{"Gateway sukses?"}
    Check4 -- Ya --> Done["Ubah status REFUNDED + Kirim Bukti"]
    Check4 -- Tidak --> Retry["Jadwalkan Retry dengan Backoff (Maks 3x)"]
```

---

## 2. Bagaimana Cara Menerapkannya? (Langkah Praktis)

1. **Tulis *Happy Path* Dulu Secara Berurutan:** Pastikan alur normal dari input ke output masuk akal dan tanpa lompatan logika.
2. **Audit Setiap Kata Ambigu:** Ganti kata seperti *"segera"*, *"wajar"*, *"jika cukup"* menjadi ambang terukur (*"dalam 5 menit"*, *"nominal $\le$ Rp5.000.000"*, *"stok $\ge$ jumlah pesanan"*).
3. **Daftar Semua *Edge Cases* Secara Sistematis:**
   - Input kosong / nol / negatif / format rusak.
   - Permintaan ganda (*duplicate submission* / klik 2 kali).
   - Kegagalan pihak eksternal (*timeout*, mati listrik, bahan habis di tengah jalan).
   - Batas atas (*boundary values*: tepat di batas minimum dan maksimum).
4. **Pastikan Setiap Cabang Punya Akhir yang Jelas:** Tidak boleh ada kondisi yang menggantung tanpa status akhir (*dead end*).

---

## 3. Contoh & Use Case di Luar Software Development (Umum)

### Use Case 1: Checklist Pra-Terbang & Prosedur Darurat Pilot Pesawat
- **Masalah:** Di kokpit pesawat saat mesin bermasalah di ketinggian 30.000 kaki, stres tinggi membuat ingatan manusia sangat tidak andal.
- **Cara penerapan Algorithmic Thinking:**
  - Seluruh prosedur ditulis sebagai **algoritma bercabang deterministik** (*Quick Reference Handbook*): verifikasi indikator A → jika menyala dan suhu $> X$, matikan sakelar B → tunggu 10 detik → jika indikator tetap menyala, jalankan prosedur pendaratan darurat.
- **Dampak:** Industri penerbangan menjadi moda transportasi paling aman di dunia bukan karena pilot tidak pernah stres, melainkan karena prosedur algoritmik menghilangkan improvisasi berbahaya saat krisis.

### Use Case 2: Protokol Triase IGD (START Triage) saat Bencana Massal
- **Masalah:** Saat terjadi kecelakaan massal dengan 80 korban dan hanya 5 tenaga medis, menolong korban pertama yang ditemui bisa membuat korban kritis lain meninggal.
- **Cara penerapan Algorithmic Thinking:**
  - Terapkan pohon keputusan deterministik < 30 detik per korban:
    1. Bisa berjalan? → **Hijau (Minor)**.
    2. Tidak bernapas setelah buka jalan napas? → **Hitam (Expectant)**.
    3. Napas $> 30$/menit atau nadi radial tidak teraba atau tidak merespons perintah sederhana? → **Merah (Immediate)**.
    4. Selain itu → **Kuning (Delayed)**.
- **Dampak:** Alokasi sumber daya medis terbatas menjadi objektif, cepat, dan memaksimalkan jumlah nyawa yang terselamatkan.

### Use Case 3: Otomatisasi Alokasi Keuangan Pribadi (*Rule-Based Cashflow*)
- **Masalah:** Banyak orang gagal menabung karena mengandalkan "sisa uang di akhir bulan" (keputusan emosional harian).
- **Cara penerapan Algorithmic Thinking:**
  - Ubah menjadi algoritma bulanan otomatis tepat saat gaji masuk (tanggal 1):
    1. Cek apakah Dana Darurat $< 6 \times$ pengeluaran bulanan? Jika ya, transfer 20% ke rekening dana darurat; jika sudah penuh, alihkan 20% ke instrumen investasi.
    2. Sisihkan 100% tagihan tetap ke rekening khusus tagihan.
    3. Sisa masuk rekening operasional harian.
- **Dampak:** Konsistensi keuangan tidak lagi bergantung pada *willpower* harian; tujuan finansial tercapai secara deterministik.

### Use Case 4: Alur Eskalasi *Customer Support*
- **Masalah:** Keluhan pelanggan sering terkatung-katung 5 hari karena agen tidak tahu kapan harus menyelesaikan sendiri dan kapan harus eskalasi.
- **Cara penerapan Algorithmic Thinking:**
  - Definisikan matriks keputusan: Tier 1 menangani masalah standar dengan batas waktu 15 menit; jika melibatkan selisih dana $> \text{Rp}500.000$ atau bug sistem, otomatis buat tiket ke Tier 2 dengan informasi wajib (ID transaksi, waktu kejadian, tangkapan layar) dan SLA respons 2 jam.
- **Dampak:** Waktu penyelesaian keluhan (*resolution time*) turun tajam dan pelanggan tidak perlu mengulang cerita berkali-kali.

### Use Case 5: Penjadwalan Produksi Pabrik / Percetakan (*Priority Queue Scheduling*)
- **Masalah:** Pesanan pelanggan sering terlambat karena operator mengerjakan pesanan sesuai urutan siapa yang paling keras menagih.
- **Cara penerapan Algorithmic Thinking:**
  - Terapkan aturan penjadwalan objektif **Earliest Due Date (EDD)** dengan pengecualian eksplisit untuk pesanan *express* (maksimal 20% kapasitas mesin per hari agar pesanan reguler tidak mati kelaparan / *starvation*).
- **Dampak:** Tingkat keterlambatan pengiriman turun drastis dan konflik antara tim sales vs produksi menghilang karena aturan prioritas transparan.

---

## 4. Contoh & Use Case di Software Development

### Use Case A: Mengubah Aturan Bisnis Ambigu Menjadi *State Machine* Deterministik

**Masalah:** Status pesanan di database hanya berupa string bebas (`"pending"`, `"paid"`, `"shipped"`, `"cancelled"`, `"refunded"`). Akibatnya, pernah terjadi bug di mana webhook keterlambatan pembayaran mengubah pesanan yang sudah `CANCELLED` kembali menjadi `PAID`, lalu barang dikirim gratis!

**Cara penerapan Algorithmic Thinking:**
Definisikan **tabel transisi status eksplisit** sehingga transisi ilegal ditolak secara deterministik sebelum menyentuh database.

```ts
type OrderStatus = 'PENDING' | 'PAID' | 'SHIPPED' | 'CANCELLED' | 'REFUNDED'

// Tabel transisi deterministik: satu-satunya jalur perubahan status yang sah
const ALLOWED_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ['PAID', 'CANCELLED'],
  PAID: ['SHIPPED', 'REFUNDED'],
  SHIPPED: ['REFUNDED'],
  CANCELLED: [], // Terminal state: tidak boleh mundur atau berubah lagi
  REFUNDED: [],  // Terminal state
}

function transitionOrderStatus(current: OrderStatus, next: OrderStatus): OrderStatus {
  if (current === next) {
    // Idempotent: event duplikat yang tiba dua kali aman diabaikan
    return current
  }

  const allowed = ALLOWED_TRANSITIONS[current]
  if (!allowed.includes(next)) {
    throw new Error(`Transisi status ilegal: ${current} -> ${next}`)
  }

  return next
}
```

### Use Case B: Menangani *Edge Cases* pada Pembagian Uang (Cicilan / Split Bill)

**Masalah:** Membagi tagihan Rp100.000 untuk 3 orang dengan `100000 / 3 = 33333.333...` lalu membulatkan tiap orang ke `33333` menghasilkan total `99999`—hilang Rp1 yang merusak rekonsiliasi pembukuan!

**Cara penerapan Algorithmic Thinking:**
Susun algoritma integer deterministik yang menjamin **invarian**: $\sum \text{bagian} = \text{total awal}$ selalu benar untuk semua bilangan.

```ts
function splitAmountExactly(totalCents: number, parts: number): number[] {
  if (!Number.isInteger(totalCents) || totalCents < 0) {
    throw new Error('totalCents harus bilangan bulat >= 0')
  }
  if (!Number.isInteger(parts) || parts <= 0) {
    throw new Error('parts harus bilangan bulat > 0')
  }

  const base = Math.floor(totalCents / parts)
  const remainder = totalCents % parts

  // Distribusikan sisa 1 unit ke 'remainder' bagian pertama secara deterministik
  return Array.from({ length: parts }, (_, idx) => (idx < remainder ? base + 1 : base))
}

// splitAmountExactly(100000, 3) -> [33334, 33333, 33333] (Total tepat 100000!)
```

### Use Case C: Menjamin *Termination* pada Pencarian & Integrasi API
- Setiap loop `while` yang mengambil halaman API (*pagination*) wajib memiliki **batas iterasi pengaman** (`maxPages`) atau pengecekan cursor tidak berubah, agar bug API pihak ketiga yang mengembalikan `nextCursor` yang sama tidak membuat worker Anda terjebak *infinite loop* dan menghabiskan CPU 100%.

---

## 5. Perbandingan Dampak (Sebelum vs Sesudah)

| Dimensi | Prosedur Improvisasi / Ambigu | Prosedur Algoritmik Deterministik |
| :--- | :--- | :--- |
| **Konsistensi Hasil** | Berbeda-beda tergantung siapa yang mengerjakan dan suasana hati | Input sama selalu menghasilkan output sama, siapa pun pelaksananya |
| **Ketahanan terhadap *Edge Cases*** | Runtuh saat terjadi input aneh, duplikat, atau gangguan jaringan | Jalur gagal dan batas aman sudah dirancang sejak awal |
| **Kemudahan Otomatisasi** | Sulit diotomatisasi karena banyak aturan tersirat di kepala orang | Langsung siap diterjemahkan menjadi kode, *workflow*, atau SOP standar |
| **Kecepatan *Onboarding*** | Orang baru harus menebak aturan tidak tertulis berbulan-bulan | Orang baru bisa mengeksekusi dengan aman sejak minggu pertama |

---

## 6. Apa yang Akan Didapatkan Jika Menguasai Algorithmic Thinking Secara Mendalam?

1. **Kualitas eksekusi yang presisi (*Zero Ambiguity*):** Anda terbiasa mendeteksi celah logika (*"bagaimana kalau nilainya 0? bagaimana kalau diklik 2 kali? bagaimana kalau gagal di langkah ke-3?"*) sebelum hal itu terjadi di dunia nyata.
2. **Skalabilitas pribadi & organisasi:** Pekerjaan yang tadinya hanya bisa dilakukan oleh Anda sendiri berubah menjadi sistem/prosedur yang bisa didelegasikan ke tim atau diotomatisasi oleh komputer.
3. **Kode yang bebas bug konyol (*Off-by-one*, *Race Condition*, *Invalid State*):** Anda membangun *invariant* di dalam kode sehingga kondisi mustahil tidak bisa terjadi.
4. **Berpikir jernih di bawah tekanan:** Ketika krisis terjadi, Anda tidak panik mencari inspirasi—Anda menjalankan prosedur terverifikasi langkah demi langkah.

---

## 7. Cek Pemahaman

1. Mengapa menangani `current === next` secara *idempotent* penting pada fungsi `transitionOrderStatus` di atas?
2. Pilih satu rutinitas berulang di pekerjaan atau hidup Anda, lalu tuliskan algoritmanya secara eksplisit lengkap dengan minimal 2 **edge cases**.
3. Apa bahayanya sebuah prosedur atau loop yang tidak memiliki kondisi **termination** yang jelas?
