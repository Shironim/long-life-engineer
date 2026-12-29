---
type: Learning Lesson
title: "01 — Threat Modeling, STRIDE & Attack Surface"
description: Memetakan attack surface, menggambar Data Flow Diagram beserta trust boundary, menganalisis ancaman menggunakan STRIDE, memprioritaskan mitigasi berbasis risiko, dan menerapkan defense in depth pada sistem produksi.
tags:
  - security-engineering
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 01 — Threat Modeling, STRIDE & Attack Surface

Keamanan sistem yang matang tidak dimulai dari alat *scanner* di tahap rilis, melainkan dari **Threat Modeling**—proses terstruktur untuk menjawab empat pertanyaan inti Adam Shostack: *apa yang sedang kita bangun, apa yang bisa salah, apa yang akan kita lakukan terhadapnya, dan apakah pekerjaan kita sudah cukup baik?*

---

## 1. Teori & Cara Kerja

### A. Attack Surface & Trust Boundaries
- **Attack Surface** adalah seluruh titik masuk (*entry points*) dan titik keluar (*exit points*) tempat pihak luar atau komponen dengan hak rendah dapat berinteraksi dengan sistem: *HTTP endpoint*, *webhook*, *message queue*, *upload file*, *CLI*, *gRPC internal*, hingga *CI/CD runner*.
- **Trust Boundary (Batas Kepercayaan)** adalah garis pemisah antara dua zona dengan tingkat kepercayaan atau hak akses berbeda—misalnya antara internet publik dan *API Gateway*, atau antara layanan *checkout* dan *database* pembayaran.
- Setiap data yang melintasi *trust boundary* **wajib dianggap tidak tepercaya (*untrusted*)** sampai divalidasi, diautentikasi, dan diotorisasi ulang.

### B. Data Flow Diagram (DFD) & Batas Kepercayaan
DFD memetakan empat elemen utama: **External Entity** (pengguna/partner), **Process** (layanan/worker), **Data Store** (DB/Redis/S3), dan **Data Flow** (aliran request/event). Fokus analisis keamanan selalu berada pada panah *data flow* yang menyeberangi *trust boundary*.

```mermaid
flowchart LR
    User["External User (Browser / Mobile)"]

    subgraph TB1["Trust Boundary 1: Edge / DMZ"]
        WAF["CDN + WAF"]
        GW["API Gateway (AuthN + Rate Limit)"]
    end

    subgraph TB2["Trust Boundary 2: Private VPC"]
        OrderSvc["Order Service"]
        PaySvc["Payment Service"]
    end

    subgraph TB3["Trust Boundary 3: Restricted Data Zone"]
        DB[("PostgreSQL Orders")]
        Vault[("KMS / Secrets Vault")]
    end

    User -->|"HTTPS (Untrusted Input)"| WAF
    WAF --> GW
    GW -->|"mTLS + Verified Identity"| OrderSvc
    OrderSvc -->|"mTLS + Scoped Token"| PaySvc
    OrderSvc --> DB
    PaySvc --> Vault
```

### C. Framework STRIDE
**STRIDE** (dikembangkan Microsoft) mengelompokkan ancaman menjadi enam kategori yang masing-masing berpasangan dengan properti keamanan yang ingin dilindungi:

| Kategori STRIDE | Properti yang Dilanggar | Contoh Ancaman Nyata | Mitigasi Utama |
| :--- | :--- | :--- | :--- |
| **S — Spoofing** | *Authentication* | Penyerang memalsukan header `X-User-Id` atau mencuri sesi pengguna lain | Autentikasi kuat (*OIDC/mTLS*), tanda tangan kriptografis |
| **T — Tampering** | *Integrity* | Mengubah *payload webhook* pembayaran atau memodifikasi harga di *request* | *HMAC signature*, validasi *server-side*, *TLS*, *immutable audit log* |
| **R — Repudiation** | *Non-repudiation* | Admin menghapus data lalu menyangkal pernah melakukannya | *Append-only audit log* bertanda tangan + *correlation ID* + *actor ID* |
| **I — Information Disclosure** | *Confidentiality* | *Stack trace* membocorkan *query SQL* atau *S3 bucket* publik berisi KTP | Enkripsi (*TLS/KMS*), *least privilege*, *error sanitization* |
| **D — Denial of Service** | *Availability* | *Regex backtracking (ReDoS)* atau banjir *request* mahal melumpuhkan CPU | *Rate limiting*, *timeout*, *bounded payload*, *backpressure* |
| **E — Elevation of Privilege** | *Authorization* | Pengguna biasa mengakses endpoint `/admin/refund` atau *container escape* | *RBAC/ABAC* di setiap lapisan, *least privilege IAM*, *sandbox* |

### D. Prioritas Ancaman & Defense in Depth
Tidak semua ancaman memiliki urgensi yang sama. Gunakan matriks **Risk = Likelihood × Impact** (mempertimbangkan *exploitability*, *blast radius*, dan keterpaparan aset) untuk menentukan prioritas perbaikan—bukan sekadar menumpuk daftar panjang temuan teoretis.

- **Defense in Depth (Pertahanan Berlapis):** Jangan pernah bergantung pada satu kontrol tunggal (misalnya hanya mengandalkan *API Gateway* atau *VPN*). Jika satu lapisan ditembus (misalnya ada *bug* di *reverse proxy*), lapisan berikutnya (*service-level authorization*, *least-privilege DB user*, *network policy*) harus tetap menahan *blast radius*.

### Perbandingan Metodologi Threat Modeling

| Metodologi | Fokus Utama | Kelebihan | Kekurangan | Kapan Dipakai |
| :--- | :--- | :--- | :--- | :--- |
| **STRIDE** | Komponen & *data flow* (DFD) | Sistematis, mudah diajarkan ke *software engineer* | Bisa terasa berulang pada sistem besar jika tidak dikelompokkan | Desain fitur baru, *RFC/ADR review* harian |
| **PASTA** | Berbasis risiko & konteks bisnis (7 tahap) | Selaras langsung dengan dampak bisnis & profil penyerang | Berat dan memakan waktu lama untuk tim kecil | Sistem finansial/regulasi ketat, audit tahunan |
| **Attack Trees** | Jalur langkah demi langkah mencapai tujuan penyerang | Sangat tajam untuk membedah satu aset kritis tertentu | Tidak memetakan seluruh *attack surface* secara otomatis | Analisis mendalam alur *checkout*, *key compromise* |
| **LINDDUN** | Ancaman privasi (*linkability*, *identifiability*) | Menutup celah kepatuhan data pribadi (UU PDP / GDPR) | Tidak mencakup keamanan infrastruktur non-privasi | Sistem yang memproses data sensitif/*PII* skala besar |

---

## 2. Contoh Kode: Vulnerable vs Fixed (Validasi Trust Boundary)

Kesalahan klasik pada arsitektur *microservices* adalah mempercayai *header* identitas secara mentah tanpa memverifikasi batas kepercayaan, serta mengabaikan *audit trail* (*Repudiation*).

### Vulnerable (Rentan Spoofing, Tampering & Repudiation)

```ts
// ❌ VULNERABLE: Mempercayai header X-User-Id dan X-Role mentah dari request.
// Jika ada jalur bypass gateway atau internal SSRF, penyerang bisa menjadi admin.
app.post('/internal/refunds', async (req, res) => {
  const actorId = req.headers['x-user-id'] as string
  const role = req.headers['x-role'] as string
  const { orderId, amount } = req.body

  if (role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' })
  }

  // Tidak memvalidasi ulang batas nominal terhadap order di DB
  // Tidak ada audit log yang mencatat siapa melakukan refund dan alasannya
  await paymentGateway.refund(orderId, amount)
  return res.json({ status: 'refunded' })
})
```

### Fixed (Verifikasi Trust Boundary, Integritas Data & Non-Repudiation)

```ts
// ✅ FIXED: Verifikasi token bertanda tangan di service boundary,
// validasi invariant bisnis dari sumber kebenaran (DB), dan catat audit log.
app.post('/internal/refunds', verifyServiceAuth(['refund:write']), async (req, res) => {
  const actor = req.auth // Diverifikasi dari JWT/mTLS bertanda tangan, bukan header polos
  const { orderId, reason } = RefundSchema.parse(req.body)

  const order = await db.orders.findUnique({ where: { id: orderId } })
  if (!order || order.status !== 'PAID') {
    return res.status(409).json({ error: 'Order tidak valid untuk refund' })
  }

  // Integritas: nominal refund diambil dari record order tepercaya, bukan input klien
  const refundTx = await paymentGateway.refund(order.id, order.paidAmountCents)

  // Non-repudiation: catat ke append-only audit log dengan actor + requestId
  await auditLog.append({
    event: 'ORDER_REFUNDED',
    actorId: actor.sub,
    serviceCaller: actor.spiffeId,
    orderId: order.id,
    amountCents: order.paidAmountCents,
    reason,
    requestId: req.id,
    timestamp: new Date().toISOString(),
  })

  return res.status(200).json({ refundId: refundTx.id })
})
```

---

## 3. Insiden Nyata & Failure Modes

1. **Kegagalan Defense in Depth — Insiden Capital One (2019):** Penyerang memanfaatkan *misconfiguration* WAF yang memicu *SSRF* ke *metadata service* AWS. Kerusakan membesar hingga kebocoran >100 juta data nasabah bukan karena satu *bug* saja, melainkan karena *IAM role* pada instans EC2 tersebut memiliki izin terlalu luas (*over-privileged*) untuk membaca ratusan *S3 bucket*. Jika prinsip *least privilege* dan segmentasi *trust boundary* diterapkan di lapisan IAM, *blast radius* akan jauh lebih kecil.
2. **Asumsi "Jaringan Internal Itu Aman" (Flat Internal Network):** Banyak tim menghapus autentikasi antar layanan di dalam VPC karena merasa "sudah di belakang *load balancer*". Ketika satu layanan pihak ketiga atau *worker* pemroses PDF tertembus, penyerang bebas melakukan *lateral movement* ke *database* dan layanan pembayaran.
3. **Threat Model yang Hanya Jadi Dokumen Mati:** Membuat DFD sekali saat peluncuran lalu melupakannya selama dua tahun membuat *attack surface* baru (seperti *webhook* baru, integrasi AI, atau *endpoint debug*) tidak pernah ditinjau.

---

## 4. Security Review Checklist

- [ ] Apakah DFD sudah digambar dan seluruh *trust boundary* (internet, DMZ, internal VPC, data store, pihak ketiga) ditandai dengan jelas?
- [ ] Apakah setiap *data flow* yang melintasi *trust boundary* memverifikasi autentikasi, otorisasi, dan skema input secara ketat?
- [ ] Apakah semua enam kategori **STRIDE** sudah dievaluasi untuk komponen baru yang menyentuh data sensitif atau transaksi kritis?
- [ ] Apakah ancaman sudah diprioritaskan berdasarkan *Likelihood × Impact* beserta pemilik (*owner*) dan tenggat mitigasinya?
- [ ] Apakah prinsip *Defense in Depth* terpenuhi—jika *API Gateway* atau *WAF* terlewati, apakah layanan internal tetap menolak akses ilegal?
- [ ] Apakah aksi sensitif (*admin action*, perubahan izin, transaksi dana) dicatat ke *audit log* yang tidak dapat dimodifikasi oleh aktor yang sama?

---

## 5. Cek Pemahaman

1. Mengapa memvalidasi *role* hanya berdasarkan *HTTP header* `X-User-Role` yang diteruskan *reverse proxy* berbahaya jika tidak disertai autentikasi *service-to-service*?
2. Pada kasus fitur ekspor laporan CSV berisi data pelanggan, sebutkan minimal satu ancaman untuk masing-masing kategori **I** (*Information Disclosure*), **D** (*Denial of Service*), dan **E** (*Elevation of Privilege*).
3. Kapan tim sebaiknya memilih **STRIDE** dibandingkan **Attack Trees** dalam siklus pengembangan perangkat lunak?
