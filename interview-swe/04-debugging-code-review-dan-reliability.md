---
type: Interview Guide
title: 04 — Debugging, Code Review & Production Reliability Interview
description: Seiring semakin mudahnya menulis kode awal menggunakan AI, banyak perusahaan menggeser sesi wawancara teknis ke kemampuan membaca, meninjau (code review), mengaudit keamanan, dan men-debug sistem yang bermasalah. Sesi in
tags:
  - interview-swe
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 04 — Debugging, Code Review & Production Reliability Interview

Seiring semakin mudahnya menulis kode awal menggunakan AI, banyak perusahaan menggeser sesi wawancara teknis ke **kemampuan membaca, meninjau (*code review*), mengaudit keamanan, dan men-debug sistem yang bermasalah**. Sesi ini menguji apakah kamu bisa dipercaya memegang kode produksi nyata.

---

## 1. Tiga Format Sesi yang Sering Diujikan

1. **Bug Hunt / Debugging Kode Rusak:** Kamu diberi fungsi atau layanan mini yang gagal di produksi (misalnya *memory leak*, *race condition*, query lambat, atau test gagal secara acak) dan diminta menemukan akar masalah beserta perbaikannya.
2. **Pull Request (PR) Code Review:** Kamu membaca sebuah PR (sering kali mirip kode yang ditulis terburu-buru atau dihasilkan AI) dan diminta memberi ulasan: apa yang *blocker* dan apa yang sekadar saran gaya.
3. **Production Incident / RCA Simulation:** *Interviewer* berperan sebagai *dashboard/monitoring* ("p99 naik ke 8 detik, error `504` meningkat setelah deploy jam 14:00"), dan kamu memandu proses investigasi hingga mitigasi.

---

## 2. Kerangka Sistematis Audit & *Code Review* (5 Lapisan)

Saat diminta meninjau sepotong kode atau PR, jangan langsung mengomentari spasi atau nama variabel. Audit dari **dampak tertinggi ke terendah**:

```mermaid
flowchart TD
    L1["1. Correctness & Edge Cases\n(Null, batas angka, off-by-one, state transition)"] --> L2["2. Concurrency & Data Integrity\n(Race condition, transaksi, idempotency)"]
    L2 --> L3["3. Security & Privacy\n(AuthZ/IDOR, SQLi, secret/PII di log)"]
    L3 --> L4["4. Performance & Reliability\n(N+1 query, unbounded SELECT, missing timeout)"]
    L4 --> L5["5. Maintainability & Test\n(Keterbacaan, test boundary, struktur)"]
```

### Cara Membedakan Prioritas Komentar Review
- **`[Blocker]` (Wajib diperbaiki sebelum merge):** Bug kebenaran, celah keamanan (IDOR/SQLi), potensi data korup/hilang, *missing timeout*, atau query tanpa batas yang bisa menjatuhkan DB.
- **`[Suggestion]` (Sebaiknya diperbaiki):** Duplikasi logika, penamaan yang membingungkan, kompleksitas fungsi terlalu tinggi.
- **`[Nitpick]` (Opsional):** Gaya penulisan minor yang tidak memengaruhi perilaku atau keterbacaan secara berarti.

---

## 3. Contoh Simulasi: Review PR Kode Checkout (Cari 5 Masalah Tersembunyi!)

Bayangkan seorang rekan (atau asisten AI) mengajukan PR fungsi checkout berikut:

```ts
// PR: Endpoint proses checkout cepat
async function postCheckout(req: any, res: any, db: any) {
  const { orderId, couponCode } = req.body
  const order = await db.query(`SELECT * FROM orders WHERE id = '${orderId}'`)

  if (!order[0] || order[0].status !== 'PENDING') {
    return res.status(200).json({ ok: false, message: 'Order tidak valid' })
  }

  for (const item of order[0].items) {
    const product = await db.query('SELECT stock FROM products WHERE id = $1', [item.productId])
    if (product[0].stock < item.qty) {
      return res.status(400).json({ error: 'Stok habis' })
    }
    await db.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [item.qty, item.productId])
  }

  await fetch('https://payment.example.com/charge', {
    method: 'POST',
    body: JSON.stringify({ orderId, couponCode }),
  })

  return res.status(200).json({ ok: true })
}
```

**Temuan Audit Terstruktur (yang diharapkan *interviewer*):**
1. **`[Blocker — Security: SQL Injection & IDOR]`:** Baris query `orders` merangkai string `'${orderId}'` langsung (SQL Injection) dan tidak memeriksa `AND user_id = $2` sehingga siapa saja yang login bisa men-checkout order milik orang lain (**IDOR**).
2. **`[Blocker — Concurrency & Atomicity]`:** Pengecekan stok dan `UPDATE stock` berjalan terpisah tanpa transaksi atomik (`BEGIN...COMMIT`) dan tanpa `WHERE stock >= $1` → berisiko **overselling** saat dua request bersamaan, serta jika item ke-2 habis, item ke-1 sudah terlanjur terpotong! (Selain itu, loop query per item memicu *N+1 query*).
3. **`[Blocker — Reliability: Missing Timeout & Error Check]`:** `fetch('https://payment.example.com/charge')` tidak punya `AbortSignal.timeout(...)`, tidak mengecek `res.ok`, dan tidak punya *Idempotency-Key* jika terjadi retry.
4. **`[Suggestion — API Contract]`:** Mengembalikan `HTTP 200 { ok: false }` saat order tidak valid menyalahi semantik REST ([10-api-design-rest.md](../system-design/10-api-design-rest.md))—seharusnya `404` atau `409`.

---

## 4. Memandu Simulasi Insiden Produksi (*RCA Interview*)

Ketika diberi skenario *"Layanan tiba-tiba error 504 setelah deploy"*, lakukan investigasi secara tenang dan sistematis (lihat juga [Evaluation & Debugging](../computational-thinking/06-evaluation-debugging-generalization.md) dan [Playbook Anomali](../system-design/09-observability-failure.md)):
1. **Mitigasi Dulu (*Stop the Bleeding*):** Cek apakah insiden dimulai tepat setelah deploy/migrasi terbaru → pertimbangkan *rollback* atau matikan *feature flag* terlebih dahulu daripada menambal kode di produksi dalam keadaan panik.
2. **Lokalisasi Lapisan (Triase):** Cek metrik **RED** (Rate, Error, Duration p99), log `X-Request-Id`, utilisasi CPU/RAM App vs DB Connection Pool vs layanan eksternal.
3. **Uji Hipotesis Secara Bertahap:** Jangan menebak acak; sebutkan hipotesis dan bukti apa yang ingin kamu lihat untuk mengonfirmasi atau membantahnya.
4. **Perbaikan Struktural (*Follow-up*):** Tambahkan regression test, alert, atau *circuit breaker* agar insiden yang sama tidak terulang.

---

## 5. Cek Pemahaman

1. Jika kamu meninjau PR yang rapi secara *formatting*, tetapi memiliki celah *IDOR* dan query `SELECT *` tanpa `LIMIT`, bagaimana kamu menyusun prioritas umpan balikmu?
2. Dalam simulasi insiden di mana error `5xx` melonjak tepat 3 menit setelah deploy fitur baru, mengapa langkah pertama yang baik adalah mengecek opsi *rollback / feature flag* sebelum men-debug baris kode secara mendalam?
3. Sebutkan 4 hal teknis yang paling sering tersembunyi di kode backend buatan AI yang tampak "berjalan normal" saat dites 1 kali di lokal!
