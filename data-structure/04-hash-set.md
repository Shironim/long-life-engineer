---
type: Learning Lesson
title: 04 — Hash Set
description: Hash Set (disebut Set di JS/TS/Python) menyimpan kumpulan elemen unik tanpa duplikat. Secara internal, Hash Set bekerja hampir sama seperti Hash Map yang hanya menyimpan key tanpa value (atau value dummy).
tags:
  - data-structure
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 04 — Hash Set

Hash Set (disebut `Set` di JS/TS/Python) menyimpan kumpulan **elemen unik tanpa duplikat**. Secara internal, Hash Set bekerja hampir sama seperti [Hash Map](03-object-hash-map.md) yang hanya menyimpan key tanpa value (atau value dummy).

---

## 1. Teori & Cara Kerja

Saat kamu memasukkan elemen `x` ke dalam Hash Set:
1. `x` di-hash menjadi indeks bucket.
2. Jika `x` sudah ada di bucket tersebut, penyisipan diabaikan—tidak ada duplikat.
3. Jika belum ada, `x` disimpan.

Karena mekanisme hashing ini, mengecek apakah suatu item ada di dalam set (`has` / `in`) memakan waktu **`O(1)` rata-rata**, jauh lebih cepat daripada `array.includes(x)` yang harus memindai elemen satu per satu (`O(n)`).

| Operasi | Kompleksitas Rata-rata | Catatan |
| :--- | :--- | :--- |
| Tambah elemen (`add(x)`) | `O(1)` | Otomatis mengabaikan jika `x` sudah ada |
| Hapus elemen (`delete(x)`) | `O(1)` | — |
| Cek keanggotaan (`has(x)`) | `O(1)` | Operasi paling bernilai dari Hash Set |
| Irisan / Gabungan / Selisih dua set | `O(min(n, m))` atau `O(n + m)` | Sangat bersih untuk membandingkan dua grup |

**Kapan dipakai:**
- Memastikan tidak ada data ganda saat memproses input.
- Cek *allowlist* / *blocklist* / *permission* dengan cepat.
- Mencari perbedaan antara dua daftar (misalnya: item mana yang baru ditambahkan dan mana yang dihapus saat user mengedit tag).

**Kapan dihindari:**
- Membutuhkan urutan indeks tertentu atau mengizinkan duplikat.
- Perlu menyimpan metadata tambahan per item (lebih cocok Hash Map `id -> metadata`).

---

## 2. Contoh Sederhana

**Masalah:** Cek apakah sebuah daftar email mengandung duplikat.

### Pseudocode

```text
function hasDuplicateEmail(emails):
    seen = new Set()

    for each email in emails:
        normalized = lowercase(trim(email))
        if seen.has(normalized):
            return true
        seen.add(normalized)

    return false
```

### Implementasi Kode Nyata (TypeScript)

```ts
function hasDuplicateEmail(emails: string[]): boolean {
  const seen = new Set<string>()

  for (const rawEmail of emails) {
    const email = rawEmail.trim().toLowerCase()
    if (seen.has(email)) {
      return true
    }
    seen.add(email)
  }

  return false
}
```

---

## 3. Contoh Lebih Kompleks: Sinkronisasi Tag (*Diff* Tambah vs Hapus)

**Masalah:** User mengedit daftar tag sebuah artikel dari `oldTags = ["go", "sql", "docker"]` menjadi `newTags = ["go", "redis", "docker", "k8s"]`. Backend perlu tahu tag mana yang harus **dihapus** dari database dan tag mana yang harus **ditambahkan**, tanpa menghapus semua lalu insert ulang.

### Pseudocode

```text
function diffTags(oldTags, newTags):
    oldSet = Set(oldTags)
    newSet = Set(newTags)

    toAdd = []
    for each tag in newSet:
        if not oldSet.has(tag):
            append tag to toAdd

    toRemove = []
    for each tag in oldSet:
        if not newSet.has(tag):
            append tag to toRemove

    return { toAdd, toRemove }
```

### Implementasi Kode Nyata (Python)

```python
def diff_tags(old_tags: list[str], new_tags: list[str]) -> tuple[set[str], set[str]]:
    old_set = set(old_tags)
    new_set = set(new_tags)

    to_add = new_set - old_set       # elemen di new_set yang tidak ada di old_set
    to_remove = old_set - new_set    # elemen di old_set yang tidak ada di new_set
    return to_add, to_remove


added, removed = diff_tags(["go", "sql", "docker"], ["go", "redis", "docker", "k8s"])
print("Add:", added)       # {'redis', 'k8s'}
print("Remove:", removed)  # {'sql'}
```

---

## 4. Studi Kasus Nyata: *Deduplikasi Webhook Event* & *Permission Guard*

Dalam integrasi webhook (misalnya Stripe, Midtrans, atau GitHub), penyedia layanan menjamin *at-least-once delivery*—artinya satu `event_id` yang sama bisa dikirim lebih dari satu kali. Selain itu, saat mengeksekusi handler, sistem sering memverifikasi apakah `actor` memiliki izin tertentu dari daftar *permissions* miliknya.

Menggunakan **Hash Set** untuk keduanya membuat:
1. Pengecekan apakah `event_id` sudah pernah diproses berjalan dalam `O(1)`.
2. Pengecekan `requiredPermissions` terhadap `userPermissions` berjalan dalam `O(k)` di mana `k` adalah jumlah izin yang dibutuhkan (biasanya 1–3 item), bukan `O(n × k)`.

```ts
class WebhookProcessor {
  // Di produksi, set ini disimpan di Redis (SADD/SISMEMBER) atau tabel DB dengan unique constraint
  private readonly processedEvents = new Set<string>()

  handleEvent(
    eventId: string,
    actorPermissions: Set<string>,
    requiredPermissions: string[],
  ): 'PROCESSED' | 'DUPLICATE_IGNORED' | 'FORBIDDEN' {
    if (this.processedEvents.has(eventId)) {
      return 'DUPLICATE_IGNORED'
    }

    const hasAllPermissions = requiredPermissions.every(perm =>
      actorPermissions.has(perm),
    )
    if (!hasAllPermissions) {
      return 'FORBIDDEN'
    }

    this.processedEvents.add(eventId)
    // ... jalankan logika bisnis event
    return 'PROCESSED'
  }
}
```

---

## 5. Cek Pemahaman

1. Apa perbedaan utama antara Hash Map dan Hash Set dari sisi penggunaan?
2. Mengapa `set.has(x)` jauh lebih cepat daripada `array.includes(x)` untuk daftar berisi 10.000 item?
3. Bagaimana operasi selisih himpunan (`newSet - oldSet`) membantu mengurangi operasi tulis ke database saat user mengubah daftar relasi?
