---
type: Learning Lesson
title: "06 — SRE: SLI, SLO, Error Budget & Incident Response"
description: "Mengukur keandalan sistem secara objektif dengan matematika SLI/SLO/SLA, kebijakan Error Budget, multi-window burn-rate alerting, struktur Incident Command System (ICS), dan budaya blameless postmortem."
tags:
  - devops-cloud-sre
status: active
generated:
  by: process:swarm-expansion
  at: 2026-12-29T12:45:00+07:00
---

# 06 — SRE: SLI, SLO, Error Budget & Incident Response

Target keandalan **100%** hampir selalu merupakan target yang salah. Selain mustahil dicapai secara fisik (jaringan pengguna, DNS publik, dan perangkat keras pasti pernah gagal), mengejar tambahan "satu angka sembilan" (*99,9% -> 99,99%*) membutuhkan biaya infrastruktur dan memperlambat kecepatan rilis hingga 10× lipat. **Site Reliability Engineering (SRE)** mengubah keandalan dari sekadar "perasaan" menjadi **matematika dan perjanjian objektif** antara tim produk dan tim *engineering*.

---

## 1. Matematika SLI, SLO, SLA, & Error Budget

### A. Membedakan Tiga Konsep Utama
- **SLI (*Service Level Indicator*):** Pengukuran kuantitatif nyata tentang kualitas layanan yang dirasakan pengguna. Format terbaik adalah rasio: `good_events / valid_events`.
  - Contoh Availability SLI: `(Jumlah HTTP 2xx–4xx) / (Total HTTP valid)`
  - Contoh Latency SLI: `(Jumlah request dengan latensi < 300 ms) / (Total request valid)`
- **SLO (*Service Level Objective*):** Target internal untuk SLI dalam jendela waktu tertentu (biasanya *rolling* 28 atau 30 hari). Contoh: *"99,9% permintaan checkout sukses dalam 30 hari terakhir."*
- **SLA (*Service Level Agreement*):** Kontrak hukum/komersial dengan pelanggan yang memuat konsekuensi finansial (*service credit*) jika dilanggar. **SLO internal harus selalu lebih ketat dari SLA** (mis. SLA 99,5%, SLO 99,9%) agar tim punya ruang bertindak sebelum melanggar kontrak.

### B. Error Budget & Error Budget Policy
**Error Budget** adalah kebalikan dari SLO: `100% - SLO`.

| Target SLO (30 Hari) | Error Budget (%) | Downtime Maksimal / 30 Hari | Downtime Maksimal / Tahun |
| :--- | :--- | :--- | :--- |
| **99,0%** (Two nines) | 1,0% | 7 jam 12 menit | 3,65 hari |
| **99,9%** (Three nines) | 0,1% | **43 menit 12 detik** | 8 jam 45 menit |
| **99,95%** | 0,05% | 21 menit 36 detik | 4 jam 22 menit |
| **99,99%** (Four nines) | 0,01% | **4 menit 19 detik** | 52 menit 35 detik |

**Error Budget Policy (Aturan Main):**
- Selama *error budget* masih tersisa (> 0%), tim produk bebas meluncurkan fitur baru dan bereksperimen.
- Jika *error budget* habis (0% tersisa dalam 30 hari terakhir), **feature freeze otomatis berlaku**—prioritas seluruh *sprint* dialihkan ke perbaikan keandalan, *automated testing*, dan pengurangan utang teknis sampai budget pulih. Ini menghilangkan konflik politis antara "kecepatan fitur" vs "stabilitas sistem".

---

## 2. Multi-Window, Multi-Burn-Rate Alerting

Kesalahan klasik monitoring adalah memasang *page alert* pada metrik gejala infrastruktur ("CPU > 80% selama 5 menit") yang membangunkan *on-call* pukul 03.00 pagi padahal tidak ada pengguna yang terdampak (*alert fatigue*).

SRE modern membangunkan manusia hanya saat **Error Budget terbakar terlalu cepat** (*Burn Rate*):
- **Burn Rate = 1**: Error budget 30 hari akan habis tepat dalam 30 hari.
- **Burn Rate = 14,4**: 2% dari seluruh error budget 30 hari habis hanya dalam **1 jam** (insiden kritis -> **Page segera**!).
- Menggunakan **2 jendela (*long window* + *short window*, mis. 1 jam dan 5 menit)** memastikan alert cepat menyala saat insiden mulai, dan cepat mati (*reset*) saat insiden sudah selesai.

```mermaid
flowchart TD
    M["Metrik SLI Real-Time (Prometheus)"] --> BR1{"Burn Rate >= 14.4x\n(1h & 5m window)?"}
    BR1 -->|"Ya (2% budget habis dlm 1 jam)"| PAGE1["PAGE P1 SEGERA (PagerDuty)"]
    BR1 -->|"Tidak"| BR2{"Burn Rate >= 6x\n(6h & 30m window)?"}
    BR2 -->|"Ya (5% budget habis dlm 6 jam)"| PAGE2["PAGE P2 (Respons Cepat)"]
    BR2 -->|"Tidak"| BR3{"Burn Rate >= 1x\n(3d & 6h window)?"}
    BR3 -->|"Ya (Kebocoran lambat)"| TICKET["Buat Tiket Jira / Slack (Jam Kerja)"]
    BR3 -->|"Tidak"| OK["Sehat — Lanjutkan Rilis Fitur"]
```

---

## 3. Contoh Konkret: PromQL Multi-Window Burn-Rate Alert (SLO 99,9%)

```yaml
groups:
  - name: checkout-slo-alerts
    rules:
      # Recording rule: rasio error 5xx per jendela waktu
      - record: sli:checkout:error_ratio_rate5m
        expr: |
          sum(rate(http_requests_total{service="checkout",status=~"5.."}[5m]))
          /
          sum(rate(http_requests_total{service="checkout"}[5m]))

      - record: sli:checkout:error_ratio_rate1h
        expr: |
          sum(rate(http_requests_total{service="checkout",status=~"5.."}[1h]))
          /
          sum(rate(http_requests_total{service="checkout"}[1h]))

      # Fast-burn Page Alert: SLO 99.9% (error budget = 0.001), burn rate 14.4x -> threshold 0.0144
      - alert: CheckoutHighErrorBudgetBurn
        expr: |
          sli:checkout:error_ratio_rate1h > (14.4 * 0.001)
          and
          sli:checkout:error_ratio_rate5m > (14.4 * 0.001)
        labels:
          severity: page
          service: checkout
        annotations:
          summary: "Checkout burning error budget 14.4x faster than SLO (99.9%)"
          runbook_url: "https://wiki.internal/runbooks/checkout-5xx"
```

---

## 4. Incident Command System (ICS) & Blameless Postmortem

Saat insiden P1 terjadi, kekacauan komunikasi sering memperpanjang *downtime* lebih lama daripada masalah teknisnya sendiri. Terapkan **Incident Command System (ICS)**:
- **Incident Commander (IC):** Mengambil keputusan, mendelegasikan tugas, menjaga fokus pada **mitigasi cepat** (*rollback*, *failover*, *shed load*), bukan mencari *root cause* mendalam saat pengguna masih error. IC tidak boleh ikut mengetik perintah debugging.
- **Operations Lead (Ops):** Menjalankan investigasi teknis dan eksekusi mitigasi di sistem.
- **Communications Lead (Comms):** Memperbarui *status page* eksternal dan memberi ringkasan berkala setiap 15–30 menit ke pemangku kepentingan agar tim teknis tidak diganggu pertanyaan "kapan sembuh?".

### Blameless Postmortem
Setelah sistem stabil, tulis **Postmortem tanpa menyalahkan individu**:
- Asumsikan setiap *engineer* bertindak dengan niat baik berdasarkan informasi yang tersedia saat itu.
- **Kesalahan manusia bukan *root cause***—itu adalah gejala sistem yang rapuh. Jika seorang *engineer* bisa menghapus database produksi dengan satu perintah salah, kesalahannya ada pada **tidak adanya pagar pengaman** (RBAC, *confirmation guard*, CI gate).
- Setiap postmortem wajib menghasilkan **Action Items berbatas waktu dengan pemilik jelas** (bukan sekadar "lebih berhati-hati ke depannya").

---

## 5. Mode Kegagalan Produksi & *Pitfalls*

1. **Mengukur SLI di Server, Bukan di Sudut Pandang Pengguna:**
   Metrik pod menunjukkan 100% `HTTP 200`, tetapi sertifikat TLS di CDN/ALB kedaluwarsa sehingga 100% pengguna melihat error SSL. **Solusi:** ukur SLI sedekat mungkin dengan pengguna (Load Balancer / API Gateway + *synthetic external probes*).
2. **Alert Fatigue & "Boy Who Cried Wolf":**
   Tim *on-call* menerima 40 *page* per minggu yang 80%-nya *false positive* atau sembuh sendiri. Akibatnya, saat insiden nyata terjadi, *engineer* terlambat merespons. **Solusi:** setiap *page* harus *actionable* dan tertaut ke *runbook*; hapus atau turunkan ke tiket setiap alert yang tidak butuh tindakan segera.
3. **Postmortem Tanpa Tindak Lanjut ("Write-Only Postmortem"):**
   Dokumen postmortem ditulis rapi lalu dilupakan; 3 bulan kemudian insiden yang persis sama terulang. **Solusi:** tinjau status *P0/P1 postmortem action items* secara mingguan di rapat *engineering*.

---

## 6. Checklist Operasional Produksi

- [ ] **Setiap layanan tier-1 memiliki SLI Availability & Latency** serta target SLO tertulis.
- [ ] **Error Budget Policy disepakati bersama** oleh *Engineering* dan *Product Management*.
- [ ] **Alert PagerDuty berbasis *multi-window burn rate***, bukan *threshold* CPU/RAM mentah.
- [ ] **Setiap alert *page* memiliki tautan *runbook*** yang jelas langkah mitigasinya.
- [ ] **Peran ICS (IC, Ops, Comms)** dilatih rutin lewat *GameDay* / simulasi insiden.
- [ ] **Blameless postmortem wajib ditulis dalam 48 jam** setelah setiap insiden P1/P2, lengkap dengan *action items* terukur.

---

## 7. Cek Pemahaman

1. Jika sebuah layanan memiliki SLO 99,9% per 30 hari dan mengalami *total outage* selama 50 menit, berapa sisa *error budget*-nya dan apa konsekuensi yang seharusnya terjadi?
2. Mengapa *multi-window burn-rate alerting* membutuhkan **short window** (mis. 5 menit) selain **long window** (mis. 1 jam)?
3. Mengapa **Incident Commander** sebaiknya tidak ikut melakukan debugging langsung di terminal saat insiden P1 berlangsung?

---

Sebelumnya: [05 — Cloud Networking: VPC, DNS & Service Mesh](05-cloud-networking-vpc-dns-service-mesh.md) | Selanjutnya: [07 — Cloud Cost (FinOps) & Capacity Planning](07-cloud-cost-finops-dan-capacity-planning.md)
