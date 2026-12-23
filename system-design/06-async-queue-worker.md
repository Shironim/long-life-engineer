---
type: Learning Lesson
title: 06 — Async Queue & Background Worker
description: Tidak semua pekerjaan harus selesai sebelum API mengembalikan respons HTTP 200/202. Pekerjaan yang lambat, rentan gagal sementara, atau bergantung pada pihak ketiga (kirim email, generate PDF, panggil webhook) dipindahka
tags:
  - system-design
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 06 — Async Queue & Background Worker

Tidak semua pekerjaan harus selesai sebelum API mengembalikan respons HTTP `200/202`. Pekerjaan yang lambat, rentan gagal sementara, atau bergantung pada pihak ketiga (kirim email, generate PDF, panggil webhook) dipindahkan ke **Message Queue** agar diproses oleh **Background Worker**.

---

## 1. Teori & Cara Kerja

```mermaid
flowchart LR
    Client["Client"] -->|POST /orders| API["API Server"]
    API -->|1. Simpan Order (DB)| DB[("PostgreSQL")]
    API -->|2. Enqueue Job| Queue["Message Queue (Redis / RabbitMQ / SQS)"]
    API -->|3. HTTP 201 Cepat (<50ms)| Client
    Queue -->|4. Pull Job| Worker["Background Worker"]
    Worker -->|5. Kirim Email / PDF| Ext["SMTP / Storage"]
    Worker -.->|Gagal > Max Retry| DLQ["Dead-Letter Queue (DLQ)"]
```

Keuntungan utama arsitektur ini:
1. **Latensi API Rendah:** API langsung merespons setelah menulis ke DB dan menaruh pesan di queue (`< 50 ms`).
2. **Isolasi Kegagalan & Retry:** Jika server SMTP email down 5 menit, request checkout user tetap sukses; worker akan mencoba ulang dengan *Exponential Backoff* (coba lagi setelah 5s, 25s, 125s).
3. **Load Leveling:** Saat trafik melonjak 10x, antrian menampung lonjakan tugas tanpa membuat CPU/DB worker langsung tumbang.

**Dua Aturan Wajib Background Worker:**
- **Idempotency:** Sebagian besar queue menjamin *at-least-once delivery* (job yang sama bisa dikirim 2 kali jika worker crash sebelum mengirim `ACK`). Worker harus aman jika job yang sama dieksekusi ulang (cek status di DB atau pakai `idempotency_key`).
- **Dead-Letter Queue (DLQ):** Setelah gagal `N` kali (misal 5x), pindahkan job ke DLQ agar tidak menyumbat antrian utama selamanya dan bisa diinspeksi engineer.

---

## 2. Contoh Sederhana: Enqueue & Idempotent Worker

### Pseudocode

```text
// Di API Handler:
function createInvoice(orderId):
    db.insertInvoicePending(orderId)
    queue.enqueue("generate_pdf", { orderId: orderId })
    return HTTP 202 { status: "PROCESSING" }

// Di Background Worker:
function handleGeneratePdfJob(job):
    // Idempotency check: jika sudah selesai sebelumnya, langsung ACK & skip
    invoice = db.getInvoice(job.orderId)
    if invoice.status == "READY":
        return ACK

    pdfBytes = renderPdf(invoice)
    url = storage.upload("invoices/" + job.orderId + ".pdf", pdfBytes)
    db.markInvoiceReady(job.orderId, url)
    return ACK
```

---

## 3. Contoh Lebih Kompleks: *Transactional Outbox* (Mencegah DB Commit Sukses tapi Enqueue Gagal)

**Masalah:** Di kode naif:
1. `db.commit()` order berhasil.
2. Baris berikutnya memanggil `queue.enqueue("send_receipt")`, tetapi koneksi ke Redis/RabbitMQ tiba-tiba putus!
Akibatnya: Order tercatat `PAID` di DB, tetapi email kwitansi **tidak pernah terkirim** karena job tidak pernah masuk queue.

**Solusi (*Transactional Outbox*):**
Simpan pesan event ke tabel `outbox_events` **di dalam transaksi SQL yang sama** dengan perubahan tabel `orders`. Lalu satu proses *relay* membaca baris `outbox_events` yang belum terkirim dan mem-publish-nya ke Message Queue.

```sql
BEGIN;
UPDATE orders SET status = 'PAID' WHERE id = $1 AND status = 'PENDING';
INSERT INTO outbox_events (id, event_type, payload, published_at)
VALUES ($2, 'order.paid', '{"orderId": "..."}'::jsonb, NULL);
COMMIT;
```

Karena keduanya ada di 1 transaksi ACID, mustahil order menjadi `PAID` tanpa outbox event-nya ikut tersimpan.

---

## 4. Studi Kasus Nyata: *Webhook Delivery Engine* ke Merchant

Saat platform pembayaran mengirim webhook status transaksi ke server merchant:
- Server merchant bisa lambat (10 detik) atau sedang maintenance (mengembalikan `500`).
- Jika dikirim sinkron saat callback bank masuk, thread API kita akan habis menunggu server merchant.
- Dengan **Queue + Worker + Exponential Backoff + DLQ**:
  - Callback bank langsung disimpan dan di-ACK dalam `< 30 ms`.
  - Worker mengirim HTTP POST ke URL merchant dengan timeout `5s`. Jika gagal, jadwalkan ulang dengan delay meningkat (`1m -> 5m -> 30m -> 2h`), dan hentikan setelah 24 jam ke DLQ.

---

## Pendalaman — Menghitung backlog dan memisahkan kontrak HTTP dari pengiriman event

Pisahkan pekerjaan berdasarkan apa yang harus selesai sebelum respons. Pembuatan link perlu menyimpan mapping secara durable sebelum membalas `201 Created`. Pengiriman invoice atau pengolahan analitik bisa berjalan di worker setelah data utama tercatat. Gunakan `202 Accepted` dan status pekerjaan bila operasi yang diminta sendiri masih terjadwal. Trafik redirect bisa memakai jalur analitik asinkron dengan kontrak yang jelas bila ada event yang boleh hilang.

1. Simpan data bisnis dan record **outbox** dalam transaksi yang sama jika event wajib dikirim setelah commit. Proses relay menerbitkan event dari outbox.
2. Worker memproses event dengan ID stabil. Anggap event dapat diterima ulang, misalnya saat worker berhasil menulis tetapi mati sebelum ACK.
3. Pakai operasi idempoten atau deduplikasi durable. Untuk efek eksternal seperti pembayaran, teruskan kunci idempotensi bila penyedia mendukungnya.
4. Batasi retry dan concurrency. Pantau umur pesan tertua, laju masuk dan keluar, serta pesan gagal permanen.

Jika masuk 160 job/detik dan worker menyelesaikan total 100 job/detik, backlog tumbuh 60 job/detik. Lonjakan selama lima menit menambah 18.000 job. Saat beban turun ke 80 job/detik, kapasitas sisa 20 job/detik menghabiskan backlog dalam 15 menit, dengan asumsi laju stabil dan biaya job seragam. Antrean membantu menahan lonjakan sementara. Beban di atas kapasitas terus-menerus perlu kenaikan kapasitas, pembatasan masukan, atau penurunan biaya per job.

## 5. Cek Pemahaman

1. Mengapa sebuah job di Message Queue harus didesain agar **idempotent**?
2. Apa fungsi **Dead-Letter Queue (DLQ)** ketika sebuah job terus-menerus gagal (misal karena data korup)?
3. Masalah apa yang diselesaikan oleh pola **Transactional Outbox** dibandingkan langsung memanggil `queue.publish()` setelah `db.commit()`?
