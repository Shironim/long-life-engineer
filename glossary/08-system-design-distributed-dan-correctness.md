# 08. System Design Lanjut, Distributed Correctness & Formal Methods

Istilah-istilah di bagian ini melengkapi dasar-dasar backend dan DevOps di [02-backend-api-dan-data.md](02-backend-api-dan-data.md) serta [03-devops-cloud-dan-reliabilitas.md](03-devops-cloud-dan-reliabilitas.md) dengan topik skala terdistribusi, arsitektur backend modern, jaminan kebenaran (*correctness*), serta radar konsep *formal methods*, *compilers*, dan *concurrency theory*.

---

## A. Networking, Storage & Caching Lanjut

### Service Discovery & L4 vs L7 Load Balancing
- **Inti Konsep:**
  - **Service Discovery:** Mekanisme otomatis agar satu layanan bisa menemukan alamat IP/port layanan lain yang dinamis di cluster tanpa *hardcode* IP.
  - **L4 vs L7 Load Balancing:** *L4 (Transport)* membagi trafik berdasarkan IP & port TCP/UDP tanpa membaca isi pesan (sangat cepat); *L7 (Application)* membaca header/URL HTTP untuk routing cerdas (misal `/api` ke service A, `/images` ke service B).

### Object Storage vs Block Storage vs File Storage & Deduplication
- **Inti Konsep:**
  - **Object Storage (S3/R2):** Menyimpan file sebagai objek + metadata lewat HTTP API; sangat skalabel dan murah untuk gambar, video, dan backup.
  - **Block Storage (EBS):** Penyimpanan mentah berupa blok-blok disk yang ditempel ke satu VM (cepat untuk database).
  - **File Storage (NFS/EFS):** Sistem berkas bersama (*shared folder*) yang bisa diakses banyak server sekaligus.
  - **Deduplication & Large File Uploads:** Menghindari penyimpanan file identik berulang kali (berdasarkan hash konten) dan mengunggah file besar secara bertahap (*multipart/chunked upload*).

### Connection Pooling, Normalization vs Denormalization, & Isolation Levels
- **Inti Konsep:**
  - **Connection Pooling:** Menjaga sejumlah koneksi database tetap terbuka dan siap pakai ulang agar aplikasi tidak perlu melakukan *TCP + TLS + Auth handshake* di setiap query.
  - **Normalization vs Denormalization:** *Normalization* memecah tabel agar tidak ada duplikasi data dan update aman; *Denormalization* sengaja menduplikasi sebagian kolom agar query baca super cepat tanpa banyak `JOIN`.
  - **Isolation Levels:** Tingkat perlindungan transaksi SQL dari gangguan transaksi lain yang berjalan bersamaan (*Read Committed*, *Repeatable Read*, *Serializable*)—makin ketat makin aman, tetapi makin berat *lock*-nya.

### Replication (Leader-Follower, Multi-Leader), Read Replicas, & Sharding
- **Inti Konsep:**
  - **Leader-Follower Replication & Read Replicas:** Satu node *leader* menerima penulisan (`INSERT/UPDATE`), lalu menyinkronkan ke beberapa *follower/read replica* yang melayani query baca (`SELECT`).
  - **Multi-Leader:** Beberapa node bisa menerima penulisan sekaligus (cocok untuk multi-region, tetapi butuh **Conflict Resolution** jika dua user mengubah data yang sama bersamaan).
  - **Sharding & Partitioning:** Memecah satu tabel/database raksasa menjadi bagian-bagian kecil di banyak server (berdasarkan `user_id`, wilayah, atau **Consistent Hashing**) agar kapasitas penyimpanan dan penulisan ikut terdistribusi.

### Cache-Aside, Write-Through, Write-Back, & Eviction Policies (LRU, LFU)
- **Inti Konsep:**
  - **Cache-Aside (Lazy Loading):** Aplikasi cek cache dulu; jika *miss*, ambil dari DB lalu simpan ke cache.
  - **Write-Through:** Setiap penulisan data langsung memperbarui cache dan DB secara bersamaan (cache selalu segar, tulis sedikit lebih lambat).
  - **Write-Back (Write-Behind):** Data ditulis ke cache lebih dulu agar super cepat, lalu disinkronkan ke DB secara asinkron (risiko hilang jika cache crash sebelum flush).
  - **Eviction Policies:** Aturan membuang data saat memori cache penuh—**LRU** (*Least Recently Used*, buang yang paling lama tidak dipakai) vs **LFU** (*Least Frequently Used*, buang yang paling jarang diakses).

---

## B. Messaging, Reliabilitas & Sistem Terdistribusi

### Delivery Guarantees: At-Most-Once, At-Least-Once, & Exactly-Once
- **Inti Konsep:**
  - **At-Most-Once:** Pesan dikirim maksimal sekali (bisa hilang jika jaringan putus, tidak pernah duplikat).
  - **At-Least-Once:** Pesan dijamin sampai dengan cara di-retry bila gagal—artinya **bisa diterima lebih dari sekali** (wajib dipasangkan dengan *Idempotency*).
  - **Exactly-Once:** Efek akhir seolah pesan hanya diproses tepat satu kali (umumnya dicapai melalui *at-least-once delivery* + *idempotent consumer*).

### Saga Pattern (Choreography vs Orchestration)
- **Inti Konsep:** Pola mengelola transaksi bisnis lintas beberapa microservice/database tanpa *distributed lock* dengan memecahnya menjadi rangkaian transaksi lokal beserta **aksi kompensasi** (*undo*) jika salah satu langkah gagal.
  - **Choreography:** Tiap service bereaksi terhadap event service lain secara terdesentralisasi.
  - **Orchestration:** Satu koordinator pusat (**Workflow Orchestration**) mengatur urutan langkah dan memicu kompensasi bila ada yang gagal.

### Bulkheads, Timeouts Everywhere, & Liveness vs Readiness Health Checks
- **Inti Konsep:**
  - **Bulkheads:** Mengisolasi sumber daya (thread pool, connection pool, queue) per fitur/vendor seperti sekat kapal agar kegagalan satu integrasi lambat tidak menghabiskan seluruh pool aplikasi.
  - **Timeouts Everywhere:** Selalu memasang batas waktu pada setiap panggilan jaringan/DB agar thread tidak menggantung selamanya.
  - **Health Checks (Liveness vs Readiness):** *Liveness* mengecek apakah proses aplikasi masih hidup (kalau macet total, *restart* container); *Readiness* mengecek apakah aplikasi siap menerima trafik (kalau DB belum siap, jangan kirim trafik dulu tanpa me-restart container).

### CAP Theorem, Consensus (Raft/Paxos), Clock Skew, & Conflict Resolution
- **Inti Konsep:**
  - **CAP Theorem:** Di sistem terdistribusi, saat jaringan terputus (*Partition*), sistem harus memilih antara menjaga **Consistency** (menolak request daripada memberi data basi) atau **Availability** (tetap menjawab meski data antar-node belum tentu sinkron).
  - **Consensus (Raft / Paxos):** Algoritma agar sekumpulan server sepakat memilih satu *leader* dan urutan log yang sama meski sebagian node mati.
  - **Clock Skew & Ordering:** Jam fisik di dua server berbeda tidak pernah identik persis—sehingga urutan kejadian di sistem terdistribusi tidak bisa hanya mengandalkan timestamp lokal (`Date.now()`).

### Arsitektur & Konsep Backend Modern
- **I/O Bound vs Compute Bound:** *I/O Bound* berarti program paling banyak menunggu jaringan/disk/DB (solusinya async, caching, batching); *Compute Bound* berarti CPU bekerja penuh menghitung (enkripsi, kompresi, ML—solusinya multithreading/worker terpisah).
- **Control Plane vs Data Plane:** *Control Plane* mengurus konfigurasi, routing, dan aturan (jarang berubah, harus sangat konsisten); *Data Plane* meneruskan lalu lintas request pengguna nyata secara super cepat berdasarkan aturan dari control plane.
- **Multithreading & Immutability:** Menjalankan banyak alur eksekusi paralel (*multithreading*) jauh lebih aman dari bug *race condition* bila data dibuat **immutable** (tidak diubah di tempat, melainkan menghasilkan salinan baru).
- **Event-Sourced & Audit Log:** *Audit Log* mencatat siapa melakukan apa dan kapan untuk keamanan; *Event Sourcing* menyimpan seluruh riwayat kejadian (*event*) sebagai sumber kebenaran utama alih-alih hanya menyimpan kondisi akhir.
- **Explicit State Machine:** Mendefinisikan seluruh status dan transisi yang sah secara eksplisit (misal `PENDING -> PAID -> SHIPPED`) agar status mustahil terjadi.
- **AuthN vs AuthZ, Least Privilege, SSL/JWT/OAuth, & Secrets Management:** *AuthN (Authentication)* memverifikasi *"siapa kamu"*; *AuthZ (Authorization)* memeriksa *"kamu boleh melakukan apa"* sesuai prinsip hak minimum (**Least Privilege**).
- **Composable Primitives & Effect-TS:** Membangun logika dari blok bangunan kecil yang mudah digabung (*composable*) dan memodelkan error serta efek samping secara eksplisit di tipe data (seperti pada library `Effect-TS`).
- **Preemptive Pluralization:** Merancang skema sejak awal mendukung jamak (misal satu `user` bisa punya banyak `workspaces` atau `roles`) bila perubahan ke jamak di masa depan mahal, tanpa melakukan *over-engineering* berlebihan.
- **Batching DB Queries:** Menggabungkan ratusan query kecil terpisah menjadi satu query massal untuk memangkas *round-trip* jaringan.
- **Chaos Engineering & Anomaly Detection:** Sengaja menyuntikkan gangguan terkontrol di produksi (*chaos engineering*) untuk menguji ketahanan sistem, serta mendeteksi lonjakan error/trafik tak wajar secara otomatis (*anomaly detection*).
- **Durable Objects & Edge State (misal Cloudflare):** Pola komputasi di mana state dan logika satu entitas (misal satu ruang chat) hidup berdampingan di edge node terdekat pengguna secara terisolasi.
- **NSA CNSA Suite 2.0:** Standar algoritma kriptografi modern (termasuk persiapan *post-quantum cryptography*) untuk keamanan jangka panjang.

---

## C. Systems Correctness, Concurrency & Testing Lanjut

### Liveness, Deadlock Freedom, Livelock, & Starvation
- **Inti Konsep:** Empat istilah kebenaran sistem konkuren:
  - **Liveness:** Jaminan bahwa sesuatu yang baik pada akhirnya pasti terjadi (sistem terus maju, tidak macet selamanya).
  - **Deadlock Freedom:** Kondisi bebas dari kebuntuan di mana Thread A menunggu lock milik Thread B, sementara Thread B menunggu lock milik Thread A.
  - **Livelock:** Dua proses terus aktif bereaksi satu sama lain (seperti dua orang di lorong yang sama-sama menghindar ke arah yang sama berulang kali) sehingga tidak ada yang maju.
  - **Starvation:** Satu proses terus-menerus kalah antrean mendapat CPU/lock sehingga tidak pernah kebagian eksekusi.

### Linearizability vs Serializability
- **Inti Konsep:**
  - **Linearizability:** Jaminan konsistensi **satu objek** secara real-time di sistem terdistribusi—begitu operasi tulis selesai, semua pembaca berikutnya pasti melihat nilai terbaru tersebut.
  - **Serializability:** Jaminan isolasi **transaksi multi-objek** di database bahwa hasil eksekusi paralel beberapa transaksi setara dengan menjalankannya satu per satu secara berurutan.

### Invariants & Vacuously True
- **Inti Konsep:**
  - **Invariants:** Kondisi atau aturan yang **harus selalu benar** di setiap titik waktu program (contoh: `saldo >= 0` atau `total_debit == total_kredit`).
  - **Vacuously True:** Pernyataan logika *"Untuk setiap item X, syarat Y berlaku"* yang dianggap benar secara matematis **hanya karena himpunan X-nya kosong**—jebakan klasik saat tes melewati 0 data dan terlihat "hijau".

### Fuzzing, Property-Based Testing, Golden Tests, & Regression Gates
- **Inti Konsep:**
  - **Property-Based Testing:** Alih-alih menulis 3 contoh input manual, kamu mendefinisikan *sifat/invariant* (misal `decode(encode(x)) === x`) lalu framework menghasilkan ratusan input acak untuk mencoba mematahkannya.
  - **Fuzzing:** Membanjiri program dengan input acak, rusak, atau ekstrem secara otomatis untuk menemukan crash, panic, atau celah memori.
  - **Golden / Snapshot Tests:** Menyimpan output referensi yang benar (*golden file*) lalu membandingkan output kode baru terhadap file tersebut.
  - **Regression Gates:** Pemeriksaan otomatis di CI yang langsung memblokir merge/deploy jika metrik performa atau akurasi turun di bawah ambang batas.

---

## D. Radar Teori Komputasi: Formal Methods, Compilers, PLT & Concurrency

*(Catatan: Setiap istilah di bagian ini adalah satu bidang riset tersendiri. Sebagai software engineer, cukup kenali **intuisinya** sebagai radar kesadaran atas batas dan alat verifikasi ilmu komputer.)*

- **Concurrency Theory:**
  - **FLP Impossibility:** Teorema fundamental bahwa dalam jaringan asinkron (pesan bisa tertunda tanpa batas waktu), tidak ada algoritma konsensus deterministik yang bisa 100% menjamin sepakat jika satu node saja bisa mati.
  - **Quorum Intersection:** Prinsip bahwa himpunan node pembaca dan penulis harus selalu beririsan minimal satu node agar data terbaru tidak pernah terlewat.
  - **Hazard Pointers:** Teknik manajemen memori lock-free agar satu thread tidak menghapus memori yang sedang dibaca thread lain.
  - **Dynamic Partial-Order Reduction (DPOR):** Teknik menguji sistem konkuren dengan memangkas kombinasi urutan eksekusi yang hasilnya ekuivalen agar ruang pencarian bug tidak meledak.
- **Formal Methods & Automata:**
  - **Proof-Carrying Code, Rely-Guarantee, Coinductive Reasoning, Logical Relations, & CEGAR (*Counterexample-Guided Abstraction Refinement*):** Teknik membuktikan secara matematis bahwa program bebas bug tertentu atau memodelkan sistem yang berjalan terus-menerus tanpa henti.
  - **Automata (Büchi Automata, Parity Games, Modal Mu-Calculus, Myhill-Nerode, Stuttering Simulation):** Alat matematis untuk memverifikasi perilaku protokol, sistem reaktif, dan mesin status (*model checking*).
- **Compilers, Language Theory (PLT), & Abstract Interpretation:**
  - **Compilers (Sea-of-Nodes IR, Equality Saturation, Translation Validation, PRE, Defunctionalization):** Teknik di balik kompiler modern untuk mengoptimalkan kode tanpa mengubah maknanya dan memverifikasi hasil kompilasi.
  - **PLT (Algebraic Effects, Full Abstraction, Normalization by Evaluation, Reynolds Abstraction Theorem, Game Semantics):** Fondasi desain bahasa pemrograman modern (misal *Algebraic Effects* yang menginspirasi React Hooks dan penanganan efek terstruktur).
  - **Abstract Interpretation (Galois Connections, Widening Operators, Octagon Domains, Size-Change Termination):** Fondasi di balik *static analyzer* yang dapat membuktikan program tidak akan *null-pointer* atau *infinite loop* tanpa menjalankannya.

---

## E. Konsep Sulit di System Design (Hardest Problems in Distributed Systems)

Istilah dan jebakan nyata yang sering membuat sistem produksi tumbang meski arsitekturnya tampak rapi di atas kertas:

### Two-Phase Commit (2PC)
- **Inti Konsep:** Protokol transaksi terdistribusi di mana koordinator meminta semua database partisipan untuk "siap commit" (*prepare phase*) terlebih dahulu, baru memerintahkan commit serentak (*commit phase*). Jika satu gagal, semua dibatalkan.
- **Konteks di Dunia Kerja:** *"2PC itu blocking—kalau koordinator mati di tengah fase, semua node terkunci; untuk layanan lintas-domain sebaiknya pakai Saga."*

### Causal Consistency
- **Inti Konsep:** Tingkat konsistensi di antara *strong* dan *eventual*: operasi yang memiliki hubungan sebab-akibat (misal komentar balasan muncul setelah komentar induknya) **dijamin terlihat berurutan oleh semua pengguna**, sedangkan event yang tidak berhubungan boleh terlihat dalam urutan berbeda.

### MVCC (Multi-Version Concurrency Control) & Lost Updates
- **Inti Konsep:**
  - **MVCC:** Teknik di database modern (seperti PostgreSQL) untuk menyimpan beberapa versi snapshot suatu baris agar transaksi **baca tidak memblokir tulis, dan tulis tidak memblokir baca**.
  - **Lost Updates:** Bug ketika dua transaksi membaca nilai yang sama (`saldo = 100`), lalu keduanya menulis pembaruan masing-masing sehingga pembaruan pertama tertimpa dan hilang.

### Partial Failures, Split Brain, & Gossip Protocol
- **Inti Konsep:**
  - **Partial Failures:** Di sistem terdistribusi, sebuah node yang **sangat lambat** terlihat identik dari luar dengan node yang **sudah mati**—sehingga sistem harus menentukan *timeout* dan *fencing* yang tepat.
  - **Split Brain:** Bencana ketika jaringan terputus menjadi dua kubu dan **kedua kubu sama-sama merasa dirinya Leader**, lalu menerima penulisan data yang saling bertentangan (dicegah dengan *quorum* dan *fencing token*).
  - **Gossip Protocol:** Protokol penyebaran informasi keanggotaan/status cluster secara desentralisasi mirip penyebaran gosip—tiap node rutin bertukar kabar dengan beberapa node acak hingga seluruh cluster tahu siapa yang hidup/mati.

### Shard Keys, Hot Partitions, & Cross-Shard Queries
- **Inti Konsep:** Tantangan utama *Database Sharding*: memilih **Shard Key** yang seimbang agar satu shard tidak kebanjiran trafik sendiri (**Hot Partition / Hotspot**, misal shard milik selebriti), meminimalkan **Cross-Shard Queries** (query yang terpaksa memindai seluruh shard), dan melakukan **Rebalancing** data saat menambah server baru.

### Cascading Failures, Retry Storm, & Affinity
- **Inti Konsep:**
  - **Cascading Failures & Retry Storm:** Satu layanan hilir melambat -> layanan hulu melakukan *retry* agresif tanpa *backoff/jitter* -> trafik melonjak berkali lipat -> seluruh sistem ikut tumbang berantai.
  - **Session Affinity (Sticky Sessions) & Hashing:** Pada *load balancing*, jumlah request yang sama rata belum tentu berarti beban kerja sama rata; beberapa kasus membutuhkan *consistent hashing* atau *affinity* agar request pengguna yang sama mendarat di node cache yang sama.

### Tail Latency Amplification & Schema Evolution
- **Inti Konsep:**
  - **Tail Latency Amplification:** Jika satu halaman memanggil 20 microservice paralel dan tiap layanan punya latensi **P99** buruk, peluang minimal satu layanan lambat melonjak drastis sehingga seluruh halaman ikut lambat.
  - **Schema Evolution:** Mengubah skema database, API, atau kontrak event (*Protobuf/Avro/JSON*) secara aman saat client atau consumer versi lama masih aktif berjalan di produksi.

### Multi-Region Failover & Disaster Recovery (RPO vs RTO)
- **Inti Konsep:**
  - **RPO (*Recovery Point Objective*):** Batas maksimum **data yang boleh hilang** diukur dalam waktu saat bencana terjadi (misal RPO 5 menit = backup/replikasi minimal tiap 5 menit).
  - **RTO (*Recovery Time Objective*):** Batas maksimum **waktu pemulihan** sampai sistem kembali online setelah bencana (misal RTO 15 menit).
  - **Multi-Region Architecture:** Menjalankan sistem di beberapa wilayah geografis untuk menurunkan latensi lokal dan menyediakan **failover**, dengan tantangan sinkronisasi replikasi serta *conflict resolution*.

### Capacity Planning & Saturation
- **Inti Konsep:** Memprediksi batas kapasitas sistem sebelum antrean (*queueing*), **Saturation** (titik di mana CPU/memori/I/O penuh sehingga latensi melonjak eksponensial), dan biaya membengkak seiring pertumbuhan trafik.

