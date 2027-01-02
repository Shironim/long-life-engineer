---
type: Learning Track
title: Compiler, Interpreter & Language Runtime
description: Memahami cara kerja bahasa pemrograman di balik layar—Lexer, Parser & AST, Bytecode VM vs JIT compilation, Garbage Collection (Mark-Sweep, Generational, Tri-Color), serta Type Systems & Type Inference.
tags:
  - compiler-runtime
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:20:00+07:00
---

# Compiler, Interpreter & Language Runtime

Memahami cara kerja *compiler* dan *runtime* membuat Anda mengerti mengapa alokasi objek kecil memicu *GC pause*, mengapa kode *monomorphic* di V8 jauh lebih cepat daripada *polymorphic*, serta bagaimana membuat *DSL*, *linter*, dan *codemod* sendiri.

| Urutan | Topik | Fokus Utama |
| :--- | :--- | :--- |
| 01 | [Lexer, Parser & Abstract Syntax Tree (AST)](01-lexer-parser-dan-ast.md) | *Tokenization*, *Recursive Descent / Pratt Parsing*, AST traversal |
| 02 | [Bytecode VM, JIT & Garbage Collection](02-bytecode-vm-jit-dan-garbage-collection.md) | *Stack/Register VM*, *Inline Caching*, *Mark-Sweep*, *Generational & Tri-Color GC* |
| 03 | [Type Systems, Type Inference & Generics](03-type-systems-inference-dan-generics.md) | *Structural vs Nominal*, *Hindley-Milner*, *Monomorphization vs Type Erasure* |
