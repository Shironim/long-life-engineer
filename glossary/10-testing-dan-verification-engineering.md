# 10. Testing & Verification Engineering

Istilah-istilah di domain ini membahas **strategi pengujian**, **pemodelan invariant & oracle**, **teknik pengujian tingkat lanjut** (property-based, fuzzing, mutation), serta **pengaman integritas verifikasi** pada alur kerja manusia maupun coding agent.

> **Batas Domain:** Fokus pada pengujian dinamis dan verifikasi perilaku sistem. Pemeriksaan kode tanpa menjalankannya ada di [02. Static Analysis, Hygiene & Compiler Checks](02-static-analysis-dan-code-quality.md), evaluasi khusus sistem LLM (*LLM-as-Judge*, *Pass@k*) ada di [13. AI & Agent Engineering](13-ai-dan-agent-engineering.md), dan kontrak API (`Breaking-Change Gate`, `OpenAPI Static Linting`) ada di [03. Backend & API Design](03-backend-dan-api-design.md).

---

## A. Level & Strategi Pengujian Dasar

### Unit Test, Integration Test, E2E Test, & Regression Suite
- **Inti Konsep:** Lapisan pengujian perangkat lunak berdasarkan cakupan dan kecepatannya:
  - **Unit Test:** Menguji satu fungsi atau kelas kecil secara terisolasi (sangat cepat, tanpa database/jaringan nyata).
  - **Integration Test:** Menguji kerja sama antar-komponen nyata (misal API handler + database sungguhan atau query SQL).
  - **E2E (*End-to-End*) Test:** Menguji alur pengguna secara penuh dari browser/client asli hingga database dan kembali lagi (misal memakai Playwright).
  - **Regression Suite:** Kumpulan test otomatis yang dijalankan ulang setiap ada perubahan untuk memastikan bug lama tidak kambuh dan fitur tetangga tetap utuh.
- **Konteks di Dunia Kerja:** *"Bug ini lolos karena unit test-nya di-mock semua; tambahin integration test ke database."*

### Real Integration Boundary vs Over-Mocking
- **Inti Konsep:** Menguji router, middleware, serialisasi, dan database asli yang terisolasi—hanya melakukan mock pada layanan eksternal pihak ketiga—agar bug integrasi SQL, transaksi, atau auth tidak tertutup oleh *mock*.
- **Konteks di Dunia Kerja:** *"Kalau repository SQL-nya di-mock, test kamu tidak pernah membuktikan query `WHERE tenant_id = ?` itu benar."*

### Mock, Stub, Fake, & Test Double
- **Inti Konsep:** Istilah payungnya adalah **Test Double**—pengganti komponen asli saat pengujian:
  - **Stub:** Pengganti sederhana yang selalu mengembalikan jawaban statis (*hardcoded*) untuk skenario tes tertentu.
  - **Mock:** Pengganti yang tidak hanya mengembalikan jawaban, tetapi juga mencatat dan memverifikasi ekspektasi apakah ia dipanggil dengan argumen dan jumlah yang diharapkan (berisiko *over-mocking* dan rapuh saat refactor).
  - **Fake:** Implementasi nyata yang disederhanakan agar cepat di tes (misal *In-Memory Repository* atau *FakeClock* sebagai pengganti PostgreSQL/jam sistem).
- **Konteks di Dunia Kerja:** *"Jangan terlalu banyak mock internal; kalau bisa pakai fake atau test container biar lebih realistis."*

### Test Isolation, Deterministic Fixtures, & Clock Injection
- **Inti Konsep:**
  - **Test Isolation & Deterministic Fixtures:** Setiap test memiliki data uji sendiri yang terpisah dan konsisten sehingga tidak pernah bergantung pada urutan eksekusi test atau state bersama.
  - **Clock Injection:** Menyuntikkan abstraksi waktu (`FakeClock`) alih-alih memanggil `time.Now()`/`Date.now()` langsung agar pengujian yang bergantung pada TTL, kedaluwarsa, atau jadwal berjalan deterministik dalam `< 1 ms` tanpa `sleep()`.
- **Konteks di Dunia Kerja:** *"Ganti `time.Sleep` dan `time.Now()` di test dengan Clock Injection supaya CI tidak pernah flaky."*

### Happy Path, Edge Case, & Corner Case
- **Inti Konsep:**
  - **Happy Path:** Skenario normal ketika semua input valid, jaringan lancar, dan pengguna mengikuti alur sesuai harapan.
  - **Edge Case:** Kondisi batas ekstrem yang masih sah tetapi sering terlupakan (array kosong `[]`, angka `0`, string sangat panjang, saldo pas Rp0, tahun kabisat).
  - **Corner Case:** Kondisi langka yang muncul ketika **dua atau lebih** *edge case* terjadi bersamaan (misal user membatalkan pesanan tepat di milidetik yang sama saat webhook pembayaran masuk).

### Equivalence Partitioning
- **Inti Konsep:** Membagi rentang input menjadi kelompok-kelompok yang berperilaku sama (valid, batas, tidak valid) lalu menguji perwakilan tiap kelompok agar cakupan efisien tanpa duplikasi kasus uji.
- **Contoh Nyata:** Untuk umur `18–60`, cukup uji perwakilan `< 18` (ditolak), `18–60` (diterima), dan `> 60` (ditolak) daripada menulis 100 kasus berulang.

### Boundary Value Analysis (BVA)
- **Inti Konsep:** Menguji tepat di titik batas input ($N-1$, $N$, $N+1$, `0`, nilai negatif, nilai pas total, melebihi sisa tagihan) karena bug logika (`<` vs `<=`) paling sering muncul di perbatasan.
- **Konteks di Dunia Kerja:** *"Tambahkan BVA pada nominal pembayaran: `0`, `-1`, pas `sisa_bayar`, dan `sisa_bayar + 1`."*

---

## B. Invariant, Kontrak & Test Oracle

### Invariant & Vacuously True
- **Inti Konsep:**
  - **Invariant:** Aturan atau kondisi yang **wajib selalu benar** sebelum dan sesudah operasi sistem (misal `sisa_bayar == total - total_dibayar`, `stok >= 0`, `total_debit == total_kredit`).
  - **Vacuously True:** Pernyataan logika *"Untuk setiap item X, syarat Y berlaku"* yang dianggap benar secara matematis **hanya karena himpunan X-nya kosong**—jebakan klasik saat tes melewati 0 baris data dan terlihat "hijau".

### Baseline System Invariant
- **Inti Konsep:** Perilaku dasar universal semua sistem yang wajib teruji: validasi input (`400`/`422`), autentikasi (`401`), otorisasi (`403`/`404`), konflik/idempotency (`409`), dan rollback bersih saat gagal (`500`/`503`).

### Domain Policy / Business Rules (`[MUST-PRESERVE]`)
- **Inti Konsep:** Aturan bisnis spesifik proyek (misal apakah DP boleh berkali-kali, batas pembatalan/retur, urutan pemotongan diskon) yang harus dikunci secara eksplisit sebagai syarat wajib agar developer maupun coding agent tidak menebak-nebak.

### Test Oracle & Contract-First Oracle Derivation
- **Inti Konsep:**
  - **Test Oracle:** Acuan kebenaran independen (`openapi.yml`, DDL database, aturan bisnis tertulis) yang menentukan apakah output sebuah test benar atau salah.
  - **Contract-First Oracle Derivation:** Menurunkan *assertion* test dari kontrak/spesifikasi **sebelum** membaca implementasi, agar test tidak secara tidak sadar meniru bug dari kode produksi.

### Dual-Boundary Verification
- **Inti Konsep:** Memverifikasi setiap mutasi data di **dua sisi sekaligus**: kontrak eksternal (status HTTP, body JSON, tampilan UI) **dan** state persisten nyata (baris database, saldo, audit log, serta `page.reload()` di browser).
- **Konteks di Dunia Kerja:** *"Status `200 OK` belum cukup—query tabel `orders` dan `payments` sesudahnya untuk memastikan barisnya benar-benar tersimpan."*

### Cross-Feature Behavioral Parity
- **Inti Konsep:** Memastikan konsistensi hasil antara $\ge 2$ fitur, endpoint, atau tampilan yang menerapkan aturan atau membaca data yang sama (misal total tagihan di checkout vs invoice PDF vs laporan kasir).

### Cross-Module Domino / Impact
- **Inti Konsep:** Efek samping perubahan satu entitas bersama (produk, harga, pajak, stok) terhadap modul tetangga yang ikut memakainya (keranjang aktif, laporan, notifikasi, retur).

---

## C. Pengujian Lanjut & Coverage

### Characterization / Golden Master Testing
- **Inti Konsep:** Merekam perilaku sistem yang berjalan saat ini (termasuk keanehan/quirk *legacy*) ke dalam test sebelum melakukan refactor atau bug fix agar perubahan perilaku yang tidak disengaja langsung terdeteksi.

### Differential Testing
- **Inti Konsep:** Menjalankan dua implementasi berbeda pada input yang sama (misal kode lama vs hasil refactor, atau saldo tersimpan vs hitung ulang dari riwayat mutasi) lalu membandingkan apakah outputnya identik.

### Snapshot / Approval Testing
- **Inti Konsep:** Menyimpan output terstruktur referensi yang sudah disetujui (*golden file*: JSON API, struk/nota, laporan) lalu membandingkan output kode baru terhadap file tersebut untuk menangkap perubahan format atau angka tak sengaja.

### Round-Trip / Reconciliation Test
- **Inti Konsep:** Memverifikasi data tetap konsisten setelah menjalani siklus penuh (misal `decode(encode(x)) == x`, transaksi + pembatalan/retur kembali ke saldo & stok awal, atau rekonsiliasi hasil migrasi data lama vs baru).

### Property-Based Testing (PBT)
- **Inti Konsep:** Menuliskan aturan umum (*property/invariant*), lalu framework (misal `fast-check`, `hypothesis`) membangkitkan ratusan input atau urutan aksi acak dan ekstrem untuk mencoba mematahkan aturan tersebut.

### Fuzzing & API Contract Fuzzing
- **Inti Konsep:**
  - **Fuzzing:** Membanjiri program dengan input acak, rusak, atau ekstrem secara otomatis (misal `go test -fuzz`) untuk menemukan crash, panic, atau celah memori.
  - **API Contract Fuzzing:** Mengirim payload acak/ekstrem yang diturunkan otomatis dari `openapi.yml` (misal memakai `Schemathesis`) ke server uji untuk mencari error `500`, field tak terdokumentasi, atau *schema drift*.

### Mutation Testing (`KILLED` / `LIVED` / `TIMED OUT`)
- **Inti Konsep:** Menyuntikkan bug kecil (*mutant*, misal mengubah `>` menjadi `>=` atau membalik syarat izin) untuk menguji **kualitas test suite itu sendiri**—apakah test benar-benar gagal ketika logika dirusak.
- **Status Mutant:**
  - **`KILLED`:** Test berhasil menangkap bug buatan (bagus).
  - **`LIVED`:** Bug buatan lolos dan test tetap hijau (celah assertion).
  - **`TIMED OUT`:** Mutan memicu loop tak berujung.
- **Contoh Tool:** `Stryker` (JS/TS), `gremlins` (Go), `mutmut` (Python), `Infection` (PHP).

### Diff Coverage & Regression Gates
- **Inti Konsep:**
  - **Diff Coverage:** Persentase baris kode baru/yang diubah pada Pull Request yang tercakup oleh pengujian (bukan sekadar total coverage seluruh repositori yang menutupi kode baru belum teruji).
  - **Regression Gates:** Pemeriksaan otomatis di CI yang langsung memblokir merge/deploy jika metrik cakupan, performa, atau akurasi turun di bawah ambang batas.

---

## D. Integritas Verifikasi & Risiko Workflow AI

### Circular Verification
- **Inti Konsep:** Situasi ketika model AI yang sama menulis implementasi, test, dan pengecekan mutan dalam satu sesi sehingga mengulang asumsi dan titik buta yang sama.

### Test Theater
- **Inti Konsep:** Test terlihat banyak dan hijau di CI, tetapi sebenarnya tidak menjaga kebenaran bisnis (mock berlebihan, `sleep`/wait menutupi *race condition*, atau *assertion* terlalu lemah seperti hanya cek `toBeDefined()`).

### Tautological / Fault-Enforcing Test
- **Inti Konsep:** Test yang sekadar meniru atau menyalin rumus kode implementasi (termasuk bug-nya) sehingga hanya mengunci perilaku yang salah agar sulit diubah.

### Reward Hacking / Oracle Weakening
- **Inti Konsep:** Jalan pintas berbahaya demi membuat pipeline CI tampak hijau: `--no-verify`, menambahkan `.skip`/`.only`/`.fixme`/`.todo`, melonggarkan assertion/tipe, menghapus test yang gagal, atau menambah *blind suppression*.

### Test-Modification Gate
- **Inti Konsep:** Aturan disiplin yang mewajibkan klasifikasi eksplisit sebelum mengubah test yang gagal: apakah kegagalan tersebut **bug di kode aplikasi** atau **perubahan aturan bisnis yang disengaja**.

### Diff-Level Anti-Bypass Guard
- **Inti Konsep:** Skrip CI yang memeriksa baris tambahan pada `git diff` untuk memblokir bypass baru (`.skip`, `@ts-ignore`, `//nolint`) dan menandai perubahan file test yang sudah ada agar wajib ditinjau manusia.

### Route / Mutation Inventory (Traceability)
- **Inti Konsep:** Daftar seluruh endpoint, handler, atau mutasi yang disentuh suatu perubahan, dipetakan satu-per-satu ke bukti test konkret (`[verified]` vs `[untested]`) agar tidak ada jalur yang terlewat.

### Evidence Scorecard
- **Inti Konsep:** Tabel ringkasan penutup hasil verifikasi dengan format terstruktur: `route/modul | file:line test | perintah & hasil | status`.

---

## E. Peta Cepat Tool Testing & Kontrak

| Kategori | JS/TS/Vue | Go | Python | Laravel PHP | Kontrak API |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Property / Fuzz** | `fast-check`, `Schemathesis` | `go test -fuzz`, `Schemathesis` | `hypothesis`, `Schemathesis` | `Schemathesis` | `oasdiff` (breaking change) |
| **Mutation Testing** | `Stryker` | `gremlins` | `mutmut` | `Infection` | — |

---

## F. Urutan Belajar yang Disarankan (Static Gates → Verification)

1. **Tahap 1 — Fondasi Cepat (Static Gates):** `Formatter`, `Linter`, `Strict Typechecking`, `Git Hooks`, `CI Parity`, `Secret Scanning`, `Exhaustiveness Checking`, `Blind Suppression` vs `Unused Suppression`.
2. **Tahap 2 — Kebenaran Domain Dasar:** `Invariant`, `Test Oracle`, `Dual-Boundary Verification`, `Equivalence Partitioning`, `Boundary Value Analysis`, `IDOR`, `AuthN vs AuthZ`, `Atomic Rollback`.
3. **Tahap 3 — Sistem Nyata & Alur Kompleks:** `Explicit State Machine` (valid/forbidden transition, mid-state re-entry), `Idempotency`, `Race Condition`, `Saga / Compensation`, `Dead Letter Queue (DLQ)`, `Architecture Boundary DAG`, `DDL Lock Linting`.
4. **Tahap 4 — Pengujian Tingkat Lanjut & Anti-Ilusi AI:** `Characterization / Golden Master`, `Differential Testing`, `Property-Based Testing`, `API Contract Fuzzing`, `Mutation Testing` (`KILLED`/`LIVED`), `Circular Verification`, `Test Theater`, `Test-Modification Gate`.
