---
type: Case Study
title: "02 — Studi Kasus: Discord (Triliunan Pesan, Guild Besar & RBAC)"
description: Berbeda dengan WhatsApp yang fokus pada chat 1-on-1 dan grup kecil, Discord harus menangani satu Server (Guild) dengan ratusan ribu anggota online bersamaan di puluhan channel, plus menyimpan triliunan pesan riwayat perm
tags:
  - study-case
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 02 — Studi Kasus: Discord (Triliunan Pesan, Guild Besar & RBAC)

Berbeda dengan WhatsApp yang fokus pada chat 1-on-1 dan grup kecil, **Discord** harus menangani satu *Server (Guild)* dengan **ratusan ribu anggota online bersamaan** di puluhan channel, plus menyimpan **triliunan pesan riwayat permanen** yang bisa di-scroll mundur bertahun-tahun.

---

## 1. Fitur Inti & Persoalan Skala Besar

| Fitur | Persoalan Teknis pada Skala Besar |
| :--- | :--- |
| **Riwayat Pesan Permanen (Triliunan Baris)** | Menyimpan semua pesan di satu tabel SQL atau partisi berdasarkan `channel_id` saja akan membuat partisi *hot channel* membengkak hingga ratusan GB dan melambat. |
| **ID Pesan Terurut Global Tanpa Koordinasi Pusat** | Auto-increment database tunggal menjadi bottleneck saat jutaan pesan dibuat per detik di seluruh dunia. |
| **Role & Permission Kompleks per Channel** | Mengecek puluhan izin (`SEND_MESSAGES`, `MANAGE_THREADS`, `MENTION_EVERYONE`) per pesan tidak boleh lambat atau boros memori. |
| **Real-Time Broadcast ke 100.000 Anggota** | Jika satu pengumuman dikirim ke channel dengan 200.000 member online, satu server tidak sanggup menanggung semuanya sendirian. |
| **Voice & Video Channel Banyak Orang** | Mengirim stream audio/video langsung antar-semua peserta (*P2P Mesh*) butuh $N(N-1)$ koneksi yang langsung melumpuhkan CPU dan bandwidth user. |

---

## 2. Bedah 5 Pilar: Mengapa Pilihan Ini Dipakai?

### A. System Design
```mermaid
flowchart TD
    Client["Discord Client"] <-->|WebSocket| Gateway["Gateway Cluster (Elixir)"]
    Client -->|POST /messages| API["Message API"]
    API -->|Consistent Hash by channel_id| DataSvc["Data Services (Request Coalescing)"]
    DataSvc -->|Write/Read| Scylla[("ScyllaDB\nPartition: (channel_id, time_bucket)")]
    API -->|Fan-out ke Gateway subscriber| Gateway
```
- **Time-Bucketed Partitioning di ScyllaDB (Migrasi dari Cassandra):** Discord mempartisi pesan berdasarkan pasangan **`(channel_id, bucket)`** (di mana `bucket` adalah jendela waktu 10 hari). Dengan begitu, satu channel aktif berumur 5 tahun tidak menumpuk di satu node disk, dan query *"ambil 50 pesan terbaru"* langsung menyentuh bucket terbaru saja!
- **Data Services Layer (*Request Coalescing*):** Ketika ada pengumuman `@everyone` di server beranggota 500.000 orang, ribuan user membuka channel tersebut di detik yang sama. Lapisan *Data Services* (di Rust) menggabungkan ribuan permintaan identik untuk `(channel_id, bucket)` yang sedang aktif menjadi **1 query tunggal** ke ScyllaDB, lalu membagikan hasilnya ke semua pemanggil.
- **Read-State Terpisah:** Status "belum dibaca" (*unread badge*) tidak disimpan di tiap pesan, melainkan cukup menyimpan **1 pointer `last_read_message_id` + `mention_count` per `(user_id, channel_id)`**.

### B. Data Structure
- **Bitmask Integer (64-bit):** Seluruh 40+ izin role Discord (`READ = 1<<0`, `SEND = 1<<1`, `BAN = 1<<2`, ...) disimpan dalam **satu integer 64-bit** per role.
- **LSM-Tree (di balik ScyllaDB):** Penulisan pesan sangat tinggi (*write-heavy*), dan LSM-Tree mengubah penulisan acak menjadi *sequential append* ke SSTable yang sangat cepat.
- **Member List Tree / Sparse Array:** Untuk server dengan 500.000 anggota, Discord tidak mengirim seluruh daftar 500.000 member ke UI client! Server hanya menyinkronkan potongan jendela daftar member yang sedang terlihat di layar (*lazy list subscription*).

### C. Algorithm
- **Consistent Hashing:** Mengarahkan semua operasi untuk `channel_id` yang sama ke worker *Data Services* yang konsisten agar *request coalescing* dan *in-memory hot cache* mencapai hit rate maksimal.
- **Bit Manipulation (`|`, `&`, `~`):** Menggabungkan izin dari banyak role (`effectivePerm = basePerm | role1 | role2`) dan menimpa izin khusus per-channel (`(perm & ~denyMask) | allowMask`) dalam **`O(1)`**.
- **Binary Search / Range Scan pada Snowflake ID:** Karena Snowflake ID selalu naik terhadap waktu, mencari pesan di sekitar tanggal tertentu cukup mengonversi tanggal ke ID batas lalu melakukan range scan di bucket terkait.

### D. Math
- **Snowflake ID (Bit Packing 64-bit):**
  $$\text{ID} = (\text{timestamp\_ms} \ll 22) \mid (\text{worker\_id} \ll 17) \mid (\text{process\_id} \ll 12) \mid \text{sequence}$$
  - **41 bit pertama:** Timestamp milidetik (tahan ~69 tahun).
  - **10 bit berikutnya:** ID mesin/worker (hingga 1.024 node menghasilkan ID paralel tanpa koordinasi!).
  - **12 bit terakhir:** Counter lokal (hingga 4.096 ID per milidetik per worker).
- **Gateway Sharding Formula (Modulo):**
  $$\text{shard\_id} = (\text{guild\_id} \gg 22) \bmod \text{num\_shards}$$
  Memastikan semua event dari satu Guild besar selalu ditangani secara deterministik oleh shard gateway yang sesuai.
- **Voice SFU ($O(N)$ vs $O(N^2)$):** Di P2P Mesh, 25 orang di voice channel membutuhkan $25 \times 24 = 600$ stream. Dengan **SFU (*Selective Forwarding Unit*)**, setiap user hanya mengunggah **1 stream** ke server SFU, dan SFU meneruskannya ke peserta lain—memangkas beban uplink client dari $O(N)$ menjadi $O(1)$.

### E. Design Pattern
- **Observer / Pub-Sub + Fan-out:** Service pengirim pesan menerbitkan event ke Pub/Sub channel; hanya node Gateway yang memiliki user dari guild tersebut yang meneruskannya ke WebSocket client.
- **Decorator (*Singleflight / Request Coalescing* + Rate Limiter):** Membungkus akses DB untuk melindungi *hot partition*.
- **Strategy:** Strategi berbeda untuk *Slowmode*, *AutoMod Filtering*, dan *Voice Region Routing*.

---

## 3. Deep-Dive Masalah Tersembunyi di Produksi

1. **Hot Partition ("Celebrity Guild"):** Jika satu guild tiba-tiba dibanjiri pesan oleh ribuan bot/user, satu node ScyllaDB bisa kewalahan (*hot partition*). Pemisahan `(channel_id, 10_day_bucket)` ditambah *in-memory coalescing* mencegah satu channel ramai menjatuhkan performa database.
2. **Garbage Collection Pauses:** Discord sempat memigrasi beberapa layanan kritis dari Go ke Rust untuk menghilangkan lonjakan latensi (*tail latency p99*) akibat Garbage Collector saat mengelola jutaan struktur data di memori secara bersamaan.
3. **Reconnect Storm pada Guild Besar:** Jika sebuah gateway shard restart, puluhan ribu user tidak boleh mengunduh ulang seluruh data guild (`READY` payload besar). Client menyimpan cache lokal dan melakukan *Resume* dari `sequence_number` terakhir.

---

## 4. Contoh Alur Kritis (Pseudocode *Snowflake Bucket + Bitmask Permission*)

```ts
function computeChannelPermissions(
  baseRoleMasks: bigint[],
  channelDenyMask: bigint,
  channelAllowMask: bigint,
): bigint {
  let perms = 0n
  for (const roleMask of baseRoleMasks) {
    perms |= roleMask
  }
  return (perms & ~channelDenyMask) | channelAllowMask
}

const DISCORD_EPOCH = 1420070400000n
const BUCKET_MS = 10n * 24n * 60n * 60n * 1000n

function getBucketId(snowflakeId: bigint): bigint {
  const timestampMs = (snowflakeId >> 22n) + DISCORD_EPOCH
  return timestampMs / BUCKET_MS
}
```

---

## 5. Pelajaran Arsitektural untuk Proyek Sehari-Hari

1. **Tambahkan *Time Bucket* ke Partition Key untuk Data Time-Series/Chat:** Jangan biarkan satu entitas (`channel_id`, `tenant_id`) menumbuhkan satu partisi tanpa batas seumur hidup.
2. **Request Coalescing (*Singleflight*) Wajib untuk Hot Reads:** Saat ribuan user membuka halaman yang sama di detik yang sama, gabungkan query DB identik menjadi 1 eksekusi.
3. **Simpan Pointer `last_read_id` Alih-Alih Boolean `is_read` per Pesan:** Mengubah kompleksitas penyimpanan status baca dari `O(users × messages)` menjadi `O(users × channels)`.
4. **Bitmask untuk RBAC yang Padat:** Menyimpan puluhan boolean izin dalam 1 integer membuat pengecekan izin di middleware berjalan dalam `O(1)` tanpa join tabel tambahan.
