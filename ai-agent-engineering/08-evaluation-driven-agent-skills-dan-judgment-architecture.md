---
type: Learning Lesson
title: "08 — Evaluation-Driven Agent Skills & Judgment Architecture"
description: Membedah pergeseran dari workflow playbook yang panjang menuju judgment-level skills yang ringkas—3 core skills (design-principles, project-goals, empirical-research), batas antara arsitektur deterministik vs agent loop nondeterministik, serta kurva maturitas Evaluation-Driven Development (EDD).
tags:
  - ai-agent-engineering
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 08 — Evaluation-Driven Agent Skills & Judgment Architecture

Saat tim mulai memakai *coding agent* atau *autonomous engineering agent* di repositori nyata, pola awal yang paling sering terjadi adalah menulis *skill* atau *prompt* berbentuk **playbook prosedural sepanjang ratusan baris**: *"Langkah 1 jalankan git status, Langkah 2 cek folder X, Langkah 3 buat branch, Langkah 4..."*. Seiring kapabilitas model meningkat, *playbook* seperti ini justru menjadi beban—cepat usang, memboroskan *context budget*, dan tetap gagal ketika agen menghadapi keputusan desain yang ambigu.

Pendekatan **Evaluation-Driven Development (EDD)** dengan **Judgment-Level Skills** membalik cara pandang ini: pindahkan semua hal yang **deterministik** ke arsitektur & *tooling* (linter, tipe statis, CI, *fitness functions*), dan kompres *skill* menjadi seperangkat **kriteria penilaian (*judgment criteria*)** yang ringkas, spesifik-proyek, serta terverifikasi secara empiris.

---

## 1. Teori & Cara Kerja

### A. Shift Left: Dari Workflow Playbook ke Judgment-Level Skills
Setiap instruksi dalam sistem pengembangan berbasis agen sebenarnya terbagi menjadi dua kategori:
1. **Hal Deterministik (Milik Arsitektur & Tooling):** *Formatting*, aturan impor lintas-modul, validasi skema, *type safety*, *unit test*, dan *security scan*. Menaruh aturan ini di dalam teks *skill* LLM adalah pemborosan—karena LLM bersifat probabilistik, ia tetap bisa melanggarnya 3% dari waktu. Pindahkan semuanya ke *compiler*, *linter*, *pre-commit hook*, dan *architectural fitness functions* di CI sehingga pelanggaran mustahil lewat.
2. **Hal Nondeterministik (Milik Judgment-Level Skills):** Keputusan *trade-off* arsitektur, pemilihan abstraksi, kapan harus melakukan *refactor*, dan apakah sebuah ide benar-benar mendekatkan sistem ke target bisnis/teknis. Di sinilah **Judgment-Level Skills** berperan: bukan mendikte *langkah demi langkah*, melainkan memberi agen **kompas penilaian spesifik proyek** agar ia dapat mengambil keputusan yang selaras dengan tim tanpa terus-menerus bertanya *"pola mana yang harus saya pakai?"*.

### B. Tiga Core Judgment Skills
Daripada menumpuk puluhan *skill* prosedural yang rapuh, arsitektur EDD memusatkan penilaian agen pada **tiga skill inti yang saling terhubung**:

1. **Design Principles (`/design-principles`):**
   - Berisi kriteria keputusan teknis yang **tahan lama dan spesifik terhadap repositori ini**, diekstrak dari kode nyata, ADR, dan *review* PR terdahulu—**bukan** klise generik seperti *"tulis kode yang bersih dan modular"*.
   - Contoh kriteria nyata: *"Di service checkout, mutasi saldo wajib melewati Outbox table dalam transaksi Postgres yang sama; jangan pernah memanggil webhook pembayaran langsung di dalam HTTP handler."*
   - Fungsinya adalah menghilangkan ambiguitas keputusan desain berulang. Prinsip ini disempurnakan bersama manusia pada fase awal, lalu divalidasi secara berkala melalui *evals*.

2. **Project Goals (`/project-goals`):**
   - Mendefinisikan **kriteria keberhasilan yang eksplisit dan terukur** untuk keseluruhan repositori maupun setiap subsistem.
   - Setiap target wajib mencantumkan: **nama metrik**, **baseline saat ini**, **nilai target**, cara mengukurnya, serta secara jujur menandai **aspek apa yang belum bisa diukur (*not yet measurable*)**.
   - Menggantikan klaim subjektif agen (*"Optimasi selesai, kode sekarang lebih cepat!"*) dengan bukti numerik yang objektif (*"p99 latency turun dari 420ms ke 185ms pada benchmark `bench:checkout`"*).

3. **Empirical Research (`/empirical-research`):**
   - Saat permintaan fitur baru, ide optimasi, atau hipotesis *refactor* masuk, agen **tidak langsung mengimplementasikan solusi penuh** maupun berdebat panjang di kepala (*pure LLM reasoning*).
   - Agen terlebih dahulu memeriksa keselarasan ide terhadap `/design-principles` dan `/project-goals`, lalu melakukan **verifikasi empiris minimal**: menulis dan menjalankan *micro-benchmark*, *spike test*, atau *reproduction script* kecil, lalu melaporkan **hasil pengukuran nyata** sebelum menulis implementasi penuh.
   - Prinsip utamanya: **menjalankan dan mengukur (*running & measuring*) jauh lebih bernilai daripada menebak lewat penalaran teks**, sehingga memangkas drastis *rework* dari asumsi yang meleset.

### C. Deterministic Architecture vs Nondeterministic Agent Loop
Kunci keandalan sistem agen bukanlah membuat LLM menjadi 100% deterministik (hal itu mustahil), melainkan **mengurung bagian nondeterministik di dalam pagar deterministik** dan memaksa bagian nondeterministik tersebut tetap bersifat **empiris dan dapat dievaluasi**:
- **Lapisan Deterministik:** Menolak kode yang gagal *typecheck*, melanggar batas modul, menurunkan *test coverage*, atau gagal *CI eval gate*.
- **Lapisan Nondeterministik (Agent Loop + 3 Skills):** Mengeksplorasi solusi, merancang perubahan berdasarkan `/design-principles`, menguji hipotesis via `/empirical-research`, dan membuktikan progres terhadap `/project-goals`.

```mermaid
flowchart TD
    REQ["New Request / Engineering Idea"] --> CHECK["Check Alignment: /design-principles & /project-goals"]
    CHECK -- "Melanggar Prinsip / Tak Relevan" --> REJ["Escalate / Revise Scope Early"]
    CHECK -- "Selaras" --> EMP["/empirical-research: Minimal Spike / Test / Benchmark"]
    EMP --> MEAS["Measure & Report Real Numbers vs Baseline"]
    MEAS -- "Hipotesis Gagal" --> PIVOT["Pivot / Discard (Zero Full-Impl Rework)"]
    MEAS -- "Hipotesis Terbukti" --> IMPL["Full Implementation (Nondeterministic Agent Loop)"]
    IMPL --> DET["Deterministic Architecture Gate (Types, Linters, Tests, Fitness Functions)"]
    DET -- "Gagal Invariant" --> IMPL
    DET -- "Lulus" --> EVAL["EDD Eval & Goal Delta Verification"]
    EVAL -- "Regresi / Di Bawah Target" --> IMPL
    EVAL -- "Lulus + Target Tercapai" --> MERGE["Ready for Merge / Autonomous Handoff"]
```

### D. Kurva Maturitas: *"Automation Comes Last"*
Banyak tim gagal karena langsung mengejar otonomi penuh di hari pertama (*"biarkan agen langsung merge PR"*). Dalam **Evaluation-Driven Development**, otonomi adalah **hasil akhir**, bukan titik awal:
1. **Tahap 1 — Human-in-the-Loop Co-Authorship:** Manusia aktif merumuskan `/design-principles` dari PR nyata, menetapkan *baseline* di `/project-goals`, dan meninjau setiap laporan `/empirical-research`.
2. **Tahap 2 — Eval & Instrumentation Hardening:** Celah *not yet measurable* ditutup dengan *benchmark* dan *CI eval suite*; aturan yang berulang kali dikoreksi manusia dipindahkan ke *linter*/arsitektur deterministik.
3. **Tahap 3 — Scoped Autonomy:** Setelah cakupan *eval* dan *guardrails* deterministik matang serta terkalibrasi, barulah agen dipercaya mengambil keputusan desain dan mengeksekusi perubahan secara otonom pada subsistem tersebut.

### E. Perbandingan: Verbose Playbook Skills vs Judgment-Level Skills

| Aspek | Verbose Playbook Skills | Judgment-Level Skills (EDD) |
| :--- | :--- | :--- |
| **Fokus Utama** | Mendikte urutan langkah mekanis (*how*) | Memberi kriteria penilaian, target, & metode bukti (*why & what good looks like*) |
| **Ukuran & Context Cost** | Panjang (500–2.000+ token per skill), memicu *context rot* | Ringkas & padat sinyal (100–350 token per skill) |
| **Penegakan Invariant** | Mengandalkan kepatuhan *prompt* (rawan dilanggar) | Diserahkan ke arsitektur deterministik (linter, types, CI, *fitness functions*) |
| **Ketahanan terhadap Upgrade Model** | Cepat usang & menghambat penalaran model baru | Makin efektif seiring model makin pintar menalar *trade-off* |
| **Definisi "Selesai" (*Done*)** | Klaim naratif agen (*"semua langkah telah dijalankan"*) | Bukti terukur terhadap *baseline -> target* di `/project-goals` |
| **Cara Menangani Ketidakpastian** | Menebak atau terus bertanya ke manusia | Menjalankan eksperimen minimal lewat `/empirical-research` |

---

## 2. Template Siap-Pakai untuk 3 Core Judgment Skills

Berikut adalah contoh template ringkas yang dapat langsung disimpan di repositori (mis. pada direktori `.agents/skills/` atau `docs/agent-skills/`) dan disesuaikan dengan fakta kode nyata di proyek Anda.

### A. Template `/design-principles`

```markdown
# Skill: /design-principles

Gunakan prinsip berikut untuk mengambil keputusan desain tanpa bertanya ulang ke manusia.
Jika suatu permintaan bertentangan dengan prinsip di bawah, hentikan implementasi dan soroti konflik secara eksplisit.

## Prinsip Inti (Diekstrak dari PR & ADR Nyata)
1. **Transactional Outbox untuk Efek Samping:** Setiap perubahan state di tabel `orders` atau `ledger` yang memicu notifikasi/webhook WAJIB menulis event ke tabel `outbox_events` dalam transaksi DB yang sama. Jangan memanggil HTTP eksternal di dalam transaksi DB.
2. **Boundary DTO Ketat:** Handler HTTP (`src/api/`) tidak boleh mengembalikan entitas ORM langsung; selalu petakan via serializer eksplisit agar kolom internal tidak bocor.
3. **Prefer Boring Composition over Deep Inheritance:** Jika abstraksi baru hanya dipakai di 1 tempat, tulis kode konkret terlebih dahulu; generalisasi baru diizinkan pada pemakaian ke-3 (*Rule of Three*).
4. **Fail Loud di Startup, Fail Graceful di Request:** Konfigurasi env yang hilang harus melempar error saat boot; kegagalan dependency eksternal saat request harus memakai timeout eksplisit + fallback terukur.
```

### B. Template `/project-goals`

```markdown
# Skill: /project-goals

Jangan pernah menyatakan tugas "selesai" hanya karena kode bisa dikompilasi.
Laporkan perubahan nyata terhadap metrik di bawah sebelum menutup tugas.

## Target Repositori & Subsistem

| Subsistem | Metrik | Baseline Saat Ini | Target | Cara Ukur |
| :--- | :--- | :--- | :--- | :--- |
| **Checkout API** | p99 Latency (`POST /checkout`) | `420 ms` | `< 200 ms` | `npm run bench:checkout` |
| **RAG Search** | Context Recall@5 (Golden Set) | `0.78` | `>= 0.90` | `pytest evals/test_rag_recall.py` |
| **Build & CI** | Durasi PR Pipeline | `9m 30s` | `< 4m 00s` | GitHub Actions median 7 hari |
| **Agent Tooling** | Tool-Call Error Rate | `6.4%` | `< 1.5%` | `npm run eval:agent-tools` |

## Belum Dapat Diukur (*Not Yet Measurable*)
- **Kualitas UX Streaming pada Jaringan 3G:** Belum ada synthetic browser test; jangan klaim peningkatan UX jaringan lambat sebelum harness pengukuran dibuat.
- **Kepuasan Jawaban Nada Bahasa Indonesia:** Belum ada human-calibrated judge; perubahan tone wajib ditinjau manusia.
```

### C. Template `/empirical-research`

```markdown
# Skill: /empirical-research

Saat menerima ide optimasi, pilihan library, atau perubahan arsitektur yang belum terbukti:
1. **Cek Keselarasan:** Validasi apakah ide melanggar `/design-principles` atau tidak berdampak pada `/project-goals`.
2. **Jangan Langsung Implementasi Penuh:** Tulis spike/eksperimen terisolasi minimal (maks. 1 file scratch atau benchmark test) untuk menguji asumsi paling berisiko.
3. **Jalankan & Ukur:** Eksekusi eksperimen pada data/workload representatif (bukan penalaran teoritis semata).
4. **Laporkan Bukti Objektif:** Kembalikan ringkasan terstruktur:
   - Hipotesis yang diuji
   - Perintah yang dijalankan & kondisi uji
   - Angka *Before vs After* (atau bukti error/limitasi yang ditemukan)
   - Rekomendasi: **Lanjut Implementasi Penuh / Pivot / Batalkan**
```

---

## 3. Mode Kegagalan Produksi (*Production Failure Modes*)

1. **Prinsip Terlalu Generik (*Platitude Trap*):** `/design-principles` diisi kalimat klise seperti *"Ikuti SOLID, tulis kode maintainable, utamakan performa."* Karena terlalu kabur, prinsip tersebut tidak membantu agen memilih antara *caching in-memory* vs *Redis* atau *sync* vs *async*, sehingga agen tetap asal menebak atau terus bertanya ke manusia. **Mitigasi:** Setiap prinsip wajib berupa *trade-off* konkret (*"Pilih X dibanding Y dalam konteks Z"*) yang diturunkan dari komentar PR nyata.
2. **Goodhart's Law pada `/project-goals`:** Ketika satu metrik dijadikan target absolut tanpa *guardrail metric* pendamping, agen dapat "mengakali" angka—misalnya memangkas latensi p99 dengan mematikan validasi atau menaikkan *test coverage* dengan menulis *assertion* kosong `expect(true).toBe(true)`. **Mitigasi:** Pasangkan setiap metrik optimasi dengan *counter-metric* (mis. latensi dipasangkan dengan *error rate* & *correctness eval*) dan tinjau *diff* eval secara ketat.
3. **Reasoning-Without-Running (*Armchair Engineering*):** Agen menulis analisis 6 paragraf yang terdengar sangat meyakinkan tentang mengapa algoritma A lebih cepat dari B, lalu langsung me-*refactor* 14 file—padahal setelah dijalankan, *bottleneck* sebenarnya ada di serialisasi JSON dan bukan di algoritma tersebut. **Mitigasi:** Wajibkan keluaran `/empirical-research` menyertakan perintah eksekusi nyata dan angka pengukuran dari *runtime* sebelum menyetujui implementasi penuh.
4. **Premature Full Automation:** Tim memberikan izin *auto-merge* atau eksekusi otonom penuh saat setengah kolom di `/project-goals` masih berstatus *not yet measurable* dan *eval suite* belum mencakup *edge cases*. Hasilnya adalah penumpukan utang teknis dan regresi diam-diam dengan kecepatan mesin. **Mitigasi:** Terapkan prinsip *"Automation Comes Last"*—naikkan tingkat otonomi agen secara bertahap hanya pada subsistem yang *baseline*, *eval*, dan pagar deterministiknya sudah teruji.

---

## 4. Checklist Keputusan Implementasi

- [ ] Apakah semua aturan yang bersifat deterministik (formatting, linting, batas impor modul, type safety, skema) sudah dipindahkan dari teks *skill* ke **tooling & CI deterministik**?
- [ ] Apakah `/design-principles` berisi *trade-off* spesifik-proyek yang diekstrak dari repositori & PR nyata (bukan prinsip generik buku teks)?
- [ ] Apakah `/project-goals` mencantumkan **metrik, baseline saat ini, target, cara ukur**, serta daftar jujur hal-hal yang **belum dapat diukur (*not yet measurable*)**?
- [ ] Apakah alur kerja agen mewajibkan `/empirical-research` (*run & measure* pada *spike* minimal) sebelum melakukan *refactor* besar atau perubahan arsitektur?
- [ ] Apakah setiap metrik target memiliki *counter-metric* atau *eval gate* untuk mencegah *Goodhart's Law* (*reward hacking*)?
- [ ] Apakah tingkat otonomi agen disesuaikan dengan kurva maturitas **eval coverage** (*human-in-the-loop* lebih awal, otomatisasi penuh paling akhir)?
