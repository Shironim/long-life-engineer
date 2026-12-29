---
type: Learning Lesson
title: "02 — Kubernetes Architecture & Scheduling"
description: "Memahami arsitektur control plane vs data plane Kubernetes, alur kerja etcd, API server, scheduler, dan kubelet, mekanisme requests vs limits, OOMKill, CPU throttling, hingga HPA dan PodDisruptionBudget."
tags:
  - devops-cloud-sre
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 02 — Kubernetes Architecture & Scheduling

Kubernetes bukan sekadar "alat untuk menjalankan Docker di banyak server". Pada intinya, Kubernetes adalah **mesin rekonsiliasi deklaratif (*reconciliation loop*)**: Anda mendeklarasikan *desired state* (misalnya "jalankan 4 replika `order-api`"), lalu berbagai *controller* terus-menerus membandingkan *current state* dengan *desired state* dan melakukan tindakan korektif sampai keduanya cocok.

---

## 1. Arsitektur Control Plane vs Data Plane

### A. Control Plane (Otak Cluster)
- **`kube-apiserver`**: Satu-satunya pintu masuk ke cluster (REST API). Menangani autentikasi, otorisasi (RBAC), *admission webhooks*, validasi skema, dan menjadi satu-satunya komponen yang berbicara langsung ke `etcd`.
- **`etcd`**: *Distributed key-value store* berbasis algoritma konsensus **Raft** yang menyimpan seluruh *state* cluster. Jika `etcd` kehilangan *quorum* (mayoritas node), cluster tidak bisa lagi mengubah state (walaupun pod yang sudah jalan tetap berjalan).
- **`kube-scheduler`**: Mengamati pod berstatus `Pending` (belum punya `nodeName`), lalu memilih node terbaik melalui dua fase: **Filtering** (node mana yang memenuhi `requests`, *taints*, *affinity*) dan **Scoring** (node mana yang paling optimal secara persebaran dan utilisasi).
- **`kube-controller-manager`**: Menjalankan puluhan *control loop* (*Deployment*, *ReplicaSet*, *Node*, *EndpointSlice*) untuk menjaga *desired state*.

### B. Data Plane / Worker Nodes (Tempat Beban Kerja Berjalan)
- **`kubelet`**: Agen di setiap node yang membaca spesifikasi pod yang ditugaskan ke nodenya, memanggil *container runtime* via **CRI** (`containerd`), mengatur jaringan via **CNI**, dan melaporkan status + hasil *liveness/readiness probe* ke API server.
- **`kube-proxy` (atau Cilium eBPF)**: Mengatur aturan *routing* jaringan (`iptables`/`IPVS`/`eBPF`) agar trafik ke IP virtual **Service** diteruskan ke IP Pod yang sehat.

```mermaid
sequenceDiagram
    actor Dev as Engineer / CI
    participant API as kube-apiserver
    participant ETCD as etcd (Raft Store)
    participant CM as Controller Manager
    participant SCH as kube-scheduler
    participant KUB as kubelet (Worker Node)

    Dev->>API: Apply Deployment (replicas: 3)
    API->>ETCD: Simpan Deployment spec
    CM->>API: Watch Deployment -> Buat ReplicaSet & 3 Pod (Pending)
    API->>ETCD: Simpan 3 Pod spec (nodeName: empty)
    SCH->>API: Watch Pod Pending -> Filter & Score Node
    SCH->>API: Bind Pod ke node-02
    API->>ETCD: Update Pod (nodeName: node-02)
    KUB->>API: Watch Pod untuk node-02
    KUB->>KUB: Pull image via containerd & buat cgroups/namespaces
    KUB->>API: Update Pod status -> Running & Ready
```

---

## 2. Abstraksi Inti & Resource Management

### A. Pod, Deployment, Service, dan Ingress
- **Pod**: Unit penjadwalan terkecil (1 atau lebih container yang berbagi *network* dan *IPC namespace* yang sama). Pod bersifat *ephemeral*—jangan pernah membuat pod telanjang di produksi.
- **Deployment**: Mengelola *ReplicaSet* untuk pembaruan bertahap (*rolling update*) dan *rollback*.
- **Service**: Endpoint DNS dan IP stabil (`ClusterIP`, `NodePort`, `LoadBalancer`) di depan sekumpulan pod yang IP-nya selalu berubah.
- **Ingress / Gateway API**: Router L7 (HTTP/HTTPS) yang menangani TLS termination, *path/host routing*, dan *rate limiting* di pintu masuk cluster.

### B. `requests` vs `limits` & QoS Classes
Kesalahan paling sering di Kubernetes adalah salah memahami perbedaan `requests` dan `limits`:
- **`requests`**: Digunakan oleh `kube-scheduler` untuk memesan kapasitas di node. Menentukan **berapa banyak pod yang muat** di satu node.
- **`limits`**: Diterapkan oleh kernel Linux (cgroups v2) saat *runtime* untuk membatasi konsumsi maksimal pod.

| Aspek | CPU (`requests` / `limits`) | Memory (`requests` / `limits`) |
| :--- | :--- | :--- |
| **Sifat Sumber Daya** | **Compressible** (bisa diperlambat) | **Incompressible** (tidak bisa "diperlambat") |
| **Efek Menembus Limit** | **CPU Throttling** (latensi p99 melonjak tajam) | **OOMKill** (`Exit Code 137`, container mati seketika) |
| **Best Practice Produksi** | Set `requests` akurat; **pertimbangkan tidak memasang CPU `limits`** (atau buat longgar) untuk layanan sensitif latensi | Set `requests == limits` agar mendapat QoS **Guaranteed** dan terhindar dari *eviction* tak terduga |

### C. Autoscaling (HPA) & Ketersediaan (PDB)
- **HPA (*HorizontalPodAutoscaler*)**: Menambah/mengurangi replika berdasarkan metrik CPU, memori, atau *custom metrics* (mis. *queue depth* / RPS per pod).
- **PDB (*PodDisruptionBudget*)**: Menjamin jumlah minimum pod yang tetap `Available` saat terjadi *voluntary disruption* (seperti *node drain* saat upgrade cluster atau *Cluster Autoscaler scale-down*).

---

## 3. Contoh Konkret: Production Manifest (Deployment + HPA + PDB)

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: order-api
  namespace: production
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: order-api
  template:
    metadata:
      labels:
        app: order-api
    spec:
      terminationGracePeriodSeconds: 30
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: DoNotSchedule
          labelSelector:
            matchLabels:
              app: order-api
      containers:
        - name: order-api
          image: ghcr.io/org/order-api@sha256:9f86d081884c7d659a2feaa0c55ad015
          ports:
            - containerPort: 8080
          resources:
            requests:
              cpu: "250m"
              memory: "256Mi"
            limits:
              memory: "256Mi" # Guaranteed memory, tanpa CPU limit untuk cegah CFS throttling
          readinessProbe:
            httpGet:
              path: /healthz/ready
              port: 8080
            periodSeconds: 5
            failureThreshold: 2
          livenessProbe:
            httpGet:
              path: /healthz/live
              port: 8080
            initialDelaySeconds: 10
            periodSeconds: 10
          lifecycle:
            preStop:
              exec:
                # Beri waktu kube-proxy/Ingress menghapus endpoint sebelum app tutup koneksi
                command: ["sh", "-c", "sleep 5"]
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: order-api-pdb
  namespace: production
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: order-api
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: order-api-hpa
  namespace: production
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: order-api
  minReplicas: 3
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

---

## 4. Mode Kegagalan Produksi & *Pitfalls*

1. **CPU Throttling Meski Utilisasi Node Rendah:**
   Layanan Go/JVM yang *multi-threaded* diberi `limits.cpu: 500m`. Dalam 1 jendela CFS 100 ms, 4 *thread* paralel menghabiskan kuota 50 ms hanya dalam 12,5 ms—lalu seluruh proses dibekukan selama 87,5 ms! Hasilnya: latensi p99 melonjak dari 20 ms ke 200 ms padahal CPU node masih 70% kosong.
2. **Liveness Probe Memeriksa Database (Cascading Outage):**
   Jika `/healthz/live` melakukan `SELECT 1` ke PostgreSQL, lalu DB melambat 5 detik, Kubernetes mengira semua pod `order-api` mati dan me-restart seluruh pod serentak (*restart storm*). Saat DB pulih, semua pod justru masih *CrashLoopBackOff*. **Aturan emas:** `livenessProbe` hanya mengecek apakah proses tidak *deadlock*; pengecekan dependensi ditaruh di `readinessProbe` (atau *circuit breaker* di aplikasi).
3. **502 Bad Gateway Saat Rolling Update (Race Condition Endpoint):**
   Saat pod diterminasi, penghapusan IP pod dari `kube-proxy`/ALB terjadi secara *asynchronous* bersamaan dengan pengiriman `SIGTERM` ke container. Jika aplikasi langsung menutup *listening socket*, trafik yang masih dialirkan *load balancer* dalam 2–3 detik pertama akan gagal dengan `502`. **Solusi:** tambahkan `preStop` *sleep* 5 detik sebelum aplikasi memulai *graceful shutdown*.
4. **HPA Gagal Scale Tanpa `requests`:**
   HPA menghitung persentase utilisasi berdasarkan `requests`, bukan `limits`. Jika `requests.cpu` tidak diset, HPA tidak bisa menghitung utilisasi dan berstatus `Unknown`.

---

## 5. Checklist Operasional Produksi

- [ ] **Setiap Deployment memiliki `readinessProbe` dan `livenessProbe`** yang terpisah fungsinya (liveness tidak mengecek dependensi eksternal).
- [ ] **`requests` memori sama dengan `limits` memori** untuk workload kritikal guna mencegah *node OOM eviction*.
- [ ] **`PodDisruptionBudget` terpasang** pada semua layanan penting (pastikan `minAvailable` < `replicas` agar *node drain* tidak tersangkut selamanya).
- [ ] **`topologySpreadConstraints` dikonfigurasi** agar pod tersebar lintas *Availability Zone (AZ)*.
- [ ] **Strategi `preStop` + `SIGTERM` handler** teruji agar *rolling deployment* menghasilkan nol `5xx`.
- [ ] **Backup berkala `etcd`** (jika *self-managed*) atau pantau metrik API Server latency dan *etcd disk fsync* pada *managed Kubernetes*.

---

## 6. Cek Pemahaman

1. Mengapa memutus koneksi ke `etcd` tidak langsung mematikan pod yang sedang berjalan di *worker node*, tetapi membuat cluster tidak bisa melakukan *self-healing*?
2. Jelaskan mengapa pemasangan `limits.cpu` yang terlalu ketat dapat menyebabkan lonjakan latensi p99 pada aplikasi *multi-threaded*.
3. Apa yang terjadi saat *cluster upgrade* jika sebuah Deployment memiliki `replicas: 2` dan `PodDisruptionBudget` dengan `minAvailable: 2`?

---

Sebelumnya: [01 — Linux Containers: Namespaces, Cgroups v2 & OCI](01-linux-containers-cgroups-namespaces.md) | Selanjutnya: [03 — CI/CD Pipeline & Deployment Strategies](03-cicd-pipeline-dan-deployment-strategies.md)
