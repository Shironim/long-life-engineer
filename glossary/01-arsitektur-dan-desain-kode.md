# 01. Arsitektur & Desain Kode

Istilah-istilah di bagian ini paling sering muncul saat tim membahas **struktur folder**, **batas tanggung jawab modul**, **kenapa kode sulit diubah**, dan **bagaimana menjaga proyek tetap rapi seiring bertambahnya anggota tim**.

---

## Separation of Concerns (SoC)

- **Inti Konsep:** Prinsip memisahkan program menjadi bagian-bagian terpisah di mana setiap bagian hanya mengurus satu tanggung jawab (*concern*) yang jelas dan tidak saling mencampuri urusan bagian lain.
- **Konteks di Dunia Kerja:** Sering diucapkan saat *code review*: *"Ini melanggar separation of concerns, logic SQL jangan ditaruh di komponen UI atau handler HTTP."*
- **Contoh Nyata:** Pada fitur checkout, validasi input HTTP berada di *controller/handler*, perhitungan diskon berada di *service/domain*, dan query database berada di *repository*. Jika aturan diskon berubah, kamu tidak perlu menyentuh file SQL atau routing HTTP.
- **Bedanya dengan Istilah Mirip:** SoC adalah prinsip umum (memisahkan urusan), sedangkan **Single Responsibility Principle (SRP)** dalam SOLID lebih spesifik pada level kelas/modul (*satu alasan untuk berubah*).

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

## Domain-Driven Design (DDD)

- **Inti Konsep:** Pendekatan merancang perangkat lunak dengan menyelaraskan struktur kode, istilah, dan batasan modul mengikuti **domain bisnis nyata** dan bahasa para ahli bisnisnya (*Ubiquitous Language*).
- **Konteks di Dunia Kerja:** Terdengar saat membahas kompleksitas bisnis besar: *"Istilah `User` di modul Auth dan modul Billing itu beda konteks; kita perlu pisahkan Bounded Context-nya."*
- **Istilah Turunan yang Sering Muncul:**
  - **Ubiquitous Language:** Bahasa yang sama persis antara tim produk/bisnis dan kode (misal sama-sama menyebut `Waybill`, bukan `Order` di kode lalu `Resi` di UI).
  - **Bounded Context:** Batas tegas di mana suatu model dan istilah berlaku dengan makna spesifik.
  - **Entity vs Value Object:** *Entity* punya identitas unik (`User` dengan `id`), sedangkan *Value Object* didefinisikan oleh nilainya saja dan bersifat *immutable* (`Money(10000, 'IDR')`).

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
- **Konteks di Dunia Kerja:** *"Jangan instantiate DB client langsung di dalam service, inject saja lewat constructor biar gampang di-mock saat test."*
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

## Idempotency

- **Inti Konsep:** Sifat suatu operasi di mana menjalankannya **satu kali atau berkali-kali dengan input yang sama** menghasilkan efek akhir yang sama persis.
- **Konteks di Dunia Kerja:** Krusial pada API pembayaran, webhook, dan job queue: *"Endpoint charge kartu ini harus idempotent supaya kalau user klik dua kali atau network retry, saldonya tidak terpotong dua kali."*
- **Contoh Nyata:** Client mengirim `Idempotency-Key: abc-123` pada request `POST /payments`. Server menyimpan hasil eksekusi pertama untuk kunci tersebut dan mengembalikan hasil yang sama jika request dengan kunci `abc-123` datang lagi.

---

## Anti-Corruption Layer (ACL)

- **Inti Konsep:** Lapisan penerjemah di perbatasan sistem kita yang mengubah model data atau perilaku sistem eksternal/legacy yang berantakan agar tidak "meracuni" model domain internal kita.
- **Konteks di Dunia Kerja:** *"API vendor logistik ini nama field-nya aneh-aneh dan sering berubah; kita pasang Anti-Corruption Layer saja sebelum masuk ke domain kita."*
- **Contoh Nyata:** Vendor mengirim `{ "kd_stat": "01", "nm_penerima": "Budi" }`. ACL menerjemahkannya menjadi `{ status: ShipmentStatus.InTransit, recipientName: "Budi" }` sebelum dipakai oleh kode inti aplikasi.
