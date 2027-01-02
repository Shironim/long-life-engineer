---
type: Learning Lesson
title: "10 — Studi Kasus: GitHub/GitLab (Git Object Storage & CI Runner Isolation)"
description: Bedah arsitektur platform developer seperti GitHub/GitLab—penyimpanan objek Git (blob/tree/commit & packfile), code search berskala besar, serta isolasi eksekusi CI/CD untrusted code menggunakan Firecracker microVM.
tags:
  - study-case
  - git
  - ci-cd
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:10:00+07:00
---

# 10 — Studi Kasus: GitHub/GitLab (Git Object Storage & CI Runner Isolation)

Platform *source hosting* dan CI/CD menghadapi dua masalah ekstrem sekaligus: melayani ribuan *git clone/push* repositori multi-gigabyte yang saling berbagi riwayat (*fork*), serta mengeksekusi **kode tidak tepercaya (*untrusted code*)** dari jutaan *pull request* secara aman dan cepat.

---

## 1. Penyimpanan Git & Masalah Fork Massal

- **Content-Addressable Storage:** Setiap `blob` (file), `tree` (folder), dan `commit` disimpan berdasarkan hash SHA-1/SHA-256 isinya.
- **Deduplikasi Fork (Alternates / Object Pool):** Jika sebuah repo 2 GB di-*fork* 10.000 kali, menyalin 2 GB × 10.000 = 20 TB adalah pemborosan. Solusinya adalah **Shared Object Pool**: seluruh *fork* menunjuk ke satu repositori induk (*read-only alternate*) dan hanya menyimpan objek *delta* baru milik *fork* tersebut.
- **Packfiles & Bitmap Index:** Saat `git clone`, server tidak membaca jutaan file kecil satu per satu, melainkan mengirim **packfile** terkompresi dengan *reachability bitmaps* untuk menghitung *diff* graf commit dalam hitungan milidetik.

---

## 2. Isolasi CI/CD Runner (Untrusted Code Execution)

Menjalankan `npm test` atau skrip bash dari PR pihak luar di *shared Docker container* biasa sangat berisiko (*container escape*, *kernel exploit*, *crypto mining*, atau mencuri *secrets* host).

```mermaid
flowchart LR
    Push["Git Push / PR Event"] --> Queue["Job Scheduler Queue"]
    Queue --> Host["Bare-Metal Host Pool"]
    Host --> VM1["Firecracker MicroVM 1<br/>(Kernel Sendiri, Boot ~125ms)"]
    Host --> VM2["Firecracker MicroVM 2<br/>(Ephemeral, Destroy After Job)"]
    VM1 --> Cache["Read-Only Layer Cache / Artifact Store"]
```

- **Ephemeral MicroVMs (Firecracker / Kata Containers):** Setiap *job* mendapat kernel Linux terisolasi dengan waktu *boot* ~125 ms. Setelah *job* selesai, seluruh VM langsung dihancurkan (*zero persistent state*).
- **Network & Secret Isolation:** Token GitHub/OIDC memiliki *short-lived scope* per job dan dicabut otomatis begitu job selesai; *secrets* tidak pernah disuntikkan ke PR dari *fork* eksternal tanpa persetujuan maintainer.
- **Caching Deterministik:** *Build cache* (`node_modules`, Cargo, Bazel) di-key berdasarkan hash *lockfile* dan dipisah per *branch/base-branch* agar PR tidak tepercaya tidak bisa meracuni cache branch `main` (*cache poisoning*).
