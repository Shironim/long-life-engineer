# Minggu 3 — Hubungan data dan pekerjaan asinkron

**Target:** menjelajahi hubungan antarentitas dan memahami apa yang terjadi ketika pekerjaan dipindahkan ke worker.

**Pelajaran rinci:** [Tree, graph, dan pekerjaan asinkron](pelajaran/03-relasi-dan-async.md). Baca contoh A dan B sebelum mengerjakan latihan di bawah.

## Sesi 1 — Tree dan traversal

Tree memiliki simpul (*node*) dan relasi parent–child tanpa siklus. Contoh: kategori produk. **DFS** menelusuri satu cabang lebih dalam dahulu; **BFS** menelusuri per tingkat. Keduanya mengunjungi setiap node sekali: `O(V)` waktu untuk tree dengan `V` node. Memori bergantung pada bentuk tree dan cara traversal: DFS rekursif memakai call stack sebesar tinggi tree, BFS memakai queue sebesar lebar tingkat terbesar.

```text
        A
       / \
      B   C
     / \
    D   E
```

BFS menghasilkan `A, B, C, D, E`. DFS preorder kiri dahulu menghasilkan `A, B, D, E, C`.

**Latihan:** tulis BFS dan DFS untuk tree tersebut. Jelaskan mengapa fungsi rekursif perlu *base case*. Uji tree kosong dan satu node.

## Sesi 2 — Graph dan dependensi

Graph dapat memiliki banyak jalur dan siklus. Representasi *adjacency list* menyimpan daftar tetangga per node, dengan ruang `O(V + E)` untuk `V` node dan `E` edge. BFS/DFS memakai `visited` agar tidak berputar selamanya, dengan waktu `O(V + E)` pada adjacency list.

Untuk dependensi `A → B` berarti **A harus selesai sebelum B**. Misal `setup DB → migrasi → mulai aplikasi`. Urutan valid adalah `setup DB, migrasi, mulai aplikasi`. Jika ada `mulai aplikasi → setup DB`, terjadi siklus; tidak ada urutan yang memenuhi semuanya. *Topological sort* hanya berlaku pada graph berarah tanpa siklus.

**Latihan:** gambar dependensi `buat akun → buat pesanan`, `buat produk → buat pesanan`, `buat pesanan → kirim nota`. Tulis dua urutan valid dan satu edge tambahan yang menciptakan siklus.

## Sesi 3 — Queue pekerjaan dan kegagalan

Pekerjaan lama, seperti mengirim email, dapat dipindah dari request utama ke queue. Server menyimpan pekerjaan; worker mengambil dan memprosesnya. Request bisa merespons sebelum email selesai, sehingga “pesanan diterima” dan “email terkirim” adalah dua keadaan berbeda.

```mermaid
flowchart LR
  C[Client] --> A[App]
  A -->|simpan pesanan| D[(Database)]
  A -->|enqueue ID pesanan| Q[(Queue)]
  Q --> W[Worker]
  W --> E[Layanan email]
```

Worker bisa mati setelah mengirim email tetapi sebelum menandai pekerjaan selesai. Queue dapat mengirim ulang pekerjaan; akibatnya email bisa terkirim dua kali. Rancang tindakan yang aman untuk pengulangan bila perlu. Jangan menyatakan “tepat satu kali” hanya karena memakai queue. Jika menyimpan pesanan berhasil tetapi enqueue gagal, kamu juga perlu kebijakan pemulihan; salah satu pendekatan lanjut adalah *transactional outbox*.

**Latihan:** tulis apa yang dilihat pengguna ketika (a) email lambat, (b) worker mati sebelum mengirim, (c) worker mati setelah mengirim tetapi sebelum ack. Tentukan cara memantau pekerjaan gagal.

## Sesi 4 — Praktik gabungan

Buat adjacency list untuk dependensi dari sesi 2. Implementasikan BFS dengan `visited` dan tunjukkan urutan kunjungan dari `buat akun`. Lalu gambar alur pesanan dan email; tandai titik ketika data menjadi persisten dan titik retry mungkin terjadi.

### Periksa hasil

- BFS berhenti pada graph yang mengandung siklus karena node yang sudah dikunjungi tidak masuk lagi.
- Kamu membedakan edge dependensi dari edge navigasi; urutan kerja yang sah tidak sama dengan urutan BFS secara otomatis.
- Diagram menunjukkan bahwa email gagal tidak membatalkan pesanan secara ajaib. Ada status/pencatatan kegagalan dan jalan untuk retry.
- Kamu dapat menjelaskan satu risiko duplikasi dan satu risiko pekerjaan hilang.

**Petunjuk jika macet:** simpan `visited` saat memasukkan node ke queue; untuk kasus email, tulis urutan “simpan, enqueue, kirim, ack” dan letakkan tanda mati di antara langkah.
