---
type: Learning Lesson
title: "08 — Studi Kasus: Figma (Real-Time Multiplayer, CRDT & WebGL/Wasm)"
description: "Bagaimana Figma memungkinkan puluhan desainer mengedit kanvas vektor yang sama di browser pada 60 FPS tanpa konflik? Bedah OT vs CRDT, property-level LWW + fractional indexing, WebSocket authoritative server, dan arsitektur WebGL/Wasm."
tags:
  - study-case
  - crdt
  - multiplayer
  - webassembly
  - webgl
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 08 — Studi Kasus: Figma (Real-Time Multiplayer, CRDT & WebGL/Wasm)

Sebelum Figma, desain grafis hidup di aplikasi desktop lokal (Sketch/Illustrator) dengan mimpi buruk file `Final_v2_REVISI_FIX.fig`. Membawa editor vektor kompleks ke **browser** sekaligus **real-time multiplayer** menuntut pemecahan dua masalah tersulit dalam rekayasa perangkat lunak: **sinkronisasi state terdistribusi tanpa konflik** dan **rendering grafis 60 FPS untuk ratusan ribu objek di dalam tab browser**.

---

## 1. Fitur Inti & Persoalan Skala Besar

| Fitur | Persoalan Teknis pada Skala Besar |
| :--- | :--- |
| **Editing Bersamaan Tanpa Konflik** | Dua user memindahkan kotak yang sama, mengubah warna, dan memindahkannya ke folder (*parent*) berbeda secara bersamaan—termasuk saat salah satu sempat *offline*. |
| **Urutan Layer (*Z-Order*) Terdistribusi** | Jika user A menyisipkan layer di antara indeks 2 dan 3 sementara user B juga menyisipkan di posisi yang sama, array indeks integer biasa (`0, 1, 2`) langsung bentrok. |
| **Undo / Redo di Lingkungan Multiplayer** | Saat user A menekan `Ctrl+Z`, sistem hanya boleh membatalkan perubahan milik user A—bukan menimpa pekerjaan terbaru milik user B! |
| **Rendering 100.000+ Node Vektor di 60 FPS** | DOM HTML/SVG langsung melambat drastis saat jumlah node melewati beberapa ribu elemen, terutama saat *pan* dan *zoom*. |

---

## 2. Bedah 5 Pilar: Mengapa Pilihan Ini Dipakai?

### A. System Design: Authoritative Document Server + Client Wasm Engine
```mermaid
flowchart LR
    subgraph ClientA["Browser Client A (60 FPS)"]
        UI_A["React UI (Panel & Toolbar)"]
        WasmA["C++ -> WebAssembly Engine<br/>(Scene Graph + Spatial Index)"]
        GL_A["WebGL Custom Renderer"]
        UI_A <--> WasmA <--> GL_A
    end

    subgraph ClientB["Browser Client B (60 FPS)"]
        WasmB["C++ -> WebAssembly Engine"]
    end

    subgraph Server["Multiplayer Server (Rust, 1 Process/Shard per Active Doc)"]
        WS["WebSocket Gateway<br/>(Binary Protocol + Coalescing)"]
        Auth["Authoritative State Merger<br/>(Property-Level LWW + Cycle Guard)"]
        WS <--> Auth
    end

    WasmA <-->|Optimistic Local Edit + Delta Sync| WS
    WasmB <-->|Delta Broadcast + Cursor Ephemeral| WS
    Auth -->|Append Journal tiap beberapa detik| Journal[("PostgreSQL / Journal")]
    Auth -->|Periodic Snapshot| S3[("S3 Checkpoints")]
```
- **Authoritative Server per Dokumen (Rust):** Figma sengaja **tidak** memakai arsitektur *peer-to-peer* murni. Satu dokumen aktif dilayani oleh satu *multiplayer server* (di-sharding berdasarkan `document_id`) yang menjadi **sumber urutan kebenaran (*central authority*)** untuk timestamp/sequence dan persistensi. Ini menyederhanakan banyak *edge case* CRDT murni (seperti *garbage collection* tombstone dan pencegahan *cycle* pada pohon layer!).
- **Optimistic Local Updates:** Setiap geseran mouse langsung diterapkan di memori lokal browser (`0 ms` lag) dan dirender di WebGL, lalu dikirim sebagai *delta* biner ringkas lewat WebSocket. Jika terjadi konflik, client merekonsiliasi state begitu pesan balasan server tiba.
- **Checkpointing + Journal:** Server tidak menulis ke database di setiap 16ms tarikan mouse. Perubahan di-coalesce di RAM, ditulis berkala ke *journal*, dan secara periodik dikompaksi menjadi *snapshot* utuh di S3.

### B. Data Structure
- **Scene Graph sebagai Map Datar (`Map<NodeID, Map<Property, Value>>`):** Alih-alih menyimpan pohon JSON bersarang (*nested*), setiap objek punya `NodeID` unik (`(clientID, localSeq)`) dan atribut `parentID` + `position` (string *fractional index*). Ini membuat perubahan satu properti (`fillColor`) menjadi operasi atomic `O(1)` tanpa mengunci seluruh node!
- **Fractional Indexing:** Urutan anak di dalam sebuah Frame tidak memakai integer `0, 1, 2`, melainkan **string leksikografis** (mis. `"a0"`, `"a1"`, `"a2"`). Untuk menyisipkan objek di antara `"a0"` dan `"a1"`, cukup buat string di tengahnya seperti `"a0V"`—tanpa perlu mengubah indeks ratusan layer lainnya!
- **Spatial Index (BVH / R-Tree) di C++ Wasm:** Saat user menggeser *viewport* atau mengklik kanvas, mesin hanya merender dan mengecek *hit-test* pada objek yang beririsan dengan kotak layar saat ini (*frustum culling*).

### C. Algorithm
- **Property-Level Last-Write-Wins (LWW) CRDT-Inspired:** Jika user A mengubah `x` pada kotak #1 dan user B mengubah `fillColor` pada kotak #1 bersamaan, **keduanya menang** karena resolusi konflik dilakukan di level **properti**, bukan level objek utuh!
- **Cycle Detection saat Reparenting:** Jika user A memindahkan `Frame X` ke dalam `Frame Y`, sementara user B secara bersamaan memindahkan `Frame Y` ke dalam `Frame X`, akan terbentuk *infinite loop* (`X -> Y -> X`). Server mendeteksi siklus ini saat memproses operasi dan menolak salah satu *reparenting* secara deterministik.
- **Multiplayer Undo Stack:** `Undo` bukan berarti memutar balik seluruh dokumen ke *snapshot* lama; melainkan menyimpan **operasi invers** khusus properti yang diubah oleh user tersebut (mis. `color: red -> blue`), lalu mengirimnya sebagai operasi maju (*forward edit*) baru ke server.

### D. Math
- **Lexicographical Midpoint (Fractional Indexing):** Menyisipkan kunci antara $a$ dan $b$ pada basis alfabet $B$ (mis. Base-62 `0-9A-Za-z`) secara konseptual mirip mencari titik tengah $\frac{a+b}{2}$ dengan presisi arbitrer (panjang string bertambah 1 karakter hanya ketika tidak ada karakter tersisa di antara keduanya).
- **Affine Transformation Matrix ($3 \times 3$):** Seluruh posisi, rotasi, dan skala (*nested frames*) dihitung dengan perkalian matriks transformasi berantai lalu dikirim langsung ke *vertex shader* GPU (WebGL).

### E. Design Pattern
- **Command Pattern (dengan Inverse Delta):** Setiap aksi user menghasilkan pasangan `(forwardOp, inverseOp)` untuk mendukung *optimistic UI*, *rebase* saat pesan server tiba, dan *multiplayer undo/redo*.
- **Coalescing / Debounced Batching:** Saat user menyeret kotak sejauh 500 piksel dalam 1 detik (60 frame), daripada mengirim 60 pesan terpisah yang menumpuk di jaringan, sistem menggabungkan (*coalesce*) update properti `x, y` yang sama di *outbound queue* menjadi nilai terbaru.

---

## 3. Perbandingan Trade-Off Kunci

| Dimensi | Operational Transformation (OT — Google Docs) | Pure Peer-to-Peer CRDT (Yjs / Automerge) | Figma (CRDT-Inspired LWW + Authoritative Server) |
| :--- | :--- | :--- | :--- |
| **Kompleksitas Algoritma** | Sangat tinggi (fungsi transformasi antar-operasi rentan bug untuk struktur pohon) | Tinggi (*tombstones* menumpuk, *tree cycle* rumit tanpa koordinator) | **Pragmatis & Terkendali:** LWW per properti + server mencegah siklus & memangkas *tombstone* |
| **Dukungan Offline Penuh** | Sulit (butuh server sentral untuk transformasi urutan) | **Terbaik** (*local-first*, merge matematis pasti konvergen) | Baik untuk *short disconnect* (antri delta lokal lalu sinkronisasi saat online) |
| **Cocok Untuk** | Teks linear kolaboratif | Aplikasi *local-first* & kolaborasi teks/dokumen | Editor grafis/pohon kompleks (*canvas*, *whiteboard*, CAD) |

| Teknologi Rendering Browser | Batas Nyaman Objek | Kontrol Font/Shader/GPU | Trade-Off |
| :--- | :--- | :--- | :--- |
| **DOM / SVG** | ~1.000–3.000 node | Terbatas oleh browser engine | Mudah dibuat & aksesibel bawaan, tetapi *reflow/paint* macet di skala besar |
| **Canvas 2D** | ~5.000–15.000 objek | Sedang (CPU-heavy untuk efek kompleks) | Lebih cepat dari DOM, namun sulit mencapai 60 FPS saat zoom/blur masif |
| **WebGL + WebAssembly (C++/Rust)** | **100.000+ objek @ 60 FPS** | **Penuh** (GPU shader, *tile caching*, memori deterministik) | Biaya rekayasa tinggi: harus membangun *text layout*, *hit-testing*, dan jembatan aksesibilitas sendiri |

---

## 4. Contoh Alur Kritis: Property-Level LWW Merge & Fractional Index

```ts
type PropValue = string | number | boolean
interface PropertyCell {
  value: PropValue
  serverSeq: number // Urutan otoritatif dari multiplayer server
}

type NodeRecord = Record<string, PropertyCell> // propertyName -> cell
type DocumentState = Map<string, NodeRecord>   // nodeId -> NodeRecord

// Merge properti secara deterministik (konvergen meski urutan kedatangan berbeda)
export function applyPropertyUpdate(
  doc: DocumentState,
  nodeId: string,
  prop: string,
  value: PropValue,
  serverSeq: number
): boolean {
  const node = doc.get(nodeId) ?? {}
  const current = node[prop]

  // Hanya terima jika sequence lebih baru (Property-Level LWW)
  if (!current || serverSeq > current.serverSeq) {
    node[prop] = { value, serverSeq }
    doc.set(nodeId, node)
    return true
  }
  return false
}

// Fractional indexing sederhana (ilustrasi midpoint karakter ASCII 'a'..'z')
export function generateKeyBetween(a: string | null, b: string | null): string {
  const left = a ?? 'a'
  const right = b ?? 'z'
  const midCode = Math.floor((left.charCodeAt(0) + right.charCodeAt(0)) / 2)
  if (midCode > left.charCodeAt(0)) {
    return String.fromCharCode(midCode)
  }
  // Jika sudah rapat (mis. 'a' dan 'b'), perpanjang 1 karakter di tengah
  return left + 'm'
}
```

---

## 5. Deep-Dive Masalah Tersembunyi di Produksi

1. **Key-Length Explosion pada Fractional Indexing:** Jika user (atau script otomatis) terus menyisipkan layer di posisi paling awal secara berulang 10.000 kali, panjang string kunci bisa membengkak menjadi ribuan byte. **Mitigasi:** Gunakan *jitter* kecil saat menyisipkan di ujung dan lakukan *rebalancing* periodik pada daftar anak jika panjang kunci melewati ambang tertentu.
2. **State Divergence Akibat Reconnect Storm:** Saat server multiplayer di-restart atau ratusan user terputus lalu *reconnect* serentak ke dokumen besar (50 MB), mengirim seluruh *snapshot* berulang kali bisa membanjiri bandwidth. **Mitigasi:** Gunakan *exponential backoff + jitter* saat reconnect, kirim `lastSeenSeq` agar server cukup mengirim delta yang terlewat, dan hanya kirim *full snapshot* jika delta terlalu jauh tertinggal.
3. **WebGL Context Loss & Batas Memori Wasm (2–4 GB di Browser):** Tab browser dapat mencabut *GPU context* kapan saja (`webglcontextlost`) atau mengalami OOM saat membuka file desain berisi ratusan gambar resolusi tinggi. **Mitigasi:** Gunakan *tile-based rendering* + *texture atlas LRU cache* di GPU, kompresi tekstur, serta *handler* pemulihan `webglcontextrestored` otomatis.

---

## 6. Checklist & Pelajaran Arsitektural

- [ ] **Pilih Granularitas Resolusi Konflik Sekecil Mungkin:** Menggabungkan state di level *properti* (bukan seluruh dokumen/objek) menghilangkan 95% konflik yang mengganggu user.
- [ ] **Pragmatisme Mengalahkan Purisme Teori:** Menggabungkan ide CRDT dengan *Authoritative Server* memberi keuntungan konvergensi tanpa membayar seluruh kompleksitas *peer-to-peer* murni.
- [ ] **Pisahkan Data Ephemeral vs Persisten:** Posisi kursor multiplayer dikirim *fire-and-forget* di RAM tanpa pernah menyentuh database; mutasi dokumen di-coalesce dan ditulis ke *journal + snapshot*.
- [ ] **Gunakan Wasm + WebGL Hanya Jika DOM Terbukti Menjadi Bottleneck:** Untuk 99% aplikasi web, DOM/HTML jauh lebih unggul soal aksesibilitas dan kecepatan pengembangan—namun untuk *canvas* berskala ratusan ribu objek, memindahkan *hot path* ke Wasm + GPU adalah pengubah permainan.
