---
type: Learning Track
title: Security Engineering (Threat Modeling, Cryptography & Zero Trust)
description: Security Engineering membahas rekayasa keamanan sistem produksi secara menyeluruh—mulai dari threat modeling, kriptografi terapan, arsitektur identitas modern, pencegahan kerentanan OWASP, manajemen rahasia & Zero Trust, hingga pengamanan software supply chain.
tags:
  - security-engineering
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# Security Engineering (Threat Modeling, Cryptography & Zero Trust)

Security Engineering berfokus pada **merancang, membangun, dan memverifikasi sistem produksi yang tahan terhadap serangan nyata**—bukan sekadar menempelkan *firewall* atau memindai kerentanan di akhir rilis. Materi ini membawa keamanan langsung ke dalam siklus desain arsitektur, penulisan kode, manajemen identitas, serta jalur CI/CD.

> **Prasyarat Arsitektur:** Untuk fondasi desain layanan terdistribusi, *API gateway*, autentikasi dasar, dan arsitektur backend, lihat [System Design](../system-design/README.md).

## Peta Topik

| Urutan | Topik | Fokus Utama | Studi Kasus Nyata |
| :--- | :--- | :--- | :--- |
| 01 | [Threat Modeling, STRIDE & Attack Surface](01-threat-modeling-stride-dan-attack-surface.md) | *STRIDE*, *Data Flow Diagram*, *trust boundary*, prioritas risiko, *defense in depth* | Memetakan batas kepercayaan *API* pembayaran sebelum menulis kode |
| 02 | [Applied Cryptography: Hashing, TLS & KMS](02-applied-cryptography-hashing-tls-kms.md) | *AES-256-GCM*, *RSA vs Ed25519*, *Argon2id*, *HMAC*, *TLS 1.3*, *envelope encryption* & rotasi kunci KMS | Melindungi *PII* dan kredensial tanpa salah pilih primitif kriptografi |
| 03 | [Identity: OAuth 2.1, OIDC, JWT & Passkeys](03-identity-oauth2-oidc-jwt-dan-passkeys.md) | *OAuth 2.1 + PKCE*, *ID Token vs Access Token*, jebakan *JWT*, *BFF pattern*, *WebAuthn/Passkeys* | Mengamankan *SPA* dari pencurian token via *XSS* dan *phishing* |
| 04 | [OWASP Top 10 & Secure Coding](04-owasp-top-10-dan-secure-coding.md) | *SQLi/NoSQLi*, *SSRF + IMDSv2*, *IDOR/BOLA*, *mass assignment*, *deserialization*, *TOCTOU* | Mencegah *cloud metadata theft* dan *race condition* saldo dompet |
| 05 | [Secrets Management & Zero Trust](05-secrets-management-dan-zero-trust.md) | Bahaya *static keys*, *Vault/Secret Manager*, *dynamic credentials*, *OIDC workload identity*, *mTLS* | Menghapus seluruh *static AWS key* dari CI/CD dan *container* produksi |
| 06 | [Supply Chain Security, SBOM & CI Hardening](06-supply-chain-security-sbom-dan-ci-hardening.md) | *Dependency confusion*, *lockfile integrity*, *SBOM (CycloneDX/SPDX)*, *SLSA*, *pinned Actions*, *Cosign* | Mengamankan *pipeline build* dari kompromi *dependency* dan *tag* GitHub Actions |
