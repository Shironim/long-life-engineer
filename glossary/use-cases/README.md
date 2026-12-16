# Use Cases & Playbook Pemanfaatan Istilah

Kumpulan skenario nyata cara menggunakan istilah teknis dari glosarium untuk **mengarahkan coding agent**, **melakukan code/design review**, dan **berdiskusi arsitektur** dengan presisi tinggi.

## Peta Skenario

| Urutan | Bidang | Fokus Skenario |
| :--- | :--- | :--- |
| 01 | [UI & Product Prompting](01-ui-dan-product-prompting.md) | Checkout UI, tabel data keuangan, form & error prevention, audit dark mode & a11y |
| 02 | [Backend & Arsitektur](02-backend-dan-arsitektur.md) | Webhook & pembayaran idempotent, refactor menuju Clean/Modular Monolith, N+1 & Cache Stampede |
| 03 | [AI & RAG Debugging](03-ai-dan-rag-debugging.md) | Mengatasi halusinasi & context rot, mengamankan agent dari Lethal Trifecta, membangun Evals |
| 04 | [Game Feel & Interaksi Real-Time](04-game-feel-dan-interaksi.md) | Kontrol responsif & game feel, menyembunyikan lag di multiplayer netcode |

---

## Template Menambah Use Case Baru

Saat menemukan situasi nyata baru di pekerjaan atau eksperimen, tambahkan ke file bidang yang sesuai dengan format berikut:

```markdown
## Judul Skenario

- **Situasi:** Masalah atau kebutuhan nyata yang sedang dihadapi.
- **Tanpa Istilah (Kabur):** Contoh kalimat umum yang sering menghasilkan output generik.
- **Dengan Istilah Presisi:** Kalimat/prompt terarah yang langsung mengunci standar desain.
- **Istilah Kunci yang Dipakai:** Daftar istilah yang dipakai beserta rujukannya.
```
