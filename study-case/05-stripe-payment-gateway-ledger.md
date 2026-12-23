---
type: Case Study
title: "05 — Studi Kasus: Stripe / Payment Gateway & Double-Entry Ledger"
description: Di sistem pembayaran (Stripe, Midtrans, Xendit), kebenaran data mutlak jauh lebih penting daripada kecepatan mentah. Kehilangan 1 transaksi, memotong kartu 2 kali, atau selisih Rp1 dalam pembukuan akan merusak kepercayaa
tags:
  - study-case
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 05 — Studi Kasus: Stripe / Payment Gateway & Double-Entry Ledger

Di sistem pembayaran (Stripe, Midtrans, Xendit), **kebenaran data mutlak jauh lebih penting daripada kecepatan mentah**. Kehilangan 1 transaksi, memotong kartu 2 kali, atau selisih Rp1 dalam pembukuan akan merusak kepercayaan bisnis dan gagal audit keuangan.

---

## 1. Fitur Inti & Persoalan Skala Besar

| Fitur | Persoalan Teknis pada Skala Besar |
| :--- | :--- |
| **Charge API Tanpa Double-Charge** | Jaringan mobile sering putus setelah server memproses pembayaran tetapi sebelum respons sampai ke client; client me-retry request yang sama. |
| **Double-Entry Accounting Ledger** | Menyimpan kolom `balance` tunggal sangat rentan korup dan tidak bisa diaudit (*"dari mana uang ini berasal dan ke mana perginya?"*). |
| **Hot Account Contention** | Saat 1 merchant besar mengadakan flash sale (1.000 transaksi/detik masuk ke 1 `merchant_account_id`), `SELECT ... FOR UPDATE` pada baris akun merchant tersebut membuat semua transaksi mengantri dan timeout! |
| **Multi-Currency & Split Payment** | Membagi Rp10.000 dengan fee 2.9% + bagi hasil ke 3 pihak rentan bug pembulatan `float` (hilang/lebih 1 sen). |
| **Reliable Webhook Delivery** | Server merchant bisa down berjam-jam; status pembayaran tidak boleh hilang dan harus dikirim ulang dengan aman. |
| **Fraud Detection Real-Time** | Harus menilai risiko transaksi dalam `< 100 ms` sebelum mengizinkan *charge* ke jaringan kartu. |

---

## 2. Bedah 5 Pilar: Mengapa Pilihan Ini Dipakai?

### A. System Design
```mermaid
flowchart LR
    Client["Merchant Backend"] -->|POST /charges + Idempotency-Key| Gateway["Payment API"]
    Gateway -->|1. Lock & Cek Key| IdemStore[("Idempotency Store (Redis/DB)")]
    Gateway -->|2. Atomic Ledger TX| LedgerDB[("PostgreSQL (ACID)")]
    LedgerDB -->|Outbox Table| Relay["Outbox Relay -> Queue"]
    Relay --> WebhookWorker["Webhook Worker (Backoff + DLQ)"]
    WebhookWorker -->|POST + HMAC Signature| Merchant["Merchant Webhook URL"]
```
- **ACID PostgreSQL untuk Ledger:** Pencatatan uang **wajib** memakai transaksi ACID dengan constraint ketat (`CHECK`, `UNIQUE`, *row-level locking*)—tidak pernah *eventual consistency* untuk saldo inti.
- **3-Fase Lifecycle Idempotency Key:**
  1. `IN_PROGRESS`: Saat request pertama mulai berjalan, kunci key agar request duplikat yang datang **bersamaan 10 ms kemudian** tidak ikut mengeksekusi, melainkan mendapat `409 Conflict` / menunggu.
  2. `COMPLETED`: Simpan status + response JSON final di DB/Redis sehingga retry berikutnya langsung mengembalikan respons yang sama persis.
  3. `FAILED_RETRYABLE`: Jika gagal karena timeout internal sebelum memotong kartu, key bisa dilepas atau dibiarkan aman untuk di-retry.
- **Transactional Outbox + Webhook Queue:** Event `payment.succeeded` ditulis ke tabel `outbox` di dalam transaksi DB yang sama dengan mutasi ledger, baru dikirim asinkron ke merchant dengan *Exponential Backoff + Jitter* dan *Dead-Letter Queue (DLQ)*.

### B. Data Structure
- **Hash Map (`Idempotency-Key -> CachedResponse`):** Memastikan request retry dengan key yang sama persis selalu mengembalikan respons awal dalam `O(1)` tanpa memanggil bank dua kali.
- **Append-Only Ledger Table (Immutable Log):** Tidak pernah meng-`UPDATE` atau `DELETE` baris transaksi lama; koreksi/refund dicatat sebagai baris baru yang berlawanan (*reversal entry*).
- **Min-Heap (Delayed Retry Queue):** Menjadwalkan ulang pengiriman webhook yang gagal berdasarkan waktu eksekusi berikutnya (`5s -> 1m -> 15m -> 1h`).
- **Sliding Window / Token Bucket:** Membatasi percobaan kartu (*card testing attack*) per IP dan per merchant.

### C. Algorithm
- **Luhn Checksum:** Menolak nomor kartu yang salah ketik dalam `O(L)` di edge sebelum menyentuh jaringan bank.
- **Union-Find (DSU) & Graph:** Mengelompokkan akun/kartu/device yang terhubung ke pola *fraud ring* yang sudah terdeteksi.
- **HMAC-SHA256 Signing:** Setiap payload webhook ditandatangani dengan `HMAC(secret, timestamp + "." + rawBody)` agar merchant bisa memverifikasi keaslian pengirim dan mencegah *replay attack* (tolak jika `now - timestamp > 5 menit`).
- **Two-Pointer Reconciliation:** Mencocokkan file mutasi bank (T+1) yang sudah terurut dengan catatan ledger internal dalam `O(n + m)` untuk mendeteksi transaksi *orphan* atau selisih settlement.

### D. Math
- **Integer Minor Units (Anti IEEE-754 Float):** Semua nilai uang disimpan dalam integer satuan terkecil (`15000` sen, bukan `150.00` float).
- **Double-Entry Invariant ($\sum \text{Debit} = \sum \text{Credit}$):** Setiap transfer dari Akun A ke Akun B + Fee Platform wajib menghasilkan nol bersih:
  `(-10000 Akun_Pembeli) + (+9700 Akun_Merchant) + (+300 Akun_Fee) = 0`.
- **Remainder Distribution:** Saat membagi komisi atau cicilan yang tidak habis dibagi rata, sisa pembagian didistribusikan `+1` ke penerima awal sehingga tidak ada 1 sen pun yang hilang.
- **Fixed-Order Row Locking (Anti Deadlock):** Saat memindahkan uang antar 2 akun, selalu kunci baris akun dengan `account_id` lebih kecil terlebih dahulu (`ORDER BY id ASC FOR UPDATE`).

### E. Design Pattern
- **Adapter + Factory:** Setiap jaringan bank/acquirer (`VisaDirect`, `BCA_VA`, `QRIS_Switch`) dibungkus **Adapter** agar domain inti hanya mengenal satu kontrak `AcquirerClient`, lalu dipilih oleh **Factory**.
- **State Machine:** Siklus pembayaran dikunci ketat: `INITIATED -> AUTHORIZED -> CAPTURED -> SETTLED` (atau `FAILED` / `REFUNDED`). Webhook bank yang datang terlambat tidak pernah bisa memundurkan status yang sudah `SETTLED`.
- **Strategy:** Strategi perhitungan biaya (*fee*), strategi validasi per mata uang (*zero-decimal currency* seperti JPY/IDR vs *two-decimal* seperti USD), dan strategi *routing* acquirer.
- **Decorator:** Lapisan `IdempotencyMiddleware -> SignatureAuth -> RateLimiter -> StructuredAuditLog -> ChargeHandler`.

---

## 3. Deep-Dive Masalah Tersembunyi di Produksi

1. **Mengatasi *Hot Account Contention*:** Jika satu akun platform (`platform_fee_account`) atau merchant raksasa menerima ribuan kredit/detik, mengunci satu baris saldo tersebut menjadi bottleneck fatal. Solusinya:
   - **Account Sharding:** Pecah akun penerimaan panas menjadi misalnya 16 sub-akun (`fee_bucket_0 .. fee_bucket_15`) secara acak/modulo, lalu agregasikan totalnya saat membaca saldo atau saat settlement berkala!
2. **Idempotency Payload Mismatch Guard:** Jika client mengirim `Idempotency-Key: abc-123` dengan `amount = 50_000`, lalu me-retry dengan key yang sama tetapi `amount = 90_000`, gateway **wajib menolak (`422/400`)** dengan membandingkan hash payload!
3. **Circuit Breaker per Merchant Webhook:** Jika server satu merchant mati total selama 3 hari, worker webhook tidak boleh membuang resource dan menyumbat antrian webhook merchant lain—aktifkan *Circuit Breaker* atau pisahkan ke antrian prioritas rendah setelah beberapa kegagalan beruntun.

---

## 4. Contoh Alur Kritis (SQL *Double-Entry Transfer + Outbox*)

```sql
BEGIN;

-- 1. Kunci kedua akun dalam urutan ID deterministik untuk mencegah Deadlock
SELECT id, balance_cents
FROM ledger_accounts
WHERE id IN ($buyer_account, $merchant_account)
ORDER BY id ASC
FOR UPDATE;

-- 2. Catat 2 baris jurnal yang saling menyeimbangkan (sum = 0)
INSERT INTO ledger_entries (tx_id, account_id, amount_cents) VALUES
  ($tx_id, $buyer_account,    -10000),
  ($tx_id, $merchant_account, +10000);

-- 3. Catat event webhook di Outbox dalam transaksi yang sama
INSERT INTO outbox_events (id, event_type, payload)
VALUES ($evt_id, 'payment.succeeded', $payload_json);

COMMIT;
```

---

## 5. Pelajaran Arsitektural untuk Proyek Sehari-Hari

1. **Jurnal Append-Only Mengalahkan Kolom Saldo Tunggal:** Untuk poin loyalitas, kuota, maupun uang, mencatat riwayat mutasi (`+100`, `-30`) membuat sistem dapat diaudit dan mudah dilacak jika ada bug.
2. **Jangan Pernah Pakai Float untuk Uang:** Selalu gunakan integer satuan terkecil (`rupiah` / `cents`) dan *remainder distribution* saat membagi nilai.
3. **Kunci Idempotency Harus Melindungi Fase `IN_PROGRESS` + Payload Hash:** Bukan cuma mengecek setelah selesai, tetapi juga mencegah dua request bersamaan berjalan paralel saat request pertama belum selesai.
4. **Pecah *Hot Row* dengan Sub-Buckets:** Jika satu baris counter/saldo menerima terlalu banyak update bersamaan, bagi menjadi `N` sub-bucket dan jumlahkan saat dibaca.
