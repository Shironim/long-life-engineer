---
type: Learning Track
title: "DevOps, Cloud Infrastructure & SRE"
description: "Panduan menyeluruh membangun, mengotomasi, mengoperasikan, dan mengoptimalkan infrastruktur produksi—mulai dari Linux containers, Kubernetes, CI/CD, Infrastructure as Code, cloud networking, SRE, hingga FinOps."
tags:
  - devops-cloud-sre
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# DevOps, Cloud Infrastructure & SRE

Track **DevOps, Cloud Infrastructure & SRE** membahas fondasi operasional yang menjembatani kode aplikasi hingga berjalan andal, aman, terukur, dan hemat biaya di lingkungan produksi modern. Fokusnya bukan sekadar menghafal perintah CLI, melainkan memahami **mekanisme internal** (*kernel isolation*, *control loop*, *state reconciliation*, *network packet path*, *error budget math*) dan **mode kegagalan nyata** yang sering memicu insiden *production outage* atau ledakan tagihan cloud.

> **Prasyarat Arsitektur:** Untuk memahami desain layanan terdistribusi, *load balancing* tingkat aplikasi, dan pola keandalan sistem, lihat juga [System Design](../system-design/README.md).

## Peta Pembelajaran (*Learning Path*)

| Urutan | Topik | Fokus Utama | Studi Kasus & Masalah Produksi |
| :--- | :--- | :--- | :--- |
| 01 | [Linux Containers: Namespaces, Cgroups v2 & OCI](01-linux-containers-cgroups-namespaces.md) | *Namespaces*, *cgroups v2*, *OverlayFS*, *OCI layers*, *multi-stage & distroless*, *container security* | Memangkas *image* 1,2 GB ke 25 MB & mencegah *container breakout* |
| 02 | [Kubernetes Architecture & Scheduling](02-kubernetes-architecture-dan-scheduling.md) | *Control plane vs data plane*, `etcd`, *scheduler*, `kubelet`, `requests` vs `limits`, *OOMKill*, HPA & PDB | Mendiagnosis *CPU throttling*, *CrashLoopBackOff*, dan *eviction storm* |
| 03 | [CI/CD Pipeline & Deployment Strategies](03-cicd-pipeline-dan-deployment-strategies.md) | *Trunk-based development*, *reproducible builds*, GitOps/ArgoCD, Rolling/Blue-Green/Canary/Feature Flags, *automated rollback* | Menurunkan *change failure rate* & *zero-downtime release* |
| 04 | [Infrastructure as Code: Terraform & State Management](04-infrastructure-as-code-terraform-state.md) | *Declarative vs imperative IaC*, *remote state & locking*, *drift detection*, *blast-radius isolation*, *module design* | Mencegah *state corruption* dan penghapusan database produksi tak sengaja |
| 05 | [Cloud Networking: VPC, DNS & Service Mesh](05-cloud-networking-vpc-dns-service-mesh.md) | CIDR/VPC, *public vs private subnet*, *NAT Gateway cost trap*, L4/L7 LB, *PrivateLink*, *mTLS* & Envoy *service mesh* | Merancang jaringan *zero-trust* dan menghindari kebocoran biaya NAT |
| 06 | [SRE: SLI, SLO, Error Budget & Incident Response](06-sre-sli-slo-error-budget-dan-incident.md) | Matematika SLI/SLO/SLA, *error budget policy*, *multi-window burn-rate alerting*, ICS, *blameless postmortem* | Menghentikan *alert fatigue* dan menstabilkan layanan yang sering *downtime* |
| 07 | [Cloud Cost (FinOps) & Capacity Planning](07-cloud-cost-finops-dan-capacity-planning.md) | *Unit economics*, *right-sizing*, Spot vs Reserved/Savings Plans, *cross-AZ & egress traps*, *capacity forecasting* | Menurunkan biaya cloud 40% tanpa mengorbankan SLO saat *peak traffic* |

## Cara Mempelajari Track Ini

1. **Mulai dari lapisan terbawah (01–02):** Pahami bahwa *container* hanyalah proses Linux yang diisolasi, dan Kubernetes adalah mesin *reconciliation loop* di atasnya.
2. **Otomasi pengiriman & infrastruktur (03–04):** Kuasai cara merilis kode dan mengubah infrastruktur secara deterministik, dapat diaudit, dan aman di-*rollback*.
3. **Kuasai jaringan & keandalan operasional (05–06):** Pahami ke mana paket jaringan mengalir, bagaimana mengukur keandalan secara objektif dengan SLO, dan bagaimana memimpin insiden tanpa budaya saling menyalahkan.
4. **Tutup dengan efisiensi ekonomi (07):** *Engineer* senior tidak hanya menjaga sistem tetap hidup, tetapi juga memastikan arsitekturnya sehat secara biaya (*cost-per-request* dan *capacity headroom*).
