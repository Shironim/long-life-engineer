---
type: Glossary Domain
title: 16. Formal Methods, Compilers & PLT (Radar Teori)
description: Catatan ringkas konsep teori ilmu komputer tingkat lanjut—concurrency theory, formal verification, automata, compilers, programming language theory (PLT), dan abstract interpretation.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 16. Formal Methods, Compilers & PLT (Radar Teori)

Catatan ringkas konsep teori ilmu komputer tingkat lanjut—*concurrency theory*, *formal verification*, *automata*, *compilers*, *programming language theory (PLT)*, dan *abstract interpretation*.

> **Batas Domain:** Setiap istilah di bawah ini adalah bidang riset tersendiri. Sebagai software engineer, cukup kenali **intuisinya** sebagai radar kesadaran atas batas matematis sistem dan fondasi di balik alat verifikasi/kompiler modern. Untuk konsep praktis sehari-hari, lihat [06. Distributed Systems & System Design](06-distributed-systems-dan-system-design.md), [09. OS, Concurrency & Runtime Systems](09-os-concurrency-dan-runtime-systems.md), dan [02. Static Analysis, Hygiene & Compiler Checks](02-static-analysis-dan-code-quality.md).

---

## Concurrency Theory

- **FLP Impossibility:** Teorema fundamental bahwa dalam jaringan asinkron (pesan bisa tertunda tanpa batas waktu), tidak ada algoritma konsensus deterministik yang bisa 100% menjamin sepakat jika satu node saja bisa mati.
- **Quorum Intersection:** Prinsip bahwa himpunan node pembaca dan penulis harus selalu beririsan minimal satu node agar data terbaru tidak pernah terlewat.
- **Hazard Pointers:** Teknik manajemen memori *lock-free* agar satu thread tidak menghapus memori yang sedang dibaca thread lain.
- **Dynamic Partial-Order Reduction (DPOR):** Teknik menguji sistem konkuren dengan memangkas kombinasi urutan eksekusi yang hasilnya ekuivalen agar ruang pencarian bug tidak meledak.

---

## Formal Methods & Automata

- **Proof-Carrying Code, Rely-Guarantee, Coinductive Reasoning, Logical Relations, & CEGAR (*Counterexample-Guided Abstraction Refinement*):** Teknik membuktikan secara matematis bahwa program bebas bug tertentu atau memodelkan sistem yang berjalan terus-menerus tanpa henti.
- **Bounded Model Checkers, SMT Solvers, & LLM-Assisted Proofs (`TLA+`, `Alloy`, `Z3`, `Kani`, `Verus`, `Lean 4`):** Alat pembuktian formal untuk memverifikasi invariant konkurensi, protokol terdistribusi, atau keamanan memori untuk seluruh kemungkinan input (dalam batas ruang state tertentu). Dalam alur kerja AI modern, LLM dapat membantu menulis draft invariant atau sketsa bukti, sementara *solver/verifier* matematis tetap menjadi hakim deterministik yang tidak dapat diakali halusinasi model.
- **Automata (Büchi Automata, Parity Games, Modal Mu-Calculus, Myhill-Nerode, Stuttering Simulation):** Alat matematis untuk memverifikasi perilaku protokol, sistem reaktif, dan mesin status (*model checking*).

---

## Compilers, Language Theory (PLT), & Abstract Interpretation

- **Compilers (Sea-of-Nodes IR, Equality Saturation, Translation Validation, PRE, Defunctionalization):** Teknik di balik kompiler modern untuk mengoptimalkan kode tanpa mengubah maknanya dan memverifikasi hasil kompilasi.
- **PLT (Algebraic Effects, Full Abstraction, Normalization by Evaluation, Reynolds Abstraction Theorem, Game Semantics):** Fondasi desain bahasa pemrograman modern (misal *Algebraic Effects* yang menginspirasi React Hooks dan penanganan efek terstruktur).
- **Abstract Interpretation (Galois Connections, Widening Operators, Octagon Domains, Size-Change Termination):** Fondasi teoretis di balik *static analyzer* yang dapat membuktikan program bebas *null-pointer* atau *infinite loop* tanpa menjalankannya.
