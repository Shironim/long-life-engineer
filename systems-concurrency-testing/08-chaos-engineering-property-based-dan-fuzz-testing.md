---
type: Learning Lesson
title: 08 — Chaos Engineering, Property-Based & Fuzz Testing
description: "Unit test berbasis contoh manual hanya menguji skenario yang terpikirkan oleh developer. Pelajari Chaos Engineering (steady-state & blast radius), Property-Based Testing dengan shrinking, coverage-guided fuzzing, dan fault injection."
tags:
  - systems-concurrency-testing
  - chaos-engineering
  - fuzzing
  - property-based-testing
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 08 — Chaos Engineering, Property-Based & Fuzz Testing

Unit test klasik (*example-based testing*) memiliki titik buta fundamental: **ia hanya menguji kasus yang sudah Anda bayangkan sebelumnya**. Padahal, insiden terburuk di produksi hampir selalu lahir dari kombinasi input tak terduga (*edge case* parser, overflow, UTF-8 rusak) atau kegagalan parsial infrastruktur (*packet loss* 5%, DNS lambat 2 detik, satu AZ mati). Untuk membongkar bug tersembunyi sebelum user menemukannya, kita memerlukan tiga senjata lanjutan: **Property-Based Testing**, **Coverage-Guided Fuzzing**, dan **Chaos Engineering**.

---

## 1. Teori & Cara Kerja

```mermaid
flowchart LR
    subgraph Fuzz["Coverage-Guided Fuzzing Loop"]
        Corpus[("Seed Corpus")] --> Mutator["Mutator<br/>(Bitflip, Splice, Dict)"]
        Mutator --> Target["Target Function<br/>(Instrumented Branches)"]
        Target -->|New Code Path| Corpus
        Target -->|Crash / Panic| Crash[("Minimal Reproducer")]
    end

    subgraph Chaos["Chaos Engineering Loop"]
        Steady["1. Definisikan Steady-State<br/>(SLI: Success > 99.9%, P99 < 200ms)"] --> Hypo["2. Hipotesis Ketahanan"]
        Hypo --> Inject["3. Fault Injection<br/>(Blast Radius Terkecil)"]
        Inject --> Observe{"4. Steady-State<br/>Terjaga?"}
        Observe -->|Ya| Expand["Perluas Blast Radius"]
        Observe -->|Tidak / Breach| Abort["Automated Abort!<br/>Perbaiki Arsitektur"]
    end
```

### A. Chaos Engineering: Disiplin Eksperimen, Bukan "Merusak Produksi Secara Acak"
Chaos Engineering adalah proses menjalankan eksperimen terkendali pada sistem terdistribusi untuk membangun keyakinan bahwa sistem mampu bertahan dari kondisi turbulen.
1. **Steady-State Hypothesis:** Definisikan perilaku normal sistem lewat **metrik bisnis & SLI** (mis. *checkout success rate > 99.8%*, *P99 latency < 300ms*), bukan sekadar CPU atau RAM.
2. **Blast Radius Minimal:** Mulai dari staging, lalu 1 pod *canary* (1% trafik), baru meluas ke 1 Availability Zone (AZ).
3. **Fault Injection:** Menyuntikkan kegagalan realistis—bukan hanya mematikan proses (`kill -9`), melainkan **kegagalan abu-abu (*gray failures*)**:
   - Tambahan latensi jaringan + jitter (mis. `500ms ± 200ms`) lewat Linux `tc`/`netem`, Toxiproxy, atau Chaos Mesh.
   - *Packet loss* 5%, DNS timeout, HTTP `503`/`429` parsial dari *upstream*.
   - *Clock skew* (jam server maju/mundur 5 detik) untuk menguji JWT/TLS/distributed lock.
   - *Disk full* (`ENOSPC`) atau I/O *throttling* pada node database.
4. **Automated Abort Condition (Kill Switch):** Eksperimen **wajib** berhenti dan melakukan rollback otomatis dalam hitungan detik jika SLI melanggar ambang batas.

### B. Property-Based Testing & Shrinking
Alih-alih menulis `assert(sort([3, 1, 2]) === [1, 2, 3])`, kita mendefinisikan **invarian matematis (properti)** yang harus berlaku untuk **semua** input valid:
- **Round-trip:** `decode(encode(x)) === x`.
- **Idempotency:** `normalize(normalize(x)) === normalize(x)`.
- **Invariant Preservation:** Panjang hasil `sort(xs)` selalu sama dengan panjang `xs`, dan setiap elemen `out[i] <= out[i+1]`.
- **Oracle / Differential Testing:** Implementasi algoritma baru yang cepat (`fastSearch`) harus selalu menghasilkan output identik dengan implementasi brute-force sederhana (`naiveSearch`).

**Keajaiban *Shrinking*:** Ketika library (`fast-check` di TS, `Hypothesis` di Python, `rapid` di Go) menemukan kegagalan pada array acak berisi 84 elemen, ia secara otomatis menyusutkan (*shrink*) input tersebut hingga menemukan **kasus gagal paling minimal**—misalnya `[0, -0]` atau `["\u0000"]`—sehingga debugging hanya butuh hitungan detik.

### C. Coverage-Guided Fuzzing
*Fuzzing* modern (Go native `go test -fuzz`, `libFuzzer`, `AFL++`, `cargo-fuzz`) bukan sekadar melempar byte acak (*dumb fuzzing*). Compiler menyisipkan *instrumentation* di setiap percabangan (`if/else`, `switch`).
- Fuzzer memutasi input dari **Seed Corpus**, lalu mengecek apakah mutasi tersebut mengeksekusi **cabang kode baru** (*new coverage*).
- Jika ya, input itu disimpan ke corpus untuk dimutasi lebih lanjut—sehingga fuzzer secara otomatis "merangkak" menembus validasi header, checksum, hingga *deep parser logic* untuk menemukan `panic`, *buffer overflow*, *infinite loop*, atau *out-of-memory*.

### D. Perbandingan Strategi Verifikasi

| Teknik | Fokus Utama | Sumber Input | Waktu Eksekusi | Kapan Wajib Dipakai |
| :--- | :--- | :--- | :--- | :--- |
| **Example-Based Unit Test** | Spesifikasi bisnis eksplisit & regresi | Manual oleh developer | Milidetik (setiap commit) | Logika bisnis inti, kalkulasi, state machine |
| **Property-Based Testing** | Invarian matematis & *edge case* domain | Generator terstruktur + *shrinking* | Detik (CI setiap PR) | Serializer, ledger/keuangan, scheduler, struktur data |
| **Coverage-Guided Fuzzing** | Crash, panic, DoS, memory safety | Mutasi biner dipandu *branch coverage* | Menit–jam (nightly / continuous fuzz) | Parser protokol, JSON/Protobuf, regex, kriptografi, auth |
| **Chaos Engineering** | Ketahanan arsitektur, timeout, fallback | Injeksi gangguan infrastruktur nyata | Terjadwal (*Game Day* / kontinu) | Microservices kritis, multi-AZ failover, dependency eksternal |

---

## 2. Contoh Konkret: Property-Based Test, Go Fuzzing & Chaos Injection

### A. Property-Based Testing dengan `fast-check` (TypeScript)
Menguji invarian *remainder distribution* (pembagian uang integer tanpa kehilangan 1 sen pun):

```ts
import fc from 'fast-check'

function splitAmount(totalCents: number, parts: number): number[] {
  const base = Math.floor(totalCents / parts)
  const remainder = totalCents % parts
  return Array.from({ length: parts }, (_, i) => base + (i < remainder ? 1 : 0))
}

// Uji 1.000 kombinasi acak otomatis + shrinking jika gagal
fc.assert(
  fc.property(
    fc.integer({ min: 0, max: 10_000_000 }),
    fc.integer({ min: 1, max: 100 }),
    (total, parts) => {
      const shares = splitAmount(total, parts)
      const sum = shares.reduce((a, b) => a + b, 0)
      const spread = Math.max(...shares) - Math.min(...shares)

      // Invarian 1: Total tidak boleh berubah 1 sen pun
      // Invarian 2: Jumlah penerima sesuai
      // Invarian 3: Selisih antar penerima paling banyak 1 sen
      return sum === total && shares.length === parts && spread <= 1
    }
  ),
  { numRuns: 1000 }
)
```

### B. Coverage-Guided Fuzzing di Go (`go test -fuzz=FuzzParseHeader -fuzztime=30s`)
```go
package parser

import "testing"

func FuzzParseHeader(f *testing.F) {
	// Seed corpus awal agar fuzzer tahu format dasar
	f.Add([]byte("Content-Length: 42\r\nHost: api.example.com\r\n\r\n"))
	f.Add([]byte("X-Empty:\r\n\r\n"))

	f.Fuzz(func(t *testing.T, raw []byte) {
		// Invarian: parser tidak boleh panic, OOM, atau hang untuk input byte apa pun
		hdr, err := ParseHeader(raw)
		if err != nil {
			return
		}
		// Round-trip invariant: hasil serialisasi ulang harus tetap bisa di-parse
		encoded := hdr.Serialize()
		if _, err := ParseHeader(encoded); err != nil {
			t.Fatalf("round-trip gagal untuk input %q: %v", raw, err)
		}
	})
}
```

### C. Deklarasi Fault Injection dengan Chaos Mesh (Kubernetes)
```yaml
apiVersion: chaos-mesh.org/v1alpha1
kind: NetworkChaos
metadata:
  name: payment-upstream-latency
  namespace: staging
spec:
  action: delay
  mode: fixed-percent
  value: "10" # Batasi blast radius ke 10% pod saja
  selector:
    namespaces: ["staging"]
    labelSelectors:
      app: checkout-service
  delay:
    latency: "450ms"
    jitter: "150ms"
  duration: "2m" # Wajib punya batas durasi otomatis
```

---

## 3. Production Failure Modes & Mitigasinya

1. **Eksperimen Chaos Tanpa *Abort Switch* Berujung Outage Nyata:**
   - *Penyebab:* Menyuntikkan *network delay* di produksi saat tidak ada pemantauan SLI otomatis, memicu *retry storm* yang meruntuhkan database.
   - *Mitigasi:* Wajibkan *steady-state check* otomatis sebelum, selama, dan sesudah eksperimen; pasang *duration* pendek dan tombol *abort* instan.
2. **Chaos Mengungkap Kegagalan yang Sudah Diketahui (Membuang Waktu):**
   - *Penyebab:* Menjalankan Chaos Engineering padahal service belum punya timeout, circuit breaker, atau monitoring dasar.
   - *Mitigasi:* Perbaiki dulu *known weaknesses* (timeout, retry + jitter, health check, observability) sebelum menjalankan *Game Day*.
3. **Property-Based Test Terlalu Banyak Membuang Input (*Filter Bias*):**
   - *Penyebab:* Memakai `.filter(x => isValid(x))` yang menolak 99% data acak sehingga tes lambat atau gagal menemukan kasus tepi.
   - *Mitigasi:* Bangun generator konstruktif (*combinators*) yang langsung menghasilkan data valid daripada men-generate acak lalu membuang sebagian besarnya.
4. **Crash Corpus dari Fuzzing Tidak Disimpan ke Git:**
   - *Penyebab:* Bug yang ditemukan fuzzer diperbaiki, tetapi file reproducer (`testdata/fuzz/...`) dihapus sehingga bug regresi muncul lagi 6 bulan kemudian.
   - *Mitigasi:* Selalu commit file crash reproducer ke `testdata/` agar dijalankan permanen sebagai regression test di setiap `go test`.

---

## 4. Checklist Praktis

- [ ] Setiap parser eksternal (HTTP, webhook, file upload, query language) memiliki minimal satu **fuzz target** yang dijalankan rutin di CI nightly.
- [ ] Logika bisnis kritis (kalkulasi uang, konversi mata uang, state transition, encoding) dilindungi **Property-Based Tests** dengan seed deterministik di CI agar kegagalan bisa direproduksi.
- [ ] Sebelum menjalankan *Game Day* / Chaos Engineering, tim menyepakati **Steady-State SLI**, **Blast Radius**, **Durasi Maksimal**, dan **Runbook Rollback**.
- [ ] Pengujian *gray failure* (latensi tinggi + jitter + 5% packet loss) diprioritaskan sama pentingnya dengan mematikan pod (*pod kill*).

---

## 5. Cek Pemahaman

1. Mengapa **shrinking** menjadi fitur paling krusial dalam *Property-Based Testing* dibandingkan sekadar men-generate 1.000 input acak di dalam `for` loop biasa?
2. Apa perbedaan mendasar antara mematikan container (`pod kill`) dan menyuntikkan **latensi jaringan 500ms + jitter** (*gray failure*) terhadap perilaku *connection pool* dan *retry* di microservice?
3. Mengapa **Coverage-Guided Fuzzing** jauh lebih efektif menemukan bug di dalam parser JSON/JWT dibandingkan *random fuzzing* biasa?
