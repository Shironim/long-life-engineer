---
type: Learning Lesson
title: "04 — Infrastructure as Code: Terraform & State Management"
description: "Mengelola infrastruktur cloud secara aman dan terukur dengan pendekatan deklaratif, remote state & locking, deteksi drift, isolasi blast radius, dan desain modul Terraform yang bersih."
tags:
  - devops-cloud-sre
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 04 — Infrastructure as Code: Terraform & State Management

Mengklik konsol AWS/GCP secara manual (*ClickOps*) terasa cepat pada minggu pertama, tetapi menjadi mimpi buruk di bulan keenam: tidak ada yang tahu mengapa *security group* tertentu membuka port `5432`, lingkungan *staging* tidak pernah identik dengan *production*, dan pemulihan bencana (*disaster recovery*) memakan waktu berhari-hari. **Infrastructure as Code (IaC)** menyelesaikan ini dengan memperlakukan infrastruktur layaknya kode sumber: *version-controlled*, melewati *code review*, dan dapat direproduksi.

---

## 1. Teori & Arsitektur State Management

### A. Declarative vs Imperative IaC
- **Declarative (Terraform, OpenTofu, CloudFormation, Crossplane):** Anda mendefinisikan **hasil akhir yang diinginkan** ("harus ada 1 VPC, 3 private subnet, dan 1 RDS PostgreSQL"). *Engine* IaC menghitung *diff* antara *desired state* (kode) dan *actual state* (cloud) lalu menyusun grafik ketergantungan (*DAG*) untuk mengeksekusi perubahan.
- **Imperative (Bash + AWS CLI, skrip Python boto3):** Anda menulis **langkah demi langkah** ("buat VPC -> ambil ID -> buat subnet"). Jika skrip gagal di tengah jalan, menjalankannya ulang sering kali gagal atau membuat sumber daya duplikat (*tidak idempoten*).

### B. Mengapa Terraform Membutuhkan `terraform.tfstate`?
File *state* (`terraform.tfstate`) adalah **peta relasi** antara blok kode HCL Anda (mis. `aws_db_instance.orders`) dengan ID objek nyata di penyedia cloud (mis. `arn:aws:rds:ap-southeast-1:...`), sekaligus menyimpan metadata ketergantungan dan cache atribut untuk mempercepat `terraform plan`.

### C. Remote State, State Locking, & Drift Detection
- **Remote Backend (S3 / GCS / Terraform Cloud):** File *state* tidak boleh disimpan di laptop lokal atau di-commit ke Git (berisi atribut sensitif seperti password awal/token dan menyebabkan konflik antar-engineer).
- **State Locking:** Mencegah dua *pipeline* CI atau dua *engineer* menjalankan `terraform apply` bersamaan yang dapat merusak file *state* (*state corruption*). Pada S3 modern (Terraform >= 1.10), locking bawaan didukung via `use_lockfile = true` (atau tabel DynamoDB pada versi lama).
- **Drift Detection:** Terjadi ketika seseorang mengubah infrastruktur langsung di konsol cloud tanpa lewat Terraform. Jalankan `terraform plan -detailed-exitcode` secara terjadwal (mis. harian di CI) untuk mendeteksi *drift* lebih dini sebelum menumpuk.

### D. Blast-Radius Isolation
Jangan menaruh VPC, EKS cluster, RDS produksi, dan *staging* dalam **satu state file raksasa (monolithic state)**. Satu `terraform plan` akan memakan waktu 15 menit, dan satu kesalahan kecil bisa mengancam seluruh perusahaan. Pisahkan state berdasarkan **lingkungan** (*dev/staging/prod*) dan **lapisan siklus hidup** (*networking* jarang berubah -> *data/database* sangat sensitif -> *compute/app* sering berubah).

```mermaid
flowchart TB
    subgraph Repo["IaC Git Repository (Isolated States)"]
        NET["envs/prod/01-networking/"]
        DATA["envs/prod/02-database/"]
        APP["envs/prod/03-eks-cluster/"]
    end

    subgraph Backend["Remote State Backend (Encrypted + Versioned)"]
        S1["s3://tfstate-prod/networking.tfstate"]
        S2["s3://tfstate-prod/database.tfstate"]
        S3["s3://tfstate-prod/eks.tfstate"]
        LOCK["State Lock (S3 Lockfile / DynamoDB)"]
    end

    NET -->|"plan/apply via PR"| S1
    DATA -->|"baca subnet_ids (read-only)"| S1
    DATA -->|"plan/apply via PR"| S2
    APP -->|"baca vpc_id & sg_id"| S1
    APP -->|"plan/apply via PR"| S3
    S1 -.-> LOCK
    S2 -.-> LOCK
    S3 -.-> LOCK
```

---

## 2. Perbandingan *Trade-Off*: Alat & Pola IaC

| Aspek | Terraform / OpenTofu (HCL) | Pulumi / AWS CDK (TS/Python/Go) | Crossplane (Kubernetes CRD) |
| :--- | :--- | :--- | :--- |
| **Paradigma** | Deklaratif (DSL HCL) | Deklaratif via bahasa pemrograman umum | Deklaratif + *Continuous Reconciliation* di K8s |
| **Manajemen State** | File *remote state* eksplisit | *State* terkelola (Pulumi) / CloudFormation (CDK) | `etcd` Kubernetes (tanpa file state terpisah) |
| **Deteksi Drift** | Saat `plan` dijalankan (CI terjadwal) | Saat `preview`/`diff` dijalankan | **Otomatis terus-menerus** (*control loop*) |
| **Kurva Belajar & Risiko** | Mudah diaudit; minim "sihir" abstraksi | Kuat untuk logika kompleks, tapi rentan *over-abstraction* | Butuh keahlian Kubernetes mendalam |
| **Cocok Untuk** | Standar industri multi-cloud & tim platform | Tim *developer-heavy* yang ingin *unit test* kode infra | Platform internal berbasis GitOps penuh |

---

## 3. Contoh Konkret: Remote Backend, Lifecycle Guard & Module Design

```hcl
# envs/prod/02-database/backend.tf
terraform {
  required_version = ">= 1.10.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.80"
    }
  }

  backend "s3" {
    bucket       = "company-prod-tfstate-ap-southeast-1"
    key          = "prod/02-database/terraform.tfstate"
    region       = "ap-southeast-1"
    encrypt      = true
    use_lockfile = true # Native S3 locking mencegah concurrent apply
  }
}

# modules/postgres-rds/main.tf (Desain modul tipis & opini jelas)
resource "aws_db_instance" "this" {
  identifier              = "${var.env}-${var.service_name}-pg"
  engine                  = "postgres"
  engine_version          = var.engine_version
  instance_class          = var.instance_class
  allocated_storage       = var.allocated_storage_gb
  storage_encrypted       = true
  multi_az                = var.env == "prod"
  deletion_protection     = var.env == "prod"
  backup_retention_period = var.env == "prod" ? 14 : 1
  db_subnet_group_name    = var.db_subnet_group_name
  vpc_security_group_ids  = [var.security_group_id]

  # Proteksi lapis kedua: gagal keras jika plan mencoba menghapus DB produksi
  lifecycle {
    prevent_destroy = true
    ignore_changes  = [latest_restorable_time]
  }
}
```

---

## 4. Mode Kegagalan Produksi & *Pitfalls*

1. **Penghapusan Sumber Daya Produksi Akibat *Force Replacement* (`-/+`):**
   Mengubah atribut tertentu di cloud (mis. mengganti `availability_zone` atau nama *subnet group* pada RDS) tidak bisa dilakukan *in-place*. Terraform menampilkan `must be replaced` (`-/+ destroy and then create`). Jika *engineer* terburu-buru menekan `apply` tanpa membaca *plan* dengan teliti, database produksi terhapus seketika! **Solusi:** aktifkan `deletion_protection = true` di level cloud API, pasang `lifecycle { prevent_destroy = true }`, dan wajibkan *peer review* pada output `terraform plan` di PR (mis. via Atlantis / GitHub Actions).
2. **State File Bocor atau Tidak Terenkripsi:**
   `terraform.tfstate` menyimpan nilai *output* dan *attribute* dalam *plaintext JSON*—termasuk `password` atau `private_key` jika dibuat lewat Terraform. **Solusi:** enkripsi bucket S3 dengan KMS, aktifkan *bucket versioning* untuk pemulihan jika state korup, dan batasi IAM akses hanya untuk *role* CI/CD.
3. **Refactoring Nama Resource Memicu Destroy + Recreate:**
   Mengubah nama blok `aws_s3_bucket.logs` menjadi `aws_s3_bucket.audit_logs` membuat Terraform mengira bucket lama harus dihapus dan bucket baru dibuat. **Solusi:** gunakan blok deklaratif `moved { from = aws_s3_bucket.logs  to = aws_s3_bucket.audit_logs }` agar perpindahan alamat state tercatat di Git tanpa menyentuh infrastruktur nyata.
4. **Module Over-Abstraction ("God Module"):**
   Membuat satu modul yang membungkus VPC + EKS + RDS + Redis + S3 dengan 90 variabel *boolean*. Saat satu tim butuh fitur kecil, modul menjadi rapuh bagi semua tim lain. **Solusi:** buat modul kecil, *composable*, dan ikuti prinsip *single responsibility* (modul jaringan terpisah dari modul database).

---

## 5. Checklist Operasional Produksi

- [ ] **Remote state terenkripsi (KMS), *versioning* aktif, dan *state locking* menyala.**
- [ ] **State dipisah per lingkungan dan per *blast radius*** (networking, database, compute).
- [ ] **Tidak ada `terraform apply` dari laptop lokal** — semua perubahan berjalan via CI setelah PR disetujui berdasarkan output `terraform plan`.
- [ ] **Database & bucket kritikal dilindungi** oleh `deletion_protection` (cloud API) dan `prevent_destroy = true`.
- [ ] **Versi Terraform, *provider*, dan modul dipin secara eksplisit** (`~>` atau tag SemVer).
- [ ] **Jadwal deteksi *drift* otomatis** berjalan minimal sekali sehari dengan notifikasi ke kanal tim *platform*.

---

## 6. Cek Pemahaman

1. Mengapa menyimpan `terraform.tfstate` di repositori Git sangat berbahaya meskipun repositorinya bersifat *private*?
2. Apa bedanya `terraform state mv` secara manual di CLI dibandingkan menggunakan blok `moved {}` di dalam kode HCL saat melakukan *refactoring* modul?
3. Mengapa memisahkan state *networking* dan *compute* jauh lebih aman daripada menggabungkannya dalam satu state?

---

Sebelumnya: [03 — CI/CD Pipeline & Deployment Strategies](03-cicd-pipeline-dan-deployment-strategies.md) | Selanjutnya: [05 — Cloud Networking: VPC, DNS & Service Mesh](05-cloud-networking-vpc-dns-service-mesh.md)
