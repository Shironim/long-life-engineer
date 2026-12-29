---
type: Glossary Domain
title: 13. AI & Agent Engineering
description: Istilah-istilah di domain ini mencakup cara mengarahkan model bahasa (LLM), merancang konteks (context engineering), membangun sistem pencarian (RAG), mengorkestrasi AI agent, mengevaluasi kualitas (evals), hingga mengam
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 13. AI & Agent Engineering

Istilah-istilah di domain ini mencakup cara mengarahkan model bahasa (LLM), merancang konteks (*context engineering*), membangun sistem pencarian (*RAG*), mengorkestrasi *AI agent*, mengevaluasi kualitas (*evals*), hingga mengamankan serta mengendalikan biaya dan latensi di produksi.

> **Batas Domain:** Fokus pada sistem berbasis LLM dan *AI agent*. Keamanan aplikasi umum (*SAST/SCA/IDOR/Supply Chain*) ada di [07. Security & Supply Chain](07-security-dan-supply-chain.md). Risiko integritas pengujian saat memakai coding agent (*Circular Verification*, *Test Theater*, *Reward Hacking / Oracle Weakening*, *Test-Modification Gate*) ada di [10. Testing & Verification Engineering](10-testing-dan-verification-engineering.md).

---

## A. Prompting & Model Behavior

### System Prompt, Role Prompting, & Instruction Hierarchy
- **Inti Konsep:**
  - **System Prompt:** Instruksi tingkat tertinggi yang ditetapkan developer untuk mengatur aturan main, batasan, dan format perilaku model sebelum percakapan dimulai.
  - **Role Prompting / Persona:** Memberi peran spesifik kepada model (misal *"Kamu adalah senior security reviewer"*) untuk mengarahkan gaya bahasa dan sudut pandang analisisnya.
  - **Instruction Hierarchy:** Urutan prioritas kepatuhan model ketika instruksi saling bertabrakan: *System prompt* > *Developer/tool instruction* > *User prompt* > *Data eksternal/hasil web*.
- **Konteks di Dunia Kerja:** *"Aturan format JSON wajib ditaruh di system prompt supaya tidak mudah ditimpa oleh input user lewat instruction hierarchy."*

### Few-Shot / Many-Shot Examples & Prompt Templates
- **Inti Konsep:**
  - **Few-Shot / Many-Shot:** Menyertakan beberapa (atau puluhan) contoh pasangan input-output di dalam prompt agar model meniru pola dan format yang diinginkan tanpa perlu *fine-tuning*.
  - **Prompt Templates / Variables:** Kerangka prompt yang memiliki slot variabel (misal `{{user_query}}`, `{{context}}`) agar dapat dipakai ulang secara terprogram.
- **Konteks di Dunia Kerja:** *"Zero-shot hasilnya masih sering melenceng; kasih 3 contoh few-shot di prompt template-nya."*

### Chain of Thought (CoT) & Extended Thinking / Reasoning Budget
- **Inti Konsep:**
  - **Chain of Thought (CoT):** Meminta model menjabarkan langkah penalaran secara bertahap sebelum menyimpulkan jawaban akhir agar akurasi logika dan matematika meningkat.
  - **Extended Thinking / Reasoning Budget:** Alokasi token khusus bagi model penalaran (*reasoning model*) untuk "berpikir internal" sebelum menghasilkan jawaban akhir ke pengguna.
- **Konteks di Dunia Kerja:** *"Untuk tugas klasifikasi sederhana, matikan atau kecilkan reasoning budget supaya latensi tidak bengkak."*

### XML Tags / Delimiters, Prefilling, & Stop Sequences
- **Inti Konsep:**
  - **XML Tags / Delimiters:** Pembatas tegas (seperti `<context>...</context>` atau `"""`) untuk memisahkan instruksi dari data mentah agar model tidak bingung mana perintah dan mana teks yang harus diproses.
  - **Prefilling:** Mengisi beberapa karakter awal jawaban asisten (misal `{`) agar model langsung melanjutkan pola tersebut tanpa basa-basi pembuka.
  - **Stop Sequences:** Karakter atau kata pemicu yang memerintahkan model langsung berhenti menghasilkan token begitu pola tersebut muncul.

### Prompt Chaining & Model Routing / Cascading
- **Inti Konsep:**
  - **Prompt Chaining:** Memecah satu tugas kompleks menjadi rangkaian beberapa panggilan LLM berurutan, di mana output tahap sebelumnya menjadi input tahap berikutnya.
  - **Model Routing / Cascading:** Mengarahkan request sederhana ke model kecil/murah terlebih dahulu, lalu hanya meneruskan (*escalate*) kasus sulit ke model besar/mahal.
- **Konteks di Dunia Kerja:** *"Pakai model routing: 80% tiket mudah dijawab model kecil, sisanya baru dilempar ke model frontier."*

### Temperature, Top-p, Top-k, & Max Tokens
- **Inti Konsep:** Parameter sampling saat model memilih token berikutnya:
  - **Temperature:** Mengatur tingkat keacakan/kreativitas (`0` = paling deterministik/konsisten, lebih tinggi = lebih variatif dan berisiko ngawur).
  - **Top-p (Nucleus Sampling) & Top-k:** Membatasi kandidat kata berikutnya hanya pada himpunan probabilitas kumulatif `p` (misal `0.9`) atau `k` kandidat teratas.
  - **Max Tokens:** Batas maksimum panjang output yang boleh dihasilkan dalam satu respons.

### Structured Outputs / JSON Mode & Schema-Constrained Decoding
- **Inti Konsep:**
  - **JSON Mode:** Memaksa model hanya mengeluarkan sintaks JSON yang valid.
  - **Structured Outputs / Schema-Constrained Decoding:** Memaksa output model pada level pemilihan token agar **100% mematuhi JSON Schema** (nama field, tipe data, enum) yang ditentukan, bukan sekadar valid JSON.
- **Konteks di Dunia Kerja:** *"Ganti regex parsing pakai structured outputs supaya pipeline tidak pernah crash gara-gara model nambahin teks pengantar."*

### Hallucination, Sycophancy, Refusal, Steerability, & Drift
- **Inti Konsep:** Perilaku model yang perlu diwaspadai:
  - **Hallucination / Confabulation:** Model mengarang fakta, API, atau kutipan yang tidak ada dengan nada sangat meyakinkan.
  - **Sycophancy:** Kecenderungan model mengiyakan pendapat salah pengguna demi terlihat ramah/setuju alih-alih mengoreksi secara objektif.
  - **Refusal / Over-Refusal:** Penolakan menjawab permintaan; *over-refusal* terjadi ketika permintaan aman ikut ditolak karena terlalu sensitif terhadap kata kunci tertentu.
  - **Instruction Following & Steerability:** Seberapa patuh dan mudah dikendalikan perilaku model mengikuti aturan developer.
  - **Prompt Sensitivity / Brittleness:** Sifat prompt yang rapuh—mengubah satu kata atau spasi saja bisa mengubah hasil secara drastis.
  - **Model Drift:** Perubahan perilaku/kualitas model dari waktu ke waktu (misal akibat pembaruan diam-diam di sisi penyedia atau pergeseran pola data input).
  - **Probabilistic Output:** Sifat keluaran LLM yang diambil dari distribusi probabilitas token—prompt yang kabur mendorong model menghasilkan jawaban rata-rata generik, sedangkan gabungan instruksi terstruktur + *Ubiquitous Language* + guardrail mempersempit ruang solusi ke artefak rekayasa yang spesifik.

---

## B. Context Engineering

### Context Window & Token Budget
- **Inti Konsep:**
  - **Context Window:** Total kapasitas maksimum token (input + riwayat + tool result + output) yang bisa "diingat" dan diproses model dalam sekali jalan.
  - **Token Budget:** Pembagian jatah token secara sadar ke masing-masing komponen (berapa untuk system prompt, berapa untuk hasil RAG, berapa untuk riwayat chat) agar tidak melebihi batas atau membengkakkan biaya.

### Context Rot / Lost in the Middle
- **Inti Konsep:** Penurunan kualitas penalaran dan konsistensi lintas-modul seiring makin penuhnya *context window* atau menumpuknya perubahan kecil lewat banyak prompt dengan konteks terbatas, terutama ketika informasi penting terselip di bagian tengah konteks yang sangat panjang (*lost in the middle*).
- **Konteks di Dunia Kerja:** *"Jangan dump semua log 50 ribu token sekaligus; kena context rot nanti model malah lupa instruksi utamanya."*

### Context Compaction, Sliding Window Memory, & Scratchpad
- **Inti Konsep:** Teknik menjaga konteks tetap ramping pada sesi panjang:
  - **Context Compaction / Summarization:** Meringkas riwayat percakapan lama menjadi ringkasan padat sebelum konteks penuh.
  - **Sliding Window Memory:** Hanya menyimpan N giliran percakapan terakhir dan membuang yang paling lama.
  - **Scratchpad:** Ruang catatan sementara (file atau tag khusus) tempat model/agent menuliskan rencana dan temuan antara agar tidak hilang saat konteks dipadatkan.

### Short-Term vs Long-Term Memory & Session State
- **Inti Konsep:**
  - **Short-Term Memory / Session State:** Konteks aktif selama satu sesi percakapan atau tugas berlangsung (*conversation threading*).
  - **Long-Term Memory (Memory Retrieval / Writes):** Fakta atau preferensi pengguna yang disimpan permanen di luar *context window* (database/vektor) untuk diambil lagi pada sesi berbeda.

### Progressive Disclosure & Just-in-Time Context Loading
- **Inti Konsep:** Tidak memuat seluruh dokumentasi atau daftar tool ke *system prompt* sejak awal. Model hanya diberi ringkasan/indeks kecil, lalu memuat detail file atau skill secara **just-in-time** hanya saat benar-benar dibutuhkan.
- **Konteks di Dunia Kerja:** *"Kita pakai progressive disclosure untuk daftar skill agar token awal hemat dan model tidak terdistraksi."*

### Prompt Caching & Cache Hit Rate
- **Inti Konsep:** Mekanisme di sisi penyedia LLM untuk menyimpan komputasi awal (*KV cache*) dari bagian awal prompt yang statis (seperti *system prompt* panjang dan definisi tool). **Cache Hit Rate** mengukur seberapa sering awalan prompt tersebut berhasil memakai cache—menghemat biaya dan mempercepat *Time to First Token*.

### Skills / Instruction Packs & Rules Files (`CLAUDE.md`)
- **Inti Konsep:** Berkas markdown terstruktur di dalam repositori (seperti `CLAUDE.md`, `AGENTS.md`, atau folder `skills/`) yang berisi konvensi proyek, perintah build, dan SOP khusus agar coding agent langsung bekerja sesuai standar tim tanpa diulang di setiap prompt.

### Mental Model Loss
- **Inti Konsep:** Menipisnya pemahaman pemilik produk atau engineer terhadap alur internal sistem ketika implementasi didelegasikan penuh ke coding agent tanpa peninjauan arsitektur, kontrak, dan invariants.
- **Konteks di Dunia Kerja:** *"Jangan langsung merge 2.000 baris kode hasil agent tanpa review alur data dan diagramnya—nanti tim kena mental model loss saat insiden produksi."*

---

## C. Retrieval (RAG)

### Retrieval-Augmented Generation (RAG) & Grounding
- **Inti Konsep:**
  - **RAG:** Pola arsitektur yang mengambil dokumen relevan dari sumber eksternal saat *runtime* lalu menyisipkannya ke prompt agar model menjawab berdasarkan data terbaru/privat.
  - **Grounding & Citations / Attribution:** Memastikan setiap klaim jawaban model bertumpu pada sumber fakta yang disediakan dan menyertakan rujukan sumber aslinya.

### Embeddings & Vector Database
- **Inti Konsep:**
  - **Embeddings:** Mengubah teks/gambar menjadi daftar angka (*vektor*) yang merepresentasikan makna semantiknya—teks bermakna mirip akan berada berdekatan di ruang vektor.
  - **Vector Database:** Database khusus (seperti pgvector, Qdrant, Pinecone) yang dioptimalkan untuk mencari vektor paling mirip dengan sangat cepat.

### Chunking (Fixed, Semantic, Recursive) & Chunk Overlap
- **Inti Konsep:**
  - **Chunking:** Memecah dokumen panjang menjadi potongan-potongan kecil (*chunk*) sebelum diindeks: *fixed* (berdasarkan jumlah karakter/token tetap), *recursive* (mengikuti struktur paragraf/heading), atau *semantic* (memotong saat topik berganti).
  - **Chunk Overlap:** Menyisakan sedikit irisan teks yang sama di akhir chunk A dan awal chunk B agar kalimat atau konteks tidak terputus di perbatasan.
  - **Contextual Retrieval:** Menambahkan ringkasan konteks singkat (misal nama dokumen dan bab) ke setiap chunk sebelum di-embed agar maknanya tidak hilang saat terpisah dari dokumen induk.

### Hybrid Search (BM25 + Vector), Reranking, & Top-k Retrieval
- **Inti Konsep:**
  - **Hybrid Search:** Menggabungkan pencarian kata kunci eksak (**BM25**—unggul untuk kode error, SKU, nama orang) dengan pencarian makna (**Vector**—unggul untuk sinonim dan maksud kalimat).
  - **Top-k Retrieval:** Mengambil `k` kandidat dokumen teratas dari pencarian awal.
  - **Reranking / Cross-Encoders:** Tahap penyaringan kedua yang lebih akurat (membandingkan query dan isi dokumen secara langsung berpasangan) untuk mengurutkan ulang Top-k kandidat sebelum dikirim ke LLM.

### Query Rewriting, HyDE, & Metadata Filtering
- **Inti Konsep:**
  - **Query Rewriting / Expansion:** Meminta LLM memperbaiki atau memperluas pertanyaan pengguna yang ambigu (misal memecah pertanyaan ganda atau menambah sinonim) sebelum mencari ke database.
  - **HyDE (*Hypothetical Document Embeddings*):** Meminta LLM mengarang "jawaban hipotetis" singkat terlebih dahulu, lalu memakai embedding jawaban tersebut untuk mencari dokumen asli yang gaya bahasanya lebih cocok.
  - **Metadata Filtering:** Menyaring kandidat berdasarkan atribut terstruktur (`tenant_id`, `tanggal`, `role_akses`) sebelum atau bersamaan dengan pencarian vektor.

### Knowledge Graphs / GraphRAG & Agentic RAG
- **Inti Konsep:**
  - **GraphRAG:** Memetakan entitas dan relasi antar-dokumen ke dalam *Knowledge Graph* sehingga sistem bisa menjawab pertanyaan lintas-dokumen yang membutuhkan penalaran relasi.
  - **Agentic RAG:** Alih-alih mencari satu kali (*one-shot*), agent bisa memutuskan sendiri kapan harus mencari ulang, mengganti kata kunci, atau membaca file lanjutan jika hasil awal belum cukup.

### Recall vs Precision, Index Staleness, & Document Parsing / OCR
- **Inti Konsep:**
  - **Recall vs Precision:** *Recall* = seberapa banyak dokumen relevan yang berhasil ditemukan (tidak terlewat); *Precision* = seberapa bersih hasil yang ditemukan dari dokumen sampah.
  - **Freshness / Index Staleness:** Seberapa mutakhir indeks RAG dibanding sumber data aslinya ketika dokumen baru diubah atau dihapus.
  - **Document Parsing / OCR:** Tahap mengekstrak teks bersih, tabel, dan layout dari PDF/gambar sebelum masuk ke tahap *chunking* (sering menjadi penentu utama kualitas RAG).

---

## D. Agents & Tool Use

### Tool Calling / Function Calling & Tool Schemas
- **Inti Konsep:** Kemampuan LLM untuk memutuskan memanggil fungsi/API eksternal dengan menghasilkan nama fungsi dan argumen JSON yang terstruktur sesuai **Tool Schema** (kontrak deskripsi dan tipe parameter yang diberikan developer).
- **Konteks di Dunia Kerja:** *"Deskripsi tool schema-nya harus jelas kapan dipakai dan kapan tidak, biar agent tidak salah pilih tool."*

### MCP (Model Context Protocol) & A2A (Agent-to-Agent)
- **Inti Konsep:**
  - **MCP:** Standar protokol terbuka agar model/agent dapat terhubung secara seragam ke berbagai sumber data dan tool eksternal (mirip USB-C untuk integrasi AI).
  - **A2A:** Protokol komunikasi standar agar satu agent independen dapat mendelegasikan tugas dan bertukar status dengan agent lain.

### Agent Loop, ReAct, Plan-and-Execute, & Reflection
- **Inti Konsep:** Pola kerja inti di balik *AI Agent*:
  - **Agent Loop:** Siklus berulang: *amati konteks → pikirkan langkah → panggil tool → terima hasil tool → ulangi* sampai tugas selesai.
  - **ReAct (*Reason + Act*):** Pola di mana model bergantian menuliskan penalaran singkat lalu langsung mengeksekusi satu aksi/tool.
  - **Plan-and-Execute:** Agent menyusun rencana langkah-langkah penuh terlebih dahulu baru mengeksekusinya satu per satu.
  - **Reflection / Self-Critique:** Agent memeriksa ulang hasil kerjanya sendiri (atau hasil tes) sebelum mengembalikannya ke pengguna.

### Workflows vs Agents & Orchestrator–Worker / Subagents
- **Inti Konsep:**
  - **Workflows vs Agents:** *Workflow* alurnya sudah ditentukan kodenya secara deterministik (*hardcoded pipeline*); *Agent* menentukan sendiri urutan langkah dan pemanggilan tool-nya secara dinamis.
  - **Orchestrator–Worker & Subagents:** Satu agent utama (*orchestrator*) memecah tugas besar lalu mendelegasikan bagian terisolasi ke *subagent* pekerja agar konteks utama tidak kotor; hasil masing-masing dirangkum kembali (*multi-agent handoff*).

### Human-in-the-Loop, Approval Gates, & Autonomy Levels
- **Inti Konsep:** Menentukan sejauh mana agent boleh bertindak sendiri (**Autonomy Levels**). Untuk aksi berisiko tinggi (hapus data, transfer uang, deploy produksi), sistem memasang **Approval Gate** agar eksekusi berhenti sejenak menunggu persetujuan manusia (**Human-in-the-Loop**).

### Computer Use / Browser Use & Code Execution Sandbox
- **Inti Konsep:**
  - **Computer / Browser Use:** Kemampuan agent mengoperasikan antarmuka grafis atau browser (klik, ketik, baca screenshot) seperti manusia.
  - **Code Execution Sandbox:** Lingkungan terisolasi (container/VM tanpa akses jaringan sensitif) tempat agent aman menjalankan skrip atau kode yang ia tulis sendiri.

### Agent Harness / Scaffolding, Feedforward vs Feedback, & Compound Loop
- **Inti Konsep:**
  - **Agent Harness / Scaffolding:** Seluruh kode dan lingkungan pembungkus di sekitar LLM ($\text{Agent} = \text{Model} + \text{Harness}$)—pengelola loop, *tool runner*, pemotong hasil tool (**Tool Result Truncation**), pengaman batas putaran (**Max Iterations / Loop Guards**), hook, dan manajemen memori.
  - **Feedforward Guides vs Feedback Sensors:** Dua arah kendali harness—*Feedforward* mengarahkan sebelum kode ditulis (spec, ADR, `AGENTS.md`, tipe ketat), sedangkan *Feedback* memverifikasi sesudah kode ditulis (compiler, linter, test, browser E2E — lihat [02](02-static-analysis-dan-code-quality.md) dan [10](10-testing-dan-verification-engineering.md)).
  - **Context-Efficient Backpressure:** Merancang output *test runner*/linter agar sangat ringkas dan berpusat pada kegagalan (menyembunyikan ratusan baris log `PASS`) sehingga agent bisa melakukan *self-correction* tanpa terkena *Context Rot*. *(Berbeda dari **Bounded Backpressure** I/O runtime di [09](09-os-concurrency-dan-runtime-systems.md).)*
  - **Compound Engineering Loop:** Pola `Plan → Work → Review → Compound`, di mana setiap kesalahan berulang agent atau bug yang lolos diubah menjadi *guardrail* permanen (lint rule, regression test, assertion, atau holdout case) agar harness semakin kuat di siklus berikutnya.
  - **Background Agents & Checkpointing / Resumability:** Agent yang bekerja asinkron di latar belakang untuk **Long-Running Tasks**, sambil menyimpan status di setiap tahap (*checkpoint*) agar bisa dilanjutkan bila terputus.

### Deterministic Harness vs Nondeterministic Loop
- **Inti Konsep:** Pemisahan tanggung jawab arsitektur AI modern: segala sesuatu yang dapat diverifikasi secara deterministik (type checker, linter, unit/integration test, CI gate, fitness function, schema validator) ditegakkan oleh **Deterministic Harness** di lapisan kode; sedangkan **Nondeterministic Loop** (penalaran LLM, pemilihan trade-off, riset desain) diarahkan oleh *skill* ringkas yang tetap diuji secara empiris lewat *evals*.
- **Konteks di Dunia Kerja:** *"Jangan tulis 50 baris instruksi prompt soal formatting dan import rules—pindahkan ke ESLint/CI di deterministic harness, lalu sisakan loop agent untuk keputusan arsitektur."*

### Judgment-Level Skills
- **Inti Konsep:** Evolusi *agent skill* dari playbook langkah-demi-langkah yang panjang menjadi himpunan kriteria penilaian (*judgment criteria*) spesifik proyek yang ringkas namun berdaya ungkit tinggi, umumnya berporos pada tiga skill inti:
  - **`design-principles`:** Kriteria desain konkret yang diekstrak dari codebase & PR nyata (bukan slogan generik) agar agent bisa memilih trade-off tanpa terus bertanya ke manusia.
  - **`project-goals`:** Target keberhasilan terukur per subsistem (*metric*, *baseline*, *target*, dan apa yang *belum terukur*) sebagai pengganti klaim subjektif *"done"*.
  - **`empirical-research`:** Protokol mengecek ide terhadap prinsip & target lalu memverifikasinya secara empiris sebelum implementasi penuh.
- **Konteks di Dunia Kerja:** *"Begitu model makin pintar, workflow skill yang terlalu kaku malah usang—kompres jadi judgment-level skills agar agent tahu standar kualitas repo kita."*

---

## E. Evals (Evaluasi Sistem AI)

### Eval Set / Golden Dataset & Ground Truth
- **Inti Konsep:** Kumpulan kasus uji terkurasi (**Golden Dataset**) beserta jawaban acuan yang benar (**Ground Truth**) untuk mengukur kualitas sistem AI secara objektif setiap kali prompt, model, atau retrieval diubah.

### LLM-as-Judge, Rubric Grading, Pairwise Comparison, & Human Eval
- **Inti Konsep:** Cara menilai output AI yang tidak bisa dicek sekadar dengan `==`:
  - **LLM-as-Judge:** Memakai LLM lain untuk menilai apakah jawaban sistem akurat, relevan, dan patuh aturan berdasarkan kriteria penilaian terstruktur (**Rubric Grading**).
  - **Pairwise Comparison:** Membandingkan dua output (versi A vs versi B) secara berdampingan untuk memilih mana yang lebih baik.
  - **Human Eval & Inter-Rater Agreement:** Penilaian oleh manusia; *inter-rater agreement* mengukur seberapa konsisten dua penilai manusia memberi skor yang sama.

### Offline vs Online Evals, Capability vs Regression Suites, & Eval-Driven Development
- **Inti Konsep:**
  - **Offline Evals:** Pengujian terhadap dataset statis sebelum rilis (seperti CI test).
  - **Online Evals:** Pemantauan kualitas di trafik produksi nyata secara langsung.
  - **Capability vs Regression Suites:** *Regression suite* memastikan fitur yang sudah jalan tidak rusak saat ada perubahan; *capability suite* menguji kemampuan baru yang lebih sulit.
  - **Eval-Driven Development:** Kebiasaan menulis dataset eval terlebih dahulu sebelum mengotak-atik prompt/arsitektur (mirip TDD).

### Pass@k / Pass^k, Benchmark Contamination, & Vibe Checks
- **Inti Konsep:**
  - **Pass@k vs Pass^k:** *Pass@k* = peluang minimal 1 dari `k` percobaan berhasil (cocok untuk eksplorasi); *Pass^k* = peluang **semua** `k` percobaan berturut-turut berhasil (mengukur konsistensi produksi).
  - **Benchmark Contamination:** Bocornya soal-soal uji publik ke dalam data latih model sehingga skornya terlihat tinggi semu.
  - **Vibe Checks:** Menguji prompt secara manual beberapa kali dengan perasaan saja—cepat di awal, tetapi tidak bisa diandalkan untuk produksi.

### Error Analysis, Failure Taxonomy, Trace Review, Red Teaming, & Synthetic Test Data
- **Inti Konsep:**
  - **Trace Review & Error Analysis:** Membaca log langkah demi langkah agent untuk mengategorikan jenis kesalahan (**Failure Taxonomy**: salah retrieval, salah format, atau halusinasi).
  - **Red Teaming & Adversarial Test Cases:** Pengujian agresif dengan input jebakan untuk memancing model melanggar aturan atau membocorkan data.
  - **Edge-Case Coverage & Synthetic Test Data:** Memakai LLM untuk membangkitkan variasi skenario uji ekstrem guna memperluas cakupan tes.

### Fact vs Assumption, Root Constraint, Minimal Viable Design, & Falsifiable Test
- **Inti Konsep:** Kerangka berpikir *first-principles* untuk keputusan teknis berisiko tinggi atau masalah buntu:
  - **Fact vs Assumption:** Memisahkan secara tegas hal yang sudah terverifikasi langsung (log, metrik, kode, benchmark) dari dugaan atau kebiasaan lama yang belum diuji.
  - **Root Constraint:** Batas fisika, bisnis, atau regulasi paling mendasar yang tidak bisa ditawar.
  - **Minimal Viable Design & Falsifiable Test:** Merancang opsi paling sederhana hanya dari fakta, lalu menentukan satu eksperimen termurah yang dapat **membuktikan salah** (*falsifiable*) rancangan tersebut sebelum tim berkomitmen penuh.

### Sub-Question Decomposition, Primary Source Verification, & Unresolved Conflicts
- **Inti Konsep:** Disiplin riset teknis mendalam agar perbandingan teknologi bebas bias ringkasan sekunder:
  - **Sub-Question Decomposition:** Memecah pertanyaan besar menjadi sub-pertanyaan ortogonal (arsitektur, batas skala/biaya, risiko *vendor lock-in*, kesiapan produksi).
  - **Primary Source Verification:** Memverifikasi klaim langsung ke sumber primer (dokumentasi resmi, spesifikasi protokol, release notes, benchmark terbuka).
  - **Unresolved Conflicts:** Bagian eksplisit yang mencatat fakta atau hasil benchmark yang masih saling bertentangan atau belum terverifikasi alih-alih memaksakan kesimpulan semu.

### Evaluation-Driven Development (EDD)
- **Inti Konsep:** Pendekatan pengembangan sistem AI & coding agent di mana kriteria keberhasilan, baseline metrik, dan rangkaian *evals* didefinisikan sejak awal bersama manusia, lalu kualitas *evals* dimatangkan bertahap sebelum agen diberi otonomi penuh (*automation comes last*). Setiap perubahan prompt, *skill*, atau arsitektur dinilai dari peningkatan skor terukur—bukan klaim subjektif model.
- **Konteks di Dunia Kerja:** *"Jangan langsung otomatis penuh di hari pertama; terapkan EDD—definisikan prinsip dan eval suite dulu bareng tim sampai coverage-nya matang."*

### Empirical Verification Loop
- **Inti Konsep:** Siklus kerja *evaluate → hypothesize → run minimal spike/test/benchmark → measure → decide* sebelum menulis implementasi penuh. Agent mengecek ide terhadap prinsip desain dan target proyek, lalu **menjalankan dan mengukur bukti nyata** alih-alih mengandalkan penalaran LLM murni (*reasoning-without-running*) sehingga memotong *rework* sejak awal.
- **Konteks di Dunia Kerja:** *"Sebelum refactor 15 file, jalankan empirical verification loop dengan benchmark mini 30 baris supaya kita tahu bottleneck-nya benar-benar di situ."*

---

## F. Reliability, Guardrails & Security AI

### Guardrails (Input/Output), Validation, & Self-Consistency
- **Inti Konsep:**
  - **Guardrails:** Filter pengaman sebelum prompt masuk ke model (*input guardrail*: deteksi PII/injection) dan sebelum jawaban tampil ke user (*output guardrail*: validasi skema, moderasi konten).
  - **Self-Consistency / Majority Voting:** Menjalankan model beberapa kali untuk soal yang sama dan memilih jawaban yang paling sering muncul.
  - **Confidence Scoring & Abstention:** Mengukur tingkat keyakinan sistem dan melatihnya berani menjawab *"Saya tidak tahu"* (**Abstention**) daripada mengarang.

### Determinism, Seed Control, Idempotent Tool Calls, & Fallback Models
- **Inti Konsep:**
  - **Determinism / Seed Control:** Berusaha membuat output sedapat mungkin konsisten untuk input yang sama (mengatur `temperature=0` dan `seed`).
  - **Idempotent Tool Calls:** Memastikan jika agent mengulang pemanggilan tool akibat *timeout/retry*, efeknya tidak terjadi dua kali.
  - **Fallback Models & Graceful Degradation:** Otomatis beralih ke model cadangan atau penyedia lain saat API utama kena *rate limit (429)* atau *circuit breaker* terbuka.

### Prompt Injection (Direct / Indirect) & Jailbreaks
- **Inti Konsep:**
  - **Prompt Injection:** Menyisipkan perintah tersembunyi untuk membajak perilaku model—**Direct** (langsung diketik user) atau **Indirect** (tersembunyi di halaman web, email, atau PDF yang dibaca oleh agent).
  - **Jailbreaks:** Teknik memanipulasi prompt (misal lewat permainan peran) agar model melewati batasan keamanannya.

### Lethal Trifecta, Data Exfiltration, & Trust Boundaries
- **Inti Konsep:**
  - **Lethal Trifecta:** Tiga kondisi berbahaya jika berkumpul dalam satu agent: (1) akses ke **data privat**, (2) memproses **input tidak tepercaya** (web/email luar), dan (3) punya kemampuan **komunikasi keluar** (kirim email/HTTP request). Gabungan ketiganya membuka jalan pencurian data (**Data Exfiltration**) lewat *indirect prompt injection*.
  - **Trust Boundaries, Tool Permissioning, & Sandboxing:** Memisahkan data tepercaya vs tidak tepercaya, membatasi izin tool sesuai prinsip *least privilege*, dan mengaudit seluruh aksi lewat **Audit Logs** serta **PII/Secret Redaction**.
  - **Untrusted Content Handling, Output Encoding, & Model Supply Chain:** Memperlakukan output model maupun file eksternal sebagai data tidak tepercaya sebelum dirender ke HTML/SQL (*output encoding*), serta memverifikasi keamanan bobot model dan server MCP pihak ketiga (*model supply chain*).

---

## G. Latency, Cost, Training, Data & Produksi AI

### Latency: TTFT, Tokens/Sec, Streaming, & Speculative Decoding
- **Inti Konsep:**
  - **TTFT (*Time to First Token*):** Waktu tunggu dari request dikirim sampai token pertama muncul di layar—penentu utama *Perceived Latency*.
  - **Tokens per Second (TPS):** Kecepatan model mengetikkan kata setelah token pertama muncul.
  - **Streaming:** Mengirimkan token satu per satu secara real-time (umumnya via SSE) alih-alih menunggu seluruh paragraf selesai.
  - **Speculative Decoding:** Teknik optimasi di mana model kecil yang sangat cepat menebak beberapa token ke depan, lalu model besar memverifikasinya sekaligus secara paralel.
  - **Parallel Tool Calls, Batching, Edge Inference, & Model Size vs Speed Tradeoff:** Memanggil beberapa tool sekaligus secara paralel, menggabungkan request lewat *Batch API*, atau memilih model lebih kecil/dekat pengguna (*edge inference*) demi kecepatan.

### Cost & Unit Economics AI
- **Inti Konsep:**
  - **Input vs Output Tokens:** Token output umumnya berharga jauh lebih mahal daripada token input.
  - **Unit Economics & Cost per Task/Resolution:** Menghitung biaya LLM per tugas yang berhasil diselesaikan (bukan sekadar per 1 juta token) dibandingkan pendapatan/margin per pengguna (**Gross Margin per User**).
  - **Efisiensi Biaya:** Memanfaatkan **Prompt Caching**, **Batch API** (diskon besar untuk tugas asinkron), **Context Pruning**, **Usage Caps / Quotas**, serta **Model Distillation** (melatih model kecil meniru model besar).

### Training & Adaptation
- **Inti Konsep:**
  - **Pretraining vs Post-Training:** *Pretraining* melatih model dasar memahami bahasa/dunia dari triliunan token; *post-training* menyelaraskannya agar bisa mengikuti instruksi dan aman dipakai.
  - **Fine-Tuning, SFT, & LoRA / PEFT:** Menyesuaikan bobot model pada dataset khusus. *SFT (Supervised Fine-Tuning)* melatih dengan pasangan contoh ideal; *LoRA / PEFT* hanya melatih sebagian kecil parameter tambahan agar hemat GPU.
  - **RLHF / RLAIF & DPO:** Metode penyelarasan berbasis preferensi manusia (*RLHF*) atau AI (*RLAIF*) memakai *Reward Model*, atau langsung mengoptimalkan preferensi tanpa reward model terpisah (*DPO*).
  - **Distillation & Quantization:** *Distillation* memindahkan kepintaran model besar ke model kecil; *Quantization* menurunkan presisi angka bobot model (misal FP16 ke INT4) agar lebih ringan dan cepat.
  - **Open-Weight vs Closed Models, Synthetic Data Generation, Data Flywheel, & Catastrophic Forgetting:** Memilih model terbuka vs API tertutup, membangun siklus perbaikan data dari penggunaan nyata (*data flywheel*), dan mewaspadai *catastrophic forgetting* (model lupa kemampuan lamanya setelah di-fine-tune sempit).
  - **When Not to Fine-Tune:** Aturan praktis bahwa *prompting* + *RAG* harus dicoba lebih dulu sebelum *fine-tuning*, karena *fine-tuning* bukan tempat menyimpan fakta yang sering berubah.

### Data & Feedback Loops
- **Inti Konsep:**
  - **Data Labeling / Annotation, Data Quality, & Data Lineage:** Menyiapkan data latih/uji bersih beserta jejak asal-usul datanya.
  - **Train/Test Split & Leakage:** Memisahkan data latih dan data uji secara ketat agar tidak ada kebocoran (*leakage*).
  - **Implicit vs Explicit Feedback:** Sinyal kepuasan pengguna—*explicit* (jempol naik/turun) vs *implicit* (pengguna mengedit hasil, menyalin, atau mengulang prompt).
  - **Consent, Data Retention, & Data Residency:** Aturan persetujuan pengguna, lama penyimpanan data, dan lokasi geografis server tempat data diproses.

### AI Observability & Product/UX
- **Inti Konsep:**
  - **Tracing / Spans, Prompt Versioning, & Model Pinning:** Melacak setiap langkah panggilan LLM/tool beserta biaya dan **Latency Percentiles (p50/p95/p99)**, mencatat versi prompt, dan mengunci versi model (*pinning*) agar tidak berubah mendadak.
  - **Shadow Mode, Canary, A/B Testing, & Kill Switches:** Menguji prompt/model baru secara diam-diam di balik layar tanpa ditampilkan ke user (*shadow mode*) sebelum rilis bertahap, serta menyiapkan tombol darurat (*kill switch*).
  - **AI-Native vs AI-Bolted-On & Copilot vs Autopilot:** Merancang alur produk dari awal berbasis AI vs sekadar menempelkan tombol chat; membantu manusia (*augmentation/copilot*) vs mengeksekusi penuh (*automation/autopilot*).
  - **AI UX Patterns:** Mengelola ekspektasi (*expectation setting*, *uncertainty communication*), menampilkan sumber (*citations in UI*), menampilkan progres kerja agent (*show your work*), memudahkan koreksi (*inline editing / diff view*, *accept/reject/regenerate*, *interruptibility*, *steering mid-task*, *undo*), kontrol memori (*view/edit/forget*), dan mencegah **Over-Reliance / Automation Bias** (*trust calibration*).
  - **Strategi Produk AI:** Memastikan nilai nyata (*Jobs to be Done*, *Time to Value*, *Wedge Use Case*), menghindari **Wrapper Risk** (produk terlalu tipis di atas API LLM), membangun **Moat / Defensibility** (data eksklusif, distribusi, workflow), serta keputusan **Build vs Buy vs Fine-Tune**.

### Responsible AI
- **Inti Konsep:** Prinsip membangun AI yang aman dan akuntabel: **Alignment** (selaras dengan nilai manusia), **Bias & Fairness**, **Transparency & Explainability**, dokumentasi **Model Cards / System Cards**, **Usage Policies**, **Age-Appropriate Design**, **Accessibility**, **Copyright / IP Risk**, serta kepatuhan regulasi (**EU AI Act, GDPR**).
