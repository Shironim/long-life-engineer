---
type: Glossary Domain
title: 01. Arsitektur & Desain Kode
description: Istilah-istilah di domain ini membahas struktur modul, batas tanggung jawab, arah ketergantungan antar-lapisan, serta pemodelan domain bisnis di dalam satu aplikasi.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 01. Arsitektur & Desain Kode

Istilah-istilah di domain ini membahas **struktur modul**, **batas tanggung jawab**, **arah ketergantungan antar-lapisan**, serta **pemodelan domain bisnis** di dalam satu aplikasi.

> **Batas Domain:** Fokus pada desain dan batas internal kode. Protokol HTTP/kontrak API ada di [03. Backend & API Design](03-backend-dan-api-design.md), penyimpanan/transaksi DB ada di [04. Database Engineering & Internals](04-database-engineering-dan-internals.md), dan aturan pemeriksaan otomatis (*lint/typecheck*) ada di [02. Static Analysis, Hygiene & Compiler Checks](02-static-analysis-dan-code-quality.md).

---

## Separation of Concerns (SoC)

- **Inti Konsep:** Prinsip memisahkan program menjadi bagian-bagian terpisah di mana setiap bagian hanya mengurus satu tanggung jawab (*concern*) yang jelas dan tidak saling mencampuri urusan bagian lain.
- **Konteks di Dunia Kerja:** Sering diucapkan saat *code review*: *"Ini melanggar separation of concerns, logic SQL jangan ditaruh di komponen UI atau handler HTTP."*
- **Contoh Nyata:** Pada fitur checkout, validasi input HTTP berada di *controller/handler*, perhitungan diskon berada di *service/domain*, dan query database berada di *repository*. Jika aturan diskon berubah, kamu tidak perlu menyentuh file SQL atau routing HTTP.
- **Bedanya dengan Istilah Mirip:** SoC adalah prinsip umum (memisahkan urusan), sedangkan **Single Responsibility Principle (SRP)** dalam SOLID lebih spesifik pada level kelas/modul (*satu alasan untuk berubah*).

---

## Business Rules vs Application Logic

- **Inti Konsep:** Pemisahan tegas antara **aturan inti domain** (perhitungan diskon, syarat pelunasan, batas retur) dan **kode teknis aplikasi** (routing HTTP, query DB, serialisasi JSON, rendering UI).
- **Konteks di Dunia Kerja:** *"Pindahkan aturan perhitungan denda ke fungsi domain murni supaya invariant bisnisnya bisa diuji tanpa menyalakan server atau database."*
- **Contoh Nyata:** Fungsi `hitungSisaBayar(total, pembayaranList)` tidak mengimpor `express`, `sql`, atau `fetch`—hanya menerima data domain dan mengembalikan hasil atau error domain.
- **Bedanya dengan Istilah Mirip:** Sejalan dengan *Separation of Concerns* dan *Clean Architecture*, tetapi fokus utamanya menjaga aturan bisnis agar mudah diverifikasi secara terisolasi.

---

## Modular Monolith

- **Inti Konsep:** Arsitektur satu aplikasi (*single deployable unit*) yang secara internal dipecah tegas menjadi modul-modul independen berdasarkan domain bisnis, di mana komunikasi antar-modul hanya lewat antarmuka publik yang disepakati—bukan saling mengakses tabel atau kode internal.
- **Konteks di Dunia Kerja:** Muncul saat tim ingin struktur rapi seperti *microservices*, tetapi belum siap menanggung kerumitan jaringan, *deployment* terpisah, dan *distributed transaction*: *"Kita pakai modular monolith dulu saja sebelum pecah ke microservices."*
- **Contoh Nyata:** Aplikasi e-commerce dijalankan sebagai satu server Go/Node/Laravel, tetapi di dalamnya ada modul `billing`, `inventory`, dan `shipping` dengan batas yang ketat. Modul `billing` tidak boleh langsung `SELECT` tabel milik `inventory`; ia harus memanggil fungsi/event resmi yang disediakan `inventory`.
- **Bedanya dengan Istilah Mirip:**
  - **Monolith tradisional ("Big Ball of Mud"):** Satu aplikasi, tapi semua file bebas memanggil dan mengubah data bagian mana saja tanpa batas modul.
  - **Microservices:** Setiap modul dijalankan sebagai proses/server terpisah dan berkomunikasi lewat jaringan (HTTP/gRPC/message broker).

---

## Layered Architecture (N-Tier Architecture)

- **Inti Konsep:** Pola arsitektur yang membagi aplikasi menjadi beberapa lapisan horizontal bertingkat (umumnya *Presentation -> Application/Service -> Domain -> Data/Infrastructure*), di mana setiap lapisan hanya boleh berkomunikasi dengan lapisan di bawahnya.
- **Konteks di Dunia Kerja:** Dipakai sebagai arsitektur standar banyak framework web: *"Secara layered architecture, controller cuma boleh panggil service, jangan langsung panggil repository."*
- **Contoh Nyata:**
  1. **Presentation Layer:** Menerima request HTTP (`GET /orders/123`), validasi format JSON, mengembalikan status `200`/`400`.
  2. **Service / Business Layer:** Menjalankan alur bisnis (cek stok, hitung total, buat invoice).
  3. **Data Access / Persistence Layer:** Menjalankan query ke PostgreSQL/Redis.
- **Bedanya dengan Istilah Mirip:** Pada *Layered Architecture* klasik, lapisan bisnis sering bergantung langsung pada lapisan database (*top-down*). Pada *Clean Architecture*, arah ketergantungan dibalik agar bisnis tidak bergantung pada database.

---

## Clean Architecture

- **Inti Konsep:** Gaya arsitektur yang menempatkan **aturan bisnis inti (Entities & Use Cases)** di pusat lingkaran dan memaksa seluruh detail teknis (database, framework web, UI, API pihak ketiga) berada di lapisan luar serta bergantung ke arah dalam (*Dependency Rule*).
- **Konteks di Dunia Kerja:** Muncul saat membahas supaya logika bisnis tidak terkunci oleh framework atau vendor database tertentu: *"Kalau kita pakai Clean Architecture, ganti Postgres ke MySQL atau ganti framework HTTP tidak akan merusak use case."*
- **Contoh Nyata:** `CreateOrderUseCase` hanya mengenal *interface* `OrderRepository` (kontrak abstrak). Implementasi nyata `PostgresOrderRepository` berada di lapisan luar (*infrastructure*). Saat unit test, *use case* bisa diuji dengan *in-memory repository* tanpa menyalakan database sungguhan.
- **Bedanya dengan Istilah Mirip:** *Layered Architecture* menyusun lapisan secara vertikal dan bisnis biasanya bergantung ke database. *Clean Architecture* memakai *Dependency Inversion* sehingga database-lah yang bergantung pada kontrak milik lapisan bisnis.

---

## Hexagonal Architecture (Ports & Adapters)

- **Inti Konsep:** Pola arsitektur yang memandang inti aplikasi sebagai "heksagon" yang hanya berkomunikasi dengan dunia luar melalui **Port** (kontrak/interface) dan **Adapter** (implementasi teknis untuk HTTP, CLI, Database, Payment Gateway, dll.).
- **Konteks di Dunia Kerja:** Sering dipakai bergantian dengan *Clean Architecture*: *"Stripe-nya dibungkus pakai adapter saja, domain cukup tahu port `PaymentGateway`."*
- **Contoh Nyata:** Inti aplikasi punya *port* `NotificationSender`. Di lapisan luar ada `EmailAdapter` (via SMTP), `SlackAdapter`, dan `FakeNotificationAdapter` (untuk testing).

---

## Architecture Boundary DAG

- **Inti Konsep:** Aturan *Directed Acyclic Graph* (graf berarah tanpa siklus) yang membatasi arah impor antar-lapisan kode agar selalu searah—misalnya lapisan `domain` dilarang mengimpor `http`, `sql`, atau `ui`.
- **Konteks di Dunia Kerja:** *"Aturan boundary DAG di CI langsung gagal karena file `domain/order.ts` mengimpor `infra/prisma.ts`."*
- **Contoh Nyata:** Menegakkan batas impor secara otomatis dengan `dependency-cruiser` (JS/TS), `depguard` (Go), `import-linter` (Python), atau `Pest arch()`/`deptrac` (PHP).

---

## Architecture Fitness Functions

- **Inti Konsep:** Pengujian otomatis di CI yang mengukur dan mengunci karakteristik arsitektur (batas lapisan, arah dependensi, ukuran modul, larangan siklus impor) agar arsitektur tidak mengalami *drift* saat kode ditulis cepat oleh banyak kontributor atau coding agent.
- **Konteks di Dunia Kerja:** *"Selain unit test fitur, kita pasang architecture fitness function supaya modul billing tidak pernah mengimpor ORM milik modul auth."*
- **Bedanya dengan Istilah Mirip:** *Architecture Boundary DAG* adalah aturan batasnya; *Architecture Fitness Functions* adalah mekanisme uji otomatis yang memverifikasi aturan itu (dan properti arsitektur lainnya) di pipeline CI.

---

## Circular Dependency

- **Inti Konsep:** Kondisi ketika dua atau lebih modul saling mengimpor satu sama lain (A → B → A atau A → B → C → A), sehingga merusak modularitas, menyulitkan pengujian, dan rawan memicu masalah urutan inisialisasi.
- **Konteks di Dunia Kerja:** *"Refaktor `UserService` dan `AuthService` dulu karena circular dependency bikin module initialization undefined saat runtime."*
- **Contoh Nyata:** `order.ts` mengimpor helper dari `payment.ts`, sementara `payment.ts` mengimpor tipe/fungsi dari `order.ts`—solusinya mengekstrak kontrak bersama ke modul netral.

---

## Domain-Driven Design (DDD)

- **Inti Konsep:** Pendekatan merancang perangkat lunak dengan menyelaraskan struktur kode, istilah, dan batasan modul mengikuti **domain bisnis nyata** dan bahasa para ahli bisnisnya (*Ubiquitous Language*).
- **Konteks di Dunia Kerja:** Terdengar saat membahas kompleksitas bisnis besar: *"Istilah `User` di modul Auth dan modul Billing itu beda konteks; kita perlu pisahkan Bounded Context-nya."*
- **Istilah Turunan yang Sering Muncul:**
  - **Ubiquitous Language:** Bahasa yang sama persis antara tim produk/bisnis dan kode (misal sama-sama menyebut `Waybill`, bukan `Order` di kode lalu `Resi` di UI).
  - **Bounded Context:** Batas tegas di mana suatu model dan istilah berlaku dengan makna spesifik.
  - **Entity vs Value Object:** *Entity* punya identitas unik (`User` dengan `id`), sedangkan *Value Object* didefinisikan oleh nilainya saja dan bersifat *immutable* (`Money(10000, 'IDR')`).

---

## Explicit State Machine

- **Inti Konsep:** Pemodelan alur status entitas secara eksplisit (misal `diterima → dicek → selesai → diambil`, atau `belum_bayar → dp → lunas`) lengkap dengan daftar transisi yang diizinkan agar status mustahil tidak pernah terjadi.
- **Istilah Turunan yang Sering Muncul:**
  - **Terminal State:** Status akhir yang tidak boleh berpindah ke status lain tanpa aturan pembukaan kembali/pembatalan eksplisit (misal `dibatalkan` atau `diambil`).
  - **Valid vs Forbidden Transition:** Daftar perpindahan status yang sah vs yang wajib ditolak (misal berubah ke `lunas` padahal `sisa_bayar > 0`).
  - **Mid-State Re-Entry:** Aksi baru yang masuk di tengah alur yang belum selesai (misal menambah item/biaya servis setelah pelanggan sudah membayar DP).
- **Konteks di Dunia Kerja:** *"Jangan pakai 4 boolean terpisah seperti `isPaid`, `isCancelled`, `isDone`; satukan jadi explicit state machine supaya kombinasi mustahil tidak muncul."*

---

## Coupling & Cohesion

- **Inti Konsep:**
  - **Coupling:** Seberapa erat dua modul saling bergantung. Target kita adalah **Loose Coupling** (perubahan di modul A tidak memaksa modul B ikut berubah).
  - **Cohesion:** Seberapa erat fungsi-fungsi di dalam satu modul saling berkaitan. Target kita adalah **High Cohesion** (isi satu modul memang fokus pada satu topik yang sama).
- **Konteks di Dunia Kerja:** *"Fungsi ini terlalu tight coupling sama library pihak ketiga"* atau *"File `utils.ts` itu low cohesion karena isinya campur aduk dari format tanggal sampai hitung pajak."*
- **Contoh Nyata:** Membuat satu kelas `OrderProcessor` yang mengurus format PDF, kirim email, dan hitung ongkir adalah *low cohesion*. Memecahnya menjadi modul terpisah yang berkomunikasi lewat interface sederhana menciptakan *high cohesion* dan *loose coupling*.

---

## Dependency Injection (DI) & Inversion of Control (IoC)

- **Inti Konsep:** Teknik menyediakan ketergantungan (*dependency*) sebuah komponen dari luar (lewat parameter constructor/fungsi) alih-alih komponen tersebut membuatnya sendiri di dalam dengan `new`.
- **Konteks di Dunia Kerja:** *"Jangan instantiate DB client langsung di dalam service, inject saja lewat constructor biar gampang di-swap dengan fake saat test."*
- **Contoh Nyata:** Daripada `class OrderService { db = new PostgresDB() }`, gunakan `class OrderService { constructor(private db: Database) {} }`.

---

## DRY, KISS, dan YAGNI

- **Inti Konsep:** Tiga prinsip pragmatisme menulis kode:
  - **DRY (*Don't Repeat Yourself*):** Jangan menyalin-tempel logika bisnis yang sama di banyak tempat (satu sumber kebenaran).
  - **KISS (*Keep It Simple, Stupid*):** Pilih solusi paling sederhana yang menyelesaikan masalah; hindari abstraksi berlebihan.
  - **YAGNI (*You Aren't Gonna Need It*):** Jangan membangun fitur atau fleksibilitas untuk skenario masa depan yang belum tentu terjadi.
- **Konteks di Dunia Kerja:** *"Untuk fitur yang baru dipakai satu tempat, jangan buru-buru bikin generic framework—YAGNI dulu."* atau *"Rule perhitungan pajaknya muncul di 3 file, ayo kita DRY-kan."*
- **Jebakan Umum:** Memaksakan DRY secara membabi-buta pada dua kode yang *kebetulan* mirip sekarang padahal aturan bisnisnya berbeda di masa depan (*wrong abstraction*).

---

## Technical Debt & Refactoring

- **Inti Konsep:**
  - **Technical Debt:** Konsekuensi jangka panjang (kode rapuh, sulit diubah, lambat) akibat memilih solusi cepat/jalan pintas hari ini demi mengejar tenggat waktu.
  - **Refactoring:** Memperbaiki struktur internal kode agar lebih bersih dan mudah dirawat **tanpa mengubah perilaku eksternalnya**.
- **Konteks di Dunia Kerja:** *"Kita ambil shortcut ini dulu buat rilis minggu depan, tapi catat sebagai tech debt untuk di-refactor di sprint berikutnya."*
- **Bedanya dengan Istilah Mirip:** *Refactoring* bukan *rewrite* (menulis ulang dari nol) dan bukan menambah fitur baru; hasil input/output sistem harus tetap sama.

---

## Anti-Corruption Layer (ACL)

- **Inti Konsep:** Lapisan penerjemah di perbatasan sistem kita yang mengubah model data atau perilaku sistem eksternal/legacy yang berantakan agar tidak "meracuni" model domain internal kita.
- **Konteks di Dunia Kerja:** *"API vendor logistik ini nama field-nya aneh-aneh dan sering berubah; kita pasang Anti-Corruption Layer saja sebelum masuk ke domain kita."*
- **Contoh Nyata:** Vendor mengirim `{ "kd_stat": "01", "nm_penerima": "Budi" }`. ACL menerjemahkannya menjadi `{ status: ShipmentStatus.InTransit, recipientName: "Budi" }` sebelum dipakai oleh kode inti aplikasi.

---

## Event Sourcing

- **Inti Konsep:** Pola penyimpanan data yang menjadikan seluruh **riwayat kejadian (*event*)** yang bersifat *append-only* sebagai sumber kebenaran utama, alih-alih hanya menyimpan kondisi akhir (*current state*) yang ditimpa.
- **Konteks di Dunia Kerja:** *"Untuk buku besar akuntansi atau saldo dompet yang wajib diaudit penuh, event sourcing mempermudah rekonstruksi state di tanggal berapa pun."*
- **Bedanya dengan Istilah Mirip:** **Audit Log** mencatat siapa melakukan apa untuk keamanan/kepatuhan di samping tabel utama; pada *Event Sourcing*, urutan event *adalah* database utamanya dan state terkini dihitung (*projected*) dari event tersebut.

---

## Composable Primitives & Typed Effects

- **Inti Konsep:** Membangun logika aplikasi dari blok bangunan kecil yang mudah digabung ulang (*composable*), serta memodelkan error dan efek samping secara eksplisit di dalam tipe data (contoh populer di TypeScript: library `Effect-TS`).
- **Konteks di Dunia Kerja:** *"Daripada `try/catch` yang menelan error tak bertipe, kita kembalikan tipe error eksplisit supaya pemanggil tahu semua kemungkinan gagalnya."*

---

## Preemptive Pluralization

- **Inti Konsep:** Merancang model domain/skema sejak awal dalam bentuk jamak (misal satu `user` memiliki relasi ke banyak `workspaces` atau `roles`) ketika perubahan dari tunggal ke jamak di masa depan berbiaya mahal, tanpa melakukan *over-engineering* berlebihan.
- **Konteks di Dunia Kerja:** *"Hari ini tiap user baru punya 1 toko, tapi kita buat relasi `memberships` sejak awal supaya ekspansi multi-toko tidak memaksa migrasi besar."*

---

## Parse, Don't Validate (*Make Illegal States Unrepresentable*)

- **Inti Konsep:** Mem-parsing data mentah di batas masuk sistem menjadi tipe domain ketat (misal *Value Object*, *branded type*, *closed union/enum*, atau *decoder* Zod/Pydantic) alih-alih menyebar pemeriksaan `if` ad-hoc di tengah logika bisnis—sehingga state yang tidak sah mustahil direpresentasikan oleh sistem tipe.
- **Konteks di Dunia Kerja:** *"Jangan kirim `string` mentah untuk nominal uang atau status order ke fungsi inti; parse jadi `Money` dan `OrderStatus` di boundary agar compiler menolak input liar dari kode mana pun."*
- **Bedanya dengan Istilah Mirip:** *Validasi* hanya menjawab *"apakah data ini sah?"* (lalu tetap meneruskan tipe mentah); *Parsing* mengembalikan bukti terstruktur berupa tipe domain baru yang dijamin sah.

---

## Design by Contract (DbC) & Runtime Assertions (`TigerStyle`)

- **Inti Konsep:** Menanamkan kontrak eksplisit langsung di dalam kode—*preconditions* (syarat masuk), *postconditions* (jaminan keluar), dan *invariants* internal—menggunakan *runtime assertion* berdensitas tinggi (*fail-fast / crash-early*) agar korupsi state langsung terhenti di sumbernya sebelum menyebar ke modul lain.
- **Konteks di Dunia Kerja:** *"Pada jalur ledger dan stok, pasang assertion invariant sebelum dan sesudah mutasi—lebih baik crash cepat di staging/simulation daripada menyimpan saldo rusak secara diam-diam."*
- **Contoh Nyata:** Gaya `TigerStyle` (TigerBeetle) yang memeriksa konsistensi indeks, batas memori, dan invariant state machine di dalam setiap jalur kritis, dipadukan dengan pengujian simulasi ([10. Testing & Verification Engineering](10-testing-dan-verification-engineering.md)).

---

## Inward Boundaries (*Dependency Rule*)

- **Inti Konsep:** Aturan arah dependensi satu jalur dari lapisan luar yang rentan berubah menuju inti bisnis (`Transport → Application → Domain`), sehingga detail ORM, framework HTTP, atau DTO serialisasi tidak pernah bocor ke *Domain Layer*.
- **Konteks di Dunia Kerja:** *"Pastikan `domain/order` tidak mengimpor package `gorm` atau `gin`; semua pemetaan dari HTTP DTO ke tipe domain harus berhenti di lapisan Transport/Application."*
- **Bedanya dengan Istilah Mirip:** `Architecture Boundary DAG` mengatur graf dependensi bebas siklus (*Acyclic Dependencies Principle* / ADP) antar-modul; *Inward Boundaries* secara spesifik menentukan **arah** ketergantungan agar *Domain Layer* tetap murni dan tidak bergantung ke infrastruktur.

---

## Consumer-Defined Interface

- **Inti Konsep:** Prinsip desain (populer di Go dan arsitektur *Hexagonal*) di mana *interface* didefinisikan oleh **paket pemakai (*consumer*)** sebatas method yang benar-benar dibutuhkannya—bukan oleh paket penyedia (*producer*) secara preemptif.
- **Konteks di Dunia Kerja:** *"Hapus `UserRepositoryInterface` besar di paket `repository`; cukup deklarasikan interface `UserFinder` satu method langsung di service yang memakainya."*
- **Contoh Nyata:** Handler atau use case Go mendeklarasikan `type StockReserver interface { Reserve(ctx context.Context, sku string, qty int) error }` sehingga mudah diuji tanpa memaksa seluruh implementasi adapter mengadopsi kontrak raksasa.

---

## Anti-Corruption Invariant

- **Inti Konsep:** Aturan penegakan kebenaran data yang dipasang permanen di batas penyimpanan atau lintas lapisan (misal constraint `CHECK`, `UNIQUE`, `FOREIGN KEY`, `NOT NULL`, dan penggunaan integer/numeric untuk uang serta UTC timestamp di database) agar bug di aplikasi, worker, atau skrip ad-hoc tidak bisa diam-diam menyimpan state rusak.
- **Konteks di Dunia Kerja:** *"Jangan hanya validasi `sisa_bayar >= 0` di controller; pasang `CHECK (sisa_bayar >= 0)` sebagai anti-corruption invariant langsung di skema PostgreSQL."*
- **Bedanya dengan Istilah Mirip:** `Anti-Corruption Layer (ACL)` menerjemahkan kontrak dari sistem eksternal; *Anti-Corruption Invariant* adalah sabuk pengaman di batas data internal agar data tidak valid mustahil tersimpan.

---

## Single Responsibility Principle (SRP)

> **Catatan sumber:** Rangkuman istilah OOP, SOLID, *coupling*, pola pembanding, dan studi kasus domain `Order` di bawah merujuk pada artikel *"The Single Responsibility Principle: Beyond Myths to Metrics"* oleh Andreas Wagner (25 Maret 2026). Bagian yang merangkum konsep *Service Pattern*, *Vertical/Horizontal Decorator*, dan *CBO* dilengkapi dari ringkasan pencarian sekunder atas artikel dan literatur standar (*Chidamber & Kemerer*).

- **Inti Konsep:** Prinsip pertama SOLID (Robert C. Martin) yang dalam artikel Wagner diformalisasi secara objektif mengikuti formulasi Robert Bräutigam: `SRP ≡ max(COHESION) ∧ min(COUPLING)`. Metrik kuantitatif pendukungnya (`LCOM4`, `CBO`, dan *graph analysis*) dibahas di [02. Static Analysis, Hygiene & Compiler Checks](02-static-analysis-dan-code-quality.md).
- **Mitos Umum:** Interpretasi literal *"satu kelas hanya boleh melakukan satu hal"* (*do only one thing*) terlalu kabur/subjektif dan sering memicu *over-engineering* berupa pecahan kelas sangat kecil (*code fragmentation*) dengan kopling tinggi.
- **Istilah Turunan yang Sering Muncul:**
  - **Reason to change:** Formulasi klasik SRP (2007)—satu modul hanya boleh memiliki satu alasan untuk berubah. Dinilai terlalu subjektif saat dievaluasi di awal implementasi.
  - **Actor / Business person:** Interpretasi lanjut SRP (2014)—sumber perubahan berasal dari satu aktor atau peran bisnis yang sama.
  - **Operationalization:** Proses mengubah prinsip konseptual/abstrak (SRP) menjadi metrik dan aturan yang dapat dieksekusi dalam penulisan kode sehari-hari.
  - **Strategic domain modeling:** Aktivitas pemodelan domain tingkat tinggi; konteks tempat istilah *business person* relevan, meski kurang praktis pada level implementasi kode harian.
- **Konteks di Dunia Kerja:** *"Daripada berdebat di code review soal berapa 'reason to change' kelas ini, kita cek metrik kohesi dan koplingnya secara objektif—tetapi gunakan metrik sebagai kompas, bukan hukum absolut."*
- **Bedanya dengan Istilah Mirip:** *Separation of Concerns (SoC)* adalah prinsip umum memisahkan urusan lintas lapisan; SRP berfokus pada kohesi dan kopling di level kelas/modul.

---

## Open-Closed Principle (OCP)

- **Inti Konsep:** Prinsip SOLID agar ekstensi fungsional dilakukan tanpa menciptakan *coupling* langsung baru di dalam kelas yang sudah ada (*open for extension, closed for modification*).
- **Konteks di Dunia Kerja:** *"Tambahkan strategi diskon baru lewat implementasi interface, bukan menumpuk `if/else` baru di kelas inti."*

---

## Liskov Substitution Principle (LSP)

- **Inti Konsep:** Prinsip SOLID yang mengharuskan *subclass* dapat menggantikan *base class* sepenuhnya tanpa mengubah atau merusak perilaku program yang diharapkan.
- **Konteks di Dunia Kerja:** *"Kalau subclass melempar `UnsupportedOperationException` untuk method induknya, kontrak LSP-nya rusak."*

---

## Interface Segregation Principle (ISP)

- **Inti Konsep:** Prinsip SOLID yang menyatakan kelas hanya boleh terikat pada *partial interface* spesifik yang benar-benar dibutuhkannya, bukan interface gemuk yang memaksanya bergantung pada method tak terpakai.
- **Bedanya dengan Istilah Mirip:** *Consumer-Defined Interface* (umum di Go/Hexagonal) adalah penerapan praktis ISP di level paket.

---

## Dependency Inversion Principle (DIP)

- **Inti Konsep:** Prinsip SOLID untuk memutus keterikatan modul tingkat tinggi dari implementasi konkret melalui abstraksi yang stabil.
- **Konteks di Dunia Kerja:** *"Use case bergantung pada interface repository, bukan langsung pada driver PostgreSQL."*

---

## Encapsulation

- **Inti Konsep:** Mekanisme menyembunyikan state internal sehingga objek mengelola informasinya secara otonom dan hanya menyediakan operasi yang relevan dengan domain.
- **Konteks di Dunia Kerja:** *"Jangan ekspos setter publik untuk semua field; sediakan method domain yang menjaga invariant objek."*

---

## Encapsulate What Varies

- **Inti Konsep:** Prinsip desain yang mengisolasi logika yang rentan berubah di balik *interface* agar bagian kode yang stabil tidak ikut terpengaruh saat aturan berubah.
- **Konteks di Dunia Kerja:** *"Aturan tarif ongkir paling sering berubah, jadi kita isolasi di balik interface `ShippingCalculator`."*

---

## Law of Demeter

- **Inti Konsep:** Aturan desain yang membatasi jalur akses objek hanya kepada "tetangga langsung" (*immediate neighbors*) untuk menghindari rantai pemanggilan dalam seperti `user.getAddress().getCity()`.
- **Konteks di Dunia Kerja:** *"Rantai getter tiga level melanggar Law of Demeter dan memicu semantic coupling yang rapuh."*

---

## Tell, Don't Ask

- **Inti Konsep:** Pedoman untuk memberikan perintah ke objek agar menjalankan perilaku domainnya daripada menanyakan (*query*) state internalnya lalu memutuskan logika di luar; menjaga enkapsulasi.
- **Contoh Nyata:** Alih-alih membaca `order.getStatus()` dan mengubah `order.setStatus("PAID")` dari luar, panggil `order.pay(amount)`.

---

## Physical Coupling & Semantic Coupling

- **Inti Konsep:** Dua bentuk ketergantungan (*coupling*) yang memengaruhi keamanan perubahan kode:
  - **Physical coupling / dependency:** Dependensi yang dapat diidentifikasi secara statis oleh *compiler* melalui tipe *field* atau deklarasi impor.
  - **Semantic coupling / dependency:** Dependensi tersembunyi akibat pengetahuan implisit terhadap struktur objek eksternal (contoh: rantai *getter* `user.getAddress().getCity()`), tidak terlihat oleh *compiler*, dan rawan memicu *error propagation*.
- **Risiko Turunan:**
  - **Error propagation:** Penyebaran error yang sulit dilacak saat kode berubah, biasanya dipicu oleh *semantic coupling*.
  - **Code fragmentation:** Risiko pemecahan kode yang tidak perlu akibat interpretasi SRP yang terlalu abstrak.
- **Konteks di Dunia Kerja:** *"Secara compiler cuma ada satu physical dependency ke `User`, tetapi semantic coupling-nya dalam karena memanggil detail struktur `Address`."*

---

## Service Pattern (Data-Centric)

- **Inti Konsep:** Pendekatan arsitektur berpusat pada data (*data-centric cut*, dibandingkan pada Bagian 5 artikel Wagner) yang memisahkan struktur data dari operasi di kelas *service*. Cenderung tumbuh secara **horizontal**; tanpa batas struktural yang ketat, tanggung jawab mudah menumpuk sehingga menaikkan kopling, menggerus kohesi, dan berisiko berubah menjadi *spaghetti code*.
- **Strategi Pemecahan:**
  - **Split by Method:** Memecah *service* berdasarkan operasi/method tunggal (berisiko memecah kode berlebihan bila tidak berakar pada domain).
  - **Split by Domain Context:** Memecah *service* mengikuti batas domain bisnis (*Bounded Context*) alih-alih lapisan teknis, sehingga alasan perubahan tetap terisolasi pada aktor atau domain yang sama.
- **Bedanya dengan Istilah Mirip:** Berlawanan dengan *Decorator Pattern (Object-Oriented)* yang menyusun kedalaman perilaku secara berorientasi objek.

---

## Decorator Pattern (Object-Oriented)

- **Inti Konsep:** Pendekatan berorientasi objek sebagai pembanding *Service Pattern* untuk menambahkan perilaku secara modular lewat komposisi *wrapper* (*structural depth*). Pada perbandingan arsitektur dibagi menjadi dua arah penumpukan:
  - **Vertical Decorator Pattern:** Menumpuk perilaku spesifik-domain secara hierarkis dalam satu alur/pipeline satu tujuan (*single-purpose*), menjaga identitas domain inti tetap jelas dan kopling tetap rendah.
  - **Horizontal Decorator Pattern:** Membungkus aspek lintas-potong (*cross-cutting/technical concerns* seperti *logging* atau *caching*) secara seragam di berbagai objek; jika berlebihan dapat mengaburkan batas domain.
- **Konteks di Dunia Kerja:** *"Pilih apakah kedalaman struktural Decorator atau keluasan fungsional Service Pattern yang paling sesuai dengan kompleksitas domain—lalu pantau `LCOM4` dan `CBO` agar tanggung jawab tidak menumpuk."*

---

## Adapter, Bridge, Strategy, & Visitor Pattern

- **Inti Konsep:** Kumpulan *design patterns* yang disebutkan sebagai alat bantu menerapkan *Open-Closed Principle (OCP)* dan memindahkan tanggung jawab baru ke kelas independen tanpa memodifikasi kelas lama.

---

## Pure Data Container

- **Inti Konsep:** Kelas yang hanya menyimpan data tanpa *method* (`LCOM4 = 0`), dievaluasi netral oleh metrik kohesi LCOM4.

---

## Studi Kasus SRP: Order Management Domain

Daftar entitas, *field*, dan *method* dari contoh kode Java pada artikel Andreas Wagner (*The Single Responsibility Principle: Beyond Myths to Metrics*) yang mengilustrasikan pemecahan kelas dengan `LCOM4 = 2` menjadi dua kelas dengan `LCOM4 = 1`:

| Istilah / Simbol | Jenis | Peran dalam Domain |
| :--- | :--- | :--- |
| **Order** | Class / Entity | Contoh kelas awal yang menggabungkan dua tanggung jawab (`LCOM4 = 2`). |
| **OrderView** | Class | Hasil pemecahan `Order` yang berfokus pada tampilan/konten (`LCOM4 = 1`). |
| **OrderPayment** | Class | Hasil pemecahan `Order` yang berfokus pada transaksi/pembayaran (`LCOM4 = 1`). |
| **Cart** | Field / Entity | Keranjang belanja yang diakses oleh logika tampilan (`cart.itemCount()`). |
| **Customer** | Field / Entity | Pelanggan yang diakses oleh logika tampilan (`customer.getName()`). |
| **status** | Field | Status pesanan (contoh nilai: `"OPEN"`, `"PAID"`). |
| **amount** | Field | Nominal pembayaran pada transaksi pesanan. |
| **display()** | Method | Operasi logika tampilan (menggunakan `cart` dan `customer`). |
| **pay(int amount)** | Method | Operasi logika pembayaran (mengubah `amount` dan `status`). |
