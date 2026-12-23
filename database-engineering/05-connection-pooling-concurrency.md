---
type: Learning Lesson
title: 05 — Connection Pooling & Concurrency Control
description: Membuka ribuan koneksi langsung ke database relasional seperti PostgreSQL tidak membuat sistem lebih cepat—justru sering membuat CPU server habis hanya untuk context switching dan manajemen memori per koneksi.
tags:
  - database-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 05 — Connection Pooling & Concurrency Control

Membuka ribuan koneksi langsung ke database relasional seperti PostgreSQL tidak membuat sistem lebih cepat—justru sering membuat CPU server habis hanya untuk *context switching* dan manajemen memori per koneksi.

---

## 1. Teori & Cara Kerja

Di PostgreSQL, **setiap koneksi klien memunculkan 1 proses OS baru** (*process-per-connection*) yang memakan ~`5–10 MB` RAM dasar ditambah alokasi `work_mem`. Jika 200 pod Kubernetes masing-masing membuka 25 koneksi, ada **5.000 proses** memperebutkan misalnya 16 core CPU → *CPU thrashing*.

**Solusi: Connection Pooler (mis. PgBouncer / ProxySQL):**
Berdiri di antara aplikasi dan database, menerima ribuan koneksi aplikasi (*client connections*) dan meneruskannya ke puluhan koneksi database aktif (*server connections*).

| Mode Pooling | Kapan Koneksi DB Dikembalikan ke Pool? | Keunggulan | Batasan / Jebakan |
| :--- | :--- | :--- | :--- |
| **Session Pooling** | Setelah klien memutus koneksi | Mendukung semua fitur sesi (`SET`, `LISTEN/NOTIFY`, *temp table*) | Rasio penghematan koneksi rendah |
| **Transaction Pooling** | Segera setelah `COMMIT` / `ROLLBACK` | **Rasio efisiensi tertinggi** (ribuan klien → puluhan koneksi DB) | Tidak mendukung state sesi (*prepared statement* butuh konfigurasi khusus, hindari `SET` global) |
| **Statement Pooling** | Setelah setiap statement SQL tunggal | Paling agresif | Tidak mendukung transaksi multi-statement (`BEGIN ... COMMIT`) |

---

## 2. Contoh Sederhana: Menghitung Ukuran Pool Ideal

Rumus klasik dari tim HikariCP untuk ukuran pool koneksi aktif di sisi database:

$$\text{Connections} \approx (\text{Core CPU} \times 2) + \text{Effective Spindle Count (SSD} \approx 1\text{)}$$

Untuk server database dengan `8 vCPU` dan NVMe SSD, jumlah koneksi aktif paralel yang optimal sering kali hanya berkisar **`17–25` koneksi**, bukan `500`! Sisanya jauh lebih baik antre secara singkat di **Transaction Pooler** daripada berebut CPU di dalam kernel OS.

### Konfigurasi Nyata (`pgbouncer.ini` — *Transaction Pooling*)

```ini
[databases]
app_db = host=10.0.1.10 port=5432 dbname=production

[pgbouncer]
listen_addr = 0.0.0.0
listen_port = 6432
pool_mode = transaction
max_client_conn = 5000
default_pool_size = 25
reserve_pool_size = 5
server_idle_timeout = 60
```

---

## 3. Studi Kasus Nyata: *Connection Exhaustion Saat Traffic Spike*

Saat terjadi lonjakan traffic atau *slow query*, aplikasi tanpa pooler eksternal terus membuka koneksi baru hingga mencapai `max_connections` (mis. `100` atau `200`), lalu semua layanan lain gagal dengan error `FATAL: sorry, too many clients already`. Memasang PgBouncer di mode `transaction` dengan `default_pool_size = 25` dan `statement_timeout = 5000ms` menjaga database tetap responsif sekaligus menyerap ribuan koneksi masuk dari *serverless* / *microservices*.

---

## 4. Cek Pemahaman

1. Mengapa menambah `max_connections` dari `100` menjadi `2.000` di PostgreSQL tanpa pooler justru menurunkan *throughput* saat beban puncak?
2. Mengapa fitur `LISTEN/NOTIFY` atau *session-level temporary table* bermasalah pada mode **Transaction Pooling**?
3. Apa bahaya jika aplikasi membuka transaksi (`BEGIN`) lalu melakukan panggilan HTTP eksternal sebelum `COMMIT`?
