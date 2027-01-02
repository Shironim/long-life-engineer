---
type: Learning Track
title: Developer Experience (DX) & Monorepo Tooling
description: Meningkatkan kecepatan dan konsistensi tim engineering melalui arsitektur monorepo—Task Graph & Remote Build Caching (Turborepo/Bazel), AST Codemods untuk migrasi massal, dan optimasi kecepatan CI.
tags:
  - dx-monorepo-tooling
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:25:00+07:00
---

# Developer Experience (DX) & Monorepo Tooling

Saat tim berkembang dari 5 menjadi 50+ engineer, hambatan terbesar sering kali bukan algoritma, melainkan **waktu tunggu CI 40 menit**, *flaky local setup*, dan migrasi API internal yang memakan waktu berbulan-bulan.

| Urutan | Topik | Fokus Utama |
| :--- | :--- | :--- |
| 01 | [Monorepo, Task Graph & Remote Build Caching](01-monorepo-build-caching-dan-task-graph.md) | *Affected-only builds*, *content-addressed cache*, Turborepo/Nx/Bazel |
| 02 | [AST Codemods, Custom Linting & CI Speed](02-ast-codemods-linting-dan-ci-speed.md) | *Automated refactoring*, *custom ESLint/Semgrep rules*, *CI sharding* |
