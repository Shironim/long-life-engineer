---
type: Glossary Domain
title: 14. Kolaborasi, Git & Produk
description: Istilah-istilah di domain ini adalah bahasa kerja tim engineering sehari-hari pada version control Git, code review, dokumentasi keputusan teknis, dan pengambilan keputusan produk/delivery.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 14. Kolaborasi, Git & Produk

Istilah-istilah di domain ini adalah bahasa kerja tim engineering sehari-hari pada **version control Git**, **code review**, **dokumentasi keputusan teknis**, dan **pengambilan keputusan produk/delivery**.

> **Batas Domain:** Fokus pada alur kolaborasi Git dan manajemen produk. Pengujian & verifikasi ada di [10. Testing & Verification Engineering](10-testing-dan-verification-engineering.md), evaluasi insiden produksi (*Blameless Postmortem / RCA*) ada di [08. DevOps, Cloud, CI/CD & Observability](08-devops-cloud-dan-observability.md), dan kontrak *breaking change* API ada di [03. Backend & API Design](03-backend-dan-api-design.md).

---

## A. Git, Code Review & Keputusan Teknis

### Code Review: LGTM, Nitpick (Nit), & Blocker
- **Inti Konsep:** Singkatan dan level komentar yang biasa dipakai saat mengulas kode rekan kerja:
  - **LGTM (*Looks Good To Me*):** Kode sudah oke dan disetujui untuk di-*merge*.
  - **Nit / Nitpick:** Komentar kecil bersifat opsional (gaya penulisan, penamaan variabel yang sedikit lebih rapi) yang **tidak menahan** PR untuk di-*merge*.
  - **Blocker / Must-Fix:** Masalah serius (bug logika, celah keamanan, potensi crash) yang **wajib diperbaiki** sebelum PR boleh digabung.
- **Konteks di Dunia Kerja:** *"Nit: nama fungsi ini bisa lebih jelas, tapi selebihnya LGTM!"* Dalam diskusi desain, definisi SRP yang subjektif sering memicu debat berkepanjangan saat *code review* jika tidak disertai kriteria objektif seperti `LCOM4` dan `CBO` (lihat [01](01-arsitektur-dan-desain-kode.md) & [02](02-static-analysis-dan-code-quality.md)).

### Merge vs Squash vs Rebase
- **Inti Konsep:** Tiga cara menggabungkan riwayat commit di Git:
  - **Merge Commit:** Menggabungkan branch fitur ke `main` sambil mempertahankan seluruh riwayat commit asli dan membuat 1 commit penggabungan baru.
  - **Squash and Merge:** Merangkum puluhan commit kecil di branch fitur (*"wip"*, *"fix typo"*) menjadi **satu commit bersih** di `main`.
  - **Rebase:** Memindahkan dasar (*base*) commit branch fitur ke ujung terbaru `main` agar riwayat Git lurus tanpa percabangan berantakan.
- **Konteks di Dunia Kerja:** *"Di repo ini kita pakai Squash and Merge supaya history di `main` bersih satu PR satu commit."*
- **Aturan Emas:** Jangan pernah melakukan *rebase* pada branch bersama yang sudah dipakai orang lain (seperti `main`).

### Git Hooks (`pre-commit`, `commit-msg`, `pre-push`)
- **Inti Konsep:** Skrip otomatis yang dijalankan Git di lokal pada momen tertentu: `pre-commit` (sebelum commit dibuat—format/lint cepat/secret scan), `commit-msg` (validasi format pesan commit), dan `pre-push` (sebelum push—pemeriksaan paritas CI seperti typecheck/test).
- **Contoh Tool:** `lefthook` (lintas bahasa, cepat, paralel).

### Risk-Based Merge Gates, `CODEOWNERS`, & Branch Protection
- **Inti Konsep:** Mekanisme mengarahkan kapasitas *human review* hanya ke perubahan berisiko tinggi (aturan **satu arah** seperti migrasi DB, penghapusan data, `auth`, `billing`, kontrak publik `openapi.yml`, dan perubahan file test/gate):
  - **Low-Risk PR:** Dapat melaju cepat setelah seluruh *harness* CI dan *holdout checks* hijau.
  - **High-Risk PR:** Wajib disetujui pemilik domain melalui aturan `CODEOWNERS` dan *required status checks* pada *branch protection* (disertai *Evidence Scorecard* & *Mental Model Summary* — lihat [10](10-testing-dan-verification-engineering.md)).
- **Konteks di Dunia Kerja:** *"Di era coding agent, reviewer manusia tidak mungkin membaca tiap baris boilerplate; kita kunci `/db/migrations/`, `/auth/`, dan perubahan test via `CODEOWNERS`."*

### Conventional Commits
- **Inti Konsep:** Konvensi format pesan commit terstruktur (`feat(scope): subject`, `fix(auth): ...`, `refactor: ...`, `chore: ...`) untuk memudahkan pelacakan riwayat, *changelog* otomatis, dan penentuan versi rilis (*semantic versioning*).
- **Konteks di Dunia Kerja:** *"Commit `update stuff` ditolak hook `commit-msg`; pakai format Conventional Commits."*

### RFC (Request for Comments) & ADR (Architecture Decision Record)
- **Inti Konsep:**
  - **RFC:** Dokumen proposal desain teknis yang dibagikan sebelum coding dimulai agar tim bisa memberi masukan, menemukan celah, dan menyepakati pendekatan terbaik.
  - **ADR:** Catatan singkat permanen di repositori yang mendokumentasikan **keputusan arsitektur penting**, konteks masalahnya, opsi yang dipertimbangkan, serta konsekuensinya—agar developer 2 tahun lagi tahu *kenapa* dulu memilih X.
- **Konteks di Dunia Kerja:** *"Karena perubahan ini berdampak ke lintas tim, tolong tulis RFC singkat dulu sebelum implementasi."*

### Atomic Commit, Dependency Ordering, & Build-Safe Staging
- **Inti Konsep:** Disiplin menyusun riwayat Git menjadi commit kecil yang masing-masing **berdiri sendiri dan aman di-build** (*build-safe*), diurutkan menurut ketergantungan (misal skema/kontrak → implementasi inti → integrasi UI → test), menggunakan path staging eksplisit (bukan `git add -A`) agar `git bisect` dan `git revert` mudah dilakukan.
- **Konteks di Dunia Kerja:** *"Pecah perubahan di working tree jadi 3 atomic commit berurutan berdasarkan dependensi dan pastikan tiap commit lolos build."*

### Runbook
- **Inti Konsep:** Panduan operasional langkah demi langkah yang siap dijalankan oleh engineer *on-call* saat terjadi insiden atau tugas rutin produksi (pemulihan layanan, rotasi secret, rollback migrasi, investigasi alert), lengkap dengan perintah verifikasi dan kriteria eskalasi.

---

## B. Produk & Delivery

### MVP, Proof of Concept (PoC), & Spike
- **Inti Konsep:** Tiga istilah eksperimen dengan tujuan berbeda:
  - **PoC (*Proof of Concept*):** Kode buangan kecil untuk membuktikan apakah suatu ide teknis **mungkin dilakukan** (misal menguji apakah library PDF tertentu bisa berjalan di server kita).
  - **Spike:** Tugas riset berbatas waktu (*time-boxed*, misal 1–2 hari) di Agile untuk mengurangi ketidakpastian sebelum tim bisa memperkirakan estimasi kerja.
  - **MVP (*Minimum Viable Product*):** Produk versi paling ringkas yang **layak dipakai pengguna nyata** untuk menguji nilai bisnisnya di pasar.
- **Konteks di Dunia Kerja:** *"Sebelum bikin sistem penuh, kita bikin PoC atau spike 2 hari dulu buat cek limit API vendornya."*

### Scope Creep & Trade-off
- **Inti Konsep:**
  - **Scope Creep:** Bertambahnya permintaan fitur atau detail di tengah jalan secara perlahan tanpa penyesuaian tenggat waktu atau sumber daya, hingga proyek molor.
  - **Trade-off:** Kesadaran bahwa dalam rekayasa perangkat lunak hampir tidak ada solusi sempurna—memilih keunggulan di satu sisi (misal kecepatan pengembangan atau konsistensi ketat) sering mengorbankan sisi lain (misal performa atau fleksibilitas).
- **Konteks di Dunia Kerja:** *"Permintaan ekspor Excel ini masuk scope creep; kita masukkan ke fase 2 saja."* atau *"Trade-off pakai NoSQL di sini adalah kita kehilangan join yang mudah, tapi dapat write throughput tinggi."*

### Scope Cutting, UX Friction, North Star & Guardrail Metrics, & Read-Only Product Brief
- **Inti Konsep:** Perangkat disiplin penemuan produk (*product discovery*) sebelum menulis kode:
  - **Scope Cutting:** Memangkas secara sadar bagian fitur bernilai rendah (*over-engineering*) agar versi pertama fokus menyelesaikan masalah inti pengguna.
  - **UX Friction:** Hambatan, kebingungan, atau langkah berlebih dalam alur pengguna nyata yang menurunkan penyelesaian tugas.
  - **North Star Metric & Guardrail Metric:** Satu metrik utama pengukur keberhasilan nilai bisnis (*North Star*, misal transaksi selesai per hari) yang dijaga oleh metrik pagar pembatas (*Guardrail*, misal error rate checkout dan waktu proses kasir) agar optimasi satu metrik tidak merusak pengalaman lain.
  - **Read-Only Product Brief:** Dokumen keputusan produk yang disusun melalui eksplorasi codebase tanpa mengubah satu baris kode aplikasi.
