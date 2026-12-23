---
type: Case Study
title: "03 — Studi Kasus: Gmail (Full-Text Search, Threading & Undo Send)"
description: "Gmail harus menyimpan puluhan gigabyte arsip email per pengguna selama belasan tahun, menyaring miliaran email spam setiap hari, mengelompokkan balasan menjadi percakapan (thread), dan mengembalikan hasil pencarian dari "
tags:
  - study-case
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 03 — Studi Kasus: Gmail (Full-Text Search, Threading & Undo Send)

Gmail harus menyimpan puluhan gigabyte arsip email per pengguna selama belasan tahun, menyaring miliaran email spam setiap hari, mengelompokkan balasan menjadi percakapan (*thread*), dan mengembalikan hasil pencarian dari ribuan email dalam `< 200 ms`.

---

## 1. Fitur Inti & Persoalan Skala Besar

| Fitur | Persoalan Teknis pada Skala Besar |
| :--- | :--- |
| **Pencarian Instan di Jutaan Email** | `SELECT ... WHERE body LIKE '%invoice%'` memindai seluruh teks di disk (`O(n)`), memakan puluhan detik per user. |
| **Email Threading (Percakapan)** | Balasan email bisa datang tidak berurutan, dari server berbeda, atau memiliki subjek yang sedikit berubah (`Re: Fwd: ...`). |
| **Spam & Phishing Filtering** | Harus menyaring miliaran email/hari dalam hitungan milidetik sebelum masuk ke inbox tanpa memblokir email penting (*false positive*). |
| **Undo Send (Batalkan Kirim 5–30 Detik)** | Begitu email sudah keluar lewat protokol SMTP ke server luar, email **tidak bisa ditarik kembali**! |
| **Multi-Device Sync (Web + Mobile)** | Mengunduh ulang seluruh daftar 50.000 email setiap kali membuka aplikasi HP terlalu lambat dan boros kuota. |
| **Lampiran Besar Berulang** | Jika 10.000 karyawan menerima PDF pengumuman 5 MB yang sama, menyimpannya 10.000 kali menghabiskan 50 GB untuk file identik! |

---

## 2. Bedah 5 Pilar: Mengapa Pilihan Ini Dipakai?

### A. System Design
```mermaid
flowchart LR
    User["User (Compose)"] -->|Klik Send| API["Mail API"]
    API -->|1. Simpan & Delay 10s| DelayQ["Delayed Queue (Undo Window)"]
    User -.->|Klik Undo < 10s| API
    DelayQ -->|Timer Habis| SMTP["SMTP Outbound Worker"]
    Inbound["Inbound SMTP"] --> Spam["Spam Pipeline (Bloom + ML)"]
    Spam -->|Lolos| Indexer["Search Indexer + Blob CAS"]
```
- **Delayed Queue untuk "Undo Send":** Email **tidak** pernah benar-benar dikirim saat tombol "Send" diklik! Server menaruh job di **Delayed Queue** dengan waktu eksekusi `now + 10 detik` dan langsung menampilkan pesan *"Pesan terkirim [Urungkan]"*. Jika user menekan Undo sebelum 10 detik, job dibatalkan dari antrian sebelum SMTP worker menyentuhnya.
- **Content-Addressable Storage (CAS) untuk Lampiran:** Lampiran di-hash (`SHA-256`) dan disimpan sekali berdasarkan hash-nya dengan *reference counting*. Jika 10.000 penerima mendapat PDF yang sama, hanya ada **1 salinan fisik** di storage.
- **Delta Sync (`historyId`):** Setiap perubahan di mailbox (email baru, arsip, baca, hapus) dicatat dengan `historyId` yang terus naik. Saat HP dibuka, client mengirim `lastHistoryId` dan server hanya mengirim selisih perubahannya saja. Jika `lastHistoryId` terlalu tua (sudah kedaluwarsa dari log perubahan), client otomatis fallback ke *full resync*.

### B. Data Structure
- **Inverted Index (`kata -> [emailId1, emailId2, ...]`):** Tulang punggung fitur pencarian Gmail. Alih-alih memindai isi setiap email, kata-kata diindeks terbalik ke daftar ID email yang mengandung kata itu.
- **Trie (Prefix Tree):** Digunakan di kolom pencarian untuk *autocomplete* alamat email kontak dan saran operator pencarian (`from:`, `has:attachment`) dalam `O(panjang ketikan)`.
- **Min-Heap (Priority Queue):** Mengurutkan hasil pencarian top-K berdasarkan relevansi atau menampung job *Delayed Queue* berdasarkan timestamp kirim terdekat.
- **Graph / Union-Find:** Menghubungkan email yang saling merujuk melalui header standar RFC (`Message-ID`, `In-Reply-To`, `References`) ke dalam satu *Conversation Thread* meski balasan datang terlambat.

### C. Algorithm
- **BM25 / TF-IDF + Two-Pointer Intersection:** Ketika user mencari `"invoice stripe"`, engine mengambil daftar ID terurut untuk `"invoice"` dan `"stripe"` dari Inverted Index lalu mencari irisannya dengan **Two Pointers** dan memberi peringkat berdasarkan relevansi (*BM25*).
- **Bloom Filter:** Cek cepat apakah alamat IP/domain pengirim atau hash URL berbahaya ada di daftar hitam global sebelum menjalankan model ML spam yang lebih mahal.
- **Topological / Chronological Sort:** Mengurutkan pesan di dalam satu thread percakapan berdasarkan relasi balasan dan timestamp.

### D. Math
- **Probabilitas & Teorema Bayes (Spam Filter):** Menghitung probabilitas email adalah spam berdasarkan kemunculan kombinasi kata/sinyal:
  $$P(\text{Spam} \mid \text{Words}) \propto P(\text{Spam}) \prod P(\text{Word}_i \mid \text{Spam})$$
  Di kode, perkalian banyak probabilitas kecil (`0.0001 × 0.002 × ...`) akan menyebabkan *floating-point underflow* menjadi `0.0`. Solusinya: ubah perkalian menjadi **penjumlahan logaritma**: $\log(a \times b) = \log(a) + \log(b)$!
- **Jaccard / Cosine Similarity:** Mengukur kemiripan konten email baru dengan kampanye phishing yang baru terdeteksi untuk langsung memblokir variannya.
- **Entropi & DKIM/RSA:** Memverifikasi tanda tangan kriptografi domain pengirim agar tidak ada pemalsuan alamat pengirim (*email spoofing*).

### E. Design Pattern
- **Decorator / Pipeline (Chain of Responsibility):** Email masuk melewati rangkaian filter berlapis: `SPF/DKIM Check -> Blocklist Bloom Filter -> Virus Scanner -> ML Spam Classifier -> Rule Filter User -> Inbox`.
- **Command Pattern (Undoable Actions):** Aksi seperti *Archive*, *Move to Trash*, dan *Send* dimodelkan sebagai objek perintah dengan opsi *cancel/compensate* selama masa tenggang.
- **Observer:** Saat email baru masuk ke inbox, modul *Push Notification*, *Search Indexer*, dan *Smart Reply Suggestion* bereaksi secara asinkron.

---

## 3. Deep-Dive Masalah Tersembunyi di Produksi

1. **Label vs Folder (Set Theory):** Di sistem email lama, 1 email hanya bisa berada di 1 folder (pindah folder = memindahkan file). Gmail memodelkan folder sebagai **Label (Tag / Set)**—satu email bisa memiliki label `Inbox`, `Work`, dan `Starred` secara bersamaan tanpa menduplikasi penyimpanan!
2. **Thread Splitting saat Subjek Berubah:** Jika seseorang membalas email dengan header `In-Reply-To` yang sama tetapi mengganti subjek total dari `"Jadwal Rapat"` menjadi `"Tagihan Listrik"`, email client yang baik memisahkan atau menandai perubahan topik agar konteks tidak membingungkan.
3. **Cold vs Hot Tier Storage:** Email baru (30 hari terakhir) sering dibuka dan dicari (*hot*), sedangkan email 5 tahun lalu jarang dibuka (*cold*). Memindahkan body email lama ke storage berbiaya lebih murah sementara **index pencariannya tetap cepat** menjaga biaya infrastruktur tetap efisien.

---

## 4. Contoh Alur Kritis (Pseudocode *Inverted Index + Two-Pointer Intersection*)

```python
def search_two_terms(
    inverted_index: dict[str, list[int]],
    term_a: str,
    term_b: str,
) -> list[int]:
    """Mencari email yang mengandung kedua kata menggunakan Two Pointers pada sorted doc IDs."""
    list_a = inverted_index.get(term_a.lower(), [])
    list_b = inverted_index.get(term_b.lower(), [])

    i = j = 0
    matches: list[int] = []
    while i < len(list_a) and j < len(list_b):
        if list_a[i] == list_b[j]:
            matches.append(list_a[i])
            i += 1
            j += 1
        elif list_a[i] < list_b[j]:
            i += 1
        else:
            j += 1
    return matches
```

---

## 5. Pelajaran Arsitektural untuk Proyek Sehari-Hari

1. **Pakai *Delayed Queue* untuk Fitur "Undo" pada Aksi Eksternal:** Jika sebuah aksi tidak bisa dibatalkan setelah dikirim ke luar (email, webhook, notifikasi massal), tunda eksekusinya 5–10 detik di queue agar UI bisa memberi tombol *Undo* yang nyata.
2. **Delta Sync dengan `cursor` / `historyId`:** Untuk aplikasi mobile/dashboard yang menyinkronkan banyak data, kirim hanya perubahan sejak `last_sync_token`, dan siapkan fallback *full sync* jika token terlalu tua.
3. **Deduplikasi File dengan Content Hash (CAS):** Menyimpan file berdasarkan hash `SHA-256` menghemat storage drastis ketika banyak user mengunggah file yang sama.
4. **Ubah Perkalian Probabilitas Menjadi Penjumlahan Logaritma:** Trik matematika wajib agar perhitungan skor/probabilitas tidak hilang menjadi `0.0` karena batas presisi `float`.
