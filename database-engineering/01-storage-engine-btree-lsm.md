---
type: Learning Lesson
title: "01 — Storage Engine: B-Tree vs LSM-Tree"
description: Setiap mesin database harus memutuskan bagaimana menyimpan data di disk dan melayani operasi baca/tulis. Dua arsitektur storage engine yang paling dominan adalah B-Tree (dipakai PostgreSQL, MySQL InnoDB) dan LSM-Tree (Lo
tags:
  - database-engineering
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 01 — Storage Engine: B-Tree vs LSM-Tree

Setiap mesin database harus memutuskan bagaimana menyimpan data di disk dan melayani operasi baca/tulis. Dua arsitektur *storage engine* yang paling dominan adalah **B-Tree** (dipakai PostgreSQL, MySQL InnoDB) dan **LSM-Tree** (*Log-Structured Merge-Tree*, dipakai RocksDB, Cassandra, Pebble).

---

## 1. Teori & Cara Kerja

### A. B-Tree (In-Place Update)
- Data disimpan dalam blok berukuran tetap bernama **page** (biasanya `8 KB` di PostgreSQL atau `16 KB` di InnoDB).
- Struktur pohon seimbang (*balanced tree*) menjaga jalur pencarian dari *root* ke *leaf* tetap singkat (`3–4` lompatan untuk jutaan baris).
- **Keunggulan:** Pembacaan titik (*point lookup*) dan *range scan* sangat cepat dan dapat diprediksi.
- **Kelemahan:** Menulis data baru di tengah urutan memicu **random I/O** dan *page split*, serta *write amplification* jika satu perubahan kecil memaksa seluruh page `8 KB`/`16 KB` ditulis ulang.

### B. LSM-Tree (Append-Only + Compaction)
- **Write path:** Data baru ditulis berurutan (*append-only*) ke **WAL** di disk dan **MemTable** (struktur terurut di RAM, mis. *SkipList* atau *Red-Black Tree*). Tidak ada *random disk seek* saat menulis!
- Saat MemTable penuh, isinya di-*flush* ke disk sebagai file *immutable* terurut bernama **SSTable** (*Sorted String Table*).
- **Read path:** Pencarian harus memeriksa MemTable, lalu SSTable dari yang terbaru ke terlama (dibantu **Bloom Filter** agar tidak membuka SSTable yang pasti tidak punya key tersebut).
- **Compaction:** Proses latar belakang menggabungkan SSTable kecil menjadi SSTable lebih besar, membuang data yang sudah dihapus (*tombstone*) atau tertimpa.

| Aspek | B-Tree | LSM-Tree |
| :--- | :--- | :--- |
| **Pola Tulis** | *Update in-place* (random I/O) | *Append-only* (sequential I/O) |
| **Throughput Tulis** | Sedang | **Sangat tinggi** |
| **Latensi Baca** | **Stabil & cepat** | Bisa bervariasi (jika banyak level SSTable) |
| **Space Amplification** | Fragmentasi page internal | Duplikasi key sebelum *compaction* |
| **Risiko Operasional** | *Page split* & *bloat* | *Compaction storm* (I/O disk penuh saat merge) |

---

## 2. Contoh Sederhana: Simulasi *MemTable + SSTable* (Konsep LSM-Tree)

### Pseudocode

```text
class SimpleLSM:
    memtable = ordered map (maxSize = 4)
    sstables = list of immutable sorted arrays (newest first)

    function put(key, value):
        wal.append(key, value)
        memtable[key] = value
        if memtable.size() >= maxSize:
            sstables.prepend(memtable.toSortedArray())
            memtable.clear()

    function get(key):
        if key in memtable: return memtable[key]
        for each table in sstables:
            res = binarySearch(table, key)
            if res != NOT_FOUND: return res
        return NOT_FOUND
```

### Implementasi Kode Nyata (TypeScript)

```ts
type Entry = [string, string | null] // null menandakan tombstone (hapus)

class MiniLSM {
  private memtable = new Map<string, string | null>()
  private sstables: Entry[][] = []
  private readonly limit = 3

  put(key: string, value: string | null): void {
    this.memtable.set(key, value)
    if (this.memtable.size >= this.limit) {
      const sorted = [...this.memtable.entries()].sort((a, b) => a[0].localeCompare(b[0]))
      this.sstables.unshift(sorted) // terbaru di depan
      this.memtable.clear()
    }
  }

  get(key: string): string | null {
    if (this.memtable.has(key)) return this.memtable.get(key) ?? null
    for (const table of this.sstables) {
      let lo = 0, hi = table.length - 1
      while (lo <= hi) {
        const mid = (lo + hi) >> 1
        if (table[mid][0] === key) return table[mid][1]
        if (table[mid][0] < key) lo = mid + 1
        else hi = mid - 1
      }
    }
    return null
  }
}
```

---

## 3. Studi Kasus Nyata: *IoT Telemetry Ingestion vs E-Commerce Ledger*

1. **IoT / Audit Log Write-Heavy:** Menerima 200.000 event/detik dengan jarang update baris lama. **LSM-Tree** (RocksDB/Cassandra) unggul jauh karena setiap penulisan hanya berupa *sequential append* ke WAL + MemTable.
2. **Transaksi Keuangan (OLTP):** Banyak query relasional, *range scan* indeks komposit, dan update baris yang membutuhkan latensi baca p99 stabil. **B-Tree** (PostgreSQL / MySQL InnoDB) menjadi standar utama.

---

## 4. Cek Pemahaman

1. Mengapa LSM-Tree membutuhkan **Bloom Filter** pada setiap SSTable?
2. Apa yang terjadi pada performa baca dan ruang disk jika proses *compaction* di LSM-Tree tertinggal jauh di belakang laju penulisan (*write rate*)?
3. Mengapa *sequential I/O* pada LSM-Tree jauh lebih cepat daripada *random I/O* pada B-Tree saat menulis jutaan baris?
