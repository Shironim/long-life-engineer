# Fase 2: Building Blocks Utama — Part 1: Database & Storage Tier

Dokumen ini berisi pembahasan mendalam mengenai komponen dasar penyimpanan data dalam *System Design*: **Database Indexing**, **Replication & High Availability**, **Sharding & Partitioning**, **Database Proxy**, dan **Object Storage**.

---

## 🧭 Roadmap Pembahasan Database Tier

```
[Write Requests] ──> [DB Master/Primary] ──(Replication)──> [DB Read Replicas]
                           │                                      │
                           ▼                                      ▼
                   [Sharding Strategy]                     [Database Proxy]
               (Hash / Range / Directory)                 (Connection Pool)
                           │
                           ▼
                 [Storage Engine / Index]
                    (B-Tree vs LSM-Tree)
```

---

## 0. Panduan Komprehensif Kompleksitas Algoritma (Big-O Notation)

Dalam *System Design*, **Big-O Notation** ($O$) digunakan untuk mengukur **seberapa cepat waktu eksekusi (atau penggunaan memori) membengkak saat jumlah data ($N$) bertambah**.

### A. Mengapa Big-O Penting di Real App?
Di aplikasi kecil ($N = 100$ data), perbedaan algoritma tidak terasa (hanya hitungan fraksi milidetik). Namun di aplikasi skala produksi ($N = 1.000.000$ hingga $100.000.000$ data), algoritma yang buruk akan membuat server mengalami **CPU 100%**, **Database Lock**, dan **Response Timeout (504)**.

### B. Hierarki Kompleksitas Utama (Dari Cepat ke Lambat)

| Notasi Big-O | Nama | Jumlah Operasi jika $N = 1.000.000$ | Contoh Penerapan di Real App / Database |
| :--- | :--- | :--- | :--- |
| **$O(1)$** | **Constant Time** | **1 operasi** (Sangat Cepat) | Key-Value lookup di Redis, Hash Map, Array lookup by Index. |
| **$O(\log N)$** | **Logarithmic Time** | **~20 operasi** (Sangat Efisien) | Pencarian Primary Key di PostgreSQL / MySQL (B-Tree Index), Binary Search. |
| **$O(N)$** | **Linear Time** | **1.000.000 operasi** | Full Table Scan (DB tanpa index), `Array.find()` di JavaScript, looping 1 list data. |
| **$O(N \log N)$** | **Linearithmic Time** | **~20.000.000 operasi** | Sorting data (`ORDER BY created_at` di DB tanpa index, QuickSort/MergeSort). |
| **$O(N^2)$** | **Quadratic Time** | **1.000.000.000.000 operasi** (DANGER!) | Nested Loop (`foreach` di dalam `foreach`), Query JOIN 2 tabel tanpa index. |

---

### C. Visualisasi & Bedah Detail Notasi

```
Jumlah Operasi (Waktu)
  ▲
  │                                     /  O(N²)  --> Bencana di Skala Besar!
  │                                    /
  │                                   /  O(N)     --> Lambat (Full Table Scan)
  │                                  /
  │  . . . . . . . . . . . . . . . ./ .  O(N log N)
  │_______________________________/____  O(log N) --> Sangat Stabil & Scalable!
  │____________________________________  O(1)     --> Konstan & Ideal
  └────────────────────────────────────────────────────────► Jumlah Data (N)
```

#### 1. $O(1)$ — Constant Time (Waktu Konstan)
* **Arti:** Waktu eksekusi **TIDAK TERPENGARUH** sama sekali oleh jumlah data $N$. Apakah data ada 10 biji atau 10 miliar biji, waktunya tetap sama (misal 1 ms).
* **Contoh Real App:**
  - Mengambil data dari Redis Cache (`GET user:123`). Redis menghitung hash key `user:123` dan langsung meloncat ke alamat memori tujuan.
  - Mengambil elemen pertama array: `items[0]`.

#### 2. $O(\log N)$ — Logarithmic Time (Waktu Logaritma)
* **Arti:** Setiap kali data $N$ berlipat ganda **2x lipat**, langkah yang dibutuhkan **hanya bertambah 1 langkah**. Logaritma di sini berbasis 2 ($\log_2 N$).
* **Analogi Dunia Nyata:** Membuka kamus cetak tebal 1.000 halaman. Kamu membelah kamus di tengah (halaman 500), jika kata diawali huruf 'K', kamu abaikan halaman 1-499, lalu membelah sisa halaman lagi.
* **Tabel Pembuktian Kekuatan $O(\log N)$:**
  - $N = 100$ data $\rightarrow$ hanya butuh **~7 langkah**.
  - $N = 1.000.000$ data $\rightarrow$ hanya butuh **~20 langkah**!
  - $N = 1.000.000.000$ (1 Miliar) data $\rightarrow$ hanya butuh **~30 langkah**!
* **Contoh Real App:**
  - Database **B-Tree Index**. Saat kamu menjalankan `SELECT * FROM users WHERE id = 54321;`, PostgreSQL tidak mencari dari baris 1 s/d 54.321, melainkan membelah *pohon indeks* (B-Tree) dalam 3-4 kali lompatan disk.

#### 3. $O(N)$ — Linear Time (Waktu Linear)
* **Arti:** Waktu eksekusi berbanding lurus 1:1 dengan jumlah data $N$. Jika data 1.000, butuh 1.000 langkah. Jika data 1.000.000, butuh 1.000.000 langkah.
* **Contoh Real App:**
  - **Full Table Scan** di SQL. Kamu menjalankan `SELECT * FROM users WHERE email = 'budi@gmail.com';`, tetapi kolom `email` **TIDAK MEMILIKI INDEX**. PostgreSQL terpaksa membaca seluruh 1.000.000 baris di disk satu per satu dari atas sampai bawah. Jika server disk lambat, query ini memakan waktu 5–10 detik.

#### 4. $O(N \log N)$ — Sorting Data
* **Arti:** Kombinasi dari memecah data ($O(\log N)$) dan menggabungkannya kembali untuk setiap elemen ($O(N)$). Ini adalah batas matematis tercepat untuk mengurutkan data acak.
* **Contoh Real App:**
  - Menjalankan `SELECT * FROM products ORDER BY price ASC;` pada 500.000 produk tanpa index pada kolom `price`. Database terpaksa memuat 500.000 row ke RAM/disk temp lalu menjalankan algoritma *MergeSort/QuickSort*.

#### 5. $O(N^2)$ — Quadratic Time (Nested Loop / Bencana Performance)
* **Arti:** Waktu membengkak secara kuadrat. Jika data bertambah 10x lipat, waktu eksekusi membengkak **100x lipat** ($10^2$).
* **Contoh Real App (Bad Code):**
  - **N+1 Query Problem** atau *Nested Loop Join* tanpa index di backend:
    ```javascript
    // DANGER: O(N * M) atau O(N²) jika N=M
    const users = await db.query("SELECT * FROM users"); // 1.000 users
    for (let user of users) {
        // Menjalankan query DB di dalam loop! (1.000 kali query)
        user.orders = await db.query(`SELECT * FROM orders WHERE user_id = ${user.id}`);
    }
    ```

---

## 1. Database Indexing: Cara Kerja & Algoritma Internal

Tanpa *index*, database SQL/NoSQL harus membaca seluruh baris data di dalam disk (*Full Table Scan* atau **$O(N)$**) untuk mencari record tertentu. Dengan *index*, pencarian dipotong menjadi **$O(\log N)$**.

### A. B-Tree / B+ Tree (Standar RDBMS: PostgreSQL, MySQL InnoDB)
* **Karakteristik:** Struktur pohon seimbang (*Balanced Search Tree*) tempat data disimpan secara urut.
* **Perbedaan B-Tree vs B+ Tree:** Pada **B+ Tree**, data aktual (atau pointer ke data) **hanya** disimpan pada node *Leaf* (daun), sementara internal node hanya menyimpan kunci indeks. Node *Leaf* saling terhubung sebagai *doubly-linked list*.
* **Keunggulan B+ Tree:**
  1. Sangat efisien untuk **Range Queries** (`SELECT * WHERE age BETWEEN 20 AND 30`) karena tinggal membaca *linked list* pada *leaf nodes*.
  2. Pembacaan acak (*Random Read*) sangat cepat.
* **Kelemahan B+ Tree:** *Write Operations* (Insert/Update/Delete) relatif mahal karena jika node penuh, harus terjadi pembagian node (*Node Splitting*) dan penulisan disk acak (*Random Write*).

### B. LSM-Tree (Log-Structured Merge-Tree) (NoSQL High-Write: Cassandra, RocksDB, ScyllaDB)
* **Karakteristik:** Dirancang khusus untuk memaksimalkan kecepatan penulisan (*Write Intensive*).
* **Cara Kerja:**
  1. Setiap *write/insert* ditulis secara sekuensial ke memori RAM (**MemTable**) dan Log Append-Only disk (**Write-Ahead Log / WAL**).
  2. Ketika **MemTable** penuh, data di-flush ke disk sebagai file immutable bernama **SSTable** (Sorted String Table).
  3. Proses latar belakang (**Compaction**) menggabungkan beberapa SSTable lama dan menghapus duplikasi/tanda hapus (*tombstones*).
* **Trade-off:**
  * **Write:** Ultra Cepat ($O(1)$ untuk append ke MemTable).
  * **Read:** Lebih lambat daripada B-Tree karena harus memeriksa MemTable dan beberapa SSTable di disk (dioptimalkan menggunakan **Bloom Filter**).

```mermaid
graph TD
    subgraph LSM Tree Architecture
        W[Write Request] --> WAL[Write-Ahead Log - Disk Append Only]
        W --> MT[MemTable - RAM]
        MT -- Memory Full --> SST1[SSTable Level 0 - Disk]
        SST1 -- Background Compaction --> SST2[SSTable Level 1 - Disk]
    end
```

---

## 2. Replication & High Availability (HA)

Untuk mencegah *Single Point of Failure* (SPOF) dan membagi beban baca (*Read Scaling*), database direplikasi ke beberapa instance server.

### A. Primary-Replica (Master-Slave) Architecture
* **Primary (Master):** Menerima **Write & Read**.
* **Replica (Slave):** Menerima **Read Only**, menyelaraskan data dari Primary melalui *Replication Log* (misal: Binary Log MySQL / WAL Sync PostgreSQL).

### B. Mode Replikasi: Synchronous vs Asynchronous vs Semi-Synchronous
| Mode | Alur Kerja | Keunggulan | Kekurangan |
| :--- | :--- | :--- | :--- |
| **Asynchronous** | Primary menulis ke disk lokal, langsung merespon client tanpa menunggu Replica. | *Latency write* sangat rendah & cepat. | Risiko **Data Loss** jika Primary crash sebelum data terkirim ke Replica. |
| **Synchronous** | Primary menunggu **semua** Replica mengonfirmasi bahwa data berhasil ditulis sebelum merespon client. | **Zero Data Loss** (Konsistensi Tinggi). | *Latency write* tinggi (terhambat oleh network terlemah). |
| **Semi-Synchronous** | Primary menunggu konfirmasi dari **minimal 1** Replica. | Keseimbangan ideal antara durasi *write* & keamanan data. | Sedikit overhead latensi dibanding Async. |

---

## 3. Sharding & Data Partitioning (Horizontal Scaling)

Ketika ukuran database melampaui kapasitas 1 server (misal > 2TB) atau *Write Throughput* sangat tinggi, data dibagi (*partitioned*) ke beberapa database server independen (**Shards**).

```mermaid
graph TD
    Client --> GW[App / Router / Coordinator]
    GW -- Hash(user_id) % 3 = 0 --> DB1[(Shard 1: User 0 - 1M)]
    GW -- Hash(user_id) % 3 = 1 --> DB2[(Shard 2: User 1M - 2M)]
    GW -- Hash(user_id) % 3 = 2 --> DB3[(Shard 3: User 2M - 3M)]
```

### Strategi Sharding Key:
1. **Range-Based Sharding:** Membagi data berdasarkan jangkauan nilai (misal: ID 1-1.000.000 di Shard A, 1.000.001-2.000.000 di Shard B).
   * *Risiko:* Hotspot (data baru selalu masuk ke shard terakhir).
2. **Hash-Based Sharding:** Menghitung `Hash(ShardKey) % TotalShards`.
   * *Risiko:* Re-sharding sangat mahal jika jumlah Shards bertambah. Diselesaikan dengan **Consistent Hashing**.
3. **Directory-Based / Lookup Table:** Menggunakan database terpisah yang menyimpan pemetaan (`user_id_123` $\rightarrow$ `Shard_3`).

> [!WARNING]
> **One-Way Door Decision!**
> Sharding menambah kompleksitas luar biasa: Cross-shard joins tidak bisa dilakukan secara efisien, ACID Transaction antar-shard membutuhkan *Two-Phase Commit (2PC)* yang lambat, dan re-balancing data sangat mahal. Lakukan Vertical Scaling atau Read Replication lebih dulu sebelum memutuskan melakukan Sharding!

---

## 4. Connection Pooling & Database Proxy (PgBouncer / ProxySQL)

Setiap koneksi ke database SQL (misal PostgreSQL) memakan alokasi memori (sekitar 2–10 MB per connection process). Jika aplikasi Anda spawned 1,000 thread/process, database akan mengalami **Connection Exhaustion** dan crash akibat kerentanan OOM (Out Of Memory) serta *Context Switching overhead*.

### Solusi: Database Proxy (PgBouncer)
* **Session Pooling:** Koneksi dialokasikan selama client login/connect (dasar).
* **Transaction Pooling:** PgBouncer memberikan koneksi DB nyata ke aplikasi **hanya selama transaksi SQL sedang dieksekusi**, lalu mengembalikannya ke pool. 
* **Hasil:** 10,000 *concurrent HTTP requests* dapat ditangani dengan aman menggunakan **hanya 50–100 koneksi nyata** ke PostgreSQL!

---

## 5. Object Storage (AWS S3, MinIO, Cloudflare R2)

Sangat dilarang menyimpan file upload media (*images, pdf, videos*) di dalam file sistem server aplikasi local atau database BLOB!

### Mengapa Object Storage Wajib?
1. **Stateless Backend:** Server aplikasi dapat di-scale up/down secara dinamis (Horizontal Auto-scaling) tanpa takut kehilangan file user.
2. **Infinite Scale & Low Cost:** Biaya penyimpanan per GB sangat murah dan dapat menangani petabyte data secara otomatis.
3. **Direct Upload via Presigned URL:** Client dapat mengunggah file langsung ke S3 tanpa membebankan bandwidth dan memory server backend.

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant App as Backend API
    participant S3 as Object Storage (AWS S3)

    Client->>App: 1. Request Upload Permission (file metadata)
    App->>App: 2. Generate Presigned Upload URL (Signed HMAC)
    App-->>Client: 3. Return Presigned URL (Valid 15 mins)
    Client->>S3: 4. Direct Binary PUT Upload File
    S3-->>Client: 5. 200 OK Upload Success
```

---

## 6. Ringkasan & Pertanyaan Diskusi Sokratis

1. **Kasus Indexing:** Jika sebuah tabel memiliki query `SELECT * FROM orders WHERE status = 'PENDING' ORDER BY created_at DESC`, index seperti apa yang harus dibuat pada PostgreSQL? Mengapa order kolom pada Composite Index berpengaruh?
2. **Kasus Replikasi:** Jika bisnis membutuhkan sistem transaksi keuangan (Bank/Payment), mode replikasi database apa yang WAKTU (Mandatory) dipilih antar Asynchronous vs Synchronous? Mengapa?
3. **Kasus Proxy:** Mengapa menggunakan PgBouncer dengan mode Transaction Pooling menghemat memori DB secara drastis dibanding membiarkan backend terkoneksi langsung?
