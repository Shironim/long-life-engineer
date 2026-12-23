---
type: Playbook
title: "06. Use Case: Testing, Verification & Anti-Ilusi AI"
description: Skenario penggunaan istilah Testing & Verification Engineering, Arsitektur & State Machine, Database, serta Distributed Systems untuk mengunci kebenaran fitur dan mencegah test theater saat bekerja bersama coding agent.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 06. Use Case: Testing, Verification & Anti-Ilusi AI

Skenario penggunaan istilah [Testing & Verification Engineering](../10-testing-dan-verification-engineering.md), [Arsitektur & State Machine](../01-arsitektur-dan-desain-kode.md), [Database](../04-database-engineering-dan-internals.md), serta [Distributed Systems](../06-distributed-systems-dan-system-design.md) untuk mengunci kebenaran fitur dan mencegah *test theater* saat bekerja bersama coding agent.

---

## 1. Menguji Fitur Pembayaran / DP & Transisi Status Tanpa Menebak Aturan
- **Situasi:** Aplikasi bengkel/e-commerce punya alur status `diterima → dicek → selesai → diambil` dan pembayaran bertahap (`belum_bayar → dp → lunas`).
- **Tanpa Istilah (Kabur):**
  *"Tolong buatin test lengkap buat fitur pembayaran dan perubahan status pesanannya."*
- **Dengan Istilah Presisi:**
  *"Pisahkan dulu **business rules** dari **application logic** dan kunci **domain policy (`[MUST-PRESERVE]`)** (misal DP boleh berkali-kali, tapi status tidak boleh masuk ke `lunas` jika `sisa_bayar > 0`). Turunkan test dari **contract-first oracle** (`openapi.yml` + DDL) lalu uji **invariant** (pastikan fixture tidak kosong agar tidak **vacuously true**) memakai **equivalence partitioning**, **boundary value analysis** (`0`, `-1`, pas `sisa_bayar`, `sisa_bayar + 1`), dan **corner case** (batal saat webhook masuk bersamaan). Susun **state-machine transition matrix** (**valid vs forbidden transition**, **terminal state**, **mid-state re-entry**, dan **dual-field consistency** `status == 'lunas' ↔ sisa_bayar == 0`), plus **dual-tenant IDOR matrix** (`userA` vs `userB` + unauthenticated). Verifikasi tiap mutasi dengan **dual-boundary verification** (respons HTTP **RFC 9457** tanpa kebocoran stack trace + isi baris DB asli) dan pastikan **atomic rollback** bersih."*
- **Istilah Kunci:** `Business rules vs application logic`, `Domain policy ([MUST-PRESERVE])`, `Contract-first oracle`, `Invariant`, `Vacuously true`, `Equivalence partitioning`, `Boundary value analysis (BVA)`, `Corner case`, `State-machine transition matrix`, `Dual-field consistency`, `Dual-tenant IDOR matrix`, `Dual-boundary verification`, `RFC 9457`, `Atomic rollback` ([10. Testing & Verification](../10-testing-dan-verification-engineering.md), [01. Arsitektur](../01-arsitektur-dan-desain-kode.md), [04. Database](../04-database-engineering-dan-internals.md), [07. Security](../07-security-dan-supply-chain.md)).

---

## 2. Membuktikan Kualitas Test Suite Agar Tidak Menjadi Test Theater
- **Situasi:** Coding agent melapor seluruh 40 test hijau setelah menulis kode dan test sekaligus dalam satu sesi, tetapi developer ragu apakah assertion-nya benar-benar menangkap bug.
- **Tanpa Istilah (Kabur):**
  *"Cek lagi test yang tadi dibuat, jangan sampai hijau cuma bohongan padahal logikanya salah."*
- **Dengan Istilah Presisi:**
  *"Terapkan **3-pass role separation** untuk memutus **circular verification**, **test theater**, dan **tautological / fault-enforcing test** akibat mock berlebihan—dan simpan **holdout scenarios** kritis di luar akses agent implementer. Ganti mock DB dengan **real integration boundary** (database terisolasi); jika butuh *test double*, utamakan **fake** (**clock injection** / `FakeClock`) atau **stub** dibanding **mock** berbasis interaksi agar **deterministic fixtures** tidak flaky. Jalankan **mutation testing** (`Stryker`/`gremlins`/`mutmut`/`Infection`) sesuai **blast-radius tiering** pada perhitungan kritis—targetkan mutant penting berstatus **`KILLED`**, perbaiki celah assertion bila ada mutant **`LIVED`**. Lengkapi **diff coverage** dan tutup laporan dengan **route/mutation inventory**, **evidence scorecard** (`route | file:line | perintah & hasil | status`), serta **mental model summary** 3–6 baris."*
- **Istilah Kunci:** `3-pass role separation`, `Circular verification`, `Holdout scenarios`, `Test theater`, `Tautological / fault-enforcing test`, `Test double (fake/stub vs mock)`, `Real integration boundary vs over-mocking`, `Clock injection`, `Deterministic fixtures`, `Blast-radius tiering`, `Mutation testing`, `KILLED / LIVED`, `Diff coverage`, `Route / mutation inventory`, `Evidence scorecard`, `Mental model summary` ([10. Testing & Verification](../10-testing-dan-verification-engineering.md), [13. AI & Agent](../13-ai-dan-agent-engineering.md)).

---

## 3. Menjaga Disiplin PR & Mencegah Reward Hacking oleh Agent
- **Situasi:** Setelah perubahan fitur, beberapa test lama gagal dan ada dorongan untuk menambahkan `.skip`, melonggarkan assertion, atau melewati hook commit.
- **Tanpa Istilah (Kabur):**
  *"Kalau test lama gagal jangan asal dihapus atau di-skip biar CI hijau."*
- **Dengan Istilah Presisi:**
  *"Terapkan **test-modification gate**: sebelum menyentuh test existing, klasifikasikan dulu apakah kegagalan tersebut **bug aplikasi** atau **perubahan aturan bisnis disengaja**. Dilarang melakukan **reward hacking / oracle weakening** (`--no-verify`, `.skip`/`.only`/`.fixme`, melonggarkan assertion/tipe, atau menambah **blind suppression**). Pasang **diff-level anti-bypass guard** di CI (`//nolint`, `# noqa`, `# type: ignore`, `@phpstan-ignore`, `as any`, `.skip`) untuk memblokir bypass baru dan menandai perubahan, penghapusan, atau *rename* file test/snapshot existing via **`CODEOWNERS`**. Setiap bug atau mutan `LIVED` yang terkonfirmasi wajib ditutup dengan guardrail permanen (**compound loop**)."*
- **Istilah Kunci:** `Test-modification gate`, `Reward hacking / oracle weakening`, `Diff-level anti-bypass guard`, `Blind suppression`, `CODEOWNERS`, `Compound loop` ([10. Testing & Verification](../10-testing-dan-verification-engineering.md), [02. Static Analysis](../02-static-analysis-dan-code-quality.md), [14. Kolaborasi & Git](../14-kolaborasi-git-dan-produk.md)).

---

## 4. Refactor Kode Legacy Berisiko & Pengujian Sistem Kompleks
- **Situasi:** Tim akan merefaktor mesin hitung pajak/diskon lama yang belum punya dokumentasi rapi, sekaligus memverifikasi paritas angka di halaman checkout, invoice, dan laporan.
- **Tanpa Istilah (Kabur):**
  *"Sebelum ganti rumus hitung diskon lama, pastikan hasilnya tetap sama persis di semua halaman."*
- **Dengan Istilah Presisi:**
  *"Kunci perilaku lama dulu dengan **characterization / golden master testing** dan **snapshot / approval testing**. Setelah refactor, jalankan **differential testing** (kode lama vs baru pada input sama) ditambah **property-based testing** (`fast-check`/`hypothesis`) dan **round-trip / reconciliation test** untuk alur transaksi + retur maupun **baris lama pra-migrasi**. Pastikan **cross-feature behavioral parity** antara checkout, invoice, dan laporan, serta uji **stateful OpenAPI fuzzing** (`Schemathesis --phases stateful`) — setiap kegagalan diubah dari **minimal repro seed** menjadi regression test permanen. Sebelum cutover penuh di produksi, validasi ulang dengan **shadow traffic / traffic replay**."*
- **Istilah Kunci:** `Characterization / golden master testing`, `Snapshot / approval testing`, `Differential testing`, `Property-based testing (PBT)`, `Round-trip / reconciliation test`, `Legacy pre-migration row verification`, `Cross-feature behavioral parity`, `Stateful OpenAPI fuzzing`, `Minimal repro seed`, `Shadow traffic / traffic replay` ([10. Testing & Verification](../10-testing-dan-verification-engineering.md), [04. Database](../04-database-engineering-dan-internals.md), [08. DevOps & CI/CD](../08-devops-cloud-dan-observability.md)).

---

## 5. Menguji Alur Multi-Tahap, Race Condition, & Efek Domino Antar-Modul
- **Situasi:** Perubahan harga produk atau stok di satu modul bisa merusak keranjang aktif dan laporan; pemanggilan paralel berpotensi mengurangi stok menjadi negatif.
- **Tanpa Istilah (Kabur):**
  *"Pastikan tidak ada bug kalau dua orang beli barang terakhir bersamaan atau kalau salah satu langkah proses gagal."*
- **Dengan Istilah Presisi:**
  *"Uji **race condition / concurrency** memakai **concurrency stress harness** (*start barrier* `sync.WaitGroup` + `close(start)` bersama `go test -race -count=1`) ke stok terakhir (pastikan hanya satu sukses dan lainnya `409 Conflict`), serta uji `Idempotency-Key` *replay* vs *payload-mismatch*. Di sisi UI async, uji pembatalan request usang dengan **`AbortController`**. Simulasikan **partial failure** di tengah alur lintas-service dan verifikasi **saga / compensation pattern** membatalkan langkah $S_1 \dots S_{k-1}$ tanpa meninggalkan **orphan record**; pastikan pesan gagal permanen masuk **DLQ**. Audit pula **cross-module domino / impact** terhadap keranjang, invoice, dan laporan."*
- **Istilah Kunci:** `Concurrency stress harness`, `Race detector`, `Idempotency-Key`, `AbortController`, `Partial failure`, `Saga / compensation pattern`, `Orphan record`, `Dead Letter Queue (DLQ)`, `Cross-module domino / impact` ([03. Backend & API](../03-backend-dan-api-design.md), [09. OS & Concurrency](../09-os-concurrency-dan-runtime-systems.md), [11. Frontend](../11-frontend-engineering.md), [06. Distributed Systems](../06-distributed-systems-dan-system-design.md), [04. Database](../04-database-engineering-dan-internals.md), [10. Testing & Verification](../10-testing-dan-verification-engineering.md)).

---

## 6. Menguji Domain Kritis Tanpa Oracle Eksak & Sistem Non-Deterministik
- **Situasi:** Tim membangun mesin *ranking*/diskon berlapis, *ledger* saldo, atau protokol *retry* terdistribusi di mana jawaban eksak sulit dihitung manual dan bug hanya muncul pada urutan aksi atau kegagalan jaringan tertentu.
- **Tanpa Istilah (Kabur):**
  *"Susah banget bikin unit test buat rumus ranking dan retry antrean ini, apalagi kadang test-nya suka merah sendiri."*
- **Dengan Istilah Presisi:**
  *"Lindungi state inti memakai **Design by Contract (DbC) & runtime assertions (`TigerStyle`)** agar korupsi state berhenti *fail-fast*. Untuk algoritma yang terkena *Oracle Problem*, gunakan **metamorphic testing** (mis. menambah filter pembatas tidak boleh memperbanyak hasil). Untuk state machine dan ledger, jalankan **stateful / model-based PBT** (`RuleBasedStateMachine` / `fast-check` commands) terhadap model sederhana di memori. Untuk inti konkuren/terdistribusi, pertimbangkan **deterministic simulation testing (DST)** dengan satu *seed* virtual—dan jika menyangkut protokol konsensus kritis, naikkan ke **bounded model checker / LLM-assisted proofs** (`TLA+`, `Alloy`, `Kani`, `Verus`, `Lean 4`). Terapkan **flaky test quarantine & PRNG seed pinning** agar *feedback sensor* CI tetap tepercaya."*
- **Istilah Kunci:** `Design by Contract (DbC) / TigerStyle`, `Metamorphic testing`, `Stateful / model-based PBT`, `Deterministic simulation testing (DST)`, `Bounded model checker / LLM-assisted proofs`, `Flaky test quarantine & PRNG seed pinning` ([01. Arsitektur](../01-arsitektur-dan-desain-kode.md), [10. Testing & Verification](../10-testing-dan-verification-engineering.md), [16. Formal Methods](../16-formal-methods-compilers-dan-plt.md)).
