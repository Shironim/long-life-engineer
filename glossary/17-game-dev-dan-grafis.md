---
type: Glossary Domain
title: 17. Game Dev, Multiplayer Netcode & Real-Time Graphics
description: Istilah-istilah di domain ini adalah bahasa presisi untuk membangun game atau aplikasi interaktif real-time yang terasa responsif, memuaskan (juicy), stabil di jaringan, dan berjalan mulus di 60–120 FPS.
tags:
  - glossary
status: active
generated:
  by: process:okf-bootstrap
  at: 2026-12-23T23:53:00+07:00
---

# 17. Game Dev, Multiplayer Netcode & Real-Time Graphics

Istilah-istilah di domain ini adalah bahasa presisi untuk membangun game atau aplikasi interaktif real-time yang terasa responsif, memuaskan (*juicy*), stabil di jaringan, dan berjalan mulus di 60–120 FPS.

> **Batas Domain:** Fokus pada pengembangan game, simulasi deterministik/netcode, rendering real-time, audio spasial, dan QA grafis. Untuk prinsip UI/UX umum dan hukum kognitif, lihat [12. UI/UX Design, Visual Craft & Hukum UX](12-ui-ux-design-dan-hukum-ux.md).

---

## A. Game Feel & Responsiveness

### Coyote Time, Jump Buffering, Input Buffering, & Corner Correction
- **Inti Konsep:** Trik desain kontrol agar game terasa responsif dan "memaafkan" keterbatasan refleks manusia:
  - **Coyote Time:** Jendela beberapa milidetik setelah karakter berjalan melewati tepi jurang di mana tombol lompat masih tetap dianggap sah.
  - **Jump / Input Buffering:** Mencatat tombol yang ditekan sedikit *sebelum* animasi/aksi sebelumnya selesai (misal menekan lompat 80ms sebelum menyentuh tanah), lalu langsung mengeksekusinya di frame pertama yang sah.
  - **Corner Correction / Ledge Forgiveness / Step-Up / Slope Handling:** Menggeser karakter sedikit secara otomatis agar tidak tersangkut di sudut tembok saat melompat, serta mulus menaiki anak tangga atau bidang miring.

### Hitstop, Impact Frame, Screen Shake, & Juice
- **Inti Konsep:**
  - **Hitstop:** Jeda beku sangat singkat (30–80ms) tepat saat pukulan mengenai musuh untuk memberi kesan benturan yang berat (**Weight / Heft**).
  - **Impact Frame:** Satu atau dua frame dengan kontras tinggi/siluet tepat di momen benturan.
  - **Screen Shake / Trauma:** Getaran kamera yang mereda secara halus sesuai tingkat benturan.
  - **Juice & Feedback Layering:** Gabungan umpan balik berlapis (**sound + visual + haptic/rumble + adaptive triggers**) yang membuat setiap interaksi terasa hidup.

### Fisika Gerak, Kamera, Animasi, & Kontrol
- **Gerak & Lompatan:** **Acceleration / Deceleration (Friction) Curves**, **Air Control** (kendali di udara), **Variable Jump Height** (lepas tombol cepat = lompat pendek), **Apex Hang / Gravity Modulation** (melayang sejenak di puncak lompatan), **Fast Fall**, dan **Momentum Preservation**.
- **Kamera:** **Camera Lead / Look-Ahead** (kamera bergeser sedikit ke arah pandangan/gerak karakter) dan **Camera Damping / Smoothing**.
- **Animasi:** **Animation Cancelling** (memotong animasi serangan dengan *dodge*), **Anticipation / Follow-Through / Overshoot**, **Squash and Stretch**, **Easing Curves**, **Root Motion**, **Motion Matching**, **Inverse Kinematics (IK) / Foot Planting** (kaki menapak pas di permukaan miring), **Procedural Animation**, dan **Ragdoll / Active Ragdoll**.
- **Kontrol & Kejelasan:** **Aim Assist / Magnetism**, **Input Dead Zones / Response Curves**, **Turn Rate / Sensitivity Curves**, **Readability / Telegraphing** (serangan musuh memberi tanda visual jelas sebelum mengenai pemain), dan **Loading Masking** (menyembunyikan loading di balik lift, koridor sempit, atau fade).

---

## B. Fun, Motivation, & Game Interface

### Core Loop, Meta Loop, Flow, & Emergence
- **Inti Konsep:**
  - **Core Loop:** Siklus aktivitas utama yang diulang tiap menit (misal: *eksplorasi → bertarung → loot → upgrade*).
  - **Meta Loop:** Siklus kemajuan jangka panjang antar-sesi (buka karakter baru, naik rank, bangun markas).
  - **Flow:** Kondisi psikologis pemain tenggelam penuh karena tantangan seimbang dengan kemampuan (**Mastery Curve** & **Difficulty Curve / Pacing**).
  - **Emergence & Systemic Design:** Aturan-aturan sederhana (api membakar kayu, angin meniup api) yang berinteraksi menghasilkan situasi tak terduga tanpa perlu di-script satu per satu.

### Motivasi, Navigasi Dunia, & Interface Game
- **Motivasi & Pilihan:** **Variable Reward**, **Intrinsic vs Extrinsic Motivation**, **Rubber-Banding (Difficulty)** (AI menyesuaikan agar balapan tetap ketat), **Risk vs Reward**, **Meaningful Choice**, **Player Agency & Expression**, **Sandbox / Toybox**, **Social Presence**, **Collections / Completionism**, **Daily Rhythm**, **Photo Mode**, dan **Replayability**.
- **World & Onboarding:** **Environmental Storytelling**, **Ambient Life**, **Points of Interest Density**, **Weenies / Landmarks** (objek tinggi sebagai magnet navigasi), **Golden Path**, **Breadcrumbing**, **FTUE / Onboarding**, **Teach by Doing**, **Discoverability / Secrets**, dan **Diegetic UI** (elemen UI yang hadir nyata di dalam dunia game, misal indikator peluru di bodi senjata).
- **Interface & Wayfinding:** **Minimap / Compass**, **Waypoints / Markers**, **Contextual Prompts**, **Controller Navigation / Focus States**, **Legibility (Readable Text at Distance)**, **Safe Area / Overscan**, **Accessibility** (remapping tombol, subtitle, mode buta warna, *motion comfort*), dan **Localization**.

---

## C. Multiplayer Netcode & Simulasi Deterministik

### Client-Side Prediction, Server Reconciliation, & Rollback Netcode
- **Inti Konsep:** Teknik menyembunyikan jeda internet (*lag*) pada game multiplayer:
  - **Authoritative Server:** Server menjadi sumber kebenaran mutlak untuk mencegah kecurangan (**Cheat Resistance**).
  - **Client-Side Prediction:** Client langsung menggerakkan karakter pemain secara lokal saat tombol ditekan tanpa menunggu balasan server.
  - **Server Reconciliation:** Ketika balasan posisi resmi dari server tiba, client membandingkannya—jika meleset, client mengoreksi ke posisi server dan memutar ulang input yang belum diproses.
  - **Rollback Netcode:** Populer di *fighting game*—menggulung balik simulasi beberapa frame jika input lawan baru tiba terlambat, lalu mensimulasikan ulang secara instan ke frame sekarang.
  - **Rubber-Banding (Network):** Karakter mendadak melompat mundur ke posisi server akibat koreksi koneksi yang buruk.

### Interpolation, Extrapolation, Lag Compensation, & Sinkronisasi
- **Entity Interpolation vs Extrapolation (Dead Reckoning):** *Interpolation* merender posisi pemain lain sedikit di masa lalu dengan menghaluskan antara dua paket data; *Extrapolation* menebak posisi ke depan bila paket terlambat datang.
- **Lag Compensation / Rewind:** Di game tembak-menembak, server "memutar balik waktu" beberapa milidetik ke momen pemain menembak untuk mengecek apakah peluru benar-benar mengenai target di layar penembak.
- **Tick Rate, Snapshot Compression / Delta Encoding, Interest Management / Relevancy, Jitter Buffer, Clock Synchronization, Input-to-Photon Latency, & Bandwidth Budget:** Mengatur frekuensi simulasi server per detik (*tick rate*), hanya mengirim perubahan data (*delta*) dan objek sekitar pemain (*relevancy*), serta meredam fluktuasi jaringan (*jitter buffer*).
- **Determinism, Fixed Timestep, Floating-Point Determinism, & Origin Rebasing:** Menjalankan fisika/logika dengan langkah waktu tetap (*fixed timestep*, misal 60Hz) agar hasil simulasi identik di semua mesin, serta menggeser titik pusat koordinat dunia (*origin rebasing*) agar angka *floating-point* tidak kehilangan presisi di peta berukuran masif.

---

## D. Performance & Rendering Pipeline

### Frame Budget, Frame Pacing, & CPU-Bound vs GPU-Bound
- **Inti Konsep:**
  - **Frame Budget:** Jatah waktu maksimum untuk merender satu frame (untuk 60 FPS = `16.6ms`; untuk 120 FPS = `8.3ms`).
  - **Frame Pacing & Percentile Frame Times (p99 / 1% Lows):** Konsistensi jeda antar-frame—rata-rata 60 FPS tetap terasa patah-patah (**Hitches / Stutter**) jika *1% lows* jatuh ke 20 FPS.
  - **CPU-Bound vs GPU-Bound vs Bandwidth/Fill-Rate-Bound:** Mengetahui komponen mana yang menjadi penyumbat (*bottleneck*) lewat **Profiling / GPU Timers**.

### Optimasi Draw Calls, Culling, LOD, Memori, & Shader
- **Draw Calls, State Changes, Instancing / Batching, GPU-Driven Rendering, & Indirect Draws:** Mengurangi jumlah perintah gambar dari CPU ke GPU dengan menggabungkan objek identik (*instancing/batching*) atau menyerahkan keputusan gambar ke GPU.
- **LOD, HLOD, Impostors, Culling, & Hierarchical Z-Buffer (HZB):** Menampilkan model berdetail rendah untuk objek jauh (**LOD / HLOD / Impostors**), dan tidak menggambar objek di luar kamera atau tertutup tembok (**Frustum / Occlusion / Distance Culling**).
- **Streaming, Asset Compression, Shader Precompilation / Permutations, & Register Pressure:** Memuat tekstur/mesh bertahap (*streaming*) dan mengompilasi *shader* di awal agar tidak terjadi *stutter* mendadak saat bermain.
- **Data-Oriented Design / Cache Locality, Memory Pools / Allocation-Free Frames, Job System, Time Slicing, & Async Compute:** Menata data bersebelahan di memori agar ramah CPU cache dan menghindari alokasi memori di tengah frame loop.
- **Overdraw, Dynamic Resolution / Upscaling, Variable Rate Shading (VRS), & Thermal Throttling:** Mengurangi piksel yang digambar bertumpuk (*overdraw*), menurunkan resolusi shading di area pinggir (*VRS*), dan mencegah perangkat kepanasan hingga melambat (*thermal throttling*).

---

## E. Light, Shadows, Materials, Camera, Geometry, Nature & Audio

### Light & Shadows
- **PBR, Linear Colour Space, & HDR Rendering:** Rendering berbasis fisika nyata (*PBR*) dalam ruang warna linear dan rentang kecerahan tinggi (*HDR*) sebelum dipetakan ke layar.
- **Global Illumination (GI):** Simulasi pantulan cahaya tidak langsung antar-permukaan (**Multi-Bounce GI**, **Path Tracing**, **Ray Tracing** dengan struktur akselerasi **BVH / BLAS / TLAS**, **Radiance/Irradiance Cache**, **DDGI**, **Surfels**, **Voxel GI**, **SSGI**, **ReSTIR**, **Importance Sampling**, **Next-Event Estimation**, **Russian Roulette**).
- **Lighting Setup:** **Light/Reflection Probes**, **IBL (Image-Based Lighting)**, **Area Lights**, **Photometric Lights (IES)**, **Light Clustering / Tiled Lighting**, **Emissive Surfaces**, **Caustics**, serta **Sun & Sky Intensity**.
- **Shadows:** **Shadow Maps**, **Cascaded Shadow Maps**, **Virtual Shadow Maps**, **Ray-Traced Shadows**, **PCF / PCSS Soft Shadows**, **Contact Shadows**, **Shadow Bias / Acne / Peter-Panning**, **Ambient Occlusion (SSAO/GTAO/RTAO)**, **Specular Occlusion**, **Bent Normals**, dan **Capsule Shadows**.

### Materials, Reflections, Sky/Air/Water, Geometry, & Nature
- **Materials:** **BRDF**, **GGX / Microfacet Model**, **Multi-Scatter**, **Clear Coat**, **Sheen**, **Anisotropy**, **Subsurface Scattering (SSS)** (kulit/lilin tembus cahaya), **Translucency / Transmission**, **Thin-Film Interference**, **Fresnel**, **Roughness / Metalness**, **Normal / POM / Displacement / Detail / Triplanar Mapping**, **Texture Bombing (Anti-Tiling)**, **Decals**, **Weathering / Wetness / Snow Masks**, **Texel Density**, **Virtual Texturing**, **Photogrammetry**, dan **Material Layering**.
- **Reflections & Atmosphere:** **SSR (Screen-Space)**, **Ray-Traced**, **Planar**, **Box-Projected Probes**, **Glossy**, **Hybrid Reflections**; serta **Atmospheric Scattering**, **Aerial Perspective**, **Volumetric Fog / Clouds (Froxels)**, **God Rays**, **Participating Media**, **Height Fog**, **Rain**, **FFT Ocean / Foam / Shoreline Wetness**, **Underwater Absorption**, dan **Refraction**.
- **Geometry & Nature:** **Virtualized Geometry / Meshlets**, **Mesh Shaders**, **Alpha-to-Coverage**, **Alpha Testing vs Blending**, **Order-Independent Transparency**, **Hair/Fur Strands**, **Cloth Simulation**, **Skinning / Blend Shapes**, **Silhouette Detail**, **Bevelled Edges**; serta **Foliage Translucency**, **Wind Animation**, **Procedural Scattering**, **Biomes**, **L-Systems / Space Colonization**, **Leaf Litter**, **Terrain Blending**, dan **Erosion / Hydrology**.

### Camera & Post-Processing
- **Tone Mapping (ACES / AgX), Exposure / Eye Adaptation, Colour Grading / LUT, & White Balance:** Mengubah nilai cahaya HDR menjadi warna layar yang natural dan sinematik.
- **Efek Lensa & Anti-Aliasing:** **Physical Camera (Aperture/Shutter/ISO)**, **Depth of Field / Bokeh**, **Motion Blur**, **Bloom**, **Lens Flare**, **Chromatic Aberration**, **Vignetting**, **Film Grain**, **Lens Distortion**, **Halation**; serta teknik penghalus tepi dan upscaling (**TAA / TAAU**, **MSAA / FXAA / SMAA**, **Motion Vectors**, **Denoising SVGF**, **Mip Mapping**, **Anisotropic Filtering**, **Blue Noise / Dithering**) sambil mengendalikan artefak **Ghosting**, **Disocclusion**, **Specular Aliasing**, dan **Temporal Flicker**.

### Audio
- **Spatial Audio / HRTF, Occlusion / Obstruction, Reverb Zones, Doppler Effect, Ambience Beds, Randomized Pitch/Volume Variation, Audio LOD, Adaptive Music, & Voice Limiting:** Menjadikan suara terasa berasal dari ruang 3D nyata, teredam saat terhalang tembok, bergema sesuai ruangan, dan tidak membebani CPU dengan membatasi jumlah suara bersamaan.

---

## F. Production & Quality (Game & Graphics QA)

- **Kill Switches / Feature Flags, A/B Captures, Blind Review, Reference Matching, & Look Development:** Mengunci kualitas visual terhadap foto referensi nyata dan mengevaluasi perubahan grafis tanpa bias.
- **Telemetry / Heatmaps, Playtesting, Crash Reporting, Bisecting Regressions (`git bisect`), & Visual Regression Testing:** Melacak area di mana pemain sering mati/macet, menemukan commit penyebab turunnya FPS, dan mencegah bug visual masuk ke rilis.
