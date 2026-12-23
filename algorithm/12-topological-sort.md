---
type: Learning Lesson
title: 12 — Topological Sort
description: Topological Sort mengurutkan node-node dalam DAG (Directed Acyclic Graph) menjadi urutan linear sedemikian rupa sehingga untuk setiap edge berarah A -> B (A harus selesai sebelum B), node A selalu muncul sebelum B.
tags:
  - algorithm
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 12 — Topological Sort

**Topological Sort** mengurutkan node-node dalam **DAG (*Directed Acyclic Graph*)** menjadi urutan linear sedemikian rupa sehingga untuk setiap edge berarah `A -> B` (*A harus selesai sebelum B*), node `A` selalu muncul sebelum `B`.

---

## 1. Teori & Cara Kerja

Topological Sort **hanya valid pada graph berarah tanpa siklus (DAG)**. Jika ada siklus (`A -> B -> A`), tidak ada urutan yang bisa memenuhi semua prasyarat sekaligus.

Dua algoritma standar dengan kompleksitas **`O(V + E)`**:
1. **Kahn's Algorithm (Berbasis BFS / In-Degree):**
   - Hitung `inDegree` (jumlah prasyarat yang masuk) untuk setiap node.
   - Masukkan semua node dengan `inDegree == 0` (tidak punya prasyarat tersisa) ke dalam **Queue**.
   - Ambil node dari Queue, tambahkan ke hasil urutan, lalu kurangi `inDegree` semua node tetangganya sebanyak `1`. Jika tetangga mencapai `inDegree == 0`, masukkan ke Queue.
   - Jika jumlah node di hasil `< total node`, artinya **ada siklus**!
2. **DFS Post-Order:** Jalankan DFS dan tambahkan node ke daftar setelah semua cabangnya selesai dikunjungi, lalu balik (*reverse*) daftarnya.

**Keunggulan Kahn's Algorithm di SWE:** Selain mendeteksi siklus secara alami, Kahn's Algorithm langsung menunjukkan **node mana saja yang bisa dieksekusi secara paralel** pada setiap gelombang (*wave*)!

---

## 2. Contoh Sederhana (*Kahn's Algorithm*)

**Masalah:** Tentukan urutan menjalankan migrasi/modul jika `api` butuh `auth` dan `db`, sedangkan `auth` butuh `db`.

### Pseudocode

```text
function topologicalSort(nodes, edges): // edge: [prereq, target]
    adj = Map()
    inDegree = Map(node -> 0)

    for each (u, v) in edges:
        adj[u].append(v)
        inDegree[v] = inDegree[v] + 1

    queue = Queue([n for n in nodes if inDegree[n] == 0])
    order = []

    while not queue.isEmpty():
        curr = queue.dequeue()
        append curr to order
        for each nextNode in adj[curr]:
            inDegree[nextNode] = inDegree[nextNode] - 1
            if inDegree[nextNode] == 0:
                queue.enqueue(nextNode)

    if length(order) != length(nodes):
        throw Error("Circular dependency terdeteksi")
    return order
```

### Implementasi Kode Nyata (Python)

```python
from collections import deque


def topological_sort(nodes: list[str], edges: list[tuple[str, str]]) -> list[str]:
    adj: dict[str, list[str]] = {n: [] for n in nodes}
    in_degree: dict[str, int] = {n: 0 for n in nodes}

    for prereq, dependent in edges:
        adj[prereq].append(dependent)
        in_degree[dependent] += 1

    queue = deque([n for n in nodes if in_degree[n] == 0])
    order: list[str] = []

    while queue:
        curr = queue.popleft()
        order.append(curr)
        for nxt in adj[curr]:
            in_degree[nxt] -= 1
            if in_degree[nxt] == 0:
                queue.append(nxt)

    if len(order) != len(nodes):
        raise ValueError("Circular dependency detected")
    return order


print(topological_sort(["db", "auth", "api"], [("db", "auth"), ("db", "api"), ("auth", "api")]))
# ['db', 'auth', 'api']
```

---

## 3. Contoh Lebih Kompleks: Eksekusi Paralel Per Gelombang (*Wave Scheduling*)

**Masalah:** Dalam *CI/CD pipeline* atau *workflow engine*, tugas yang tidak saling bergantung sebaiknya dijalankan **bersamaan (paralel)** agar total waktu selesai minimal. Dengan memproses Queue per level (seperti BFS level-order), kita mendapatkan kelompok tugas per gelombang eksekusi.

### Implementasi Kode Nyata (TypeScript)

```ts
function scheduleParallelWaves(
  tasks: string[],
  deps: Array<[string, string]>, // [harusSelesaiDulu, menunggu]
): string[][] {
  const adj = new Map<string, string[]>(tasks.map(t => [t, []]))
  const inDegree = new Map<string, number>(tasks.map(t => [t, 0]))

  for (const [prereq, dep] of deps) {
    adj.get(prereq)!.push(dep)
    inDegree.set(dep, (inDegree.get(dep) ?? 0) + 1)
  }

  let currentWave = tasks.filter(t => inDegree.get(t) === 0)
  const waves: string[][] = []
  let completed = 0

  while (currentWave.length > 0) {
    waves.push(currentWave)
    const nextWave: string[] = []

    for (const task of currentWave) {
      completed++
      for (const dependent of adj.get(task) ?? []) {
        const rem = inDegree.get(dependent)! - 1
        inDegree.set(dependent, rem)
        if (rem === 0) nextWave.push(dependent)
      }
    }
    currentWave = nextWave
  }

  if (completed !== tasks.length) {
    throw new Error('Cycle terdeteksi dalam workflow DAG')
  }
  return waves
}
```

---

## 4. Studi Kasus Nyata: *Infrastructure-as-Code (Terraform)* & *Data Pipeline (Airflow/dbt)*

Ketika Terraform membuat infrastruktur cloud (`VPC -> Subnet -> RDS Database -> App Container`):
1. Terraform membangun **DAG** dari referensi antar-resource.
2. Dengan **Topological Sort**, Terraform tahu bahwa `VPC` harus dibuat pada gelombang 1, `Subnet` dan `Security Group` bisa dibuat **paralel** pada gelombang 2, lalu `RDS` dan `App` pada gelombang berikutnya.
3. Saat `terraform destroy` dijalankan, urutannya tinggal dibalik (hapus `App` dulu sebelum `RDS` dan `VPC`) agar tidak ada error dependensi resource yang masih terpakai.

---

## 5. Cek Pemahaman

1. Mengapa Topological Sort bisa menghasilkan **lebih dari satu** urutan yang sama-sama valid pada sebuah DAG?
2. Bagaimana Kahn's Algorithm mendeteksi adanya *circular dependency* tanpa memerlukan DFS terpisah?
3. Apa keuntungan memproses Kahn's Algorithm per gelombang (*wave*) dibanding satu per satu pada sistem CI/CD?
