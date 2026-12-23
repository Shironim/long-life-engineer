---
type: Interview Guide
title: 01 — Peta Proses Rekrutmen & Strategi Persiapan SWE
description: Banyak kandidat gagal bukan karena kurang pintar, melainkan karena salah alokasi waktu belajar—misalnya menghabiskan 3 bulan menghafal soal algoritma ekstrem padahal target perusahaannya menguji take-home API, SQL optimi
tags:
  - interview-swe
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 01 — Peta Proses Rekrutmen & Strategi Persiapan SWE

Banyak kandidat gagal bukan karena kurang pintar, melainkan karena **salah alokasi waktu belajar**—misalnya menghabiskan 3 bulan menghafal soal algoritma ekstrem padahal target perusahaannya menguji *take-home API*, *SQL optimization*, dan *system design*. Memahami peta seleksi membuat persiapanmu terarah.

---

## 1. Alur Umum Proses Interview SWE

```mermaid
flowchart LR
    A["1. Screening CV & Portofolio"] --> B["2. Recruiter / Tech Screen\n(30-45 menit)"]
    B --> C["3. Sesi Teknis Inti\n(Live Coding / Work Trial / Debug)"]
    C --> D["4. System Design & Deep Dive\n(Arsitektur & Trade-offs)"]
    D --> E["5. Behavioral / Hiring Manager\n(Ownership & Culture Fit)"]
    E --> F["6. Offer & Negosiasi"]
```

Format di tahap 3 dan 4 bervariasi antar perusahaan:
- **Startup / Product Company modern:** Sering memakai *Take-Home Project*, *Work Trial* (berkolaborasi mengerjakan fitur/bug nyata selama beberapa jam/hari), *PR Code Review*, dan *System Design* praktis.
- **Big Tech / Perusahaan Skala Besar:** Masih banyak mengombinasikan *problem-solving coding* (algoritma & struktur data) dengan *System Design* dan *Behavioral* terstandar—dengan beberapa tim mulai beralih ke skenario kode nyata atau wawancara tatap muka (*on-site*).

---

## 2. Perbedaan Ekspektasi Berdasarkan Level

| Dimensi Penilaian | Junior / Entry-Level | Mid-Level | Senior+ / Staff |
| :--- | :--- | :--- | :--- |
| **Coding & Implementasi** | Kode bersih, paham struktur data dasar, mampu menangani *edge case* dasar | Cepat menemukan solusi optimal, menulis test yang relevan, kode modular | Memilih abstraksi tepat, mencegah *tech debt* & celah produksi sejak desain awal |
| **System Design** | Paham dasar Client-Server, REST API, SQL dasar | Mampu merancang layanan dengan Cache, Queue, Index, dan Load Balancer | Mengartikulasikan *trade-offs*, *failure mode*, migrasi aman, biaya & dampak bisnis |
| **Debugging & Reliability** | Bisa membaca error log & stack trace | Bisa mengisolasi akar masalah di API/DB (*N+1*, *timeout*, *lock*) | Merancang sistem agar gagal secara aman (*graceful degradation*, observability) |
| **Komunikasi & Ownership** | Mau bertanya saat buntu dan menerima *feedback* | Mandiri menuntaskan fitur dari spesifikasi hingga rilis | Menyelaraskan keputusan teknis antar-tim dan membimbing engineer lain |

---

## 3. Strategi Persiapan 3 Pilar (*Jangan Belajar Terbalik!*)

### Pilar 1: Bangun 1–2 Proyek Portofolio Bernilai Produksi
Daripada membuat 10 proyek tutorial CRUD yang identik, buat **1–2 proyek nyata** yang menunjukkan kematangan rekayasa:
- Ada **README arsitektur** (diagram alur, alasan memilih SQL/Redis/Queue, *trade-offs*).
- Ada **validasi boundary, autentikasi aman, dan penanganan error konsisten** (lihat [Desain API](../system-design/10-api-design-rest.md) & [Keamanan](../system-design/12-application-security-auth.md)).
- Ada **automated test** pada jalur kritis (misalnya uji anti-overselling/idempotency atau RBAC) serta *structured logging*.

### Pilar 2: Latih Fundamental dengan Konteks Nyata
Gunakan materi di repositori ini sebagai peta persiapan:
1. **Berpikir Terstruktur:** [Computational Thinking](../computational-thinking/README.md) (agar tidak panik saat batasan soal belum dijelaskan secara rinci).
2. **Struktur Data & Kompleksitas:** [Data Structure](../data-structure/README.md) & [Big-O](../algorithm/01-big-o-complexity.md) (pilih `Hash Map`, `Heap`, `Queue`, `Trie`, atau `Graph` sesuai masalah).
3. **Pola Kode Bersih:** [Design Pattern](../design-pattern/README.md) (Strategy, Adapter, Dependency Injection, State Machine).
4. **Arsitektur & Produksi:** [System Design](../system-design/README.md) (`01`–`14`) & [Study Case](../study-case/README.md).

### Pilar 3: Simulasi dengan Batas Waktu (*Active Recall*)
Membaca catatan terasa nyaman tetapi tidak melatih tekanan wawancara. Lakukan simulasi bicara keras (*think out loud*): menjelaskan masalah, menggambar diagram, menulis kode/SQL sambil memverifikasi *edge case* dalam batas waktu 30–45 menit.

---

## 4. Checklist Kesiapan CV & Sebelum Melamar

- [ ] **CV berfokus pada dampak, bukan daftar tugas:** Ubah *"Membuat API order dengan Node.js"* menjadi *"Merancang endpoint checkout idempoten dan menambah composite index SQL, memangkas latensi p95 dari 1,8 detik menjadi 45 ms"*.
- [ ] **Setiap klaim di CV siap dibedah teknis:** Jangan mencantumkan Redis, Kafka, atau Docker jika tidak bisa menjelaskan kapan *tidak* memakainya dan masalah apa yang muncul saat memakainya.
- [ ] **Siapkan 3 cerita proyek/insiden terbaik** untuk sesi *Behavioral* dan *Deep Dive*.

---

## 5. Cek Pemahaman

1. Mengapa proyek portofolio sederhana tetapi dilengkapi *integration test*, *rate limiting*, dan penjelasan *trade-off* di README jauh lebih menonjol dibanding 5 aplikasi *clone* tanpa penjelasan arsitektur?
2. Bagaimana cara mengubah poin pengalaman kerja di CV dari sekadar "menulis fitur X" menjadi pencapaian rekayasa yang terukur?
