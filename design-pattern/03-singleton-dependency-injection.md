---
type: Learning Lesson
title: 03 — Singleton vs Dependency Injection
description: Singleton memastikan hanya ada satu instance dari sebuah resource di seluruh aplikasi (misalnya database connection pool). Dependency Injection (DI) adalah cara mengirimkan instance tersebut dari luar ke modul yang membu
tags:
  - design-pattern
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 03 — Singleton vs Dependency Injection

**Singleton** memastikan hanya ada **satu instance** dari sebuah resource di seluruh aplikasi (misalnya *database connection pool*). **Dependency Injection (DI)** adalah cara **mengirimkan** instance tersebut dari luar ke modul yang membutuhkannya, alih-alih modul tersebut mengambilnya dari variabel global.

---

## 1. Teori & Cara Kerja

Di banyak proyek awal, developer membuat file `db.ts` yang langsung mengekspor satu koneksi global (`export const db = new Pool(...)`) dan di-import langsung di setiap file. Ini adalah bentuk **Singleton implisit**.

Masalah Singleton global:
1. **Sulit diuji (*Hard to Test*):** Saat unit test berjalan paralel, semua test berbagi state global yang sama dan sulit diganti dengan *fake/in-memory* implementation.
2. **Ketergantungan tersembunyi:** Melihat signature fungsi `createUser(data)`, kamu tidak tahu bahwa di dalamnya diam-diam mengakses `db`, `redis`, dan `logger` global.

**Solusi terbaik di SWE modern:**
- **Hanya ada satu instance secara lifecycle** (diinisialisasi sekali di `main.ts` / *composition root* saat server start—sehingga *efeknya* seperti Singleton untuk resource mahal seperti DB pool), **TETAPI disuntikkan via parameter/constructor (Dependency Injection)** ke service yang membutuhkannya.

| Aspek | Global Singleton | Dependency Injection (Single Instance at Root) |
| :--- | :--- | :--- |
| Jumlah koneksi DB di produksi | 1 pool | 1 pool |
| Kemudahan unit test | Sulit (butuh monkey-patching module) | Mudah (tinggal kirim fake/mock lewat argumen) |
| Kejelasan dependensi | Tersembunyi di dalam import | Eksplisit di constructor/parameter fungsi |

---

## 2. Contoh Sederhana

**Masalah:** Bandingkan pemanggilan `db` global vs menyuntikkan repository/pool melalui constructor.

### Pseudocode

```text
// Buruk: bergantung pada global singleton
function getUserEmail(userId):
    return GlobalDB.query("SELECT email FROM users WHERE id = ?", userId)

// Baik (Dependency Injection):
function getUserEmail(db, userId):
    return db.query("SELECT email FROM users WHERE id = ?", userId)
```

### Implementasi Kode Nyata (TypeScript)

```ts
interface UserStore {
  findEmailById(id: string): Promise<string | null>
}

class WelcomeService {
  // Dependency disuntikkan lewat constructor, bukan di-import sebagai global
  constructor(private readonly users: UserStore) {}

  async getGreeting(userId: string): Promise<string> {
    const email = await this.users.findEmailById(userId)
    return email ? `Halo, ${email}` : 'User tidak ditemukan'
  }
}

// Di unit test: tidak butuh database sungguhan!
const fakeStore: UserStore = {
  findEmailById: async (id) => (id === '1' ? 'budi@example.com' : null),
}
const service = new WelcomeService(fakeStore)
```

---

## 3. Contoh Lebih Kompleks: *Composition Root* di Aplikasi Backend

**Masalah:** Di aplikasi nyata dengan 10 service, menyuntikkan dependency secara manual tetap harus terstruktur agar tidak berantakan. Polanya adalah **Composition Root**: seluruh inisialisasi resource (DB pool, Redis client, HTTP client) dan perakitan service dilakukan **hanya satu kali di entrypoint aplikasi (`main`)**.

### Implementasi Kode Nyata (Go)

```go
package main

import "fmt"

type EmailSender interface {
	Send(to, body string) error
}

type SMTPSender struct{ Host string }
func (s *SMTPSender) Send(to, body string) error {
	fmt.Printf("[%s] To=%s Body=%s\n", s.Host, to, body)
	return nil
}

type AuthService struct {
	mailer EmailSender
}

func NewAuthService(mailer EmailSender) *AuthService {
	return &AuthService{mailer: mailer}
}

func (a *AuthService) SendOTP(email, code string) error {
	return a.mailer.Send(email, "Kode OTP Anda: "+code)
}

func main() {
	// Composition Root: 1 instance SMTPSender dibuat sekali, lalu di-inject
	smtp := &SMTPSender{Host: "smtp.example.com"}
	auth := NewAuthService(smtp)
	_ = auth.SendOTP("user@example.com", "482910")
}
```

---

## 4. Studi Kasus Nyata: *Graceful Shutdown* pada Server Produksi

Saat Kubernetes me-restart container (rolling deploy), aplikasi menerima sinyal `SIGTERM`. Semua koneksi DB pool, Redis, dan background worker harus ditutup dengan bersih (*graceful shutdown*) sebelum proses mati agar tidak ada query yang terputus di tengah jalan.

Jika koneksi DB dibuat tersebar sebagai global singleton yang diinisialisasi diam-diam saat module pertama kali di-`import` (*lazy global*), urutan penutupannya sulit dikontrol dan sering memicu kebocoran koneksi. Dengan **Composition Root + DI**, `main()` memegang referensi eksplisit seluruh resource yang dibuat saat startup dan dapat menutupnya secara terbalik dan terukur saat `SIGTERM` tiba.

**Case umum lainnya di SWE:**
- Berbagi 1 *Database Connection Pool*, *Redis Client*, atau *Logger* ke seluruh service.
- Menyuntikkan *Clock / TimeProvider* (`now()`) agar fitur berbasis tanggal/expired dapat diuji secara deterministik di unit test.
- Menyuntikkan *In-Memory Fake* sebagai pengganti API eksternal (SMTP/Payment) saat menjalankan test suite lokal.

---

## 5. Kombinasi dengan Pattern Lain

1. **Dependency Injection + [Adapter](04-adapter-facade.md) *(Isolasi Domain & Testability)*:**
   - **Kenapa digabungkan:** Domain service tidak boleh bergantung langsung pada SDK pihak ketiga. Service mendefinisikan interface domain (`PaymentGateway`), **Adapter** membungkus SDK luar agar cocok dengan interface tersebut, dan **DI** menyuntikkan Adapter di produksi atau *FakePaymentGateway* saat unit test.
   - **Masalah yang diselesaikan:** Unit test berjalan milidetik tanpa jaringan/biaya API, dan migrasi vendor tidak merusak logika bisnis.
2. **Dependency Injection + [Decorator](05-decorator.md) *(Cross-Cutting Concerns di Composition Root)*:**
   - **Kenapa digabungkan:** Di `main()`, Composition Root membungkus repository/client inti dengan Decorator (misal `CachedUserRepo(LoggedUserRepo(PostgresUserRepo))`) sebelum menyuntikkannya ke service.
   - **Masalah yang diselesaikan:** Service bisnis tetap bersih dari kode logging/caching, dan fitur tambahan bisa diaktifkan/dimatikan lewat konfigurasi startup.

---

## 6. Cek Pemahaman

1. Mengapa membagi satu `DatabasePool` ke seluruh aplikasi tetap bagus, tetapi mengaksesnya via variabel global dianggap anti-pattern?
2. Apa yang dimaksud dengan *Composition Root* dalam arsitektur backend?
3. Bagaimana DI mempermudah pengujian kasus error (misalnya simulasi timeout dari payment gateway) dalam unit test?
