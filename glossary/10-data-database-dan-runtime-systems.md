# 10. Data Engineering, Database Internals, DSA & Runtime Systems

Kumpulan istilah teknis dari topik **Database Engineering**, **Data Engineering**, **Algoritma & Benchmarking**, serta **OS, Concurrency & Testing** agar lebih mudah diingat dan langsung terhubung ke percakapan engineering sehari-hari.

---

## B-Tree vs LSM-Tree (*Storage Engine*)

- **Inti Konsep:** Dua arsitektur utama mesin penyimpanan database di disk. **B-Tree** memperbarui halaman data di tempat (*in-place update*, sangat stabil untuk baca dan *range scan*), sedangkan **LSM-Tree** (*Log-Structured Merge-Tree*) menulis data secara berurutan (*append-only*) ke **MemTable** di RAM lalu menggabungkannya (*flush* & *compaction*) ke file **SSTable** yang *immutable*.
- **Konteks di Dunia Kerja:** *"Workload sensor IoT kita 95% write—pakai engine berbasis LSM-Tree seperti RocksDB atau Cassandra supaya tidak kena bottleneck random I/O B-Tree."*
- **Contoh Nyata:** PostgreSQL dan MySQL InnoDB memakai B-Tree; RocksDB, Pebble, dan Cassandra memakai LSM-Tree.

---

## WAL (*Write-Ahead Log*), Buffer Pool & Dirty Page

- **Inti Konsep:** **Buffer Pool** adalah cache halaman database di RAM. Halaman yang sudah diubah di RAM tetapi belum ditulis ke file tabel utama disebut **Dirty Page**. **WAL** adalah log perubahan berurutan di disk yang wajib di-`fsync` **sebelum** transaksi dianggap `COMMIT`, sehingga data bisa dipulihkan jika listrik mati mendadak.
- **Konteks di Dunia Kerja:** *"Latensi tulis melonjak setiap 5 menit karena checkpoint mem-flush terlalu banyak dirty page dari Buffer Pool sekaligus."*
- **Contoh Nyata:** Saat crash sebelum *checkpoint*, database membaca ulang WAL sejak *checkpoint* terakhir (*crash recovery*) untuk memulihkan transaksi yang sudah `COMMIT`.

---

## MVCC, Table Bloat & Vacuum

- **Inti Konsep:** **MVCC (*Multi-Version Concurrency Control*)** menjaga agar pembaca (`SELECT`) dan penulis (`UPDATE`/`DELETE`) tidak saling memblokir dengan menyimpan beberapa versi baris sekaligus. Versi lama yang sudah kedaluwarsa (*dead tuples*) menumpuk menjadi **Table Bloat** sampai dibersihkan oleh **Autovacuum** (di PostgreSQL) atau *Purge Thread* (di InnoDB).
- **Konteks di Dunia Kerja:** *"Jangan biarkan transaksi `idle in transaction` terbuka berjam-jam, nanti autovacuum tidak bisa membersihkan dead tuples dan ukuran tabel membengkak."*
- **Contoh Nyata:** Tabel antrean yang di-update 1.000 kali per detik membengkak dari `100 MB` menjadi `4 GB` jika `autovacuum` tidak di-tuning.

---

## Query Planner, Cost-Based Optimizer & Hash/Merge Join

- **Inti Konsep:** **Cost-Based Optimizer (CBO)** adalah komponen database yang membaca statistik distribusi data tabel untuk memilih rencana eksekusi termurah (*execution plan*), termasuk memilih algoritma `JOIN`: **Nested Loop** (cocok untuk tabel luar kecil + index), **Hash Join** (bangun hash table di RAM), atau **Merge Join** (dua sisi sudah terurut).
- **Konteks di Dunia Kerja:** *"Query ini lambat karena statistik tabel belum di-`ANALYZE`, jadi planner salah pilih Nested Loop padahal harusnya Hash Join."*
- **Contoh Nyata:** Menjalankan `EXPLAIN (ANALYZE, BUFFERS)` dan melihat `estimated rows=1` padahal `actual rows=500000`.

---

## Connection Pooling (*Session vs Transaction Pooling*)

- **Inti Konsep:** Teknik menempatkan perantara (seperti **PgBouncer**) di depan database agar ribuan koneksi aplikasi berbagi puluhan koneksi database aktif. Pada **Transaction Pooling**, koneksi DB dikembalikan ke pool segera setelah `COMMIT`/`ROLLBACK` selesai.
- **Konteks di Dunia Kerja:** *"Kita punya 300 pod Kubernetes—aktifkan transaction pooling di PgBouncer supaya Postgres tidak kehabisan RAM karena ribuan proses koneksi."*
- **Contoh Nyata:** 4.000 koneksi klien dari layanan microservice dilayani oleh `default_pool_size = 25` koneksi PostgreSQL.

---

## OLTP vs OLAP & Columnar Storage (Parquet)

- **Inti Konsep:** **OLTP** (*Online Transaction Processing*) melayani transaksi aplikasi harian secara *row-oriented* (PostgreSQL/MySQL), sedangkan **OLAP** (*Online Analytical Processing*) melayani agregasi jutaan baris secara **column-oriented** (BigQuery, ClickHouse, file **Apache Parquet**).
- **Konteks di Dunia Kerja:** *"Jangan jalankan query dashboard bulanan ke DB OLTP produksi; ekspor ke format columnar Parquet di Data Lake dan query lewat OLAP."*
- **Contoh Nyata:** Query `SELECT SUM(amount)` pada file Parquet hanya membaca blok kolom `amount` (*column pruning*) dan melompati blok yang tidak relevan (*predicate pushdown*).

---

## Star Schema & SCD Type 2 (*Slowly Changing Dimension*)

- **Inti Konsep:** **Star Schema** memisahkan **Fact Table** (data peristiwa kuantitatif seperti transaksi) dan **Dimension Table** (konteks seperti profil user/produk). **SCD Type 2** menyimpan perubahan atribut dimensi sebagai baris baru dengan rentang `valid_from`–`valid_to` agar riwayat masa lalu tetap akurat.
- **Konteks di Dunia Kerja:** *"Gunakan SCD Type 2 untuk `dim_customers` supaya transaksi tahun lalu tetap tercatat di tier `Silver` meskipun user-nya sekarang sudah `Gold`."*
- **Contoh Nyata:** Menautkan transaksi di `fct_orders` ke `customer_sk` (*surrogate key*) versi pelanggan pada tanggal transaksi terjadi.

---

## ETL vs ELT & Idempotent Backfill

- **Inti Konsep:** **ETL** (*Extract-Transform-Load*) mengolah data sebelum masuk Warehouse, sedangkan **ELT** (*Extract-Load-Transform*) memuat data mentah dulu lalu mengolahnya di dalam Warehouse dengan SQL (mis. dbt). **Idempotent Backfill** menjamin menjalankan ulang pipeline untuk tanggal yang sama tidak pernah menghasilkan data ganda.
- **Konteks di Dunia Kerja:** *"Pastikan job harian kita idempoten dengan partition overwrite, jadi kalau gagal di tengah malam bisa langsung di-rerun aman."*
- **Contoh Nyata:** Menghapus partisi `dt = '2026-12-10'` lalu mengisinya kembali dalam satu transaksi atomik.

---

## CDC (*Change Data Capture*)

- **Inti Konsep:** Teknik menangkap setiap perubahan `INSERT`, `UPDATE`, dan `DELETE` dari **WAL/Binlog** database secara *near real-time* (mis. memakai **Debezium**) tanpa membebani database produksi dengan query polling berkala.
- **Konteks di Dunia Kerja:** *"Pakai log-based CDC ke Kafka supaya Data Warehouse dan Elasticsearch dapat update real-time termasuk event hard delete."*
- **Bedanya dengan Outbox Pattern:** CDC membaca skema internal tabel langsung dari WAL, sedangkan *Transactional Outbox* menulis payload event khusus ke tabel `outbox` oleh aplikasi.

---

## Watermark, Windowing & Late Data (*Stream Processing*)

- **Inti Konsep:** Pada *Stream Processing* (Flink/Kafka Streams), **Windowing** membagi aliran event tak terbatas menjadi potongan waktu (*Tumbling/Sliding/Session*). **Watermark** adalah batas waktu kesabaran sistem sebelum menutup window; event yang tiba setelah watermark disebut **Late Data**.
- **Konteks di Dunia Kerja:** *"Agregasi metrik wajib pakai Event Time dengan watermark 30 detik supaya sinyal HP yang putus sebentar tidak mengacaukan grafik."*
- **Contoh Nyata:** Event transaksi pukul `10:00:10` yang baru sampai ke server pukul `10:00:25` tetap masuk ke window `[10:00–10:01)` selama watermark belum lewat.

---

## Data Lakehouse & Time Travel

- **Inti Konsep:** Arsitektur yang menambahkan lapisan metadata transaksi **ACID** (seperti **Apache Iceberg** atau **Delta Lake**) di atas file Parquet pada Object Storage (S3/GCS). Fitur **Time Travel** memungkinkan query membaca kondisi tabel pada snapshot/waktu masa lalu.
- **Konteks di Dunia Kerja:** *"Dengan Iceberg di S3, kita bisa `MERGE` data CDC secara ACID dan melakukan Time Travel kalau pipeline kemarin sempat salah transformasi."*
- **Contoh Nyata:** Menjalankan `SELECT * FROM orders TIMESTAMP AS OF '2026-12-16 09:00:00'` untuk audit.

---

## Data Contract & Write-Audit-Publish (WAP)

- **Inti Konsep:** **Data Contract** adalah perjanjian skema & SLA antara tim produser (backend) dan konsumer (data/ML) yang divalidasi di CI/CD. **Write-Audit-Publish (WAP)** adalah pola menulis hasil pipeline ke cabang staging dulu, menjalankan tes kualitas, baru mempublikasikannya ke produksi jika lolos.
- **Konteks di Dunia Kerja:** *"Terapkan Data Contract dan WAP supaya perubahan tipe kolom di backend tidak diam-diam merusak dashboard revenue."*
- **Contoh Nyata:** Pipeline menahan publikasi tabel `fct_orders` karena tes `not_null` atau `unique` gagal di tahap *Audit*.

---

## Monotonic Stack/Queue, Knapsack, Sweep Line & Kadane

- **Inti Konsep:** Pola algoritma klasik untuk efisiensi waktu:
  - **Monotonic Stack/Queue:** Menjaga elemen stack/deque selalu terurut untuk mencari elemen lebih besar/kecil berikutnya atau nilai maksimum window dalam `O(n)`.
  - **Knapsack (0/1 & Unbounded):** Pola *Dynamic Programming* untuk memilih kombinasi nilai optimal di bawah batas kapasitas `W`.
  - **Sweep Line:** Mengubah rentang `[start, end)` menjadi event `+1/-1` dan menyapunya secara terurut untuk menghitung konkurensi puncak dalam `O(n log n)`.
  - **Kadane's Algorithm:** Mencari jumlah subarray berurutan terbesar dalam `O(n)` waktu dan `O(1)` memori meskipun ada angka negatif.
- **Konteks di Dunia Kerja:** *"Untuk menghitung jumlah maksimum room atau user aktif bersamaan dari log sesi, cukup pakai Sweep Line `O(n log n)`."*

---

## Cache Line, False Sharing & Page Fault

- **Inti Konsep:** CPU mengambil memori dari RAM per blok **64 byte (Cache Line)**. **False Sharing** terjadi ketika dua thread di core berbeda memodifikasi dua variabel terpisah yang kebetulan berada di Cache Line yang sama, membuat cache saling membatalkan. **Page Fault** terjadi saat program mengakses halaman memori virtual yang belum dipetakan ke RAM (atau harus diambil dari disk/swap pada *Major Page Fault*).
- **Konteks di Dunia Kerja:** *"Loop paralelnya melambat bukan karena mutex, tapi karena dua goroutine terus-menerus menulis ke elemen array yang bersebelahan dan kena false sharing."*

---

## Non-Blocking I/O (`epoll`/`kqueue`) & Bounded Backpressure

- **Inti Konsep:** **`epoll`/`kqueue`** adalah mekanisme OS agar satu thread dapat memantau puluhan ribu koneksi jaringan sekaligus dan hanya bangun ketika ada socket yang siap dibaca/ditulis. **Bounded Backpressure** adalah teknik membatasi ukuran antrean/worker pool agar server menolak atau memperlambat beban berlebih sebelum kehabisan RAM (*OOM*).
- **Konteks di Dunia Kerja:** *"Jangan spawn goroutine tanpa batas di handler—pakai bounded worker pool supaya ada backpressure saat traffic melonjak."*

---

## Test Doubles (*Stub vs Mock vs Fake*) & Clock Injection

- **Inti Konsep:** **Stub** mengembalikan nilai tetap, **Mock** memverifikasi ekspektasi pemanggilan ketat (berisiko *over-mocking*), sedangkan **Fake** adalah implementasi ringan yang berfungsi nyata (mis. *In-Memory Repository*). **Clock Injection** menyuntikkan fungsi waktu (`FakeClock`) agar test yang bergantung pada TTL/kedaluwarsa berjalan deterministik dalam `< 1 ms` tanpa `sleep()`.
- **Konteks di Dunia Kerja:** *"Ganti `time.Sleep` dan `time.Now()` di unit test dengan Clock Injection supaya CI tidak pernah flaky."*
