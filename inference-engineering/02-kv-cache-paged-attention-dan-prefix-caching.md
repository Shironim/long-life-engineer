---
type: Learning Lesson
title: "02 — KV-Cache, PagedAttention & Prefix Caching"
description: Memahami matematika ukuran KV-cache, evolusi MHA ke GQA dan MLA, cara kerja PagedAttention untuk meniadakan fragmentasi VRAM, RadixAttention/Prefix Caching untuk berbagi prompt, serta teknik kompresi dan offloading KV-cache.
tags:
  - inference-engineering
  - kv-cache
  - paged-attention
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T09:58:00+07:00
---

# 02 — KV-Cache, PagedAttention & Prefix Caching

Di produksi, batas kapasitas server inferensi hampir tidak pernah ditentukan oleh ukuran file model semata—melainkan oleh **pertumbuhan dinamis KV-Cache** di VRAM. Ketika melayani puluhan permintaan dengan *context* panjang secara bersamaan, manajemen KV-Cache yang buruk memicu *Out-Of-Memory (OOM)* padahal 40% VRAM sebenarnya masih kosong akibat fragmentasi.

---

## 1. Matematika Ukuran KV-Cache

Pada arsitektur Transformer, untuk setiap token pada setiap lapisan (*layer*), model menyimpan vektor **Key ($K$)** dan **Value ($V$)**:

$$\text{KV Bytes per Token} = 2 \times L \times H_{kv} \times D_h \times \text{bytes\_per\_elem}$$

Di mana:
- $2$: untuk $K$ dan $V$
- $L$: jumlah *transformer layers*
- $H_{kv}$: jumlah *key-value heads*
- $D_h$: dimensi tiap *head* ($d_{\text{model}} / H_q$)
- $\text{bytes\_per\_elem}$: `2` untuk FP16/BF16, `1` untuk FP8/INT8

### Evolusi Arsitektur untuk Menekan KV-Cache
- **MHA (Multi-Head Attention):** $H_{kv} = H_q$. Pada Llama-2 70B (MHA awal tanpa GQA), 1 token memakan ~2.5 MB; *context* 4K token = 10 GB per permintaan!
- **GQA (Grouped-Query Attention):** Beberapa *Query heads* berbagi satu *KV head* (mis. 64 $Q$ heads berbagi 8 $KV$ heads → rasio 8:1). Ukuran KV-cache langsung menyusut **8x**.
- **MLA (Multi-Head Latent Attention — mis. DeepSeek-V2/V3):** Memproyeksikan $K$ dan $V$ ke *low-rank latent vector* terkompresi sebelum disimpan di cache, memangkas jejak memori hingga 90%+ dibanding MHA.

---

## 2. Masalah Fragmentasi Klasik vs PagedAttention

Sistem *serving* generasi awal mengalokasikan blok VRAM **kontigu (berurutan)** sebesar `max_seq_len` (mis. 8.192 token) untuk setiap *request* begitu masuk, karena sistem tidak tahu berapa panjang output yang akan dihasilkan. Akibatnya muncul tiga pemborosan:
1. **Reserved Waste:** Ruang yang dicadangkan untuk token masa depan tapi belum dipakai.
2. **Internal Fragmentation:** Ruang sisa saat *request* selesai lebih cepat (mis. berhenti di token ke-300 dari reservasi 8.192).
3. **External Fragmentation:** Celah-celah kecil antar alokasi yang tidak cukup besar untuk *request* baru.

### Solusi: PagedAttention (Terinspirasi Virtual Memory OS)
Diperkenalkan oleh **vLLM**, PagedAttention memecah KV-Cache menjadi **KV Blocks (Pages)** berukuran tetap (mis. 16 atau 32 token per blok) yang **tidak harus bersebelahan secara fisik** di VRAM.

```mermaid
flowchart LR
    subgraph Logical["Logical KV Blocks (Per Request)"]
        L0["Block 0 (tok 0-15)"]
        L1["Block 1 (tok 16-31)"]
        L2["Block 2 (tok 32-47)"]
    end

    BT["Block Table<br/>(Logical -> Physical)"]

    subgraph Physical["Physical VRAM Pool (Non-Contiguous)"]
        P7["Phys Block 7"]
        P2["Phys Block 2"]
        P11["Phys Block 11"]
        P4["Free Block 4"]
    end

    L0 --> BT --> P7
    L1 --> BT --> P2
    L2 --> BT --> P11
```

Keuntungan langsung PagedAttention:
- **Fragmentasi mendekati nol (<4%):** Memori dialokasikan per blok kecil sesuai kebutuhan nyata (*on-demand*).
- **Copy-on-Write (CoW) untuk Parallel Sampling / Beam Search:** Jika 1 *prompt* menghasilkan 4 kandidat jawaban (*n=4*), blok KV milik *prompt* dibagi bersama (*shared physical blocks*) dengan *reference count*, dan baru disalin saat token mulai bercabang.

---

## 3. Automatic Prefix Caching (APC) & RadixAttention

Di aplikasi nyata (agen, RAG, *few-shot system prompt*), 70–90% token awal antar *request* sering kali **identik** (*system prompt* + definisi *tools* + dokumen konteks). Tanpa *prefix caching*, server menghitung ulang fase *prefill* yang sama ribuan kali.

- **Block Hashing (vLLM APC):** Setiap *KV block* di-hash berdasarkan isi tokennya **dan** hash blok sebelumnya (*prefix chain*). Jika *request* baru memiliki *prefix* blok yang sama persis, *block table* langsung menunjuk ke blok fisik yang sudah ada di VRAM (atau di-promote dari CPU RAM cache).
- **RadixAttention (SGLang):** Menyimpan *KV blocks* dalam struktur **Radix Tree (Compressed Trie)** berbasis LRU eviction. Ini memungkinkan pencocokan *prefix* parsial dengan *tree traversal* $O(\text{panjang prefix})$ yang sangat efisien untuk *multi-turn chat* dan *tree-of-thoughts*.

> **Jebakan Produksi:** Jika *system prompt* menyisipkan timestamp dinamis atau ID acak di baris pertama, hash blok pertama langsung berubah dan **Prefix Cache Hit Rate turun ke 0%**. Selalu letakkan bagian statis di awal dan bagian dinamis di akhir *prompt*.

---

## 4. KV-Cache Quantization & Tiered Offloading

Ketika *context* mencapai 100K–1M token, bahkan dengan GQA dan PagedAttention, VRAM tetap penuh:
- **FP8 / INT8 KV-Cache:** Menyimpan $K$ dan $V$ dalam FP8 (`e4m3` / `e5m2`) memangkas kebutuhan memori KV sebesar **50%** dan menggandakan kapasitas *concurrency* dengan penurunan akurasi minimal (sering <0.2% pada benchmark *needle-in-a-haystack*).
- **Tiered Offloading (VRAM → Host CPU RAM → NVMe SSD):** Blok KV yang jarang aktif (*idle multi-turn session*) dipindahkan secara asinkron lewat PCIe DMA ke RAM host (mis. 512 GB DDR5) menggunakan *eviction policy* LRU, lalu di-*prefetch* kembali saat pengguna mengirim pesan berikutnya.

---

## 5. Simulasi Block Table & Prefix Sharing (TypeScript)

Contoh berikut mengilustrasikan cara kerja alokasi blok non-kontigu dan *prefix sharing* berbasis *content-addressed block hash*.

```ts
import { createHash } from "node:crypto";

interface PhysicalBlock {
  id: number;
  refCount: number;
  hash: string | null;
}

class PagedKvAllocator {
  private freeBlockIds: number[] = [];
  private blocks = new Map<number, PhysicalBlock>();
  private prefixCache = new Map<string, number>(); // hash -> physicalBlockId

  constructor(totalBlocks: number, private readonly blockSize: number) {
    for (let i = totalBlocks - 1; i >= 0; i--) {
      this.blocks.set(i, { id: i, refCount: 0, hash: null });
      this.freeBlockIds.push(i);
    }
  }

  private hashChunk(prevHash: string, tokens: number[]): string {
    return createHash("sha256")
      .update(prevHash)
      .update(":")
      .update(tokens.join(","))
      .digest("hex")
      .slice(0, 16);
  }

  allocateForPrompt(tokens: number[]): { blockTable: number[]; cacheHits: number } {
    const blockTable: number[] = [];
    let cacheHits = 0;
    let prevHash = "ROOT";

    for (let offset = 0; offset < tokens.length; offset += this.blockSize) {
      const chunk = tokens.slice(offset, offset + this.blockSize);
      const isFullBlock = chunk.length === this.blockSize;
      const chunkHash = isFullBlock ? this.hashChunk(prevHash, chunk) : null;

      if (chunkHash && this.prefixCache.has(chunkHash)) {
        const hitId = this.prefixCache.get(chunkHash)!;
        this.blocks.get(hitId)!.refCount += 1;
        blockTable.push(hitId);
        cacheHits += 1;
        prevHash = chunkHash;
        continue;
      }

      const newId = this.freeBlockIds.pop();
      if (newId === undefined) {
        throw new Error("KV-Cache VRAM Exhausted: perlu preemption atau swap ke CPU RAM");
      }

      const blk = this.blocks.get(newId)!;
      blk.refCount = 1;
      blk.hash = chunkHash;
      if (chunkHash) {
        this.prefixCache.set(chunkHash, newId);
        prevHash = chunkHash;
      }
      blockTable.push(newId);
    }

    return { blockTable, cacheHits };
  }

  release(blockTable: number[]): void {
    for (const id of blockTable) {
      const blk = this.blocks.get(id)!;
      blk.refCount -= 1;
      // Blok yang masih punya hash dipertahankan di prefixCache sampai VRAM penuh (LRU)
      if (blk.refCount === 0 && blk.hash === null) {
        this.freeBlockIds.push(id);
      }
    }
  }
}

const allocator = new PagedKvAllocator(64, 4);
const req1 = allocator.allocateForPrompt([10, 20, 30, 40, 50, 60, 70, 80, 91]);
const req2 = allocator.allocateForPrompt([10, 20, 30, 40, 50, 60, 70, 80, 99]);
console.log({ req1, req2 }); // req2 mendapat cacheHits = 2 (8 token prefix dibagi)
```

---

## 6. Checklist Produksi KV-Cache

- [ ] Hitung kapasitas maksimum *concurrent tokens* dengan formula: $\frac{\text{VRAM}_{\text{tersedia}} - \text{Bobot} - \text{Activations}}{\text{KV Bytes per Token}}$.
- [ ] Aktifkan *Prefix Caching* jika >30% *prompt* berbagi *system prompt* atau dokumen RAG yang sama.
- [ ] Pastikan *static prompt prefix* benar-benar deterministik (tanpa timestamp/UUID di awal).
- [ ] Pantau metrik `gpu_cache_usage_perc` dan `num_preemptions_total` untuk mendeteksi tekanan memori sebelum OOM.
