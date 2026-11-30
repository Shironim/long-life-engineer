User prompt:

Aku mau belajar dari fundamental lagi di software engineering, antara belajar DSA atau belajar system design, yang mana dulu ya? dan mulai dari mana?

Gemini response: 

Pilihan antara **DSA (Data Structures & Algorithms)** dan **System Design** tidak punya urutan baku—keduanya bekerja di level abstraksi yang berbeda. Urutan terbaik bergantung pada *bottleneck* utama yang ingin kamu selesaikan saat ini:

* **Mulai dari System Design dulu** jika prioritasmu adalah dampak langsung ke pekerjaan dan arsitektur produksi (mengatasi *bottleneck* database, merancang *caching*, menjaga reliabilitas layanan).
* **Mulai dari DSA dulu** jika prioritasmu adalah menembus *technical interview* perusahaan teknologi global (live coding / online assessment) atau memperbaiki intuisi efisiensi di level kode dan memori.

Jika kamu sudah terbiasa membangun aplikasi produksi dan ingin memperkuat fundamental secara menyeluruh, **pendekatan paralel (70/30)** biasanya jauh lebih efektif: fokus 70% pada prioritas utama, dan sisihkan 30% untuk jalur satunya. Alasannya teknis: banyak konsep System Design berdiri di atas DSA. Memahami *B-Tree* dan *Hash Table* di DSA membuatmu benar-benar mengerti cara kerja *database indexing* dan *consistent hashing* di System Design, bukan sekadar menghafal istilah.

## Perbandingan Fokus

| Aspek | DSA | System Design |
| --- | --- | --- |
| **Level Abstraksi** | Mikro (dalam satu proses/memori) | Makro (antar layanan, jaringan, dan disk) |
| **Masalah Utama** | Efisiensi waktu komputasi & penggunaan memori | Skalabilitas, ketersediaan (*availability*), konsistensi data, dan latensi |
| **Kapan Paling Krusial** | *Coding interview*, pemrosesan data berat, pembuatan *library*/parser | Merancang arsitektur backend, *load testing*, menangani lonjakan trafik |
| **Jebakan Umum** | Menghafal solusi LeetCode tanpa paham pola dan *trade-off* memori | Menghafal diagram arsitektur ("pasang Kafka/Redis") tanpa paham *failure mode*-nya |

---

## Mulai dari Mana?

### Jalur 1: Fundamental DSA (Fokus pada Pola)

Jangan langsung mengerjakan soal acak. Pelajari berdasarkan pola agar transfer pengetahuannya tinggi:

1. **Analisis Kompleksitas (Big-O):** Pahami *time* dan *space complexity*, termasuk *trade-off* antara menghemat CPU vs menghemat RAM.
2. **Struktur Data Inti:** Array & String, Hash Map, Stack & Queue, Linked List, Tree (terutama Binary Tree/BST), Heap (Priority Queue), dan Graph.
3. **Pola Algoritma Utama:** *Two Pointers*, *Sliding Window*, *Binary Search*, *BFS/DFS* (traversal), dan dasar *Dynamic Programming*.
4. **Sumber Belajar:** Gunakan **NeetCode 150** untuk latihan terstruktur per pola, atau baca *Grokking Algorithms* jika butuh penyegaran visual yang cepat sebelum masuk ke kode.

### Jalur 2: Fundamental System Design (Fokus pada Mekanisme)

Hindari langsung melompat ke studi kasus "Design Twitter/Uber". Bangun dari komponen dasarnya agar kamu tahu *kapan* sebuah desain akan gagal:

1. **Jaringan & Penyimpanan (Storage Internals):** Cara kerja HTTP/TCP, DNS, bagaimana database menyimpan data di disk (*B-Tree* vs *LSM-Tree*), *Indexing*, serta konsep transaksi (ACID vs BASE).
2. **Pola Skalabilitas & Performa:** Strategi *Caching* (dan masalah *cache invalidation*), *Load Balancing*, *Rate Limiting*, serta *Asynchronous Processing* (Message Queue/Worker).
3. **Sistem Terdistribusi Dasar:** *Replication*, *Sharding/Partitioning*, *CAP Theorem* (dan dampaknya pada konsistensi data nyata), serta *Observability* (metrics, logging, tracing).
4. **Sumber Belajar:** ***Designing Data-Intensive Applications* (DDIA)** oleh Martin Kleppmann adalah standar emas untuk memahami mekanisme mendalam di balik database dan sistem terdistribusi. Jika ingin format yang lebih ringkas dan visual untuk latihan arsitektur, gunakan ***System Design Interview* (Vol. 1 & 2)** oleh Alex Xu.

User prompt:

Buatkan rencana belajar fundamental software engineering selama 4 minggu dengan pembagian materi harian atau mingguan.

Gemini response: 

Rencana ini menggunakan pendekatan **paralel terintegrasi** dengan estimasi waktu **60–90 menit di hari kerja** dan **2–3 jam di hari Sabtu**. Materinya disusun agar konsep DSA yang kamu pelajari langsung terhubung dengan mekanisme System Design di minggu yang sama.

## Minggu 1: Memori, Hashing, & Storage Internals

Fokus minggu ini adalah memahami bagaimana data disimpan, dicari, dan diakses—baik di RAM (DSA) maupun di disk (Database).

| Hari | Fokus | Materi & Target Latihan |
| --- | --- | --- |
| **Senin** | DSA | **Big-O & Arrays/Strings:** Analisis *time/space complexity* dan *memory locality*. Kerjakan 3 soal pola *Two Pointers*. |
| **Selasa** | System Design | **Jaringan Dasar:** Siklus HTTP/1.1 vs HTTP/2 vs HTTP/3, TCP handshake, DNS resolution, dan *keep-alive*. |
| **Rabu** | DSA | **Hash Map & Sliding Window:** Cara kerja *hashing* dan *collision resolution*. Kerjakan 3 soal *Hash Map* & *Sliding Window*. |
| **Kamis** | System Design | **Database Storage Engine:** Perbedaan mekanisme *B-Tree* (PostgreSQL/MySQL) vs *LSM-Tree* (Cassandra/RocksDB) saat *read/write*. |
| **Jumat** | System Design | **Indexing:** *Clustered vs Non-Clustered Index*, *Composite Index* (urutan kolom), dan membaca `EXPLAIN ANALYZE`. |
| **Sabtu** | Praktik | **Mini-Lab:** Uji query tanpa index vs pakai composite index pada tabel berisi minimal 100.000 baris data, lalu catat perubahan *execution plan*-nya. |
| **Minggu** | Istirahat | Review catatan singkat (15 menit) tanpa ngoding. |

---

## Minggu 2: Struktur Linear, Caching, & Traffic Control

Fokus minggu ini adalah mengelola aliran data dan memori terbatas.

| Hari | Fokus | Materi & Target Latihan |
| --- | --- | --- |
| **Senin** | DSA | **Stack & Queue:** Implementasi dan penggunaan praktis (*monotonic stack*). Kerjakan 3 soal. |
| **Selasa** | System Design | **Caching:** Pola *Cache-Aside*, *Write-Through*, *Write-Back*, serta masalah nyata (*cache stampede*, *penetration*, *avalanche*). |
| **Rabu** | DSA | **Linked List & Binary Search:** Manipulasi pointer dan *Binary Search on Answer*. Kerjakan 3 soal. |
| **Kamis** | System Design | **Load Balancing & Proxy:** Algoritma *Round Robin*, *Least Connections*, *L4 vs L7 Load Balancer*, dan *Health Checks*. |
| **Jumat** | System Design | **Rate Limiting:** Mekanisme *Token Bucket*, *Leaky Bucket*, dan *Sliding Window Log* beserta *trade-off* memorinya. |
| **Sabtu** | Praktik | **Jembatan DSA–SD:** Implementasikan **LRU Cache** dari nol (kombinasi *Hash Map* + *Doubly Linked List*) dan rancang skema *Rate Limiter* sederhana menggunakan Redis. |
| **Minggu** | Istirahat | Review catatan minggu 1–2. |

---

## Minggu 3: Trees, Graphs, & Sistem Asinkron

Fokus minggu ini adalah struktur data non-linear dan pemrosesan data berskala besar secara terdistribusi.

| Hari | Fokus | Materi & Target Latihan |
| --- | --- | --- |
| **Senin** | DSA | **Binary Tree & BST:** Traversal (DFS: *preorder/inorder/postorder*, BFS: *level-order*). Kerjakan 3 soal. |
| **Selasa** | System Design | **Asynchronous Processing:** *Message Queue* vs *Pub/Sub*, *Backpressure*, *Dead Letter Queue (DLQ)*, dan *at-least-once delivery*. |
| **Rabu** | DSA | **Heap (Priority Queue):** Cara kerja *Min/Max Heap* untuk masalah *Top-K* dan *scheduling*. Kerjakan 3 soal. |
| **Kamis** | System Design | **Replication & Sharding:** *Leader-Follower replication*, *replication lag*, strategi *sharding*, dan *Consistent Hashing*. |
| **Jumat** | DSA | **Graph Dasar:** Representasi *Adjacency List*, BFS/DFS pada graph, dan *Topological Sort* (untuk dependensi/DAG). Kerjakan 2–3 soal. |
| **Sabtu** | Praktik | **Studi Kasus Arsitektur:** Rancang sistem *Background Job Processor* atau *Notification Service* di kertas/whiteboard. Tentukan titik kegagalan (*single point of failure*) dan cara pemulihannya. |
| **Minggu** | Istirahat | Evaluasi topik mana yang paling lambat dipahami. |

---

## Minggu 4: Konsistensi Data, Optimasi, & Sintesis

Fokus minggu ini adalah menangani *edge case* pada sistem terdistribusi dan pola algoritma tingkat lanjut.

| Hari | Fokus | Materi & Target Latihan |
| --- | --- | --- |
| **Senin** | DSA | **Recursion & Backtracking:** Memahami *call stack* dan pohon keputusan. Kerjakan 2–3 soal (*Subsets*, *Permutations*). |
| **Selasa** | System Design | **Transaksi & Konsistensi:** ACID, *Isolation Levels* (*Read Committed*, *Repeatable Read*, *Serializable*), serta anomali (*dirty read*, *phantom read*, *write skew*). |
| **Rabu** | DSA | **Dynamic Programming (1D):** Konsep *memoization* vs *tabulation* (*Climbing Stairs*, *House Robber*, *Coin Change*). Kerjakan 2–3 soal. |
| **Kamis** | System Design | **Distributed Trade-offs:** CAP & PACELC Theorem, *Idempotency Key* (krusial untuk pembayaran/API), dan *Distributed Locking*. |
| **Jumat** | System Design | **Observability:** *Structured Logging*, *Metrics* (RED/USE method), dan *Distributed Tracing*. |
| **Sabtu** | Praktik | **Simulasi Akhir:** 1 jam *timed coding* (2 soal acak level Medium dari pola minggu 1–4) + 1 jam merancang 1 sistem *end-to-end* (misal: *URL Shortener* atau *E-commerce Checkout* dengan fokus pada *inventory locking*). |
| **Minggu** | Istirahat | Tentukan fokus bulan berikutnya berdasarkan hasil simulasi Sabtu. |

---

**Aturan Main agar Rencana Ini Efektif:**

* **Batas waktu soal DSA:** Jika buntu lebih dari 25 menit pada satu soal, berhenti. Baca solusinya, pahami polanya, tutup solusinya, lalu tulis ulang kodenya dari nol.
* **Uji pemahaman System Design:** Setiap selesai membaca satu konsep (misal *Caching* atau *Sharding*), wajib tulis 2 hal: **kapan ini harus dipakai** dan **bagaimana cara ini gagal di produksi**.

Dari keempat minggu di atas, apakah ada bagian yang menurutmu terlalu padat atau ingin disesuaikan dengan jam kerjamu?

User prompt:

setelah aku belajar ini, apa yang menjadi indikator bahwa aku sudah mengerti, sudah paham, menguasai materinya per point ini?

Gemini response: 

Untuk mengukur pemahaman secara objektif, pisahkan indikatornya ke dalam 3 level:

* **Mengerti:** Bisa menjelaskan konsep dengan bahasa sendiri tanpa melihat catatan.
* **Paham:** Bisa mengimplementasikan atau menerapkannya untuk menyelesaikan kasus standar.
* **Menguasai:** Bisa memprediksi *kapan* konsep itu gagal/lambat, menghitung *trade-off*-nya, dan men-debug anomalinya.

Di bawah ini adalah tolok ukur konkret (**level Paham hingga Menguasai**) untuk setiap poin dalam rencana 4 minggu tersebut. Jika kamu bisa melakukan atau menjawab poin di kolom kanan tanpa membuka Google, berarti materi tersebut sudah tuntas.

---

## Minggu 1: Memori, Hashing, & Storage Internals

| Topik | Indikator Nyata Penguasaan |
| --- | --- |
| **Big-O & Arrays/Strings** | Bisa menghitung *time* dan *space complexity* sebelum menulis kode; bisa menjelaskan kenapa iterasi array berurutan lebih cepat dari *linked list* (*CPU cache locality*); mampu menyelesaikan soal *Two Pointers* baru (level Medium) dalam < 25 menit. |
| **Jaringan Dasar** | Bisa men-trace perjalanan 1 request HTTP dari DNS lookup hingga response diterima; bisa menjelaskan kenapa HTTP/2 menyelesaikan *head-of-line blocking* di layer aplikasi, tetapi masih terhambat di layer TCP. |
| **Hash Map & Sliding Window** | Bisa menjelaskan bagaimana *hash collision* menurunkan performa lookup dari $O(1)$ menjadi $O(n)$; bisa menentukan kondisi *expand* dan *shrink* pada *Sliding Window* tanpa *off-by-one error*. |
| **Storage Engine** | Bisa menjelaskan secara mekanis kenapa *LSM-Tree* unggul di *write-heavy workload* (append-only) namun punya biaya *read amplification* dan *compaction*, sedangkan *B-Tree* sebaliknya. |
| **Indexing** | Bisa membaca output `EXPLAIN ANALYZE` (membedakan *Seq Scan*, *Index Scan*, *Index Only Scan*); bisa menjelaskan kenapa *composite index* `(A, B)` tidak terpakai jika query hanya memfilter kolom `B`. |

---

## Minggu 2: Struktur Linear, Caching, & Traffic Control

| Topik | Indikator Nyata Penguasaan |
| --- | --- |
| **Stack & Queue** | Bisa langsung mengenali pola masalah yang butuh *Monotonic Stack* (misal: *Next Greater Element*); paham perbedaan performa Queue menggunakan array biasa ($O(n)$ saat dequeue) vs *circular buffer* / *linked list* ($O(1)$). |
| **Caching** | Bisa memilih strategi (*Cache-Aside* vs *Write-Through*) berdasarkan rasio *read/write*; bisa merancang solusi konkret untuk mencegah *cache stampede* (misal: *distributed lock* atau *probabilistic early expiration*). |
| **Linked List & Binary Search** | Bisa memanipulasi pointer (misal: *reverse linked list*, deteksi *cycle*) tanpa *null pointer* atau *infinite loop*; bisa menerapkan *Binary Search* pada rentang jawaban (*Binary Search on Answer*), bukan hanya array terurut. |
| **Load Balancing & Proxy** | Bisa memutuskan kapan harus memakai L4 Load Balancer (butuh throughput tinggi/latensi minimal, protokol non-HTTP) vs L7 (butuh routing berbasis URL, header, atau cookie). |
| **Rate Limiting** | Bisa menghitung estimasi pemakaian RAM untuk *Sliding Window Log* vs *Token Bucket* jika ada 1 juta user aktif; bisa menunjukkan celah *burst traffic* 2x lipat pada batas waktu algoritma *Fixed Window*. |

---

## Minggu 3: Trees, Graphs, & Sistem Asinkron

| Topik | Indikator Nyata Penguasaan |
| --- | --- |
| **Binary Tree & BST** | Bisa menulis DFS (rekursif maupun iteratif) dan BFS tanpa melihat referensi; bisa menjelaskan kenapa BST yang tidak seimbang (*skewed*) performanya jatuh menjadi $O(n)$. |
| **Asynchronous Processing** | Bisa membedakan kapan pakai *Message Queue* (1 pesan diproses 1 worker) vs *Pub/Sub* (1 pesan ke banyak consumer); tahu cara menangani pesan gagal terus-menerus (*poison pill*) dengan *Dead Letter Queue* dan *exponential backoff*. |
| **Heap (Priority Queue)** | Bisa membuktikan kenapa mencari *Top-K* elemen menggunakan Heap berbiaya $O(N \log K)$, sehingga jauh lebih hemat dibanding melakukan *sorting* penuh $O(N \log N)$ saat $N$ sangat besar. |
| **Replication & Sharding** | Bisa menjelaskan skenario *read-after-write inconsistency* akibat *replication lag* dan cara mitigasinya; paham kenapa `hash(key) % N` berantakan saat jumlah server berubah, dan bagaimana *Consistent Hashing* meminimalkan perpindahan data. |
| **Graph Dasar** | Bisa memodelkan masalah nyata (seperti dependensi *task* atau rute jaringan) ke *Adjacency List*; bisa mengimplementasikan deteksi *cycle* pada *directed graph* dan *Topological Sort*. |

---

## Minggu 4: Konsistensi Data, Optimasi, & Sintesis

| Topik | Indikator Nyata Penguasaan |
| --- | --- |
| **Recursion & Backtracking** | Bisa menggambar *decision tree* di kertas sebelum coding, menentukan *base case* dengan tepat, dan tahu cabang mana yang bisa dipangkas (*pruning*) agar tidak *Time Limit Exceeded*. |
| **Transaksi & Konsistensi** | Bisa mensimulasikan 2 transaksi bersamaan yang memicu *lost update* atau *write skew*, lalu menentukan *isolation level* atau strategi *locking* (`SELECT FOR UPDATE` vs *optimistic locking*) yang tepat untuk mencegahnya. |
| **Dynamic Programming (1D)** | Bisa merumuskan definisi *state* dan *recurrence relation* dari soal baru, lalu mengubah solusi *top-down* (memoization) ke *bottom-up* (tabulation) untuk menghemat memori *call stack*. |
| **Distributed Trade-offs** | Bisa menjelaskan kenapa *Idempotency Key* wajib ada di API pembayaran saat terjadi *network timeout*; tahu skenario gagalnya *Distributed Lock* (misal: proses terhenti karena GC pause hingga *lock* kedaluwarsa, lalu 2 worker menulis data bersamaan). |
| **Observability** | Bisa membedakan informasi apa yang harus masuk ke *Log* (event diskrit), *Metric* (agregasi numerik/alerting), dan *Trace* (bottleneck antar-layanan); paham kenapa *p99 latency* jauh lebih penting daripada *average latency*. |

---

## Uji Validasi Terakhir (Tes 5 Menit)

Untuk memastikan kamu tidak terjebak ilusi kompetensi (*merasa paham karena baru selesai baca*):

1. **DSA:** Ambil 1 soal acak dari pola yang kamu pelajari 1 minggu lalu. Jika kamu bisa mengidentifikasi polanya dalam 5 menit pertama, berarti polanya sudah menempel.
2. **System Design:** Ambil 1 komponen (misal: Redis atau Kafka), lalu jawab pertanyaan: *"Apa yang terjadi pada aplikasi jika komponen ini mati mendadak selama 30 detik, atau latensinya naik dari 2 ms menjadi 2 detik?"*

Mau aku buatkan **checklist evaluasi mandiri** (dalam format Markdown) atau **set pertanyaan kuis cepat** untuk menguji level awalmu di Minggu 1 sekarang?

User prompt:

Bisa buatkan daftar materi DSA, System Design, dan design pattern yang menjadi fondasi aku harus kuasai untuk menjadi software engineer

Gemini response: 

Daftar ini menyaring materi yang paling sering terpakai di dunia kerja nyata dan *technical interview*, tanpa memasukkan teori akademis yang jarang relevan di produksi.

## 1. Data Structures & Algorithms (DSA)

Fokus pada efisiensi eksekusi, penggunaan memori, dan pengenalan pola masalah.

* **Analisis Kompleksitas:** Big-O (*Time* & *Space Complexity*), *Amortized Analysis*, dan *CPU Cache Locality*.
* **Struktur Data Linear:** Array & Dynamic Array, String, Linked List (Singly/Doubly), Stack, Queue, dan Deque.
* **Struktur Data Hashing:** Hash Map / Hash Table, Hash Set, dan mekanisme *collision resolution*.
* **Struktur Data Non-Linear:** Binary Tree, Binary Search Tree (BST), Heap (Priority Queue), Trie (Prefix Tree), dan Graph (*Adjacency List* & *Matrix*).
* **Pola Algoritma Inti:**
* *Two Pointers* & *Sliding Window*
* *Binary Search* (termasuk *Binary Search on Answer*)
* *Sorting* (Merge Sort, Quick Sort, dan *Custom Comparator*)
* *Traversal* (BFS & DFS pada Tree dan Graph)
* *Recursion* & *Backtracking*
* *Topological Sort* (untuk dependensi/DAG) & *Shortest Path* (Dijkstra dasar)
* *Greedy* & *Dynamic Programming* (1D & 2D dasar: *memoization* vs *tabulation*)



---

## 2. System Design

Fokus pada bagaimana komponen saling berkomunikasi, menyimpan data, menskalakan trafik, dan bertahan saat terjadi kegagalan.

* **Jaringan & Komunikasi:** DNS, TCP vs UDP, HTTP/1.1–3, TLS, WebSockets, Server-Sent Events (SSE), serta *trade-off* REST vs gRPC vs GraphQL.
* **Database & Storage:**
* *Storage Engine:* B-Tree vs LSM-Tree.
* *Relational (SQL):* Normalization vs Denormalization, Indexing (*B-Tree*, *Composite*, *Covering*), membaca `EXPLAIN ANALYZE`, ACID, *Isolation Levels*, dan *Locking* (Optimistic vs Pessimistic).
* *NoSQL & Object Storage:* Key-Value, Document, Wide-Column, serta Blob/Object Storage.


* **Skalabilitas & Performa:**
* *Caching:* Cache-Aside, Write-Through, Write-Back, *eviction policy* (LRU/LFU), serta mitigasi *cache stampede* dan *invalidation*.
* *Traffic Control:* Load Balancing (L4 vs L7), CDN, Rate Limiting (*Token Bucket*, *Sliding Window*), dan *Connection Pooling*.


* **Sistem Terdistribusi & Reliabilitas:**
* *Data Scaling:* Replication (*Leader-Follower*, *replication lag*), Sharding/Partitioning, dan *Consistent Hashing*.
* *Asynchronous Processing:* Message Queue vs Pub/Sub, *Backpressure*, *Dead Letter Queue (DLQ)*, dan *at-least-once delivery*.
* *Resilience & Consistency:* CAP/PACELC Theorem, *Idempotency Key*, *Distributed Locking*, *Circuit Breaker*, dan *Retry with Exponential Backoff*.
* *Observability:* *Structured Logging*, *Metrics* (p95/p99 latency, error rate), dan *Distributed Tracing*.



---

## 3. Design Patterns

Fokus pada keterbacaan, modularitas, dan kemudahan pemeliharaan kode (*maintainability*). Kuasai prinsip dasarnya dulu sebelum menghafal pola spesifik.

* **Prinsip Fondasi (Wajib Sebelum Pattern):** SOLID, *Composition over Inheritance*, Dependency Injection (DI), dan *Separation of Concerns*.
* **Creational (Cara Membuat Objek):**
* **Factory Method:** Memisahkan logika instansiasi objek agar kode klien tidak terikat pada kelas konkret.
* **Builder:** Menyusun objek kompleks dengan banyak parameter opsional secara bersih.
* **Singleton:** Memastikan satu *instance* global (misal: *database connection pool*)—sekaligus paham risikonya terhadap *testing* dan *global state*.


* **Structural (Cara Menyusun & Menghubungkan Modul):**
* **Adapter:** Menjembatani dua *interface* yang tidak kompatibel (sangat sering dipakai saat membungkus *third-party SDK*).
* **Facade:** Menyediakan antarmuka sederhana di depan subsistem yang rumit.
* **Decorator:** Menambahkan perilaku baru ke objek/fungsi secara dinamis tanpa mengubah kode aslinya.
* **Proxy:** Mengontrol akses ke objek lain (misal: untuk *lazy loading*, *caching*, atau *logging*).


* **Behavioral (Cara Objek Berinteraksi & Mengatur Alur):**
* **Strategy:** Mengganti-ganti algoritma/aturan bisnis saat *runtime* tanpa menumpuk `if-else` (misal: metode pembayaran atau aturan diskon).
* **Observer:** Mekanisme *event-driven* saat satu perubahan state perlu memicu banyak aksi lain secara terpisah.
* **Chain of Responsibility:** Mengalirkan request melewati serangkaian *handler* berurutan (fondasi dari *HTTP Middleware*).
* **State:** Mengelola perilaku objek yang berubah drastis berdasarkan statusnya (misal: siklus hidup pesanan *Pending → Paid → Shipped*).


* **Pola Arsitektur Praktis (Level Aplikasi):** Repository Pattern, Service Layer, dan Unit of Work.

User Prompt:

apakah ada sumber belajar yang sifatnya pengetahuan, fondasi penjelasannya dulu dari materi DSA, System Design, Design Pattern?

Gemini Response:

Sumber belajar di bawah ini dipilih khusus karena fokus pada **mekanisme dasar, intuisi, dan *trade-off***—bukan sekadar hafalan soal *interview*.

## 1. Data Structures & Algorithms (DSA)

* ***A Common-Sense Guide to Data Structures and Algorithms* (Jay Wengrow):** Pilihan terbaik untuk membangun intuisi. Penjelasannya sangat membumi, minim rumus matematika berat, dan langsung menghubungkan struktur data dengan performa kode sehari-hari.
* ***Grokking Algorithms* (Aditya Bhargava):** Sangat kuat secara visual. Cocok sebagai bacaan pertama untuk memahami konsep *Big-O*, *Hash Table*, *Recursion*, hingga *Graph* secara cepat sebelum masuk ke implementasi.
* **VisuAlgo (visualgo.net):** Situs gratis dari National University of Singapore yang memvisualisasikan cara kerja struktur data dan algoritma langkah demi langkah di memori. Berguna saat kamu kesulitan membayangkan pergerakan *pointer* atau *traversal*.
* **Algorithms, Part I & II (Robert Sedgewick – Coursera / Buku):** Jika ingin fondasi *computer science* yang lebih ketat dan akademis, kursus gratis ini membedah struktur data dari nol beserta analisis performanya.

---

## 2. System Design

* ***Designing Data-Intensive Applications* (Martin Kleppmann):** Standar emas untuk memahami mekanisme di balik layar. Buku ini membedah *storage engine* (B-Tree vs LSM-Tree), replikasi, *partitioning*, transaksi (ACID/Isolation Levels), dan konsistensi sistem terdistribusi secara mendalam.
* ***Understanding Distributed Systems* (Roberto Vitillo):** Lebih ringkas dan terstruktur dibanding DDIA. Sangat cocok dibaca lebih dulu untuk mendapatkan peta besar tentang jaringan, *coordination*, *scalability*, dan *resilience* tanpa tenggelam dalam detail akademis.
* ***High Performance Browser Networking* (Ilya Grigorik – gratis di hpbn.co):** Sumber fondasi terbaik khusus untuk lapisan jaringan (TCP, UDP, TLS, HTTP/1.1 hingga HTTP/3) dan bagaimana protokol tersebut memengaruhi latensi aplikasi.
* **System Design Primer (GitHub – Donne Martin):** Referensi ringkas gratis yang merangkum komponen inti (*caching*, *load balancing*, *sharding*, *CAP theorem*) beserta pro-kontra masing-masing.

---

## 3. Design Patterns & Desain Kode

* **Refactoring.Guru (refactoring.guru/design-patterns):** Referensi gratis terbaik untuk *Design Patterns*. Setiap pola dijelaskan dengan alur yang tepat: **masalahnya apa → kenapa solusi naif gagal → bagaimana polanya bekerja → kapan tidak perlu memakainya**, lengkap dengan contoh kode berbagai bahasa.
* ***Head First Design Patterns* (Eric Freeman & Elisabeth Robson):** Fokus pada *kenapa* prinsip OOP (seperti *Composition over Inheritance* dan SOLID) dibutuhkan sebelum memperkenalkan pola spesifik. Sangat mudah dicerna untuk membangun cara berpikir modular.
* ***A Philosophy of Software Design* (John Ousterhout):** Buku tipis yang membahas fondasi desain perangkat lunak modern—cara mengelola kompleksitas, merancang *interface* yang bersih, dan membedakan modul yang baik (*deep modules*) dari abstraksi yang berlebihan.

---

Kamu tidak perlu membaca semua buku di atas dari halaman pertama sampai terakhir secara berurutan. Gunakan sebagai referensi pendamping sesuai topik yang sedang kamu pelajari (misalnya: baca Bab 3 DDIA saat belajar *Storage Engine*, atau buka Refactoring.Guru saat mulai merapikan kode dengan *Strategy Pattern*).
