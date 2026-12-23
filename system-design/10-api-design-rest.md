---
type: Learning Lesson
title: 10 — Desain API (RESTful, Versioning & HTTP Status Codes)
description: API (Application Programming Interface) adalah kontrak komunikasi formal antara client (frontend web, aplikasi mobile, atau layanan lain) dan backend. Desain API yang konsisten, stateless, dan akurat memakai semantik HTT
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 10 — Desain API (RESTful, Versioning & HTTP Status Codes)

**API (*Application Programming Interface*)** adalah kontrak komunikasi formal antara *client* (frontend web, aplikasi mobile, atau layanan lain) dan *backend*. Desain API yang konsisten, *stateless*, dan akurat memakai semantik HTTP membuat integrasi lebih mudah diprediksi, aman terhadap perubahan versi, dan cepat di-debug saat terjadi kegagalan.

---

## 1. Teori & Cara Kerja

### A. Konsep API Endpoint & Prinsip RESTful API

Setiap **API Endpoint** adalah alamat URL + metode HTTP yang menjadi titik masuk ke suatu kapabilitas layanan (misalnya `GET /v1/tasks`). Pendekatan arsitektur yang paling banyak dipakai di web adalah **REST (*Representational State Transfer*)** dengan prinsip inti:
1. **Stateless:** Setiap request harus membawa seluruh informasi yang dibutuhkan server untuk memahaminya (seperti token `Authorization`, parameter filter, dan body)—server tidak mengandalkan memori sesi lokal dari request sebelumnya.
2. **Pemodelan Berbasis Resource (Kata Benda, Bukan Kata Kerja):** Endpoint merepresentasikan *entitas/resource* (kata benda jamak), sedangkan **aksi** dinyatakan oleh **HTTP Method**.
   - ✅ Baik: `GET /v1/orders`, `POST /v1/orders`, `GET /v1/orders/42`, `DELETE /v1/orders/42`
   - ❌ Buruk: `GET /v1/getAllOrders`, `POST /v1/createOrder`, `POST /v1/deleteOrderById`

| HTTP Method | Peran pada Resource | Safe (Tidak Mengubah State)? | Idempotent (Diulang N kali = Efek Sama)? | Contoh Endpoint |
| :--- | :--- | :--- | :--- | :--- |
| **`GET`** | Membaca daftar atau 1 item | Ya | Ya | `GET /v1/tasks?status=OPEN` |
| **`POST`** | Membuat resource baru atau memicu aksi non-idempoten | Tidak | Tidak (kecuali pakai *Idempotency-Key*) | `POST /v1/tasks` |
| **`PUT`** | Mengganti seluruh representasi resource (replace penuh) | Tidak | Ya | `PUT /v1/tasks/12` |
| **`PATCH`** | Memperbarui sebagian field resource (*partial update*) | Tidak | Bergantung implementasi (umumnya ya jika set nilai) | `PATCH /v1/tasks/12` |
| **`DELETE`** | Menghapus resource | Tidak | Ya | `DELETE /v1/tasks/12` |

### B. Standar Desain API yang Baik & API Versioning

1. **Penamaan Konsisten & Terprediksi:** Gunakan *plural nouns* + *kebab-case* atau *snake_case* konsisten di path (`/v1/order-items`), gunakan query parameter untuk filter, sort, dan pagination (`GET /v1/tasks?assignee_id=usr_9&limit=20&cursor=abc`).
2. **API Versioning:** Kontrak API pasti berevolusi. Ketika ada *breaking change* (menghapus field, mengubah tipe data, mengubah aturan wajib), client lama (terutama aplikasi mobile yang lambat update) tidak boleh langsung rusak.

| Strategi Versioning | Contoh | Kelebihan | Kekurangan |
| :--- | :--- | :--- | :--- |
| **URI Path Versioning** (Paling Umum) | `/v1/orders`, `/v2/orders` | Sangat eksplisit di browser, log, dan routing proxy/CDN | URL berubah antar versi; butuh duplikasi route bila banyak versi |
| **Header / Media Type Versioning** | `Accept: application/vnd.toko.v2+json` | URL resource tetap bersih (`/orders`) | Lebih sulit diuji lewat URL browser dan perlu hati-hati konfigurasi cache `Vary` |

### C. HTTP Status Codes Esensial

Mengembalikan `200 OK` untuk error (`{ "success": false, "error": "Not found" }`) adalah anti-pattern karena merusak cache HTTP, *load balancer*, *monitoring*, dan client SDK. Gunakan status code sesuai maknanya:

| Status Code | Kategori & Makna Tepat | Skenario Penggunaan Nyata | Jangan Tertukar Dengan |
| :--- | :--- | :--- | :--- |
| **`200 OK`** | Sukses standar | `GET` berhasil, atau `PATCH`/`PUT`/`DELETE` yang mengembalikan data | `201` saat membuat resource baru |
| **`201 Created`** | Resource baru berhasil dibuat | `POST /v1/tasks` sukses membuat tugas baru (sertakan header `Location`) | `200 OK` biasa |
| **`400 Bad Request`** | Input client malformed atau melanggar aturan validasi | JSON rusak, field wajib kosong, `limit=-5`, format UUID salah | `401` atau `500` |
| **`401 Unauthorized`** | **Belum terautentikasi** (identitas belum jelas atau token tidak valid) | Header `Authorization` tidak ada, token JWT kedaluwarsa | **`403 Forbidden`** (identitas valid, tetapi tidak punya izin akses resource itu) |
| **`404 Not Found`** | Endpoint salah atau resource dengan ID tersebut tidak ada | `GET /v1/tasks/9999` tidak ditemukan di DB (atau disembunyikan demi privasi) | `400` atau list kosong `[]` pada pencarian koleksi (`GET /tasks?q=...` kosong tetap `200 []`) |
| **`409 Conflict`** | Request valid secara format, tapi bentrok dengan state saat ini | Email sudah terdaftar, atau stok habis saat checkout | `400 Bad Request` |
| **`500 Internal Server Error`** | Bug tak terduga atau panic/unhandled exception di server | Null pointer, DB query syntax error, gagal koneksi tak tertangani | `400` (kesalahan client) |
| **`502` / `503` / `504`** | Masalah infrastruktur/upstream | `502`: respons invalid/upstream mati; `503`: server overload/maintenance; `504`: upstream timeout | `500` dari bug kode aplikasi sendiri |

### D. Trade-offs & Pitfalls

- **Memakai `GET` untuk operasi yang mengubah data** (misal `GET /v1/tasks/12/delete`): Berbahaya karena browser *prefetcher*, crawler, atau retry proxy bisa memicu penghapusan tanpa sengaja.
- **Membocorkan detail internal pada `500`:** Mengirim *stack trace* atau SQL error mentah ke client membuka celah keamanan; catat detail lengkap di *structured log* server dengan `request_id`, lalu kembalikan pesan generik + `request_id` ke client.
- **Format error berubah-ubah antar endpoint:** Menyulitkan frontend melakukan penanganan error global. Selalu pakai *error envelope* yang seragam.

---

## 2. Contoh Sederhana: Kontrak Request-Response & Error Envelope Standar

```mermaid
sequenceDiagram
    participant Client
    participant API as Task API (/v1/tasks)
    participant DB as PostgreSQL

    Client->>API: POST /v1/tasks (Authorization + JSON body)
    API->>API: Validasi JWT (401 jika invalid) & Payload (400 jika salah)
    API->>DB: INSERT INTO tasks (...)
    DB-->>API: Row baru (id: tsk_101)
    API-->>Client: 201 Created + Location: /v1/tasks/tsk_101
```

### Contoh Payload Kontrak API (Manajemen Tugas)

```text
// 1) Membuat Tugas Baru
POST /v1/tasks
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "title": "Tambahkan composite index tabel orders",
  "priority": "HIGH",
  "dueDate": "2026-12-10"
}

// Respons Sukses:
HTTP/1.1 201 Created
Location: /v1/tasks/tsk_101
Content-Type: application/json

{
  "data": {
    "id": "tsk_101",
    "title": "Tambahkan composite index tabel orders",
    "status": "OPEN",
    "priority": "HIGH",
    "dueDate": "2026-12-10"
  }
}
```

2) Contoh Respons Error Terstandar (`400 Bad Request`):

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Input tidak valid",
    "requestId": "req_7f3a12",
    "details": [
      { "field": "priority", "reason": "Harus salah satu dari: LOW, MEDIUM, HIGH" }
    ]
  }
}
```

---

## 3. Contoh Lebih Kompleks: Handler Idempotent `PATCH` & Konsistensi Status Code

```ts
type HttpResult = { status: number; body: Record<string, unknown>; headers?: Record<string, string> }

interface TaskRecord {
  id: string
  ownerId: string
  title: string
  status: 'OPEN' | 'DONE'
}

// Memastikan urutan pengecekan: Auth (401) -> Existence (404) -> Authz (403) -> Validation (400)
async function handleUpdateTaskStatus(
  userId: string | null,
  taskId: string,
  nextStatus: unknown,
  findTask: (id: string) => Promise<TaskRecord | null>,
  saveStatus: (id: string, status: 'OPEN' | 'DONE') => Promise<TaskRecord>,
): Promise<HttpResult> {
  if (!userId) {
    return { status: 401, body: { error: { code: 'UNAUTHORIZED', message: 'Token tidak valid atau tidak ada' } } }
  }

  const task = await findTask(taskId)
  if (!task) {
    return { status: 404, body: { error: { code: 'NOT_FOUND', message: 'Tugas tidak ditemukan' } } }
  }

  if (task.ownerId !== userId) {
    return { status: 403, body: { error: { code: 'FORBIDDEN', message: 'Kamu tidak berhak mengubah tugas ini' } } }
  }

  if (nextStatus !== 'OPEN' && nextStatus !== 'DONE') {
    return { status: 400, body: { error: { code: 'VALIDATION_ERROR', message: 'Status harus OPEN atau DONE' } } }
  }

  const updated = await saveStatus(taskId, nextStatus)
  return { status: 200, body: { data: updated } }
}
```

---

## 4. Studi Kasus Nyata: Merapikan API E-Commerce yang Kacau Sebelum Integrasi Mobile App

Sebuah startup awalnya hanya punya web internal dengan endpoint seperti `POST /api/doCheckout`, `GET /api/cancelOrder?id=5`, dan semua error mengembalikan `HTTP 200 { "ok": false, "msg": "gagal" }`. Ketika tim membangun aplikasi mobile iOS/Android serta membuka webhook mitra:
1. **Masalah:** Saat sinyal HP lemah, SDK HTTP mobile otomatis me-retry `GET /api/cancelOrder?id=5` dan membatalkan pesanan karena mengira `GET` aman (*safe*). Selain itu, tim monitoring tidak melihat lonjakan error `4xx/5xx` karena semua error dibungkus `200 OK`.
2. **Perbaikan:**
   - Standarisasi kontrak REST di bawah prefix `/v1/`: `POST /v1/orders` (`201 Created`), `POST /v1/orders/{id}/cancellations` (`200 OK` atau `409 Conflict` jika sudah dikirim), `PATCH /v1/orders/{id}` untuk perubahan parsial.
   - Pisahkan `401` (refresh token di client) vs `403` (tampilkan pesan akses ditolak) vs `400` (highlight field form) vs `503` (tampilkan tombol coba lagi).
   - Terapkan `Idempotency-Key` pada `POST /v1/orders` agar retry jaringan tidak membuat pesanan ganda.

---

## 5. Cek Pemahaman / Latihan Mini

1. Rancanglah kontrak 4 endpoint RESTful (method, path dengan `/v1/...`, dan status code sukses + error utama) untuk fitur **Komentar pada Artikel** (membuat komentar, membaca daftar komentar dengan pagination, mengedit isi komentar, dan menghapus komentar).
2. Mengapa seorang pengguna yang sudah login dengan JWT valid tetapi mencoba mengakses `/v1/orders/ord_milik_orang_lain` harus mendapat **`403 Forbidden`** (atau `404` demi privasi), dan **bukan `401 Unauthorized`**?
3. Kapan kamu memilih **`PUT`** dibanding **`PATCH`** untuk memperbarui profil pengguna? Apa risiko jika client mengirim JSON parsial ke endpoint `PUT`?
4. Mengapa mengembalikan `200 OK` dengan `{ "error": "Database timeout" }` dianggap praktik desain API yang buruk bagi infrastruktur (*Load Balancer*, *CDN*, dan *Observability*)?
