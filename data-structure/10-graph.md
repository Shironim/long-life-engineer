---
type: Learning Lesson
title: 10 — Graph
description: Graph memodelkan relasi bebas antar objek. Terdiri dari Vertices (Nodes) sebagai objeknya dan Edges sebagai hubungan antar objek. Berbeda dengan Tree, Graph tidak harus punya root, bisa punya siklus (cycle), dan setiap n
tags:
  - data-structure
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 10 — Graph

Graph memodelkan **relasi bebas antar objek**. Terdiri dari **Vertices (Nodes)** sebagai objeknya dan **Edges** sebagai hubungan antar objek. Berbeda dengan Tree, Graph tidak harus punya root, bisa punya siklus (*cycle*), dan setiap node bisa terhubung ke node mana saja.

---

## 1. Teori & Cara Kerja

Ada dua cara utama merepresentasikan Graph di memori:
1. **Adjacency List (`Map<Node, Node[]>`):** Setiap node menyimpan daftar tetangganya. Hemat memori untuk *sparse graph* (kebanyakan kasus dunia nyata seperti jaringan sosial, rute jalan, atau dependensi paket), ukurannya `O(V + E)`.
2. **Adjacency Matrix (`bool[V][V]`):** Tabel 2D ukuran `V × V`. Cek apakah node `A` terhubung ke `B` butuh `O(1)`, tetapi memakan memori `O(V²)`—boros jika ada 100.000 node dan tiap node rata-rata hanya punya 5 koneksi.

Graph juga dibedakan berdasarkan:
- **Directed vs Undirected:** Punya arah (`A -> B`, misal dependensi modul atau *follow* Instagram) atau dua arah (`A <-> B`, misal pertemanan).
- **Weighted vs Unweighted:** Edge punya bobot (jarak, latensi jaringan, biaya ongkir) atau tidak.
- **DAG (*Directed Acyclic Graph*):** Graph berarah tanpa siklus—fondasi dari *build pipeline*, Git commit history, dan Airflow/workflow DAG.

| Operasi (pada `V` node, `E` edge) | Adjacency List | Adjacency Matrix |
| :--- | :--- | :--- |
| Penggunaan memori | `O(V + E)` | `O(V²)` |
| Cek apakah `u` terhubung ke `v` | `O(degree(u))` | `O(1)` |
| Iterasi semua tetangga `u` | `O(degree(u))` | `O(V)` |

**Kapan dipakai:**
- Memodelkan jaringan ketergantungan (*dependency graph*), rute peta/jaringan, *social graph*, atau alur state yang kompleks.

**Kapan dihindari:**
- Relasinya murni hierarki satu-ke-banyak tanpa siklus dan tanpa pertemuan antar cabang (cukup pakai [Tree](08-tree-bst.md)).

---

## 2. Contoh Sederhana

**Masalah:** Bangun *Adjacency List* untuk graph berarah dependensi service, lalu cek service mana yang langsung bergantung padanya.

### Pseudocode

```text
function buildGraph(edges):
    adj = new Map()
    for each (from, to) in edges:
        if not adj.has(from): adj.set(from, [])
        if not adj.has(to): adj.set(to, [])
        adj.get(from).append(to)
    return adj
```

### Implementasi Kode Nyata (TypeScript)

```ts
type AdjacencyList = Map<string, string[]>

function buildServiceGraph(dependencies: Array<[string, string]>): AdjacencyList {
  const graph: AdjacencyList = new Map()

  for (const [service, dependsOn] of dependencies) {
    if (!graph.has(service)) graph.set(service, [])
    if (!graph.has(dependsOn)) graph.set(dependsOn, [])
    graph.get(service)!.push(dependsOn)
  }

  return graph
}

const graph = buildServiceGraph([
  ['api-gateway', 'auth-service'],
  ['api-gateway', 'order-service'],
  ['order-service', 'payment-service'],
])
console.log(graph.get('api-gateway')) // ['auth-service', 'order-service']
```

---

## 3. Contoh Lebih Kompleks: Deteksi *Circular Dependency* (Siklus pada Graph Berarah)

**Masalah:** Sebelum menjalankan *build* monorepo atau mengizinkan modul saling import, pastikan tidak ada ketergantungan melingkar (`A -> B -> C -> A`).

Kita memakai 3 status warna per node saat menelusuri dengan DFS:
- `UNVISITED` (0): belum pernah dikunjungi.
- `VISITING` (1): sedang aktif di *call stack* penelusuran saat ini. Jika kita bertemu node berstatus `VISITING`, berarti ada **siklus**!
- `VISITED` (2): seluruh cabangnya sudah selesai diperiksa dan aman.

### Pseudocode

```text
function hasCycle(graph):
    state = Map() // default UNVISITED

    function dfs(node):
        state[node] = VISITING
        for each neighbor in graph[node]:
            if state[neighbor] == VISITING:
                return true
            if state[neighbor] == UNVISITED and dfs(neighbor):
                return true
        state[node] = VISITED
        return false

    for each node in graph.keys():
        if state[node] == UNVISITED and dfs(node):
            return true
    return false
```

### Implementasi Kode Nyata (Python)

```python
def has_circular_dependency(graph: dict[str, list[str]]) -> bool:
    UNVISITED, VISITING, VISITED = 0, 1, 2
    state: dict[str, int] = {node: UNVISITED for node in graph}

    def dfs(node: str) -> bool:
        state[node] = VISITING
        for dep in graph.get(node, []):
            dep_state = state.get(dep, UNVISITED)
            if dep_state == VISITING:
                return True
            if dep_state == UNVISITED and dfs(dep):
                return True
        state[node] = VISITED
        return False

    return any(state[n] == UNVISITED and dfs(n) for n in graph)


print(has_circular_dependency({"A": ["B"], "B": ["C"], "C": ["A"]}))  # True
print(has_circular_dependency({"A": ["B"], "B": ["C"], "C": []}))     # False
```

---

## 4. Studi Kasus Nyata: Urutan Eksekusi *Build Pipeline / Task Runner* (Topological Sort)

Di tools seperti Turborepo, Nx, Docker Compose (`depends_on`), atau Terraform, paket/layanan harus dibangun sesuai urutan dependensi: jika `web-app` bergantung pada `ui-kit` dan `shared-types`, maka `shared-types` harus selesai dibangun lebih dulu.

**Mengapa Graph (DAG + Kahn's Topological Sort) menjadi tulang punggungnya:**
- Setiap paket adalah **Node**, dan ketergantungan adalah **Directed Edge** (`dep -> dependent`).
- Hitung `inDegree` (jumlah dependensi yang belum selesai) tiap node.
- Node dengan `inDegree == 0` masuk ke antrian eksekusi lebih dulu; setiap kali satu node selesai, `inDegree` paket yang bergantung padanya dikurangi `1`.
- Jika total node yang tereksekusi `< jumlah total node`, artinya ada *circular dependency*.

```ts
function resolveBuildOrder(
  packages: string[],
  edges: Array<[string, string]>, // [dependency, dependent]
): string[] {
  const adj = new Map<string, string[]>()
  const inDegree = new Map<string, number>()

  for (const pkg of packages) {
    adj.set(pkg, [])
    inDegree.set(pkg, 0)
  }

  for (const [dep, dependent] of edges) {
    adj.get(dep)!.push(dependent)
    inDegree.set(dependent, (inDegree.get(dependent) ?? 0) + 1)
  }

  const queue: string[] = []
  for (const [pkg, deg] of inDegree) {
    if (deg === 0) queue.push(pkg)
  }

  const order: string[] = []
  let head = 0
  while (head < queue.length) {
    const curr = queue[head++]
    order.push(curr)
    for (const nextPkg of adj.get(curr) ?? []) {
      const nextDeg = inDegree.get(nextPkg)! - 1
      inDegree.set(nextPkg, nextDeg)
      if (nextDeg === 0) queue.push(nextPkg)
    }
  }

  if (order.length !== packages.length) {
    throw new Error('Circular dependency terdeteksi pada build graph')
  }
  return order
}
```

---

## 5. Cek Pemahaman

1. Mengapa *Adjacency List* hampir selalu dipilih dibanding *Adjacency Matrix* untuk memodelkan jaringan sosial atau microservice?
2. Dalam deteksi siklus graph berarah, mengapa `VISITING` (sedang di call stack) dibedakan dari `VISITED` (sudah selesai)?
3. Apa syarat mutlak sebuah graph agar bisa diurutkan dengan *Topological Sort*?
