---
type: Learning Lesson
title: "01 — Lexer, Parser & Abstract Syntax Tree (AST)"
description: Memahami tahapan front-end compiler dari teks mentah menjadi token stream dan AST menggunakan Recursive Descent serta Pratt Parsing, beserta aplikasinya untuk membuat linter dan evaluator ekspresi.
tags:
  - compiler-runtime
  - ast
  - parser
status: active
generated:
  by: process:expansion-v2
  at: 2027-01-02T10:20:00+07:00
---

# 01 — Lexer, Parser & Abstract Syntax Tree (AST)

Baik `tsc`, `eslint`, `prettier`, maupun *SQL query planner* semuanya dimulai dari langkah yang sama: mengubah teks datar menjadi struktur pohon **AST (Abstract Syntax Tree)**.

---

## 1. Alur Front-End Compiler

```mermaid
flowchart LR
    Src["Source Code (String)"] --> Lex["Lexer / Scanner"]
    Lex --> Tok["Token Stream"]
    Tok --> Parse["Parser (Recursive Descent / Pratt)"]
    Parse --> AST["Abstract Syntax Tree (AST)"]
    AST --> Sem["Semantic Analysis / Type Check / Linter"]
```

- **Lexer (Tokenizer):** Mengubah karakter berurutan menjadi token bermakna (`IDENT`, `NUMBER`, `PLUS`, `LPAREN`), membuang *whitespace*/komentar yang tidak relevan.
- **Parser:** Mengubah *token stream* linear menjadi pohon **AST** sesuai aturan tata bahasa (*grammar*) dan prioritas operator (*operator precedence*).
  - **Recursive Descent:** Setiap aturan tata bahasa menjadi 1 fungsi rekursif. Mudah ditulis manual dan memberi pesan error sintaks yang jelas.
  - **Pratt Parsing (Top-Down Operator Precedence):** Cara paling elegan mem-parse ekspresi matematika/logika (`1 + 2 * 3`) tanpa ratusan lapisan fungsi rekursif.

---

## 2. Contoh Mini Lexer & Recursive Descent Evaluator (TypeScript)

```ts
type Token = { type: "NUM"; value: number } | { type: "OP"; value: "+" | "-" | "*" | "/" };

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < input.length) {
    if (/\s/.test(input[i])) { i++; continue; }
    if (/\d/.test(input[i])) {
      let num = "";
      while (i < input.length && /[\d.]/.test(input[i])) num += input[i++];
      tokens.push({ type: "NUM", value: Number(num) });
      continue;
    }
    if ("+-*/".includes(input[i])) {
      tokens.push({ type: "OP", value: input[i++] as "+" | "-" | "*" | "/" });
      continue;
    }
    throw new Error(`Unexpected char: ${input[i]}`);
  }
  return tokens;
}

// Precedence: term (*, /) lebih tinggi dari expr (+, -)
function evaluate(input: string): number {
  const tokens = tokenize(input);
  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseTerm(): number {
    let left = (consume() as { type: "NUM"; value: number }).value;
    while (peek()?.type === "OP" && (peek()!.value === "*" || peek()!.value === "/")) {
      const op = consume().value;
      const right = (consume() as { type: "NUM"; value: number }).value;
      left = op === "*" ? left * right : left / right;
    }
    return left;
  }

  function parseExpr(): number {
    let left = parseTerm();
    while (peek()?.type === "OP" && (peek()!.value === "+" || peek()!.value === "-")) {
      const op = consume().value;
      const right = parseTerm();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  return parseExpr();
}
```
