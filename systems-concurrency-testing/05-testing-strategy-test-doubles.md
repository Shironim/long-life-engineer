---
type: Learning Lesson
title: 05 — Testing Strategy & Test Doubles
description: Tes yang baik bukan tentang mengejar 100% code coverage dengan mengetes detail implementasi internal—melainkan memberi kepercayaan tinggi bahwa perilaku sistem benar dan aman saat di-refactor.
tags:
  - systems-concurrency-testing
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 05 — Testing Strategy & Test Doubles

Tes yang baik bukan tentang mengejar 100% *code coverage* dengan mengetes detail implementasi internal—melainkan memberi **kepercayaan tinggi bahwa perilaku sistem benar** dan **aman saat di-refactor**.

---

## 1. Teori & Cara Kerja

### A. Lapisan Pengujian (*Test Pyramid / Trophy*)

| Lapisan | Apa yang Diuji | Kecepatan & Biaya | Kelemahan jika Berlebihan |
| :--- | :--- | :--- | :--- |
| **Unit Test** | Logika bisnis murni, validasi, algoritma, state transition | Sangat cepat (`ms`), terisolasi | Tidak mendeteksi bug integrasi SQL/HTTP/serialization |
| **Integration Test** | Interaksi nyata kode dengan DB (Postgres/Redis via Docker) atau HTTP handler | Sedang (`100ms–detik`) | Lebih lambat; butuh manajemen state DB yang bersih |
| **Contract Test** | Kesesuaian skema request/response antara *producer* dan *consumer* API/Event | Cepat | Tidak menguji logika bisnis internal |
| **E2E Test** | Alur lengkap user dari UI/API hingga database & side effect | Lambat, rentan *flaky* | Mahal dipelihara jika dipakai untuk semua edge case kecil |

### B. Lima Jenis *Test Doubles* (Jangan Asal Sebut "Mock")
1. **Dummy:** Objek kosong sekadar memenuhi parameter tanda tangan fungsi.
2. **Stub:** Mengembalikan jawaban tetap (*hardcoded*) untuk skenario tertentu (mis. `clock.Now()` mengembalikan `2026-12-17`).
3. **Spy:** Membungkus atau mencatat berapa kali dan dengan argumen apa sebuah fungsi dipanggil.
4. **Mock:** Objek dengan ekspektasi pemanggilan ketat (*"harus dipanggil tepat 1 kali dengan X"*). **Bahaya *over-mocking*:** jika setiap helper internal di-mock, test tetap hijau meskipun kode aslinya rusak di produksi, dan refactor kecil langsung mematahkan puluhan test.
5. **Fake:** Implementasi ringan yang benar-benar bekerja (mis. `InMemoryOrderRepository` dengan `Map` untuk unit test cepat, sementara kontraknya tetap sama dengan `PostgresOrderRepository`).

---

## 2. Contoh Sederhana: Memilih *Fake* vs *Mock* untuk Menguji Logika Bisnis

```ts
interface PaymentGateway {
  charge(orderId: string, amount: number): Promise<{ txId: string }>
}

// Fake: implementasi ringan namun mempertahankan perilaku nyata (mis. menolak <= 0 & idempoten)
class FakePaymentGateway implements PaymentGateway {
  public charged = new Map<string, string>()

  async charge(orderId: string, amount: number): Promise<{ txId: string }> {
    if (amount <= 0) throw new Error('Invalid amount')
    const existing = this.charged.get(orderId)
    if (existing) return { txId: existing }

    const txId = `tx_${orderId}`
    this.charged.set(orderId, txId)
    return { txId }
  }
}
```

Dengan **Fake** di atas, test menguji perilaku nyata (idempotensi & validasi) tanpa terikat pada detail pemanggilan internal yang rapuh seperti `expect(mock.charge).toHaveBeenCalledTimes(1)`.

---

## 3. Studi Kasus Nyata: *Bug Query SQL Lolos Karena DB Di-Mock*

Tim mem-mock `OrderRepository.findPending()` pada seluruh test sehingga test suite selesai dalam `0.5 detik` dan selalu hijau. Saat rilis, query SQL aslinya mengalami error sintaks `GROUP BY` dan *N+1* di PostgreSQL. **Perbaikan:** Pertahankan **Unit Test** (dengan *Fake*) untuk aturan bisnis kompleks, dan tambahkan **Integration Test** ringan menggunakan database nyata (mis. *Testcontainers*) untuk memverifikasi query SQL, migrasi, dan transaksi.

---

## 4. Cek Pemahaman

1. Apa bahaya **over-mocking** ketika kita mem-mock hampir semua dependensi internal dalam sebuah unit test?
2. Kapan **Fake** lebih baik daripada **Mock**?
3. Mengapa *Integration Test* terhadap database nyata tetap wajib meskipun *Unit Test* sudah mencapai 95% coverage?
