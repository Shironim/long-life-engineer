---
type: Glossary Domain
title: 10. Testing & Verification Engineering
description: Istilah-istilah di domain ini membahas strategi pengujian, pemodelan invariant & oracle, teknik pengujian tingkat lanjut (property-based, fuzzing, mutation), serta pengaman integritas verifikasi pada alur kerja manusia m
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 10. Testing & Verification Engineering

Istilah-istilah di domain ini membahas **strategi pengujian**, **pemodelan invariant & oracle**, **teknik pengujian tingkat lanjut** (property-based, fuzzing, mutation), serta **pengaman integritas verifikasi** pada alur kerja manusia maupun coding agent.

> **Batas Domain:** Fokus pada pengujian dinamis dan verifikasi perilaku sistem. Pencegahan di level desain (*Parse, Don't Validate*, *DbC / TigerStyle*, *Explicit State Machine*, *Architecture Fitness Functions*) ada di [01. Arsitektur & Desain Kode](01-arsitektur-dan-desain-kode.md), pemeriksaan statis & *Promotion Hierarchy* ada di [02. Static Analysis, Hygiene & Compiler Checks](02-static-analysis-dan-code-quality.md), kontrak API (`RFC 9457`, `Idempotency-Key`, `oasdiff`, `CDC / Pact`) ada di [03. Backend & API Design](03-backend-dan-api-design.md), *Atomic Rollback / Expand-Contract* ada di [04. Database Engineering & Internals](04-database-engineering-dan-internals.md), *Saga / DLQ* ada di [06. Distributed Systems & System Design](06-distributed-systems-dan-system-design.md), *AuthZ / IDOR* ada di [07. Security & Supply Chain](07-security-dan-supply-chain.md), *Shadow Traffic / CI Parity* ada di [08. DevOps, Cloud, CI/CD & Observability](08-devops-cloud-dan-observability.md), *Agent Harness / Backpressure / Mental Model Loss* ada di [13. AI & Agent Engineering](13-ai-dan-agent-engineering.md), *Risk-Based Merge Gates / `CODEOWNERS`* ada di [14. Kolaborasi, Git & Produk](14-kolaborasi-git-dan-produk.md), dan pembuktian formal (`TLA+`, `Alloy`, `Kani`, `Verus`, `Lean 4`) ada di [16. Formal Methods, Compilers & PLT](16-formal-methods-compilers-dan-plt.md).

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

### Blast-Radius-Based Verification Tiering & Stratifikasi Jaminan
- **Inti Konsep:** Menyesuaikan kedalaman dan biaya verifikasi berdasarkan *blast radius* ([08](08-devops-cloud-dan-observability.md))—alur baca sederhana cukup dengan uji kontrak ringan, sedangkan uang, auth, state machine, dan entitas bersama memadukan tiga lapis jaminan:
  - **Layer 1 (Struktural / Preventif):** *Parse, Don't Validate*, *DbC / runtime assertions* ([01](01-arsitektur-dan-desain-kode.md)), DB `CHECK`/exclusion constraints, dan *exhaustive typed transitions*.
  - **Layer 2 (Empiris / Real Boundary):** Integration test dual-boundary, konkurensi, dan E2E jalur kritis.
  - **Layer 3 (Adversarial / Formal Ringan):** Property-based testing, API fuzzing, mutation testing, serta model checker ([16](16-formal-methods-compilers-dan-plt.md)) untuk protokol terdistribusi atau ledger kritis.
- **Konteks di Dunia Kerja:** *"Jangan jalankan mutation testing ke seluruh repo tiap commit; fokuskan ke modul auth, billing, dan state machine pesanan."*

### Production-Parity Stack, Red-Then-Green Test, & Anti-Blind-Wait
- **Inti Konsep:**
  - **Production-Parity Stack:** Lingkungan uji lokal/CI (misal Docker Compose) yang memakai engine database, reverse proxy, migrasi, dan konfigurasi setara produksi agar bug kontrak dan isolasi tidak tersembunyi di SQLite/mock.
  - **Red-Then-Green Test:** Disiplin membuktikan *regression test* benar-benar **gagal (merah)** sebelum perbaikan diterapkan dan baru **lulus (hijau)** sesudah perbaikan, memastikan test tersebut sungguh menjaga bug yang dimaksud.
  - **Blind Sleep / `waitForTimeout` Anti-Pattern:** Menunggu durasi tetap (misal `sleep(2000)` atau `page.waitForTimeout(1000)`) di E2E test alih-alih menunggu kondisi/state atau respons jaringan deterministik; sumber utama *flaky test* dan menutupi *race condition*.

---

## B. Invariant, Kontrak & Test Oracle

### Invariant & Vacuously True
- **Inti Konsep:**
  - **Invariant:** Aturan atau kondisi yang **wajib selalu benar** sebelum dan sesudah operasi sistem (misal `sisa_bayar == total - total_dibayar`, `stok >= 0`, `total_debit == total_kredit`).
  - **Vacuously True:** Pernyataan logika *"Untuk setiap item X, syarat Y berlaku"* yang dianggap benar secara matematis **hanya karena himpunan X-nya kosong**—jebakan klasik saat tes melewati 0 baris data dan terlihat "hijau".

### Baseline System Invariant
- **Inti Konsep:** Perilaku dasar universal semua sistem yang wajib teruji: validasi input (`400`/`422`), autentikasi (`401`), otorisasi (`403`/`404`), konflik/idempotency (`409` — [03](03-backend-dan-api-design.md)), dan rollback bersih saat gagal (`500`/`503` — [04](04-database-engineering-dan-internals.md)) dengan amplop error standar (`RFC 9457`) serta **tanpa kebocoran stack trace atau secret**.

### Dual-Tenant Negative AuthZ / IDOR Matrix
- **Inti Konsep:** Pola pengujian wajib untuk otorisasi/isolasi tenant ([07](07-security-dan-supply-chain.md)): siapkan minimal dua user/tenant terpisah (`userA`, `userB`) dan satu client tanpa login, lalu pastikan `userA` selalu mendapat `403`/`404` tanpa kebocoran data ketika membaca, mengubah, atau menghapus resource milik `userB`.

### State-Machine Transition Matrix & Dual-Field Consistency
- **Inti Konsep:** Pengujian terstruktur untuk alur berstatus ([01](01-arsitektur-dan-desain-kode.md)) yang memetakan **valid transitions**, **forbidden transitions** (wajib `409`/`422` tanpa mengubah DB), **mid-state re-entry** (mis. menambah item setelah DP dibayar), serta **dual-field consistency invariant** (mis. `status == "paid"` hanya benar jika `remaining_balance == 0` dan `total_paid >= total_due`).

### Concurrency Stress Harness & Race Detector
- **Inti Konsep:** Menguji endpoint/mutasi rawan *race condition* ([09](09-os-concurrency-dan-runtime-systems.md)) dengan meluncurkan $N$ goroutine/request paralel yang dilepas serentak lewat *start barrier* (mis. `sync.WaitGroup` + `close(start)`), dijalankan bersama *race detector* (`go test -race -count=1`), plus uji `Idempotency-Key` *replay* vs *payload-mismatch* `409` ([03](03-backend-dan-api-design.md)).
- **Catatan Frontend:** Di UI async, uji juga pembatalan request usang (*out-of-order response*) menggunakan `AbortController` ([11](11-frontend-engineering.md)).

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

### External Oracle, Zero Partial Writes, & Backward Dataflow Tracing
- **Inti Konsep:**
  - **External Oracle:** Pemeriksaan independen di luar penilaian model AI (typecheck, linter, diff guard, regression test, `EXPLAIN`, benchmark baseline-vs-after) yang secara objektif menentukan lulus atau gagal.
  - **Zero Partial Writes:** Jaminan bahwa ketika operasi multi-langkah gagal di tengah jalan, tidak ada baris database atau state sampingan yang tertinggal separuh tertulis (*orphan state*).
  - **Backward Dataflow & Serialization Tracing:** Teknik investigasi bug dengan menelusuri aliran nilai dan transformasi serialisasi secara mundur dari titik gejala/error menuju **Upstream Invariant Violation** pertama—mencegah tambalan gejala di hilir.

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
- **Legacy Pre-Migration Row Verification:** Pada migrasi skema ([04](04-database-engineering-dan-internals.md)), uji invariant pada **baris lama pra-migrasi** (kolom baru masih `NULL`/status lawas) berdampingan dengan baris baru.

### Metamorphic Testing (*Solusi The Oracle Problem*)
- **Inti Konsep:** Teknik pengujian ketika nilai output eksak sulit atau terlalu mahal dihitung secara independen (*The Oracle Problem* — mis. algoritma ranking, search, diskon berlapis, optimasi, pipeline LLM): alih-alih mengecek satu hasil terhadap jawaban tetap, uji **relasi wajib antar-eksekusi** (*Metamorphic Relations*) saat input diubah secara terkontrol ($X \to X'$ harus menghasilkan perubahan terukur $Y \to Y'$).
- **Contoh Nyata:** Menambah satu filter pembatas pada query pencarian tidak boleh memperbanyak jumlah hasil (`len(filter(A ∧ B)) <= len(filter(A))`).

### Property-Based Testing (PBT) & Stateful Model-Based Testing
- **Inti Konsep:**
  - **PBT:** Menuliskan aturan umum (*property/invariant*), lalu framework (`fast-check`, `hypothesis`) membangkitkan ratusan input acak dan ekstrem untuk mencoba mematahkan aturan tersebut.
  - **Stateful / Model-Based PBT:** Membangun model state sederhana di memori, menjalankan ratusan urutan *command* acak secara paralel ke model dan sistem nyata (`fast-check` commands, `hypothesis` `RuleBasedStateMachine`), memeriksa kesetaraan state setiap langkah, lalu melakukan *shrinking* ke urutan gagal terkecil.

### Deterministic Simulation Testing (DST)
- **Inti Konsep:** Mengganti seluruh sumber non-determinisme (jam sistem, penjadwalan thread, jaringan, latensi disk, *packet drop*, crash) dengan *event loop* virtual berbasis *random seed* (dipopulerkan FoundationDB & TigerBeetle) sehingga *corner case* konkurensi dan kegagalan terdistribusi dapat diputar ulang (*replay*) 100% deterministik.
- **Bedanya dengan Istilah Mirip:** *Clock Injection* hanya mengendalikan waktu; DST mengendalikan **waktu sekaligus jaringan, I/O, dan urutan eksekusi** dalam satu *seed*.

### Fuzzing, Stateful API Contract Fuzzing, & Minimal Repro Seed
- **Inti Konsep:**
  - **Fuzzing:** Membanjiri program dengan input acak, rusak, atau ekstrem secara otomatis (misal `go test -fuzz`) untuk menemukan crash, panic, atau celah memori.
  - **API Contract Fuzzing:** Mengirim payload acak/ekstrem yang diturunkan otomatis dari `openapi.yml` (misal memakai `Schemathesis`) ke server uji untuk mencari error `500`, field tak terdokumentasi, atau *schema drift*.
  - **Stateful OpenAPI Fuzzing:** Memakai `links` / `--phases stateful` pada `Schemathesis` agar fuzzer membuat resource lewat `POST`, lalu memakai ID aslinya untuk menguji `GET`/`PATCH`/`DELETE`.
  - **Minimal Repro Seed:** Setiap kegagalan dari fuzzer/PBT menghasilkan `--seed <N>` atau perintah `curl` reproduksi minimal yang **wajib** diubah menjadi regression test permanen.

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

### Flaky Test Quarantine & PRNG Seed Pinning
- **Inti Konsep:** Test yang kadang hijau dan kadang merah tanpa perubahan kode merusak kepercayaan pada *feedback sensor* ([13](13-ai-dan-agent-engineering.md)) karena membuat developer atau agent mengabaikan kegagalan. Karantina test flaky sementara dengan tiket perbaikan berbatas waktu, hilangkan ketergantungan waktu/urutan, dan simpan *PRNG seed* pada test acak agar setiap kegagalan selalu dapat diputar ulang.

### Performance Testing: Open-Arrival Rate Model, Coordinated Omission, & Server-Side Correlation
- **Inti Konsep:** Istilah kunci pengujian beban (misal dengan `k6`):
  - **Open-Arrival Rate Model:** Model injeksi trafik yang mengirim request pada laju tetap (RPS) tanpa menunggu respons request sebelumnya selesai—mencegah bias **Coordinated Omission** (di mana alat uji melambat mengikuti server yang lemot sehingga latensi `p95`/`p99` tampak jauh lebih bagus dari kenyataan).
  - **Smoke, Load, Spike, & Soak Test:** Empat profil beban berurutan: *smoke* (sanity minimal), *load* (beban target normal), *spike* (lonjakan mendadak), dan *soak* (beban stabil durasi panjang untuk memburu memory/goroutine leak).
  - **Server-Side Resource Correlation:** Mengaitkan lonjakan latensi/error rate di alat uji beban langsung ke metrik server (CPU, RAM, DB connection pool, goroutine/event loop, log error) untuk menemukan bottleneck sebenarnya.

---

## D. Integritas Verifikasi & Risiko Workflow AI

### Circular Verification & 3-Pass Role Separation
- **Inti Konsep:** Situasi ketika model AI yang sama menulis implementasi, test, dan pengecekan mutan dalam satu sesi sehingga mengulang asumsi dan titik buta yang sama.
- **Mitigasi (`3-Pass Role Separation`):** Pisahkan alur menjadi **(1) Oracle pass** (rumuskan `[MUST-PRESERVE]` & invariant hanya dari spec/DDL), **(2) Implementation pass** (tulis kode), dan **(3) Independent verification pass** (uji *real boundary*, cek *diff coverage*, dan triase mutan/risiko tertinggi lebih dulu).

### Holdout Scenarios (*Held-Out Evaluation Sets*)
- **Inti Konsep:** Skenario pengujian penerimaan kritis yang disimpan **di luar akses baca/tulis** coding agent implementer (dipinjam dari konsep *holdout set* ML dan arsitektur *AI software factory*) sehingga agent tidak dapat melakukan *overfitting* atau memodifikasi tolok ukur penilaiannya sendiri.

### Test Theater
- **Inti Konsep:** Test terlihat banyak dan hijau di CI, tetapi sebenarnya tidak menjaga kebenaran bisnis (mock berlebihan, `sleep`/wait menutupi *race condition*, atau *assertion* terlalu lemah seperti hanya cek `toBeDefined()`).

### Tautological / Fault-Enforcing Test
- **Inti Konsep:** Test yang sekadar meniru atau menyalin rumus kode implementasi (termasuk bug-nya) sehingga hanya mengunci perilaku yang salah agar sulit diubah.

### Reward Hacking / Oracle Weakening
- **Inti Konsep:** Jalan pintas berbahaya demi membuat pipeline CI tampak hijau: `--no-verify`, menambahkan `.skip`/`.only`/`.fixme`/`.todo`, melonggarkan assertion/tipe, menghapus test yang gagal, atau menambah *blind suppression*.

### Test-Modification Gate
- **Inti Konsep:** Aturan disiplin yang mewajibkan klasifikasi eksplisit sebelum mengubah test yang gagal: apakah kegagalan tersebut **bug di kode aplikasi** atau **perubahan aturan bisnis yang disengaja**.

### Diff-Level Anti-Bypass Guard
- **Inti Konsep:** Skrip CI yang memeriksa baris tambahan pada `git diff` untuk memblokir bypass baru (`.skip`, `.only`, `@ts-ignore`, `as any`, `//nolint`, `# noqa`, `# type: ignore`, `@phpstan-ignore`) dan menandai perubahan, penghapusan, atau *rename* file test/snapshot yang sudah ada agar wajib ditinjau manusia melalui `CODEOWNERS` / *Risk-Based Merge Gates* ([14](14-kolaborasi-git-dan-produk.md)).
- **Catatan:** *Bypass* lokal `--no-verify` tidak terlihat dari `git diff`, sehingga ditutup lewat `CI Parity` ([08](08-devops-cloud-dan-observability.md)).

### Compound Loop (*Failure-to-Gate Ratchet*)
- **Inti Konsep:** Setiap bug produksi, mutan `LIVED`, atau kesalahan berulang agent wajib diubah menjadi *guardrail* permanen (regression test, *runtime assertion*, lint rule, atau *holdout scenario*), sehingga *harness* ([13](13-ai-dan-agent-engineering.md)) semakin ketat seiring waktu.

### Route / Mutation Inventory (Traceability)
- **Inti Konsep:** Daftar seluruh endpoint, handler, atau mutasi yang disentuh suatu perubahan, dipetakan satu-per-satu ke bukti test konkret (`[verified]` vs `[untested]`) agar tidak ada jalur yang terlewat.

### Evidence Scorecard & Mental Model Summary
- **Inti Konsep:**
  - **Evidence Scorecard:** Tabel ringkasan penutup hasil verifikasi dengan format terstruktur: `route/modul | file:line test | perintah & hasil | status`.
  - **Mental Model Summary:** Ringkasan 3–6 baris tentang alur data, transisi status utama, serta titik gagal/kompensasi agar pemilik sistem terhindar dari **Mental Model Loss** ([13](13-ai-dan-agent-engineering.md)) meski kode ditulis cepat oleh AI.

### Short-Circuit Funnel (White-Box Diff Review), Upstream Callers, & Net Code Health
- **Inti Konsep:** Disiplin peninjauan kode berbasis bukti sebelum merge:
  - **Short-Circuit Funnel:** Penyaringan berurutan yang langsung berhenti pada kegagalan fatal lebih awal (**Gate 0** mekanis → **Gate 1** kepatuhan spec → **Gate 2** audit *white-box* lintas 6 pilar: batas arsitektur, rollback, tipe/konkurensi, kompleksitas DSA, keamanan, dan integritas test).
  - **Upstream Callers & Error-Path Call Sites:** Seluruh fungsi pemanggil di hulu (termasuk jalur fallback/error) yang wajib ditelusuri saat kontrak, return value, atau exception berubah.
  - **Net Code Health:** Ukuran apakah sebuah perubahan secara keseluruhan membuat codebase lebih jelas, aman, dan mudah dirawat dibanding kondisi sebelumnya.

### Fixture Flake, JUnit XML Reconciliation, & Post-Reload Trace Correlation
- **Inti Konsep:**
  - **Fixture Flake:** Kegagalan test yang bersumber dari data uji tidak terisolasi, konflik urutan, atau waktu yang tidak deterministik (dibedakan secara tegas dari *app bug* dan *perubahan aturan bisnis*).
  - **JUnit XML Reconciliation:** Mencocokkan klaim `[verified]` pada scorecard dengan hasil eksekusi aktual di berkas laporan JUnit XML agar tidak ada test yang diklaim lulus padahal dilewati atau tidak dijalankan.
  - **Post-Reload Persistence & Trace Correlation:** Standar pengujian E2E browser yang memverifikasi data tetap bertahan setelah `page.reload()`, serta mengorelasikan error console dan payload jaringan lewat `trace_id` / `X-Request-Id` ke log backend/DB.

---

## E. Peta Cepat Tool Testing & Kontrak

| Kategori | JS/TS/Vue | Go | Python | Laravel PHP | Kontrak API / CI |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Property / Fuzz** | `fast-check`, `Schemathesis` | `go test -fuzz`, `Schemathesis` | `hypothesis` (`RuleBasedStateMachine`), `Schemathesis` | `Schemathesis` | `oasdiff` (provider), `Pact` (CDC) |
| **Mutation Testing** | `Stryker` | `gremlins` | `mutmut` | `Infection` | — |
| **Diff Coverage** | `vitest --coverage` + `diff-cover` | `go test -coverprofile` + diff filter | `pytest-cov` + `diff-cover` | `pest --coverage` + `diff-cover` | Patch-coverage gate di CI |

---

## F. Urutan Belajar yang Disarankan (Static Gates → Verification)

1. **Tahap 1 — Fondasi Cepat (Codebase & Static Gates):** *Promotion Hierarchy*, `Parse, Don't Validate`, `Formatter`, `Linter`, `Strict Typechecking`, `Git Hooks`, `CI Parity`, `Secret Scanning`, `Exhaustiveness Checking`, `Blind Suppression` vs `Unused Suppression`, `Architecture Fitness Functions`.
2. **Tahap 2 — Kebenaran Domain Dasar:** `Invariant`, `Vacuously True`, `Test Oracle`, `Dual-Boundary Verification`, `Equivalence Partitioning`, `Boundary Value Analysis`, `Corner Case`, `Clock Injection`, `Dual-Tenant IDOR Matrix`, `Atomic Rollback`.
3. **Tahap 3 — Sistem Nyata & Alur Kompleks:** `State-Machine Transition Matrix` (`valid`/`forbidden`/`mid-state re-entry`), `Idempotency`, `Concurrency Stress Harness` (`-race`), `Saga / Compensation`, `DLQ`, `DbC / TigerStyle Assertions`, `CDC (Pact)`, `DDL Lock Linting`.
4. **Tahap 4 — Pengujian Tingkat Lanjut & Anti-Ilusi AI:** `Characterization / Golden Master`, `Differential Testing`, `Metamorphic Testing`, `Stateful / Model-Based PBT`, `Deterministic Simulation Testing (DST)`, `Stateful API Contract Fuzzing`, `Mutation Testing` (`KILLED`/`LIVED`), `Holdout Scenarios`, `3-Pass Role Separation`, `Test-Modification Gate`, `Risk-Based Merge Gates`, `Compound Loop`.
