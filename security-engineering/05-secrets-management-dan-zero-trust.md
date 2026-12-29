---
type: Learning Lesson
title: "05 — Secrets Management & Zero Trust"
description: Memahami mengapa static credentials selalu bocor, mengelola rahasia dengan Vault dan Cloud Secret Manager, beralih ke dynamic short-lived credentials, OIDC workload identity, serta menerapkan mTLS dan prinsip Zero Trust.
tags:
  - security-engineering
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 05 — Secrets Management & Zero Trust

Sebagian besar pelanggaran cloud modern tidak dimulai dari eksploitasi kode yang rumit, melainkan dari **satu kunci statis yang bocor**—baik `AWS_SECRET_ACCESS_KEY` di *commit* Git lama, token CI di *log build*, atau *password database* di file `.env` yang ikut terbawa ke *Docker image*. Strategi terbaik bukanlah menyembunyikan kunci statis lebih dalam, melainkan **menghilangkan kunci statis sebanyak mungkin** dan beralih ke identitas berumur pendek (*short-lived*) serta **Zero Trust**.

---

## 1. Teori & Cara Kerja

### A. Mengapa Static Keys Hampir Pasti Bocor?
Kunci statis jangka panjang (misalnya *API key* atau *DB password* yang tidak pernah berubah selama 2 tahun) memiliki risiko struktural:
- **Sprawl:** Menyebar ke laptop developer, `.env`, *CI/CD variables*, *Helm values*, *Slack/Jira*, hingga *log error*.
- **Tidak Pernah Dirotasi:** Tim takut merotasi karena tidak tahu layanan mana saja yang masih memakainya ("*scream test*").
- **Blast Radius Tanpa Batas Waktu:** Begitu bocor sekali, penyerang bisa memakainya berminggu-minggu kemudian tanpa terdeteksi.

### B. Vault & Cloud Secret Manager
- Gunakan **HashiCorp Vault**, **AWS Secrets Manager**, atau **GCP Secret Manager** sebagai satu-satunya *source of truth* rahasia: terenkripsi dengan KMS, memiliki *audit log* setiap akses baca, kontrol akses berbasis peran (*least privilege*), dan dukungan rotasi otomatis.
- Pasang **secret scanning** (*Gitleaks* / *TruffleHog* / GitHub Push Protection) di *pre-commit hook* maupun CI untuk memblokir kebocoran sebelum masuk repositori.

### C. Dynamic Short-Lived Credentials
Alih-alih berbagi satu *username/password* PostgreSQL untuk 50 *pod* layanan:
- Aplikasi mengautentikasi diri ke **Vault**, lalu Vault secara dinamis menjalankan `CREATE ROLE` di PostgreSQL untuk menciptakan kredensial unik dengan **TTL pendek** (mis. 1 jam).
- Setiap *pod* memiliki kredensial sendiri (*attribution* jelas di *DB audit log*). Jika *pod* dikompromi atau mati, kredensial otomatis dicabut (*revoked*) saat *lease* berakhir.

### D. OIDC Workload Identity (Secretless Cloud Auth)
Di lingkungan modern (GitHub Actions, Kubernetes, Cloud Run), layanan **tidak perlu lagi menyimpan `AWS_ACCESS_KEY_ID` atau file JSON GCP Service Account**:
- **Workload Identity Federation** menggunakan **OIDC JWT** berumur sangat pendek (beberapa menit) yang ditandatangani oleh penyedia *runtime* (mis. GitHub Actions atau Kubernetes API Server).
- Cloud IAM (AWS STS / GCP IAM) memverifikasi tanda tangan OIDC serta klaim spesifik (seperti `repo:org/app:ref:refs/heads/main`), lalu menukarnya dengan *temporary credentials* berumur 15–60 menit.

```mermaid
sequenceDiagram
    participant GHA as GitHub Actions Runner
    participant GH_OIDC as GitHub OIDC Provider
    participant STS as AWS STS (IAM Role Trust Policy)
    participant S3 as AWS ECR / S3

    GHA->>GH_OIDC: Minta OIDC Token (aud: sts.amazonaws.com)
    GH_OIDC-->>GHA: Signed JWT (sub: repo:org/app:ref:refs/heads/main, exp: 5m)
    GHA->>STS: AssumeRoleWithWebIdentity(JWT, RoleArn)
    STS->>GH_OIDC: Verifikasi signature via JWKS & cek trust condition
    STS-->>GHA: Temporary Credentials (AccessKey, Secret, SessionToken, TTL 15m)
    GHA->>S3: Push image / Deploy artifact (Scoped Least Privilege)
    Note over GHA,S3: Tidak ada static AWS key yang disimpan di GitHub Secrets!
```

### E. mTLS & Prinsip Zero Trust
**Zero Trust** membuang model keamanan lama *"castle-and-moat"* (di luar VPN = jahat, di dalam VPC = tepercaya) dan menggantinya dengan tiga prinsip inti:
1. **Never Trust, Always Verify:** Setiap permintaan antar layanan (*east-west traffic*) harus diautentikasi dan diotorisasi secara eksplisit, meskipun berasal dari subnet internal yang sama.
2. **Cryptographic Workload Identity (SPIFFE / mTLS):** Dengan **mTLS (*Mutual TLS*)**—sering diotomatisasi melalui *service mesh* (Istio/Linkerd) atau **SPIFFE/SPIRE**—baik klien maupun server saling memverifikasi sertifikat X.509 berumur pendek (mis. 24 jam). Identitas layanan bukan lagi alamat IP (yang mudah berubah/dipalsukan), melainkan identitas kriptografis seperti `spiffe://prod.corp/ns/payments/sa/checkout`.
3. **Least Privilege & Micro-Segmentation:** Terapkan *Kubernetes NetworkPolicy* dan *authorization policy* sehingga layanan *notification* secara fisik dan kriptografis tidak bisa membuka koneksi ke *database* *billing*.

### Tabel Trade-off Pendekatan Manajemen Kredensial

| Pendekatan | Risiko Kebocoran | Overhead Operasional | Audit & Revokasi | Kapan Dipakai |
| :--- | :--- | :--- | :--- | :--- |
| **Static `.env` / GitHub Secret** | **Sangat Tinggi** | Sangat Rendah | Sulit (shared key, manual rotate) | Hanya untuk *local dev* dummy / *legacy* tak terhindarkan |
| **Cloud Secret Manager** | Rendah–Sedang | Rendah | Baik (audit baca + rotasi terjadwal) | Rahasia pihak ketiga (*Stripe API key*, *SMTP*) |
| **Vault Dynamic Secrets** | **Sangat Rendah** | Sedang–Tinggi | **Sangat Baik** (unik per pod, auto-expire) | Akses database & *message broker* skala produksi |
| **OIDC Workload Identity** | **Minimal (Secretless)** | Rendah–Sedang | **Sangat Baik** (terikat repo/branch/pod) | CI/CD ke Cloud, Pod Kubernetes ke Cloud API |

---

## 2. Contoh Kode: Vulnerable vs Fixed (GitHub Actions ke AWS)

### Vulnerable (Static Long-Lived AWS Keys di CI Secrets)

```yaml
# ❌ VULNERABLE: Menyimpan static AWS_ACCESS_KEY_ID & AWS_SECRET_ACCESS_KEY.
# Jika bocor atau eksfiltrasi lewat malicious dependency di CI, kunci valid selamanya!
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Configure AWS with static keys
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
        run: aws s3 sync ./dist s3://prod-assets-bucket
```

### Fixed (Secretless OIDC Workload Identity + Least Privilege)

```yaml
# ✅ FIXED: Menggunakan OIDC token berumur pendek yang hanya valid untuk branch main.
# Tidak ada static AWS key sama sekali di repositori maupun organisasi!
permissions:
  id-token: write   # Diperlukan untuk meminta JWT OIDC dari GitHub
  contents: read

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9b6839 # v4.2.2 (pinned SHA)
        with:
          persist-credentials: false

      - name: Assume AWS Role via OIDC (TTL 15 menit)
        uses: aws-actions/configure-aws-credentials@e3dd6a429d7300a6a4c196c26e071d42e0343502 # v4.0.2
        with:
          role-to-assume: arn:aws:iam::123456789012:role/gha-prod-assets-deployer
          aws-region: ap-southeast-1
          role-duration-seconds: 900

      - name: Sync build artifacts
        run: aws s3 sync ./dist s3://prod-assets-bucket --delete
```

*(Di sisi AWS IAM Trust Policy, batasi kondisi `StringEquals` pada klaim `token.actions.githubusercontent.com:sub` ke `repo:org/app:environment:production` agar *branch* PR dari luar tidak pernah bisa melakukan `AssumeRole`.)*

---

## 3. Insiden Nyata & Failure Modes

1. **Kebocoran Hardcoded Credentials di Skrip Internal (Uber, 2022):** Setelah menembus akun kontraktor, penyerang menemukan skrip PowerShell di *network share* internal yang berisi *hardcoded admin credentials* untuk *Privileged Access Management (PAM)*, memberi mereka akses luas ke AWS, GCP, dan Slack. Ini membuktikan bahwa mempercayai jaringan internal (*castle-and-moat*) tanpa *Zero Trust* berakibat fatal.
2. **Kebocoran CI/CD Secrets (CircleCI 2023 & insiden token statis serupa):** Ketika *environment variable* CI berkompromi, perusahaan yang masih memakai *static cloud keys* harus melakukan rotasi darurat ratusan kunci secara manual selama berhari-hari, sementara tim yang memakai **OIDC Workload Identity** memiliki paparan jauh lebih minimal karena tidak ada kunci permanen yang bisa dicuri.
3. **Rahasia Bocor Lewat Docker Image Layers:** Menjalankan `COPY .env /app/.env` lalu `RUN rm /app/.env` di `Dockerfile` tetap meninggalkan file `.env` secara utuh di *layer* sebelumnya yang bisa diekstrak siapa saja lewat `docker history` atau `docker save`.

---

## 4. Security Review Checklist

- [ ] Apakah seluruh *static cloud keys* (`AWS_ACCESS_KEY_ID`, *GCP JSON key*) sudah dihapus dari CI/CD dan diganti dengan **OIDC Workload Identity**?
- [ ] Apakah *secret scanning* (*push protection* / *Gitleaks*) aktif di repositori dan CI untuk mencegah rahasia masuk ke riwayat Git?
- [ ] Apakah *application secrets* diinjeksi saat *runtime* dari Vault/Secret Manager (tidak pernah di-*bake* ke dalam *Docker image* atau *frontend bundle*)?
- [ ] Apakah akses database produksi menggunakan kredensial dinamis berumur pendek atau minimal rotasi otomatis terjadwal dengan *least privilege*?
- [ ] Apakah komunikasi *service-to-service* internal sudah dilindungi **mTLS** dan *authorization policy* berbasis identitas layanan (bukan sekadar IP whitelist)?
- [ ] Apakah *IAM Trust Policy* untuk OIDC mengunci klaim `sub` hingga level *repo + branch/environment* spesifik (bukan *wildcard* `repo:org/*`)?

---

## 5. Cek Pemahaman

1. Mengapa menghapus file `.env` pada baris `RUN rm .env` di dalam `Dockerfile` tidak menghilangkan rahasia tersebut dari *container image*?
2. Bagaimana **OIDC Workload Identity** antara GitHub Actions dan AWS STS menghilangkan kebutuhan menyimpan *static AWS credentials*, dan klaim apa yang wajib dibatasi pada *IAM Trust Policy*?
3. Apa perbedaan mendasar antara model keamanan perimeter (*VPN / VPC flat network*) dengan arsitektur **Zero Trust + mTLS** saat satu layanan internal berhasil disusupi penyerang?
