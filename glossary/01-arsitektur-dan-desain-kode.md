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
