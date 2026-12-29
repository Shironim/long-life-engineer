---
type: Learning Lesson
title: "06 — Supply Chain Security, SBOM & CI Hardening"
description: Mengamankan software supply chain dari dependency confusion, typosquatting, dan kompromi CI/CD melalui lockfile integrity, SBOM (CycloneDX/SPDX), SLSA provenance, pinned GitHub Actions, dan artifact signing dengan Cosign.
tags:
  - security-engineering
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 06 — Supply Chain Security, SBOM & CI Hardening

Aplikasi modern biasanya hanya berisi 10–20% kode yang ditulis tim sendiri; sisanya adalah ratusan hingga ribuan *open-source dependencies*, *base container image*, dan *plugin* CI/CD. **Software Supply Chain Attack** menargetkan mata rantai tersebut—karena menyusupi satu paket populer atau satu *GitHub Action* jauh lebih efektif daripada menembus *firewall* ratusan perusahaan satu per satu.

---

## 1. Teori & Cara Kerja

### A. Dependency Confusion & Typosquatting
- **Dependency Confusion:** Jika perusahaan memakai nama paket internal seperti `corp-auth-utils` di *private registry*, tetapi *package manager* (npm/pip) juga mengecek *public registry* dan memilih versi tertinggi, penyerang cukup menerbitkan paket bernama sama di npm publik dengan versi `99.9.9` berisi *postinstall script* berbahaya.
  - **Mitigasi:** Gunakan *scoped namespace* terdaftar (mis. `@corp/auth-utils`), konfigurasi `.npmrc` untuk mengarahkan *scope* tersebut **hanya** ke *private registry*, atau gunakan *artifact proxy* (Artifactory/Nexus) yang tidak pernah melakukan *fallback* ke publik untuk nama internal.
- **Typosquatting:** Penyerang mendaftarkan nama paket mirip paket populer (mis. `reqeusts`, `lodahs`, `crossenv`). Solusi: aktifkan *review* penambahan dependensi baru di PR dan gunakan *dependency firewall*.

### B. Lockfile Integrity
- File *lockfile* (`package-lock.json`, `pnpm-lock.yaml`, `go.sum`, `Cargo.lock`) menyimpan **hash kriptografis (SHA-512/SHA-256)** dari setiap artefak paket yang diunduh.
- Di CI/CD, **selalu** gunakan perintah instalasi deterministik yang memverifikasi *hash* dan menolak modifikasi *lockfile*:
  - Node.js: `npm ci --ignore-scripts` (atau `pnpm install --frozen-lockfile`)
  - Python: `pip install --require-hashes -r requirements.txt`
  - Go: `go mod verify`

### C. SBOM (Software Bill of Materials): CycloneDX vs SPDX
- **SBOM** adalah daftar inventaris mesin-terbaca (*machine-readable*) dari seluruh komponen, pustaka transitif, versi, dan lisensi di dalam sebuah artefak atau *container image*.
- Ketika kerentanan kritis baru seperti *Log4Shell* atau *OpenSSL CVE* diumumkan, tim yang menyimpan SBOM untuk setiap rilis dapat mengetahui dalam hitungan detik layanan mana saja yang terdampak—tanpa harus membongkar ulang *container* produksi.
- Standar utama: **CycloneDX** (fokus pada keamanan, VEX, dan kerentanan) dan **SPDX** (standar ISO/IEC, kuat pada kepatuhan lisensi). Alat populer: **Syft** (generasi SBOM) + **Grype / Trivy** (pemindaian CVE).

### D. SLSA (Supply-chain Levels for Software Artifacts)
**SLSA** (dibaca *"salsa"*) adalah kerangka bertingkat untuk menjamin integritas *build artifact*:
- **SLSA Build L1:** Proses *build* terdokumentasi dan menghasilkan **provenance** (metadata tentang *source commit*, parameter *build*, dan siapa yang membangunnya).
- **SLSA Build L2:** *Build* berjalan di layanan CI terkelola (*hosted build service*) dan *provenance* ditandatangani secara kriptografis.
- **SLSA Build L3:** Lingkungan *build* terisolasi (*ephemeral, hermetic*), sehingga satu proses *build* tidak dapat memengaruhi *build* lain atau memalsukan *provenance* miliknya sendiri.

### E. CI Hardening & Artifact Signing (Sigstore Cosign)
- **Pin GitHub Actions ke Full Commit SHA (40 karakter):** *Tag* seperti `@v4` bersifat *mutable*—jika akun *maintainer* diretas, *tag* `@v4` bisa diarahkan ke *commit* berbahaya. Mengunci ke SHA penuh (`@11bd7190...`) menjamin kode *Action* yang dieksekusi tidak berubah.
- **Least-Privilege `GITHUB_TOKEN`:** Tetapkan `permissions: contents: read` di level atas *workflow*, dan hanya beri izin tulis di *job* spesifik yang membutuhkannya.
- **Waspadai `pull_request_target`:** Jangan pernah melakukan *checkout* dan menjalankan kode dari *fork PR* di dalam *workflow* `pull_request_target`, karena *workflow* ini berjalan dengan *secrets* dan izin tulis repositori utama.
- **Keyless Artifact Signing (Sigstore Cosign):** Alih-alih mengelola *private GPG key* yang rawan bocor, **Cosign** memanfaatkan **OIDC** CI untuk mendapatkan sertifikat berumur 10 menit dari **Fulcio**, menandatangani *container image* (berdasarkan *digest* `sha256:...`), lalu mencatat buktinya secara permanen di *transparency log* **Rekor**. Di klaster Kubernetes, *Admission Controller* (Kyverno/OPA) memverifikasi tanda tangan sebelum *pod* boleh berjalan.

```mermaid
flowchart LR
    Src["Git Commit (Signed + Branch Protection)"] --> CI["Hardened CI (Pinned SHA + Least-Priv Token)"]
    CI --> Build["Ephemeral Build (npm ci / frozen lockfile)"]
    Build --> SBOM["Generate SBOM (Syft CycloneDX) & Scan (Trivy)"]
    Build --> Sign["Keyless Sign + SLSA Provenance (Cosign + Fulcio/Rekor)"]
    SBOM --> Reg[("OCI Registry (Image by Digest)")]
    Sign --> Reg
    Reg --> Policy["K8s Admission Controller (Kyverno Verify Signature)"]
    Policy -->|"Valid & Attested"| Prod["Production Cluster"]
```

### Tabel Trade-off Alat & Standar Supply Chain

| Dimensi | Opsi A | Opsi B | Rekomendasi Produksi |
| :--- | :--- | :--- | :--- |
| **Format SBOM** | **CycloneDX** (ringkas, kaya fitur *security/VEX*) | **SPDX** (standar ISO, detail lisensi mendalam) | **CycloneDX** untuk tim AppSec; **SPDX** jika fokus *legal/compliance* |
| **Pinning Action** | Mutable tag (`@v4`) | Full commit SHA (`@11bd71... # v4.2.2`) | Wajib **Full Commit SHA** + otomatisasi update via Renovate/Dependabot |
| **Artifact Signing** | Static GPG / KMS key | **Sigstore Cosign (Keyless OIDC + Rekor)** | **Keyless Cosign** untuk CI publik/cloud; KMS key untuk *air-gapped* |
| **Container Reference** | Tag (`node:22-alpine`) | Digest (`node:22-alpine@sha256:...`) | Wajib **pin by digest** di `Dockerfile` dan *deployment manifest* |

---

## 2. Contoh Kode: Vulnerable vs Fixed (GitHub Actions CI Workflow)

### Vulnerable (Mutable Tags, Excessive Permissions & Script Injection)

```yaml
# ❌ VULNERABLE:
# 1. pull_request_target + checkout PR head = eksekusi kode untrusted dengan akses secrets!
# 2. Tidak ada deklarasi permissions -> default bisa write-all di repo lama.
# 3. Action memakai mutable tag (@v4) dan npm install mengubah lockfile + jalankan script.
on:
  pull_request_target:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ github.event.pull_request.head.sha }}
      - name: Print PR title
        run: echo "Checking PR: ${{ github.event.pull_request.title }}" # Shell injection!
      - run: npm install
```

### Fixed (Hardened Workflow: Pinned SHA, Minimal Permissions, Lockfile Integrity & SBOM)

```yaml
# ✅ FIXED: Aman terhadap tag hijack, script injection, dan dependency tampering
on:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  build-and-attest:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
      id-token: write      # Untuk Sigstore Cosign keyless signing
      attestations: write  # Untuk SLSA build provenance
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9b6839 # v4.2.2
        with:
          persist-credentials: false

      - name: Safe env handling (anti shell injection)
        env:
          COMMIT_MSG: ${{ github.event.head_commit.message }}
        run: printf 'Building commit: %s\n' "$COMMIT_MSG"

      - name: Deterministic install (verifikasi SHA-512 lockfile)
        run: npm ci --ignore-scripts

      - name: Build & Generate CycloneDX SBOM
        run: |
          npm run build
          syft dir:. -o cyclonedx-json=sbom.cdx.json

      - name: Fail build on critical vulnerabilities
        run: trivy sbom sbom.cdx.json --severity CRITICAL --exit-code 1
```

---

## 3. Insiden Nyata & Failure Modes

1. **Kompromi Tag GitHub Action (`tj-actions/changed-files`, Maret 2025):** Penyerang mengambil alih akses dan memindahkan hampir seluruh *version tag* (`@v35`, `@v45`, dll.) ke *commit* berbahaya yang membuang *secrets* memori *runner* ke *build log* publik. Repositori yang mengunci Action menggunakan **full commit SHA** sama sekali tidak terdampak.
2. **Backdoor `xz-utils` / `liblzma` (2024):** Penyerang membangun kepercayaan sosial selama lebih dari dua tahun sebagai *maintainer* lalu menyisipkan *backdoor* tersembunyi di dalam *release tarball* (tidak ada di *source Git* bersih) yang membajak autentikasi `sshd`. Insiden ini menegaskan pentingnya *reproducible builds* dan *SLSA provenance* dari *source* tepercaya.
3. **SolarWinds SUNBURST (2020) & Codecov Bash Uploader (2021):** Kompromi terjadi bukan pada kode sumber repositori, melainkan pada *build server* (SolarWinds) dan skrip CI yang diunduh lewat `curl | bash` tanpa verifikasi *checksum* (Codecov), mengekspos ribuan organisasi hilir.

---

## 4. Security Review Checklist

- [ ] Apakah seluruh *GitHub Actions* pihak ketiga sudah di-pin ke **full 40-char commit SHA** (bukan `@v1`/`@main`)?
- [ ] Apakah *workflow* CI menetapkan `permissions: contents: read` secara global dan `persist-credentials: false` pada `actions/checkout`?
- [ ] Apakah input tak tepercaya (`github.event.pull_request.title`, *branch name*) selalu dilewatkan melalui `env:` dan tidak pernah diinterpolasi langsung ke blok `run:`?
- [ ] Apakah instalasi *dependency* di CI memakai `npm ci` / `--frozen-lockfile` / `--require-hashes` untuk memverifikasi integritas *lockfile*?
- [ ] Apakah paket internal terlindungi dari **Dependency Confusion** melalui *scoped namespace* dan konfigurasi *private registry*?
- [ ] Apakah setiap rilis artefak/container menghasilkan **SBOM** (*CycloneDX/SPDX*), dipindai CVE, dan ditandatangani (**Cosign / SLSA provenance**) sebelum dideploy?

---

## 5. Cek Pemahaman

1. Mengapa mengunci GitHub Action ke `@v4.2.2` masih bisa terkena *supply chain attack*, sedangkan mengunci ke *commit SHA* 40 karakter jauh lebih aman?
2. Jelaskan mekanisme **Dependency Confusion** dan dua langkah konkret untuk mencegahnya pada proyek Node.js atau Python di perusahaan.
3. Apa hubungan antara **SBOM**, **SLSA Provenance**, dan **Cosign** dalam mengamankan artefak dari *source commit* hingga berjalan di klaster Kubernetes produksi?
