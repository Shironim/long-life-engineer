# 05. Kolaborasi, Git, Testing & Produk

Istilah-istilah di bagian ini adalah bahasa sehari-hari di *standup meeting*, *Pull Request*, diskusi QA, dan perencanaan produk bersama PM maupun *engineering manager*.

---

## Code Review: LGTM, Nitpick (Nit), & Blocker

- **Inti Konsep:** Singkatan dan level komentar yang biasa dipakai saat mengulas kode rekan kerja:
  - **LGTM (*Looks Good To Me*):** Kode sudah oke dan disetujui untuk di-*merge*.
  - **Nit / Nitpick:** Komentar kecil bersifat opsional (gaya penulisan, penamaan variabel yang sedikit lebih rapi) yang **tidak menahan** PR untuk di-*merge*.
  - **Blocker / Must-Fix:** Masalah serius (bug logika, celah keamanan, potensi crash) yang **wajib diperbaiki** sebelum PR boleh digabung.
- **Konteks di Dunia Kerja:** *"Nit: nama fungsi ini bisa lebih jelas, tapi selebihnya LGTM!"*

---

## Merge vs Squash vs Rebase

- **Inti Konsep:** Tiga cara menggabungkan riwayat commit di Git:
  - **Merge Commit:** Menggabungkan branch fitur ke `main` sambil mempertahankan seluruh riwayat commit asli dan membuat 1 commit penggabungan baru.
  - **Squash and Merge:** Merangkum puluhan commit kecil di branch fitur (*"wip"*, *"fix typo"*) menjadi **satu commit bersih** di `main`.
  - **Rebase:** Memindahkan dasar (*base*) commit branch fitur ke ujung terbaru `main` agar riwayat Git lurus tanpa percabangan berantakan.
- **Konteks di Dunia Kerja:** *"Di repo ini kita pakai Squash and Merge supaya history di `main` bersih satu PR satu commit."*
- **Aturan Emas:** Jangan pernah melakukan *rebase* pada branch bersama yang sudah dipakai orang lain (seperti `main`).

---

## Unit Test, Integration Test, E2E Test, & Regression Test

- **Inti Konsep:** Lapisan pengujian perangkat lunak berdasarkan cakupan dan kecepatannya:
  - **Unit Test:** Menguji satu fungsi atau kelas kecil secara terisolasi (sangat cepat, tanpa database/jaringan nyata).
  - **Integration Test:** Menguji kerja sama antar-komponen nyata (misal API handler + database sungguhan atau query SQL).
  - **E2E (*End-to-End*) Test:** Menguji alur pengguna secara penuh dari browser/client asli hingga database dan kembali lagi (misal memakai Playwright).
  - **Regression Test:** Pengujian untuk memastikan perubahan kode baru tidak merusak fitur lama yang sebelumnya sudah berjalan baik.
- **Konteks di Dunia Kerja:** *"Bug ini lolos karena unit test-nya di-mock semua; tambahin integration test ke database."*

---

## Mock, Stub, Fake, & Test Double

- **Inti Konsep:** Istilah payungnya adalah **Test Double**—pengganti komponen asli saat pengujian:
  - **Stub:** Pengganti sederhana yang selalu mengembalikan jawaban statis (*hardcoded*) untuk skenario tes tertentu.
  - **Mock:** Pengganti yang tidak hanya mengembalikan jawaban, tetapi juga mencatat dan memverifikasi apakah ia dipanggil dengan argumen dan jumlah yang diharapkan.
  - **Fake:** Implementasi nyata yang disederhanakan agar cepat di tes (misal *in-memory database* sebagai pengganti PostgreSQL).
- **Konteks di Dunia Kerja:** *"Jangan terlalu banyak mock internal; kalau bisa pakai fake atau test container biar lebih realistis."*

---

## Happy Path, Edge Case, & Corner Case

- **Inti Konsep:**
  - **Happy Path:** Skenario normal ketika semua input valid, jaringan lancar, dan pengguna mengikuti alur sesuai harapan.
  - **Edge Case:** Kondisi batas ekstrem yang masih sah tetapi sering terlupakan (array kosong `[]`, angka `0`, string sangat panjang, saldo pas Rp0, tahun kabisat).
  - **Corner Case:** Kondisi langka yang muncul ketika **dua atau lebih** *edge case* terjadi bersamaan (misal user membatalkan pesanan tepat di milidetik yang sama saat webhook pembayaran masuk).
- **Konteks di Dunia Kerja:** *"Happy path-nya sudah jalan, sekarang kita tes edge case-nya kalau list-nya kosong atau stok tinggal 1."*

---

## Breaking Change, Backward Compatibility, & Deprecation

- **Inti Konsep:**
  - **Breaking Change:** Perubahan pada API, skema, atau kontrak publik yang membuat pemanggil/versi lama langsung rusak jika tidak ikut diperbarui (misal menghapus field JSON atau mengubah tipe dari `string` ke `number`).
  - **Backward Compatibility:** Jaminan bahwa versi baru sistem tetap bisa bekerja mulus dengan client atau data versi lama.
  - **Deprecation:** Menandai suatu fitur/endpoint sebagai "akan dihapus di masa depan" sambil memberi waktu migrasi bagi pengguna sebelum benar-benar dimatikan.
- **Konteks di Dunia Kerja:** *"Mengubah struktur response API ini adalah breaking change; kita harus versi-kan ke `/v2` dan deprecate `/v1` dulu."*

---

## MVP, Proof of Concept (PoC), & Spike

- **Inti Konsep:** Tiga istilah eksperimen dengan tujuan berbeda:
  - **PoC (*Proof of Concept*):** Kode buangan kecil untuk membuktikan apakah suatu ide teknis **mungkin dilakukan** (misal menguji apakah library PDF tertentu bisa berjalan di server kita).
  - **Spike:** Tugas riset berbatas waktu (*time-boxed*, misal 1–2 hari) di Agile untuk mengurangi ketidakpastian sebelum tim bisa memperkirakan estimasi kerja.
  - **MVP (*Minimum Viable Product*):** Produk versi paling ringkas yang **layak dipakai pengguna nyata** untuk menguji nilai bisnisnya di pasar.
- **Konteks di Dunia Kerja:** *"Sebelum bikin sistem penuh, kita bikin PoC atau spike 2 hari dulu buat cek limit API vendornya."*

---

## RFC (Request for Comments) & ADR (Architecture Decision Record)

- **Inti Konsep:**
  - **RFC:** Dokumen proposal desain teknis yang dibagikan sebelum coding dimulai agar tim bisa memberi masukan, menemukan celah, dan menyepakati pendekatan terbaik.
  - **ADR:** Catatan singkat permanen di repositori yang mendokumentasikan **keputusan arsitektur penting**, konteks masalahnya, opsi yang dipertimbangkan, serta konsekuensinya—agar developer 2 tahun lagi tahu *kenapa* dulu memilih X.
- **Konteks di Dunia Kerja:** *"Karena perubahan ini berdampak ke lintas tim, tolong tulis RFC singkat dulu sebelum implementasi."*

---

## Blameless Postmortem & Root Cause Analysis (RCA)

- **Inti Konsep:**
  - **RCA:** Proses menelusuri penyebab mendasar paling awal dari sebuah insiden produksi—bukan sekadar gejalanya.
  - **Blameless Postmortem:** Sesi dan dokumen evaluasi setelah insiden yang fokus memperbaiki **celah sistem, proses, dan pengaman (*guardrail*)**, bukan menyalahkan individu yang tidak sengaja menekan tombol salah.
- **Konteks di Dunia Kerja:** *"Kenapa junior bisa langsung drop tabel produksi? Di postmortem kita bahas cara pasang proteksi izin dan backup otomatis, bukan menyalahkan orangnya."*

---

## Scope Creep & Trade-off

- **Inti Konsep:**
  - **Scope Creep:** Bertambahnya permintaan fitur atau detail di tengah jalan secara perlahan tanpa penyesuaian tenggat waktu atau sumber daya, hingga proyek molor.
  - **Trade-off:** Kesadaran bahwa dalam rekayasa perangkat lunak hampir tidak ada solusi sempurna—memilih keunggulan di satu sisi (misal kecepatan pengembangan atau konsistensi ketat) sering mengorbankan sisi lain (misal performa atau fleksibilitas).
- **Konteks di Dunia Kerja:** *"Permintaan ekspor Excel ini masuk scope creep; kita masukkan ke fase 2 saja."* atau *"Trade-off pakai NoSQL di sini adalah kita kehilangan join yang mudah, tapi dapat write throughput tinggi."*
