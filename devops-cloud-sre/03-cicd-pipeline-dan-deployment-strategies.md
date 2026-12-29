---
type: Learning Lesson
title: "03 — CI/CD Pipeline & Deployment Strategies"
description: "Membangun alur pengiriman perangkat lunak yang cepat dan aman dengan trunk-based development, build deterministik, GitOps (ArgoCD), perbandingan Rolling, Blue-Green, Canary, dan Feature Flags, serta automated rollback."
tags:
  - devops-cloud-sre
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 03 — CI/CD Pipeline & Deployment Strategies

Kecepatan rilis dan stabilitas sistem bukanlah dua hal yang saling bertentangan—riset DORA menunjukkan tim *elite performer* justru merilis lebih sering **dengan** *Change Failure Rate* lebih rendah dan *MTTR* (*Mean Time to Recovery*) lebih singkat. Kuncinya ada pada ukuran perubahan yang kecil (*small batch size*), artefak yang *reproducible*, pemisahan antara **deploy** dan **release**, serta *rollback* otomatis berbasis metrik.

---

## 1. Fondasi CI/CD Modern

### A. Trunk-Based Development vs Long-Lived Branches
- **Trunk-Based Development (TBD):** Semua *engineer* menggabungkan perubahan kecil ke cabang `main` minimal sekali sehari. Fitur yang belum selesai disembunyikan di balik **Feature Flag**. Hasilnya: tidak ada *merge hell*, *diff* kecil mudah di-review, dan *root cause* insiden cepat ditemukan.
- **Anti-pattern GitFlow untuk SaaS/Web:** Cabang `feature/*` hidup 3 minggu lalu digabung ke `develop` -> `release` -> `main`. Satu kali rilis berisi 80 commit—saat produksi error, tim kesulitan melacak commit mana yang bermasalah.

### B. Build Reproducibility & Artifact Promotion
- **Build Once, Deploy Everywhere:** Jangan pernah menjalankan `docker build` ulang untuk *staging* dan *production*. Bangun satu artefak *immutable* beridentitas **SHA digest** (mis. `order-api@sha256:a1b2...`), pindai kerentanan, uji di *staging*, lalu promosikan **digest yang persis sama** ke *production*.
- **Pinning Dependensi:** Selalu gunakan *lockfile* (`package-lock.json`, `go.sum`, `Cargo.lock`) dan pin versi *GitHub Actions* dengan commit SHA penuh untuk mencegah serangan *supply chain*.

### C. Push-Based CD vs Pull-Based GitOps (ArgoCD / Flux)
- **Push-Based:** Pipeline CI (GitHub Actions / GitLab CI) menyimpan kredensial admin cluster dan mendorong perubahan lewat `kubectl apply`. Kelemahan: kredensial cluster tersebar di CI, dan *drift* manual di cluster tidak terdeteksi.
- **Pull-Based GitOps:** Repositori Git menjadi *Single Source of Truth* bagi konfigurasi deklaratif. Agen di dalam cluster (**ArgoCD** / **Flux**) menarik perubahan secara berkala dan otomatis merekonsiliasi *drift*.

```mermaid
flowchart LR
    DEV["Developer PR -> main"] --> CI["CI Pipeline (Test, Lint, SAST, Build)"]
    CI --> REG["Container Registry (Immutable SHA Digest)"]
    CI -->|"Update Image Digest"| GITOPS["GitOps Config Repo (Helm/Kustomize)"]
    GITOPS <-->|"Reconcile Loop (Pull)"| ARGO["ArgoCD / Argo Rollouts"]
    ARGO -->|"10% -> 50% -> 100%"| PROD["Production Cluster"]
    PROM["Prometheus / Datadog (Error Rate & p99)"] -->|"AnalysisRun"| ARGO
    ARGO -.->|"Auto-Rollback jika gagal"| PROD
```

---

## 2. Perbandingan *Trade-Off*: Strategi Deployment

| Strategi | Downtime | Kecepatan Rollback | Biaya Infrastruktur Tambahan | Kompleksitas & Risiko | Cocok Untuk |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Recreate** | Ada | Lambat (harus start ulang) | Nol | Rendah; *stateful* tunggal aman | *Dev/staging*, *worker* yang tidak boleh jalan 2 versi bersamaan |
| **Rolling Update** | Nol | Sedang (harus *rollout* balik) | Kecil (`maxSurge`) | Versi lama & baru hidup bersamaan (wajib *backward-compatible*) | Layanan *stateless* standar |
| **Blue-Green** | Nol | **Instan** (alihkan LB ke Blue) | **2× kapasitas** sementara | Butuh strategi migrasi DB *expand-and-contract* | Rilis berisiko tinggi yang butuh *instant switchback* |
| **Canary (Progressive)** | Nol | **Sangat cepat** (alihkan 5–10% trafik balik) | Kecil | Butuh *traffic splitting* (Ingress/Mesh) & metrik SLO otomatis | Layanan trafik tinggi; membatasi *blast radius* |
| **Feature Flags** | Nol | **Instan** (toggle flag tanpa deploy) | Nol | Utang teknis *stale flags* jika tidak dibersihkan | Memisahkan **deploy kode** dari **rilis fitur bisnis** |

---

## 3. Contoh Konkret: Canary Rollout + Automated Rollback (Argo Rollouts)

Alih-alih mengandalkan mata manusia memelototi grafik Grafana saat rilis, gunakan *progressive delivery* yang memverifikasi metrik error rate otomatis di setiap tahap:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: checkout-service
  namespace: production
spec:
  replicas: 10
  selector:
    matchLabels:
      app: checkout-service
  template:
    metadata:
      labels:
        app: checkout-service
    spec:
      containers:
        - name: checkout
          image: ghcr.io/org/checkout@sha256:4c2e1f9d...
          ports:
            - containerPort: 8080
  strategy:
    canary:
      steps:
        - setWeight: 10
        - pause: { duration: 5m }
        - analysis:
            templates:
              - templateName: checkout-success-rate
        - setWeight: 50
        - pause: { duration: 10m }
        - analysis:
            templates:
              - templateName: checkout-success-rate
---
apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
  name: checkout-success-rate
  namespace: production
spec:
  metrics:
    - name: http-5xx-rate
      interval: 1m
      count: 5
      # Rollback otomatis jika 5xx melebihi 0.5%
      successCondition: result[0] < 0.005
      failureLimit: 1
      provider:
        prometheus:
          address: http://prometheus.monitoring:9090
          query: |
            sum(rate(http_requests_total{app="checkout-service",status=~"5.."}[2m]))
            /
            sum(rate(http_requests_total{app="checkout-service"}[2m]))
```

---

## 4. Mode Kegagalan Produksi & *Pitfalls*

1. **Breaking Database Migration Saat Rolling / Canary:**
   Versi `v2` menghapus atau mengubah nama kolom `user_phone` saat migrasi pra-deploy. Seketika, pod `v1` yang masih melayani 90% trafik mengalami error SQL dan *rollback* menjadi mustahil karena skema sudah rusak. **Solusi:** selalu gunakan pola **Expand-and-Contract** (rilis 1: tambah kolom baru & *dual-write*; rilis 2: *backfill* & baca kolom baru; rilis 3: hapus kolom lama).
2. **Canary Tanpa Trafik Representatif (False Confidence):**
   Mengirim 1% trafik ke *canary* pada layanan bertrafik rendah (mis. 10 RPS) hanya menghasilkan 0,1 RPS—terlalu sedikit secara statistik untuk mendeteksi bug *edge case*. **Solusi:** pastikan jumlah sampel minimum terpenuhi atau jalankan *synthetic canary* sebelum promosi.
3. **Flaky Tests Mematikan Kepercayaan pada CI:**
   Jika pipeline gagal secara acak 20% waktu karena *race condition* tes, *engineer* akan terbiasa menekan tombol "Re-run" atau men-bypass CI. **Solusi:** karantina *flaky test* dalam 24 jam, dan perlakukan stabilitas CI sebagai prioritas P1 tim *platform*.
4. **GitOps Secret Bocor ke Repositori Git:**
   Menyimpan `Secret` Kubernetes mentah (hanya *base64 encoded*, bukan terenkripsi!) di repo GitOps. **Solusi:** gunakan **External Secrets Operator** (mengambil dari AWS Secrets Manager / Vault) atau **SOPS / Sealed Secrets**.

---

## 5. Checklist Operasional Produksi

- [ ] **Satu artefak *immutable* (SHA digest)** dipromosikan lintas lingkungan tanpa *rebuild*.
- [ ] **Migrasi skema database *backward-compatible*** (*expand-and-contract*) agar *rollback* aplikasi selalu aman.
- [ ] **Deployment otomatis berhenti dan *rollback*** jika metrik *error rate* atau *latency p99* melanggar ambang batas.
- [ ] **GitOps *drift detection* aktif** sehingga perubahan manual (`kubectl edit`) langsung terdeteksi atau dikembalikan.
- [ ] **Feature flags memiliki *expiration owner*** agar tidak menumpuk menjadi kode mati.
- [ ] **Waktu tunggu CI dijaga < 10 menit** (dengan paralelisasi tes & *remote build cache*) untuk menjaga *developer velocity*.

---

## 6. Cek Pemahaman

1. Mengapa pola **Build Once, Deploy Everywhere** menggunakan *image digest* jauh lebih aman daripada membangun ulang image untuk setiap *environment*?
2. Apa perbedaan mendasar antara **deploy** dan **release**, serta bagaimana *Feature Flags* memisahkan keduanya?
3. Mengapa strategi *Blue-Green* tetap bisa gagal melakukan *instant rollback* jika tim tidak menerapkan pola *expand-and-contract* pada database?

---

Sebelumnya: [02 — Kubernetes Architecture & Scheduling](02-kubernetes-architecture-dan-scheduling.md) | Selanjutnya: [04 — Infrastructure as Code: Terraform & State Management](04-infrastructure-as-code-terraform-state.md)
