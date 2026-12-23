---
type: Case Study
title: "04 — Studi Kasus: Uber / Gojek (Geospatial Tracking & Real-Time Dispatch)"
description: "Platform ride-hailing (Uber, Gojek, Grab) menghadapi masalah unik: jutaan objek (driver) bergerak setiap 3–5 detik, dan penumpang harus dipasangkan dengan driver terdekat dalam hitungan milidetik—bukan sekadar membaca da"
tags:
  - study-case
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 04 — Studi Kasus: Uber / Gojek (Geospatial Tracking & Real-Time Dispatch)

Platform *ride-hailing* (Uber, Gojek, Grab) menghadapi masalah unik: **jutaan objek (driver) bergerak setiap 3–5 detik**, dan penumpang harus dipasangkan dengan driver terdekat dalam hitungan milidetik—bukan sekadar membaca data statis.

---

## 1. Fitur Inti & Persoalan Skala Besar

| Fitur | Persoalan Teknis pada Skala Besar |
| :--- | :--- |
| **Live Driver Location (Update tiap 4 detik)** | 1 juta driver mengirim GPS tiap 4 detik = **250.000 write/detik**. Menulis semua ini ke PostgreSQL akan langsung menjatuhkan database! |
| **Pencarian Driver Terdekat ("Find Nearby")** | Menghitung jarak ke 1 juta driver di setiap request penumpang tidak mungkin selesai dalam `< 50 ms`. |
| **Single-Driver Assignment (Anti Double-Booking)** | Dua penumpang di lokasi berdekatan tidak boleh mendapat driver yang sama pada detik yang sama. |
| **ETA & Rute Terbaik** | Jarak garis lurus (burung terbang) 1 km bisa memakan 15 menit karena ada sungai atau jalan satu arah. |
| **Surge Pricing Dinamis** | Harga harus menyesuaikan keseimbangan *demand* dan *supply* per area secara real-time tanpa loncatan ekstrem. |
| **GPS Drift di Area Gedung Tinggi** | Sinyal GPS sering melompat 30–50 meter ke sisi jalan berlawanan (*opposite lane*), membuat ETA dan rute meleset. |

---

## 2. Bedah 5 Pilar: Mengapa Pilihan Ini Dipakai?

### A. System Design
```mermaid
flowchart LR
    Driver["Driver App (GPS tiap 4s)"] -->|Location Ping| Ingest["Location Ingest Service"]
    Ingest -->|Update In-Memory + TTL 30s| GeoIndex[("In-Memory Spatial Store\n(H3 Hex Grid / Redis Geo)")]
    Rider["Rider App"] -->|Request Ride| Dispatch["Dispatch / Matching Service"]
    Dispatch -->|1. Query Cell Tetangga| GeoIndex
    Dispatch -->|2. Hitung ETA Jalan| Routing["Routing Engine (A* / OSRM)"]
    Dispatch -->|3. Atomic Lock Driver| Lock["Distributed Lock / State DB"]
```
- **Ephemeral In-Memory Geospatial Store:** Posisi driver terkini **tidak** disimpan ke disk SQL setiap 4 detik; cukup diupdate di memori (Redis Geo / klaster in-memory sharded) dengan **TTL 30 detik** (jika driver kehilangan sinyal, otomatis hilang dari peta pencarian). Data historis perjalanan baru ditulis ke storage analitik secara *batch async*.
- **Consistent Hashing per Region / City Shard:** Data driver di Jakarta di-route ke klaster Jakarta; data di Surabaya ke klaster Surabaya (*geographical sharding*).

### B. Data Structure
- **H3 Hexagonal Grid / Quadtree (Spatial Index):** Peta bumi dibagi menjadi sel heksagonal (H3). Mengapa heksagonal lebih disukai Uber daripada kotak (Quadtree/Geohash)? Karena jarak dari pusat heksagon ke seluruh **6 tetangganya sama persis**, tidak ada distorsi sudut!
- **Hash Map (`cellId -> Set<driverId>`):** Mencari driver di sekitar penumpang cukup mengambil `cellId` penumpang + 6 sel tetangganya dalam **`O(1)`**.
- **Ring Buffer:** Menyimpan beberapa titik GPS terakhir tiap driver untuk menghaluskan (*snap-to-road*) sinyal GPS yang melompat-lompat.

### C. Algorithm
- **A\* Search + Contraction Hierarchies:** Setelah saringan H3 menyisakan 10–20 kandidat driver, mesin routing menghitung **waktu tempuh jalan raya (ETA)** yang sebenarnya menggunakan graf jalan berbobot (mempertimbangkan jalan satu arah dan kemacetan real-time).
- **Batched Bipartite Matching (Hungarian / Min-Cost Flow):** Alih-alih langsung memasangkan 1 penumpang dengan 1 driver secara *greedy* (yang bisa menyebabkan driver terjebak menjemput terlalu jauh untuk penumpang berikutnya), dispatch mengumpulkan permintaan selama jendela singkat (misal 2 detik) dan meminimalkan **total waktu jemput** seluruh pasangan di area tersebut.
- **Snap-to-Road (Hidden Markov Model / Viterbi):** Memetakan urutan titik GPS mentah ke segmen jalan yang paling masuk akal secara topologi (driver tidak mungkin melompat melewati tembok atau berbalik arah di jalan tol).
- **EMA (Exponential Moving Average):** Menghitung kecepatan rata-rata ruas jalan dari ping GPS driver yang melintas.

### D. Math
- **Haversine Formula:** Menghitung jarak akurat di permukaan bola bumi untuk penyaringan awal dan perhitungan tarif jarak.
- **Geometri & Proyeksi (*Bearing* + *Point-in-Polygon*):**
  - Menghitung arah gerak (*bearing*) driver dari dua koordinat berturut-turut agar ikon motor/mobil di peta berputar ke arah yang benar.
  - **Geofencing (Ray Casting Algorithm):** Mengecek apakah titik koordinat berada di dalam poligon khusus (misal zona jemput bandara atau area larangan berhenti).
- **Rasio Supply-Demand + Clamping (Surge Pricing):**
  $$\text{Multiplier} = \operatorname{clamp}\left(1.0 + k \cdot \frac{\text{Requests} - \text{AvailableDrivers}}{\text{AvailableDrivers}}, \; 1.0, \; 3.0\right)$$
  Menggunakan `clamp` dan `EMA` memastikan harga tidak melonjak mendadak karena 1–2 request sesaat.

### E. Design Pattern
- **State Machine:**
  - *Driver State:* `OFFLINE -> AVAILABLE -> DISPATCH_OFFERED -> EN_ROUTE -> ON_TRIP` (driver berstatus `DISPATCH_OFFERED` terkunci sementara selama 15 detik agar tidak ditawarkan ke penumpang lain).
  - *Ride State:* `SEARCHING -> DRIVER_ASSIGNED -> ARRIVED -> IN_PROGRESS -> COMPLETED / CANCELLED`.
- **Strategy:** Algoritma *matching* dan *pricing* bisa ditukar per kota atau per jenis layanan (hemat, prioritas, kirim barang) tanpa mengubah alur utama dispatch.
- **Observer:** Event `ride.completed` memicu modul *payment capture*, *driver payout ledger*, *receipt email*, dan *rating prompt* secara terpisah.

---

## 3. Deep-Dive Masalah Tersembunyi di Produksi

1. **Resolusi Grid H3 yang Tepat:** Jika ukuran sel heksagonal terlalu besar (misal radius 10 km), satu sel bisa menampung 50.000 driver (lambat difilter). Jika terlalu kecil (radius 50 m), di daerah pinggiran kota hampir semua sel kosong dan sistem harus memperluas pencarian ke puluhan cincin tetangga. Solusinya adalah memakai resolusi menengah (~1–2 km²) dengan ekspansi cincin adaptif jika kandidat `< K`.
2. **Idempotency Saat Rider Menekan "Pesan" Dua Kali:** Jika koneksi rider melambat dan tombol pesan terkirim 2x, sistem memakai `idempotency_key` pada `POST /rides` agar tidak tercipta 2 pesanan paralel dengan 2 driver berbeda.
3. **Cold Start / Driver Tidak Merespons Offer:** Driver bisa saja sedang di jalan dan tidak sempat menekan "Terima" dalam 15 detik. State Machine otomatis mengembalikan driver ke `AVAILABLE` (atau menandai `UNRESPONSIVE` sementara) dan lanjut menawarkan ke kandidat berikutnya tanpa membuat rider menunggu lama.

---

## 4. Contoh Alur Kritis (Pseudocode *Spatial Cell Filter + Atomic Driver Lock*)

```text
function findAndOfferDriver(riderLat, riderLng, rideId):
    centerCell = h3.geoToCell(riderLat, riderLng, resolution=8)
    searchCells = [centerCell] + h3.neighbors(centerCell)

    candidates = []
    for each cell in searchCells:
        candidates.appendAll(geoStore.getDriversInCell(cell))

    ranked = sortByRoadETA(candidates, riderLat, riderLng)

    for each driver in ranked:
        locked = redis.setIfNotExists("driver_lock:" + driver.id, rideId, ttl=15s)
        if locked:
            sendOfferToDriver(driver.id, rideId)
            return driver.id

    return null
```

---

## 5. Pelajaran Arsitektural untuk Proyek Sehari-Hari

1. **Data Ephemeral Berfrekuensi Tinggi Jangan Masuk DB Transaksional:** Data lokasi/heartbeat yang terus berubah tiap detik cukup di memori dengan TTL; simpan ke DB permanen hanya saat terjadi *state transition* penting (jemput, selesai).
2. **Saring Kasar Dulu dengan Spatial Index, Baru Hitung Akurat:** Gunakan Bounding Box / Grid / Geohash untuk memangkas jutaan kandidat menjadi puluhan, baru jalankan rumus mahal (*Haversine / Routing*).
3. **Batching Singkat Mengalahkan Greedy Instan:** Menunda pencocokan 1–2 detik untuk mengumpulkan sekumpulan permintaan sering menghasilkan alokasi yang jauh lebih adil dan efisien daripada langsung mengunci kandidat pertama.
4. **Lock Sementara dengan TTL untuk Penawaran:** Jika suatu resource sedang "ditawarkan" (*reserved*), selalu beri TTL agar sistem otomatis pulih jika pihak penerima tidak merespons.
