# 06. Use Case: Testing, Verification & Anti-Ilusi AI

Skenario penggunaan istilah [Testing & Verification Engineering](../10-testing-dan-verification-engineering.md), [Arsitektur & State Machine](../01-arsitektur-dan-desain-kode.md), [Database](../04-database-engineering-dan-internals.md), serta [Distributed Systems](../06-distributed-systems-dan-system-design.md) untuk mengunci kebenaran fitur dan mencegah *test theater* saat bekerja bersama coding agent.

---

## 1. Menguji Fitur Pembayaran / DP & Transisi Status Tanpa Menebak Aturan
- **Situasi:** Aplikasi bengkel/e-commerce punya alur status `diterima → dicek → selesai → diambil` dan pembayaran bertahap (`belum_bayar → dp → lunas`).
- **Tanpa Istilah (Kabur):**
  *"Tolong buatin test lengkap buat fitur pembayaran dan perubahan status pesanannya."*
- **Dengan Istilah Presisi:**
  *"Pisahkan dulu **business rules** dari **application logic** dan kunci **domain policy (`[MUST-PRESERVE]`)** (misal DP boleh berkali-kali, tapi status tidak boleh masuk ke `lunas` jika `sisa_bayar > 0`). Turunkan test dari **contract-first oracle** (`openapi.yml` + DDL) lalu uji **invariant** memakai **equivalence partitioning** dan **boundary value analysis** (`0`, `-1`, pas `sisa_bayar`, `sisa_bayar + 1`). Uji **valid vs forbidden transition**, **terminal state**, dan **mid-state re-entry** (tambah item servis setelah DP masuk). Verifikasi tiap mutasi dengan **dual-boundary verification** (respons HTTP **RFC 9457** untuk error + isi baris DB asli) dan pastikan rollback bersih (**atomic rollback**)."*
- **Istilah Kunci:** `Business rules vs application logic`, `Domain policy ([MUST-PRESERVE])`, `Contract-first oracle`, `Invariant`, `Equivalence partitioning`, `Boundary value analysis (BVA)`, `Valid vs forbidden transition`, `Terminal state`, `Mid-state re-entry`, `Dual-boundary verification`, `RFC 9457`, `Atomic rollback` ([10. Testing & Verification](../10-testing-dan-verification-engineering.md), [01. Arsitektur](../01-arsitektur-dan-desain-kode.md), [04. Database](../04-database-engineering-dan-internals.md)).

---

## 2. Membuktikan Kualitas Test Suite Agar Tidak Menjadi Test Theater
- **Situasi:** Coding agent melapor seluruh 40 test hijau setelah menulis kode dan test sekaligus dalam satu sesi, tetapi developer ragu apakah assertion-nya benar-benar menangkap bug.
- **Tanpa Istilah (Kabur):**
  *"Cek lagi test yang tadi dibuat, jangan sampai hijau cuma bohongan padahal logikanya salah."*
- **Dengan Istilah Presisi:**
  *"Waspadai **circular verification**, **test theater**, dan **tautological / fault-enforcing test** akibat mock berlebihan. Ganti mock DB dengan **real integration boundary** (database terisolasi) dan **clock injection** agar **deterministic fixtures** tidak flaky. Jalankan **mutation testing** (`Stryker`/`gremlins`/`mutmut`/`Infection`) pada fungsi perhitungan kritis—targetkan mutant penting berstatus **`KILLED`**, perbaiki celah assertion bila ada mutant **`LIVED`**. Lengkapi **diff coverage** dan tutup laporan dengan **route/mutation inventory** serta **evidence scorecard** (`route | file:line | perintah & hasil | status`)."*
- **Istilah Kunci:** `Circular verification`, `Test theater`, `Tautological / fault-enforcing test`, `Real integration boundary vs over-mocking`, `Clock injection`, `Deterministic fixtures`, `Mutation testing`, `KILLED / LIVED`, `Diff coverage`, `Route / mutation inventory`, `Evidence scorecard` ([10. Testing & Verification](../10-testing-dan-verification-engineering.md)).

---

## 3. Menjaga Disiplin PR & Mencegah Reward Hacking oleh Agent
- **Situasi:** Setelah perubahan fitur, beberapa test lama gagal dan ada dorongan untuk menambahkan `.skip`, melonggarkan assertion, atau melewati hook commit.
- **Tanpa Istilah (Kabur):**
  *"Kalau test lama gagal jangan asal dihapus atau di-skip biar CI hijau."*
- **Dengan Istilah Presisi:**
  *"Terapkan **test-modification gate**: sebelum menyentuh test existing, klasifikasikan dulu apakah kegagalan tersebut **bug aplikasi** atau **perubahan aturan bisnis disengaja**. Dilarang melakukan **reward hacking / oracle weakening** (`--no-verify`, `.skip`/`.only`/`.fixme`, melonggarkan assertion/tipe, atau menambah **blind suppression**). Pasang **diff-level anti-bypass guard** di CI untuk memblokir bypass baru dan menandai perubahan file test existing agar ditinjau manusia."*
- **Istilah Kunci:** `Test-modification gate`, `Reward hacking / oracle weakening`, `Diff-level anti-bypass guard`, `Blind suppression` ([10. Testing & Verification](../10-testing-dan-verification-engineering.md), [02. Static Analysis](../02-static-analysis-dan-code-quality.md)).

---

## 4. Refactor Kode Legacy Berisiko & Pengujian Sistem Kompleks
- **Situasi:** Tim akan merefaktor mesin hitung pajak/diskon lama yang belum punya dokumentasi rapi, sekaligus memverifikasi paritas angka di halaman checkout, invoice, dan laporan.
- **Tanpa Istilah (Kabur):**
  *"Sebelum ganti rumus hitung diskon lama, pastikan hasilnya tetap sama persis di semua halaman."*
- **Dengan Istilah Presisi:**
  *"Kunci perilaku lama dulu dengan **characterization / golden master testing** dan **snapshot / approval testing**. Setelah refactor, jalankan **differential testing** (kode lama vs baru pada input sama) ditambah **property-based testing** (`fast-check`/`hypothesis`) dan **round-trip / reconciliation test** untuk alur transaksi + retur. Pastikan **cross-feature behavioral parity** antara checkout, invoice, dan laporan, serta uji **API contract fuzzing** (`Schemathesis`) terhadap `openapi.yml` untuk menemukan error `500` atau **schema drift**."*
- **Istilah Kunci:** `Characterization / golden master testing`, `Snapshot / approval testing`, `Differential testing`, `Property-based testing (PBT)`, `Round-trip / reconciliation test`, `Cross-feature behavioral parity`, `API contract fuzzing` ([10. Testing & Verification](../10-testing-dan-verification-engineering.md)).

---

## 5. Menguji Alur Multi-Tahap, Race Condition, & Efek Domino Antar-Modul
- **Situasi:** Perubahan harga produk atau stok di satu modul bisa merusak keranjang aktif dan laporan; pemanggilan paralel berpotensi mengurangi stok menjadi negatif.
- **Tanpa Istilah (Kabur):**
  *"Pastikan tidak ada bug kalau dua orang beli barang terakhir bersamaan atau kalau salah satu langkah proses gagal."*
- **Dengan Istilah Presisi:**
  *"Uji **race condition / concurrency** dengan dua request paralel ke stok terakhir (pastikan hanya satu sukses dan lainnya `409 Conflict`). Simulasikan **partial failure** di tengah alur lintas-service dan verifikasi **saga / compensation pattern** membatalkan langkah $S_1 \dots S_{k-1}$ tanpa meninggalkan **orphan record**; pastikan pesan gagal permanen masuk **DLQ**. Audit pula **cross-module domino / impact** terhadap keranjang, invoice, dan laporan."*
- **Istilah Kunci:** `Race condition / concurrency`, `Partial failure`, `Saga / compensation pattern`, `Orphan record`, `Dead Letter Queue (DLQ)`, `Cross-module domino / impact` ([09. OS & Concurrency](../09-os-concurrency-dan-runtime-systems.md), [06. Distributed Systems](../06-distributed-systems-dan-system-design.md), [04. Database](../04-database-engineering-dan-internals.md), [10. Testing & Verification](../10-testing-dan-verification-engineering.md)).
