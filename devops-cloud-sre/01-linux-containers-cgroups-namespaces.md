---
type: Learning Lesson
title: "01 — Linux Containers: Namespaces, Cgroups v2 & OCI"
description: "Membedah cara kerja container di level kernel Linux—namespaces untuk isolasi pandangan, cgroups v2 untuk batas sumber daya, OverlayFS untuk layer image OCI, hingga praktik multi-stage distroless build dan keamanan container."
tags:
  - devops-cloud-sre
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 01 — Linux Containers: Namespaces, Cgroups v2 & OCI

Mitos paling umum tentang Docker adalah menganggap *container* sebagai "VM mini". Faktanya, **container tidak memiliki kernel sendiri**—container hanyalah proses Linux biasa yang berjalan langsung di kernel *host*, tetapi dibungkus oleh tiga mekanisme kernel utama: **Namespaces** (apa yang bisa dilihat proses), **cgroups v2** (seberapa banyak sumber daya yang boleh dipakai proses), dan **OverlayFS** (bagaimana *filesystem* berlapis dibaca dan ditulis).

---

## 1. Teori & Arsitektur Internal Container

### A. Linux Namespaces (Isolasi Pandangan)
Namespaces mempartisi sumber daya global kernel sehingga proses di dalam container merasa memiliki sistem Linux sendiri:
- **`pid`**: Proses utama container melihat dirinya sebagai `PID 1`, terpisah dari daftar proses *host*.
- **`net`**: Memberi *network stack* sendiri (`eth0`, tabel routing, port, `iptables`) melalui pasangan *veth* (*virtual ethernet*) yang tersambung ke *bridge* host.
- **`mnt`**: Mengisolasi *mount points* (*root filesystem* tersendiri via `pivot_root`).
- **`uts`**: Mengisolasi *hostname* dan *domain name*.
- **`ipc`**: Mengisolasi *shared memory* dan *message queues*.
- **`user`**: Memetakan `UID 0` (*root*) di dalam container menjadi *unprivileged UID* (mis. `100000`) di *host*—krusial untuk *rootless containers*.

### B. Control Groups v2 (Pembatasan & Akuntansi Sumber Daya)
Jika *namespaces* mengatur isolasi, **cgroups v2** mencegah satu container menghabiskan CPU, RAM, atau I/O milik container lain (*noisy neighbor*):
- **Unified Hierarchy:** Berbeda dari cgroups v1 yang memecah controller ke pohon terpisah, cgroups v2 menyatukan `cpu`, `memory`, `io`, dan `pids` dalam satu hierarki (`/sys/fs/cgroup/`).
- **CPU (`cpu.max`):** Menggunakan CFS (*Completely Fair Scheduler*) *quota/period* (mis. `50000 100000` = maksimal 0,5 core). Melebihi kuota memicu **CPU throttling** (proses dijeda hingga periode berikutnya).
- **Memory (`memory.max`, `memory.high`):** `memory.high` memicu tekanan *reclaim* secara halus, sedangkan menembus `memory.max` memicu **OOM Killer** kernel (`Exit Code 137`).
- **PIDs (`pids.max`):** Mencegah *fork bomb* menghabiskan tabel proses *host*.

### C. OverlayFS & OCI Image Layers
Standar **OCI** (*Open Container Initiative*) mendefinisikan *image* sebagai kumpulan layer *read-only* (*tarball* + *manifest JSON* yang di-hash SHA-256). Saat container dijalankan, *container runtime* (`containerd` + `runc`) menggabungkannya dengan **OverlayFS**:
- **`lowerdir`**: Tumpukan layer *image* yang *immutable* dan bisa dibagi bersama (*shared*) oleh puluhan container di *host* yang sama.
- **`upperdir`**: Layer *read-write* tipis khusus milik satu container.
- **`merged`**: Tampilan gabungan yang dilihat container. Modifikasi file dari `lowerdir` memicu **Copy-on-Write (CoW)**—file disalin dulu ke `upperdir` baru diubah.

```mermaid
flowchart TB
    subgraph Host["Linux Host Kernel (Shared)"]
        direction TB
        NS["Namespaces (pid, net, mnt, uts, ipc, user)"]
        CG["cgroups v2 (cpu.max, memory.max, pids.max)"]
        OV["OverlayFS Mount"]
    end

    subgraph Image["OCI Image Layers (Read-Only / lowerdir)"]
        L1["Layer 1: Distroless Base (2 MB)"]
        L2["Layer 2: CA Certs + tzdata (1 MB)"]
        L3["Layer 3: Compiled Go Binary (18 MB)"]
    end

    subgraph Container["Container Runtime (runc)"]
        RW["Container Layer (Read-Write / upperdir)"]
        PROC["App Process (PID 1, UID 65532)"]
    end

    L1 --> OV
    L2 --> OV
    L3 --> OV
    RW --> OV
    OV -->|"merged rootfs (CoW)"| PROC
    NS -.->|"isolasi pandangan"| PROC
    CG -.->|"limit CPU/RAM/PIDs"| PROC
```

---

## 2. Perbandingan *Trade-Off*: Strategi Base Image

| Aspek | Full OS (`ubuntu:24.04`) | Alpine (`alpine:3.20`) | Distroless / `scratch` |
| :--- | :--- | :--- | :--- |
| **Ukuran Image** | 80–900 MB (plus *build tools*) | 7–50 MB | **2–25 MB** |
| **C Library** | `glibc` (kompatibilitas luas) | `musl` (kadang beda perilaku DNS/performa *malloc*) | `glibc` (Distroless) atau *static binary* (`scratch`) |
| **Permukaan Serangan (CVE)** | Tinggi (banyak paket & *shell*) | Rendah–Sedang | **Minimal** (tanpa `sh`, `curl`, `apt`, `apk`) |
| **Kemudahan Debugging** | Mudah (`kubectl exec` + `bash`) | Cukup mudah (`sh`) | Perlu *ephemeral debug container* (`kubectl debug`) |
| **Cocok Untuk** | *Build stage* atau *legacy app* | *Scripting* ringan / Python / Node | **Produksi Go, Rust, Java, Node.js modern** |

---

## 3. Contoh Konkret: Multi-Stage & Distroless Dockerfile (Production-Grade)

Contoh berikut membangun layanan Go dengan *layer caching* optimal, *static binary*, *non-root user*, dan *image* akhir berbasis `distroless` (~20 MB, tanpa *shell*):

```dockerfile
# syntax=docker/dockerfile:1.7

# ---- Stage 1: Builder ----
FROM golang:1.23-bookworm AS builder
WORKDIR /src

# Salin manifest dependensi lebih dulu agar layer cache tidak invalid saat kode berubah
COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod \
    go mod download

COPY . .
# Kompilasi statis tanpa CGO dan strip symbol debug (-s -w)
RUN --mount=type=cache,target=/go/pkg/mod \
    --mount=type=cache,target=/root/.cache/go-build \
    CGO_ENABLED=0 GOOS=linux GOARCH=amd64 \
    go build -trimpath -ldflags="-s -w" -o /out/order-api ./cmd/api

# ---- Stage 2: Runtime (Distroless Non-Root) ----
FROM gcr.io/distroless/static-debian12:nonroot

WORKDIR /app
COPY --from=builder /out/order-api /app/order-api

# UID 65532 (nonroot) sudah diset di base image, tegaskan secara eksplisit
USER 65532:65532
EXPOSE 8080

# Gunakan exec form (JSON array) agar proses app menjadi PID 1 dan menerima SIGTERM
ENTRYPOINT ["/app/order-api"]
```

---

## 4. Mode Kegagalan Produksi & *Pitfalls*

1. **Shell Form `ENTRYPOINT` Menghalangi `SIGTERM` (Graceful Shutdown Gagal):**
   Menulis `CMD ./order-api` menjalankan `/bin/sh -c "./order-api"` sebagai `PID 1`. Saat Kubernetes mengirim `SIGTERM`, `/bin/sh` tidak meneruskannya ke proses anak. Akibatnya, pod menggantung selama `terminationGracePeriodSeconds` (30 detik) lalu dibunuh paksa dengan `SIGKILL`, memutus koneksi *in-flight* pengguna. **Solusi:** selalu gunakan *exec form* `ENTRYPOINT ["/app/order-api"]` atau *init wrapper* seperti `tini`.
2. **Menjalankan Container sebagai `root` + Mount Docker Socket:**
   Jika proses berjalan sebagai `UID 0` dan aplikasi terkena *Remote Code Execution (RCE)*, penyerang dengan kapabilitas berlebih (`CAP_SYS_ADMIN`, `--privileged`) atau akses ke `/var/run/docker.sock` dapat melakukan *container breakout* dan mengambil alih seluruh node *host*.
3. **Kebocoran Secret di Layer History:**
   Menjalankan `COPY .env .` lalu `RUN rm .env` di layer berikutnya **tidak menghapus `.env` dari image**. File tetap ada di `lowerdir` layer sebelumnya dan dapat diekstrak dengan `docker save`. **Solusi:** gunakan `--mount=type=secret` saat *build* dan injeksikan *runtime secret* lewat *environment/volume*.
4. **Copy-on-Write Overhead pada File Besar:**
   Menulis log atau file database berukuran gigabyte di dalam *container filesystem* (`upperdir`) memicu *Copy-on-Write* dan memenuhi disk root node (`/var/lib/containerd`), menyebabkan seluruh node berstatus `DiskPressure`. **Solusi:** kirim log ke `stdout`/`stderr` dan gunakan *mounted volume* (`emptyDir`/PVC) untuk data sementara atau persisten.

---

## 5. Checklist Operasional Produksi

- [ ] **Multi-stage build aktif** — *compiler*, *git*, dan *build cache* tidak ikut terbawa ke *runtime image*.
- [ ] **Image dipin dengan *digest* atau tag spesifik** — hindari `:latest` agar *build* dan *rollback* deterministik.
- [ ] **Berjalan sebagai *non-root* (`USER 65532`)** dengan `readOnlyRootFilesystem: true` dan `allowPrivilegeEscalation: false`.
- [ ] **Drop semua Linux capabilities (`ALL`)** dan hanya tambahkan yang benar-benar diperlukan (mis. `NET_BIND_SERVICE` jika perlu port < 1024).
- [ ] **Image dipindai CVE di CI** (mis. Trivy/Grype) dan ditandatangani (*Cosign*) sebelum masuk *registry* produksi.
- [ ] **Exec form digunakan** dan aplikasi menangani `SIGTERM` untuk *graceful shutdown*.

---

## 6. Cek Pemahaman

1. Mengapa menghapus file rahasia dengan `RUN rm secret.key` di Dockerfile tidak aman secara teknis pada arsitektur OverlayFS?
2. Apa perbedaan efek ketika container menembus batas `cpu.max` dibandingkan menembus `memory.max` pada cgroups v2?
3. Mengapa *base image* `distroless` sering dipilih di produksi meskipun menyulitkan `docker exec -it ... sh`?

---

Selanjutnya: [02 — Kubernetes Architecture & Scheduling](02-kubernetes-architecture-dan-scheduling.md) | Kembali ke [Daftar Isi Track](README.md)
