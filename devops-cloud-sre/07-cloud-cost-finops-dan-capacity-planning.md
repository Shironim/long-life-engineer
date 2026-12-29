---
type: Learning Lesson
title: "07 — Cloud Cost (FinOps) & Capacity Planning"
description: "Menguasai FinOps dan perencanaan kapasitas cloud—unit economics, right-sizing berbasis data, strategi Spot vs Reserved/Savings Plans, jebakan biaya cross-AZ & egress, serta peramalan kapasitas saat peak traffic."
tags:
  - devops-cloud-sre
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 07 — Cloud Cost (FinOps) & Capacity Planning

Di era *on-premise*, membeli server membutuhkan persetujuan berbulan-bulan. Di era cloud, satu baris kode Terraform atau *autoscaler* yang salah konfigurasi dapat membakar puluhan ribu dolar dalam satu akhir pekan. **FinOps** (*Cloud Financial Operations*) bukan berarti "memotong biaya secara membabi buta", melainkan **memaksimalkan nilai bisnis dari setiap dolar cloud**—menghubungkan arsitektur teknik langsung ke metrik ekonomi bisnis.

---

## 1. Fondasi FinOps: *Unit Economics* & Visibilitas

### A. Mengapa Total Tagihan Bulanan Menyesatkan?
Jika tagihan cloud naik 25% bulan ini, apakah itu buruk? **Belum tentu!**
- Jika trafik transaksi naik 60% sementara biaya cloud hanya naik 25%, berarti **efisiensi arsitektur Anda justru membaik**.
- Sebaliknya, jika trafik datar tetapi biaya naik 15%, ada kebocoran (*waste*).
- **Unit Economics** mengukur biaya per satuan nilai bisnis: *Cost per 1.000 API Requests*, *Cost per Active User*, atau *Cost per Order*.

### B. Tagging & Cost Allocation (Showback / Chargeback)
Anda tidak bisa mengoptimalkan apa yang tidak bisa diatribusikan. Wajibkan label/tag standar (`env`, `service`, `team`, `cost-center`) pada setiap sumber daya cloud dan namespace Kubernetes (mis. menggunakan **OpenCost** / **Kubecost**), lalu tolak sumber daya tanpa tag di level CI/CD (OPA/Conftest).

---

## 2. Strategi Optimasi Compute & *Pricing Models*

Pola konsumsi *compute* yang sehat menggabungkan tiga lapisan pembelian seperti piramida:
1. **Baseline (60–70% kapasitas stabil 24/7):** Gunakan **Savings Plans / Reserved Instances (1–3 tahun)** atau **Committed Use Discounts (CUD)** untuk diskon 30–60%.
2. **Elastic / Stateless Burst (20–30%):** Gunakan **Spot / Preemptible Instances** (diskon 60–90%) yang dikelola oleh *autoscaler* pintar seperti **Karpenter** dengan diversifikasi lintas *instance family* dan *AZ*.
3. **Unpredictable Spike / Fallback (5–10%):** Gunakan **On-Demand** sebagai jaring pengaman ketika kapasitas Spot menipis.

| Model Pembelian | Diskon vs On-Demand | Risiko Interupsi | Fleksibilitas | Cocok Untuk |
| :--- | :--- | :--- | :--- | :--- |
| **On-Demand** | 0% (harga penuh) | Tidak ada | **Maksimal** (bayar per detik) | *Spike* tak terduga, eksperimen singkat, *fallback* Spot |
| **Compute Savings Plans / CUD** | 30% – 55% | Tidak ada | **Tinggi** (fleksibel lintas family/region/Fargate) | *Baseline* cluster Kubernetes & layanan 24/7 |
| **Reserved Instances (RI)** | 40% – 65% | Tidak ada | Sedang (terikat tipe instance/DB tertentu) | **Managed Database (RDS/ElastiCache)** yang stabil |
| **Spot / Preemptible** | **60% – 90%** | **Tinggi** (bisa ditarik dengan notifikasi 2 menit) | Tinggi (jika lintas banyak *instance family*) | *Stateless web/API* (multi-replika), *batch jobs*, CI runners, ML training |

### Right-Sizing & Graviton/ARM64
- **Right-Sizing:** Sebagian besar cluster Kubernetes hanya memanfaatkan 20–35% CPU/RAM yang di-`request`. Gunakan data p95/p99 14 hari terakhir (atau VPA dalam mode *recommendation*) untuk memangkas `requests` berlebih.
- **Migrasi ke ARM64 (AWS Graviton / GCP Tau T2A):** Menawarkan rasio harga-performa **20–40% lebih baik** dengan upaya minimal untuk workload Go, Rust, Node.js, Python, dan Java modern.

---

## 3. Jebakan Biaya Tersembunyi (*Cloud Cost Traps*)

```mermaid
flowchart LR
    subgraph Traps["4 Sumber Kebocoran Biaya Cloud Terbesar"]
        T1["1. Cross-AZ Data Transfer\n(~$0.02/GB bolak-balik antar AZ)"]
        T2["2. Internet Egress & NAT GW\n(~$0.09/GB Egress + ~$0.045/GB NAT)"]
        T3["3. Zombie & Over-Provisioned\n(Unattached EBS, Snapshot lama, Idle Dev)"]
        T4["4. Observability Cardinality\n(High-cardinality metrics & debug logs)"]
    end

    T1 --> F1["Topology-Aware Routing\n& Read Replica lokal AZ"]
    T2 --> F2["CDN Caching, Kompresi Brotli/zstd\n& VPC Endpoints"]
    T3 --> F3["Auto-shutdown Dev malam hari\n& Lifecycle Policy otomatis"]
    T4 --> F4["Tail-based Sampling\n& Hapus label user_id di metrik"]
```

1. **Cross-AZ Data Transfer pada Kafka / Redis / Microservices:**
   Di AWS/GCP, transfer data antar *Availability Zone* dalam region yang sama **berbayar** (~$0,01/GB keluar + $0,01/GB masuk = $0,02/GB). Jika cluster Kafka atau layanan *chatty* mengirim 500 TB/bulan lintas AZ, tagihannya menembus **$10.000/bulan** hanya untuk lalu lintas internal! **Solusi:** aktifkan **Topology-Aware Routing** di Kubernetes Service, *rack-aware consumer* di Kafka, dan kompresi *payload* (`zstd`/`lz4`).
2. **Observability Cost Explosion:**
   Tagihan Datadog/CloudWatch sering kali menyalip tagihan *compute* karena *engineer* mencetak *debug log* di produksi atau menaruh label ber-kardinalitas tinggi (`user_id`, `request_id`) pada metrik Prometheus.
3. **Zombie Resources & Idle Non-Prod:**
   Disk EBS yang sudah tidak terpasang ke EC2 (*unattached volumes*), *Load Balancer* tanpa target, dan klaster *staging* yang tetap menyala 24/7 padahal hanya dipakai 50 jam/minggu.

---

## 4. Capacity Planning & Peramalan (*Capacity Forecasting*)

*Capacity planning* memastikan sistem tidak tumbang saat kampanye besar (Harbolnas, gajian, *flash sale*) tanpa memboroskan uang sepanjang tahun:
1. **Tentukan *Bottleneck Resource* per Layanan:** Apakah layanan Anda terbatas oleh CPU, RAM, *database connections*, atau IOPS disk?
2. **Load Testing & Knee of the Curve:** Lakukan uji beban (*k6* / *Locust*) untuk menemukan titik di mana latensi p99 mulai naik eksponensial (biasanya pada utilisasi 65–75% untuk layanan sensitif latensi).
3. **Hitung *N+1 / N+2 Redundancy*:** Jika cluster berjalan di 3 AZ dan 1 AZ mati total, 2 AZ sisanya harus mampu menampung **100% beban puncak**. Artinya, utilisasi normal per AZ tidak boleh melebihi ~60–65% agar masih punya *headroom* saat *AZ failover*.

### Contoh Konkret: Karpenter `NodePool` (Spot + On-Demand Fallback + ARM64)

```yaml
apiVersion: karpenter.sh/v1
kind: NodePool
metadata:
  name: stateless-general
spec:
  template:
    spec:
      requirements:
        # Prioritaskan Spot untuk hemat 60-80%, fallback ke On-Demand jika Spot kosong
        - key: karpenter.sh/capacity-type
          operator: In
          values: ["spot", "on-demand"]
        # Gunakan ARM64 (Graviton) untuk efisiensi harga-performa
        - key: kubernetes.io/arch
          operator: In
          values: ["arm64"]
        # Diversifikasi lintas family & generasi agar tahan interupsi Spot
        - key: karpenter.k8s.aws/instance-family
          operator: In
          values: ["c7g", "c6g", "m7g", "m6g"]
        - key: karpenter.k8s.aws/instance-size
          operator: In
          values: ["xlarge", "2xlarge", "4xlarge"]
      nodeClassRef:
        group: karpenter.k8s.aws
        kind: EC2NodeClass
        name: default
  limits:
    # Pagar pengaman biaya: cegah runaway autoscaling menghabiskan budget
    cpu: "400"
    memory: 800Gi
  disruption:
    consolidationPolicy: WhenEmptyOrUnderutilized
    consolidateAfter: 60s
```

---

## 5. Checklist Operasional Produksi

- [ ] **Unit economics terukur** (mis. biaya per 1 juta *request* atau per transaksi) dan ditinjau bulanan bersama *engineering*.
- [ ] **Anomaly detection & budget alerts aktif** (notifikasi otomatis jika proyeksi biaya harian melampaui 20% dari rata-rata).
- [ ] **Lingkungan *dev/staging* dimatikan otomatis** di luar jam kerja (hemat hingga ~65% biaya non-prod).
- [ ] **NodePool Spot memiliki diversifikasi minimal 4 *instance family*** + *fallback On-Demand* + PDB aktif.
- [ ] **Batas maksimal autoscaler (`maxReplicas` / Karpenter `limits`) terpasang** untuk mencegah *denial-of-wallet* saat serangan DDoS atau bug *infinite retry*.
- [ ] **Simulasi *load test* & cek *cloud quota* (vCPU, IP subnet, NAT port)** dilakukan minimal 2 minggu sebelum *event peak traffic*.

---

## 6. Cek Pemahaman

1. Mengapa membandingkan total tagihan cloud bulan ini vs bulan lalu tanpa metrik *unit economics* sering menghasilkan kesimpulan yang keliru?
2. Bagaimana *Topology-Aware Routing* di Kubernetes dapat memangkas tagihan *cross-AZ data transfer*, dan apa risiko yang muncul jika beban trafik antar-AZ tidak seimbang?
3. Jika sebuah layanan berjalan di 3 AZ dengan kebutuhan kapasitas puncak 120 core, berapa minimal kapasitas total yang harus disediakan agar tetap selamat jika 1 AZ mati total?

---

Sebelumnya: [06 — SRE: SLI, SLO, Error Budget & Incident Response](06-sre-sli-slo-error-budget-dan-incident.md) | Kembali ke [Daftar Isi Track](README.md)
