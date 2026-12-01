# 01 — Client-Server & Alur Request HTTP

Setiap kali pengguna menekan tombol di browser atau aplikasi mobile, request melewati beberapa lapisan jaringan dan server sebelum kembali sebagai respons. Memahami jalur ini membuatmu bisa melokalisasi apakah bottleneck ada di jaringan, proxy, aplikasi, atau database.

---

## 1. Teori & Cara Kerja

Perjalanan satu request dari client ke backend:

```mermaid
flowchart LR
    Client["Client / Browser"] -->|1. DNS Lookup| DNS["DNS Resolver"]
    Client -->|2. TCP + TLS Handshake| Proxy["Reverse Proxy (Nginx / Caddy)"]
    Proxy -->|3. Forward HTTP| App["App Server (Go / Node / Python)"]
    App -->|4. Connection Pool| DB[("Database (PostgreSQL)")]
```

1. **DNS Resolution:** Mengubah domain `api.toko.com` menjadi alamat IP server (hasilnya di-cache sesuai TTL).
2. **TCP + TLS Handshake:** Membuka koneksi jaringan yang reliabel dan terenkripsi (HTTPS). Karena handshake mahal (~1–3 *round trip*), koneksi modern memakai **HTTP Keep-Alive** / **HTTP/2 multiplexing** untuk memakai ulang koneksi yang sama.
3. **Reverse Proxy (Nginx / Caddy / Cloudflare):** Menerima trafik publik, menghentikan TLS (*TLS termination*), membatasi ukuran body, mengompresi respons (gzip/brotli), dan meneruskan ke proses aplikasi di port internal (`localhost:3000`).
4. **App Server & Connection Pool:** Aplikasi memvalidasi input, menjalankan logika bisnis, lalu meminjam koneksi yang sudah terbuka dari **DB Connection Pool** (membuka koneksi DB baru per request sangat lambat!).

| Komponen | Tugas Utama | Kegagalan Umum |
| :--- | :--- | :--- |
| Reverse Proxy | TLS, routing, static file, buffer slow client | Timeout terlalu pendek (`504 Gateway Timeout`) |
| App Server | Validasi, domain logic, orkestrasi I/O | Memblokir thread/event-loop dengan kerja sinkron berat |
| Connection Pool | Membatasi & mendaur ulang koneksi ke DB | Pool habis (*connection exhausted*) karena transaksi menggantung |

---

## 2. Contoh Sederhana: Kontrak Request-Response & Timeout

### Pseudocode Handler API

```text
function handleGetOrder(request):
    // 1. Validasi batas (boundary validation)
    orderId = parseUUID(request.params.id)
    if invalid: return HTTP 400 { error: "ID pesanan tidak valid" }

    // 2. Autentikasi & Otorisasi
    if not canAccess(request.user, orderId):
        return HTTP 403 { error: "Akses ditolak" }

    // 3. Query dengan batas timeout agar tidak menggantung selamanya
    order = db.queryWithTimeout("SELECT ... WHERE id = $1", orderId, timeout=2s)
    if order == null: return HTTP 404 { error: "Pesanan tidak ditemukan" }

    return HTTP 200 order
```

### Implementasi Kode Nyata (TypeScript — Timeout & Validation Boundary)

```ts
// Selalu pasang AbortSignal.timeout saat memanggil service luar
async function fetchShippingRate(destination: string): Promise<number> {
  const res = await fetch(`https://courier.example.com/rate?city=${encodeURIComponent(destination)}`, {
    signal: AbortSignal.timeout(3000), // gagal cepat dalam 3 detik, jangan tunggu selamanya
  })
  if (!res.ok) {
    throw new Error(`Courier API returned ${res.status}`)
  }
  const data = (await res.json()) as { feeRupiah: number }
  return data.feeRupiah
}
```

---

## 3. Contoh Lebih Kompleks: *Keep-Alive* & *Connection Pooling* di Server

**Masalah:** Di server bertrafik 500 RPS, jika setiap request membuka koneksi PostgreSQL baru (handshake TCP + auth Postgres ~20–50 ms dan ~10 MB RAM per koneksi di Postgres), database akan kehabisan RAM dan CPU dalam hitungan detik.

**Solusi:** Aplikasi membuka **Connection Pool** tetap (misalnya `max_connections = 20`) saat startup. 500 request per detik berbagi 20 koneksi tersebut secara bergiliran karena tiap query normal hanya memakan `1–5 ms`.

---

## 4. Studi Kasus Nyata: Mendiagnosis Latency `504 Gateway Timeout` pada Endpoint Checkout

Pengguna mengeluh halaman checkout berputar 60 detik lalu gagal dengan `504 Gateway Timeout` dari Nginx.
Dengan memahami alur request:
1. `504` berarti **Nginx (Reverse Proxy)** terhubung ke App Server, tetapi App Server tidak mengirim respons sebelum batas `proxy_read_timeout` (default 60s).
2. Penyebabnya bukan di database atau frontend—ternyata App Server memanggil API payment gateway **tanpa timeout** saat gateway sedang lambat, sehingga worker/koneksi app server menumpuk dan membeku.
3. **Perbaikan:** Pasang HTTP client timeout (`3–5s`), pindahkan notifikasi non-kritis ke background queue, dan kembalikan respons error yang cepat & jelas ke client.

---

## 5. Cek Pemahaman

1. Mengapa aplikasi backend tidak boleh membuka dan menutup koneksi database baru di setiap HTTP request?
2. Apa fungsi Reverse Proxy (Nginx/Caddy) di depan aplikasi Go/Node/Python?
3. Apa perbedaan arti HTTP `502 Bad Gateway` (app mati/tidak bisa dihubungi) dan `504 Gateway Timeout` (app hidup tapi terlalu lama merespons)?
