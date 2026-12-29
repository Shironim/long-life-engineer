---
type: Learning Lesson
title: "05 — Cloud Networking: VPC, DNS & Service Mesh"
description: "Membedah desain jaringan cloud produksi—CIDR & VPC, public vs private subnet, jebakan biaya NAT Gateway, L4 vs L7 Load Balancer, PrivateLink, serta trade-off mTLS dan Envoy service mesh."
tags:
  - devops-cloud-sre
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 05 — Cloud Networking: VPC, DNS & Service Mesh

Kesalahan desain jaringan adalah keputusan arsitektur yang paling mahal untuk diubah setelah sistem berjalan di produksi. Mengganti blok CIDR yang tumpang tindih atau memindahkan database dari *public subnet* ke *private subnet* sering kali membutuhkan migrasi tanpa *downtime* yang rumit. Selain keamanan, topologi jaringan juga menentukan **latensi** dan **tagihan data transfer** bulanan Anda.

---

## 1. Arsitektur Dasar VPC & Topologi Subnet

### A. Perencanaan CIDR & VPC
- **VPC (*Virtual Private Cloud*)** adalah jaringan virtual terisolasi milik Anda di cloud (mis. `10.10.0.0/16` menyediakan 65.536 IP).
- **Aturan Emas CIDR:** Jangan pernah memakai blok CIDR yang sama di dua VPC berbeda (`prod` dan `staging` sama-sama `10.0.0.0/16`). Jika suatu hari Anda butuh *VPC Peering* atau *Transit Gateway*, CIDR yang tumpang tindih (*overlapping*) akan memblokir *routing* total!
- **Sisakan Ruang IP untuk Kubernetes:** Pada AWS EKS (VPC CNI), setiap Pod mendapat IP nyata dari subnet VPC. Subnet `/24` (251 IP usable) akan cepat habis saat *autoscaling* melonjak—gunakan minimal `/20` (4.091 IP) per AZ untuk subnet *worker node*.

### B. Public vs Private Subnet & NAT Gateway Cost Trap
- **Public Subnet:** Tabel *routing*-nya memiliki rute `0.0.0.0/0 -> Internet Gateway (IGW)`. Hanya taruh **Load Balancer** dan **NAT Gateway** di sini—**jangan pernah** menaruh server aplikasi atau database di *public subnet*.
- **Private Subnet:** Tidak dapat diakses langsung dari internet. Trafik keluar (*egress*, mis. memanggil API *payment gateway* atau menarik *image*) melewati **NAT Gateway**.
- **NAT Gateway Cost Trap:** Di AWS, NAT Gateway menagih ~$0,045/jam **ditambah ~$0,045 per GB data yang lewat**. Jika ratusan pod di *private subnet* mengunduh dataset 50 TB dari S3 atau menarik *container image* dari ECR lewat NAT Gateway, Anda membayar ribuan dolar hanya untuk trafik internal cloud! **Solusi:** pasang **VPC Gateway Endpoint** (gratis untuk S3 & DynamoDB) dan **Interface Endpoint / PrivateLink** untuk ECR, Secrets Manager, dan layanan internal.

### C. L4 vs L7 Cloud Load Balancer & PrivateLink
- **L4 Load Balancer (NLB / TCP-UDP):** Meneruskan paket berdasarkan IP & port tanpa membedah HTTP. Latensi sangat rendah (mikrodetik), mendukung *static IP* dan jutaan koneksi serentak (cocok untuk gRPC, database proxy, WebSocket masif).
- **L7 Load Balancer (ALB / Envoy Gateway):** Memahami HTTP/HTTPS, mampu melakukan *TLS termination*, *path/host routing*, integrasi WAF, dan *header-based canary routing*.
- **PrivateLink / Private Service Connect:** Mengekspos layanan antar-VPC atau ke vendor SaaS secara privat melalui *backbone* cloud tanpa melewati internet publik dan tanpa perlu *VPC peering* yang rentan konflik CIDR.

```mermaid
flowchart LR
    USER["Client / Internet"] --> DNS["Route53 / Cloud DNS (Geo/Failover)"]
    DNS --> ALB["L7 Load Balancer (Public Subnet, TLS + WAF)"]

    subgraph VPC["Production VPC (10.20.0.0/16)"]
        subgraph PUB["Public Subnets (Multi-AZ)"]
            ALB
            NAT["NAT Gateway (Hanya Egress Eksternal)"]
        end

        subgraph PRIV["Private App Subnets (Multi-AZ)"]
            APP1["Order Service + Envoy Sidecar (mTLS)"]
            APP2["Payment Service + Envoy Sidecar (mTLS)"]
        end

        subgraph DATA["Isolated Data Subnets (Tanpa Rute Internet)"]
            DB["PostgreSQL Primary / Standby"]
        end

        VPCE["VPC Gateway Endpoint (Gratis -> S3)"]
    end

    ALB --> APP1
    APP1 <-->|"mTLS (L7 Retry & Circuit Breaker)"| APP2
    APP2 --> DB
    APP1 -->|"Trafik S3 (Bypass NAT)"| VPCE
    APP2 -->|"API Bank Eksternal"| NAT
```

---

## 2. Service Mesh (Envoy / Istio / Cilium) & *Trade-Off*

**Service Mesh** menyisipkan *proxy* jaringan ringan (umumnya **Envoy** sebagai *sidecar* atau *ambient/eBPF node proxy*) di jalur trafik antar-layanan (*east-west traffic*) untuk memberikan:
1. **Zero-Trust mTLS otomatis** (rotasi sertifikat SPIFFE setiap beberapa jam tanpa mengubah kode aplikasi).
2. **Observabilitas L7 seragam** (*golden signals* & *distributed tracing* untuk semua bahasa pemrograman).
3. **Resiliensi & Traffic Control** (*canary splitting*, *outlier detection*, *timeout*, *retry*).

| Aspek | Tanpa Service Mesh (Native K8s Service) | Sidecar Service Mesh (Istio / Linkerd) | Sidecarless / eBPF Mesh (Cilium / Istio Ambient) |
| :--- | :--- | :--- | :--- |
| **Overhead CPU & RAM** | **Nol** | Signifikan (1 proxy per pod; ~50–100 MB RAM × ribuan pod) | **Rendah** (proxy per node / level kernel eBPF) |
| **Tambahan Latensi** | Minimal | +1–3 ms per *hop* (2× *proxy* lintas pod) | < 1 ms |
| **mTLS & AuthZ L7** | Harus dibangun manual di aplikasi | **Otomatis & matang** | Otomatis (eBPF WireGuard/IPsec + L7 waypoint) |
| **Kompleksitas Operasional** | Rendah | **Tinggi** (upgrade *control plane*, debug *iptables* & sertifikat) | Sedang–Tinggi (butuh kernel Linux modern) |
| **Kapan Dipilih?** | < 20 microservice, tim kecil | Organisasi besar, kepatuhan *zero-trust* ketat, polyglot | Cluster besar sensitif biaya & latensi |

---

## 3. Contoh Konkret: Istio `PeerAuthentication` (Strict mTLS) & `DestinationRule`

```yaml
# Wajibkan mTLS penuh untuk semua komunikasi di namespace production
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: default-strict-mtls
  namespace: production
spec:
  mtls:
    mode: STRICT
---
# Circuit breaker & connection pool di level Envoy untuk melindungi payment-service
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata:
  name: payment-service-cb
  namespace: production
spec:
  host: payment-service.production.svc.cluster.local
  trafficPolicy:
    connectionPool:
      tcp:
        maxConnections: 200
      http:
        http1MaxPendingRequests: 100
        maxRequestsPerConnection: 10
    outlierDetection:
      # Keluarkan pod yang menghasilkan 5xx berturut-turut dari load balancing selama 30 detik
      consecutive5xxErrors: 5
      interval: 10s
      baseEjectionTime: 30s
      maxEjectionPercent: 50
```

---

## 4. Mode Kegagalan Produksi & *Pitfalls*

1. **DNS `ndots:5` Amplification Storm di Kubernetes:**
   Secara default, `/etc/resolv.conf` di dalam pod Kubernetes menyetel `options ndots:5`. Artinya, setiap kali aplikasi me-resolve domain eksternal seperti `api.stripe.com` (hanya 2 titik < 5), resolver akan mencoba 4 pencarian internal dulu (`api.stripe.com.production.svc.cluster.local`, dst.) sebelum akhirnya me-resolve `api.stripe.com.`! Di trafik tinggi, ini melipatgandakan beban **CoreDNS** hingga 5× dan memicu *timeout* DNS massal. **Solusi:** gunakan *trailing dot* pada FQDN eksternal, set `ndots:2`, atau aktifkan **NodeLocal DNSCache**.
2. **Conntrack Table Exhaustion:**
   Kernel Linux melacak setiap koneksi jaringan di tabel `nf_conntrack`. Saat lonjakan trafik atau *port scanning* terjadi, tabel penuh dan kernel mulai menjatuhkan paket secara diam-diam (*silent packet drop* + *timeout* acak). **Solusi:** pantau metrik `node_nf_conntrack_entries / node_nf_conntrack_entries_limit` dan tingkatkan batasnya pada node bertrafik tinggi.
3. **Retry Storm Akibat Double-Retry (App + Service Mesh):**
   Aplikasi melakukan 3× *retry* saat *timeout*, lalu Envoy *sidecar* juga dikonfigurasi 3× *retry*. Di rantai 3 layanan (`A -> B -> C`), satu kegagalan kecil di `C` berlipat ganda menjadi `3^3 × 3^3` permintaan yang menghancurkan `C` sebelum sempat pulih. **Solusi:** tentukan *retry* di satu tempat saja (lebih baik di *edge* atau mesh) dan selalu kombinasikan dengan **retry budget** serta *exponential backoff + jitter*.
4. **Satu NAT Gateway untuk Semua AZ (Single Point of Failure & Cross-AZ Fee):**
   Memasang hanya 1 NAT Gateway di `AZ-a` membuat seluruh pod di `AZ-b` dan `AZ-c` membayar biaya *cross-AZ data transfer* setiap kali mengakses internet—dan jika `AZ-a` gangguan, seluruh cluster kehilangan akses keluar. **Solusi:** pasang 1 NAT Gateway per AZ di produksi.

---

## 5. Checklist Operasional Produksi

- [ ] **CIDR setiap VPC unik dan tidak tumpang tindih** di seluruh akun/lingkungan.
- [ ] **Aplikasi dan database berada di *private/isolated subnet*** (nol IP publik pada DB).
- [ ] **VPC Gateway Endpoint (S3/DynamoDB) dan Interface Endpoint (ECR/Secrets)** aktif untuk memotong biaya NAT Gateway.
- [ ] **NodeLocal DNSCache aktif** dan metrik `CoreDNS` latency serta `conntrack` dipantau.
- [ ] **Adopsi Service Mesh didasarkan pada kebutuhan nyata** (kepatuhan mTLS, polyglot observability), bukan sekadar tren.
- [ ] **Security Group & NetworkPolicy menerapkan prinsip *least privilege*** (tolak semua trafik *east-west* secara default, izinkan hanya jalur yang dibutuhkan).

---

## 6. Cek Pemahaman

1. Mengapa memanggil Amazon S3 dari *private subnet* tanpa VPC Gateway Endpoint dapat menyebabkan ledakan biaya bulanan?
2. Jelaskan bagaimana konfigurasi default `ndots:5` di Kubernetes dapat memicu lonjakan beban pada CoreDNS saat aplikasi banyak memanggil API eksternal.
3. Kapan sebuah tim **sebaiknya tidak** memasang *sidecar service mesh* seperti Istio di cluster Kubernetes mereka?

---

Sebelumnya: [04 — Infrastructure as Code: Terraform & State Management](04-infrastructure-as-code-terraform-state.md) | Selanjutnya: [06 — SRE: SLI, SLO, Error Budget & Incident Response](06-sre-sli-slo-error-budget-dan-incident.md)
