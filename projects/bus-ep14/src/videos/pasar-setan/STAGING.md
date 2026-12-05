# STAGING — Ep.13 "Pasar yang Tak Pernah Sepi" (Pasar Setan Gunung Lawu)

Naskah: `~/workspace/goals/setan-malam-jumat-horror-animation-shorts/hidden_files/ep-13-pasar-setan/naskah-ep13.md`
(33 baris, 354 kata, DISETUJUI user 3 Des 2026 — termasuk arah wujud penjual gaib).
Target tayang: Sabtu 5 Des 2026 18.30 WIB.
Set: `mworld.ts` (MountainWorld) · Tokoh: `bimo3d.ts`, `laras3d.ts`, `dimas3d.ts`,
`wiryo3d.ts`, `penjual3d.ts` · Still: `story13.ts`.

## ATURAN USER YANG TERKUNCI UNTUK EPISODE INI

1. **TEMPAT PINDAH-PINDAH mengikuti narasi** — peta zona di bawah wajib
   dipakai SEMUA; tidak ada satu lokasi/sudut yang mendominasi runtime.
2. **Cerita TIDAK dipangkas** — 33 baris utuh; panjang video mengikuti isi.
3. **Horor harus terasa; inti cerita NYAMPE** — jumpscare L24 satu beat
   yang didesain: bangun tegang (L14–22) → HENING (L23) → penjual gaib
   muncul MENDADAK tepat di depan wajah Bimo + sting khas + jolt kamera
   satu frame, sinkron di frame yang sama.
4. **STANDAR KUALITAS BARU (direktif user 3 Des — pelajaran Ep.12):**
   - **FOKUS DOF di BIDANG TOKOH** di setiap shot — titik fokus adalah
     titik di tubuh subjek, bukan tebakan koordinat; tokoh subjek TIDAK
     BOLEH lebih lembut dari latarnya. (Ep.12: 12 sub-shot blur.)
   - **PAKAIAN = SATU VOLUME MENYAMBUNG** — tidak ada panel/flap kain
     terpisah yang bisa terbaca sobek/robek. (Kasus sarung Ep.12; di
     episode ini tidak ada tokoh bersarung sama sekali.)
   - **RAMBUT = MASSA** yang jelas terbaca sebagai rambut di bawah
     topi/kupluk/ikat kepala — BUKAN beberapa garis helai. (Keluhan
     user soal Galih Ep.12.)
   - Setiap tokoh (termasuk figuran) punya WAJAH; pose menapak tanah;
     tidak ada shot hitam; warna sesuai warna asli benda; gerakan
     hidup terus kecuali beat hening L23.
5. Semua aturan produksi berdiri lainnya berlaku penuh: format Ep.11+
   (warna vivid sesuai warna asli, view lebar), adegan = cerita persis,
   kamera grammar Ep.11 (kunci + hard cut; zoom hanya bertujuan; jolt
   hanya di jumpscare), gate tempo narasi 2,2–3,0 k/d (Charon WEB;
   pool API 3.8 DILARANG untuk SMJ).

## KANON PASAR SETAN (riset: Solopos/Espos, skripsi UMS, BSI News)

- Di Pos 5 jalur Candi Cetho, Gunung Lawu, ada sabana kosong yang
  dipercaya pasar gaib ("Pasar Setan"/"Pasar Dieng"): keramaian pasar
  TERDENGAR tapi tak ada apa pun yang terlihat.
- Satu suara gaib menawarkan dagangan: "Beli apa, Dik?" — siapa
  mendengarnya WAJIB menyahut seolah membeli (ambil daun/batu di
  sekitar sebagai "belanjaan") lalu melempar uang ke arah suara.
- TIDAK BOLEH menawar. TIDAK BOLEH mengabaikan.
- Rombongan TIDAK BOLEH ganjil — yang ganjil akan "digenapkan".
- **Pasar itu sendiri TIDAK PERNAH divisualkan** (tidak ada lapak,
  tidak ada kerumunan): kehadirannya = suara + jejak lingkungan
  (rumput bergerak sendiri, batu bergeser, bayangan lewat, dingin).
  Satu-satunya wujud visual = PENJUAL GAIB (lihat tokoh).

## GEOGRAFI (mworld.ts — z membesar ke UTARA, menanjak)

- **BASECAMP** (tanah lapang z −31..−13): WARUNG Pak Wiryo di barat
  (−5,2, −22), menghadap TIMUR — meja konter di x −3,92, Wiryo berdiri
  di belakangnya (x ≈ −4,75), rak toples di dinding belakang, lampu
  gantung hangat = jantung cahaya basecamp. GAPURA candi bentar di
  (0,8, −15,5) — dua menara batu berundak terbelah di tengah; PAPAN POS
  "BASECAMP CANDI CETHO" di (3,4, −16,8); dua tenda (oranye, biru) di
  timur; pohon rindang mengelilingi.
- **JALUR** dari gapura ke utara: tiga segmen tanah membentuk S
  (0,8,−15) → (0,2,−6) → (−0,6,2) → (0,4,9); pinus cemara + batu di
  sepanjang jalur; kabut tipis pegunungan (fog 16–95).
- **SABANA POS LIMA** (z +8..+84, x −48..+48): padang rumput LUAS —
  view lebar wajib. Batu berserakan, rumpun rumput, penanda POS 5 di
  (2,8, +13). **Titik pasar/trio ≈ (0,5, +22)** — tengah sabana, jauh
  dari apa pun. Puncak Lawu siluet menutup utara (kartu z +135) +
  punggungan z +108; bulan + ±380 bintang; langit biru tua, TIDAK
  hitam pekat. Pohon hanya di tepi jauh — tengah sabana langit terbuka.
- Rig MALAM saja: kunci bulan dari tenggara; lampu warung hangat
  (PointLight −4,7, 1,7, −22); kerucut cahaya headlamp Bimo / ponsel
  (sistem cone+pool pola Ep.12).

## PETA ZONA — lokasi per kelompok baris (WAJIB semua terpakai)

| Zona | Tempat | Baris |
|---|---|---|
| A | Wide sabana Pos Lima (hook: pasar ramai, sabana kosong) | L01–02 |
| B | Basecamp — warung Pak Wiryo (aturan disampaikan) | L03–08 |
| C | Jalur malam (bertiga menanjak, Bimo merekam) | L09–10 |
| D | Sabana tiba + foto bertiga | L11–13 |
| E | Sabana — pasar TAK TERLIHAT mengelilingi (suara + jejak) | L14–22 |
| F | Hening + JUMPSCARE (penjual muncul di depan wajah Bimo) | L23–24 |
| G | Sabana sesudah (Bimo jatuh, ditarik Laras, keramaian menjauh) | L25–26 |
| H | Warung saat turun (Wiryo menjelaskan twist) | L27–30 |
| I | Kebiasaan baru Bimo + foto empat orang (residu) | L31–33 |

## TOKOH (semua BARU, prosedural in-scene)

- **Bimo** (bimo3d.ts) — pendaki skeptis ±25: jaket gunung biru petrol
  #2b5f7a (satu lathe), CARRIER besar di punggung (badan rounded +
  tutup + kantong samping + tali oranye + matras gulung), HEADLAMP
  (band + kotak lampu + lensa terang — sumber cone episode), rambut
  MASSA padat hitam di bawah band headlamp, ponsel di tangan kanan
  (pose record/phone), KOIN di tangan kanan khusus pose throw.
  Pose: stand, walk, laugh (L07), record (L10), phone, bargain (L20),
  throw (L22), frozen, jatuh (L25).
- **Laras** (laras3d.ts) — pendaki perempuan ±24: jaket mustard
  #d9a03c, KUPLUK rajut marun #7a2e35 + pompom (siluet beda total dari
  tokoh perempuan lama), rambut MASSA cokelat tua model bob sampai
  bahu di bawah kupluk, carrier kecil hijau. Pose: stand, walk, dengar,
  lempar (L18 — menyahut membeli dengan BENAR: daun di tangan kiri,
  koin dilempar tangan kanan), tarik (L25), foto.
- **Dimas** (dimas3d.ts) — pendaki ketiga, badan lebih BERISI (torso
  ×1,12), jaket hijau army #4a6741, rambut KERITING sebagai satu MASSA
  gugusan sphere, tas selempang kecil, ponsel di tangan kanan — dialah
  yang memotret (L13 selfie: lengan terulur penuh). Pose: stand, walk,
  selfie (L13), frozen, foto (meninjau hasil foto).
- **Pak Wiryo** (wiryo3d.ts) — penjaga warung ±62: kemeja polos pudar
  khaki #9a8a70 (satu lathe, untucked), CELANA panjang #3f3a33 (BUKAN
  sarung — pelajaran Ep.12), sandal, bungkuk RINGAN, rambut abu MASSA
  di samping/belakang dengan ubun BOTAK, kumis abu, TANPA peci dan
  TANPA kacamata (beda total dari Sastro). Pose: stand, talk, tunjuk.
- **PENJUAL GAIB** (penjual3d.ts) — WUJUD SETAN episode ini, arah
  disetujui user: pedagang pasar zaman dulu. IKAT KEPALA kain cokelat
  (torus pipih + cakram atas + simpul + ekor kain kaku), BAJU LURIK
  (lathe bertekstur garis vertikal cokelat-krem), WAJAH PUCAT #d6cbb8
  — kurus, mata cekung dengan kelopak berat, mulut garis tipis;
  bungkuk ringan; BAKUL anyaman di tangan kiri; DAUN hijau di tangan
  kanan. Tampil PENUH hanya di: jumpscare L24 (pose "tawarkan" —
  lengan kanan terulur mengulurkan daun, kepala level, mata terbuka)
  dan foto L33 (pose "foto" — tangan terangkat menawarkan). Di baris
  lain ia TIDAK tampil sama sekali — pasar bekerja lewat suara saja.

## STILL KUNCI (story13.ts STILLS13 — gerbang Fase A)

0. **S1 wide sabana (L11)**: dari tepi selatan sabana memandang utara —
   padang rumput luas, puncak Lawu, bertiga kecil tiba dengan cone
   headlamp Bimo. Fokus di kedalaman trio, cInf 3 (deep focus).
1. **S2 dialog basecamp (L05)** di warung: Wiryo di belakang konter
   menyampaikan aturan, bertiga mendengar di depan konter — SEMUA
   wajah terbaca (aturan dialog), lampu warung hangat.
2. **S3 foto bertiga (L13)**: bertiga merapat di tengah sabana, Dimas
   mengulurkan ponsel, kilat menyala — shot terbaca sebagai foto yang
   sedang diambil; Bimo tertawa "pasarnya sedang tutup".
3. **S4 JUMPSCARE (L24)** = `JUMPSCARE13`: Bimo membeku di tengah
   putaran menoleh; penjual gaib SUDAH berdiri 0,7 m di depan
   wajahnya, mengulurkan daun; headlamp Bimo menyorot lurik + wajah
   pucatnya. Kamera diagonal depan-kiri (pelajaran S2 Ep.12: jangan
   di sumbu kedua tokoh). Planner Fase C WAJIB mereproduksi staging
   ini persis di frame pertama L24.
4. **S5 foto empat (L33)**: foto itu sendiri dari POV ponsel — bertiga
   terkena kilat, dan di belakang bahu Laras sosok KEEMPAT berdiri
   dengan tangan terangkat menawarkan; wajah pucatnya tetap terbaca
   meski lebih redup (di tepi kilat).

## PELAJARAN FASE A (terbukti di still — jangan diulang di Fase C)

- **Kamera memandang UTARA (+z): TIMUR (+x) tampil di KIRI frame, BARAT
  di KANAN** — hitung lebar grup dengan cermin ini; grup ±2 m butuh
  kamera ≥4,5 m + fov ≥50 potret, kalau tidak tokoh tepi terpotong
  (Dimas hilang di 2 putaran still).
- **Tokoh yang SALING BERHADAPAN difoto dari SAMPING (sumbu tegak
  lurus)** — kamera di selatan melihat punggung penjual; S4 final =
  kamera due-west, profil-ke-profil.
- **Cone headlamp sudutnya TETAP** (mulut 1,02 m pada skala panjang
  4,6): lemparan pendek (<1 m) jadi "kap lampu" raksasa. coneTo S4
  SENGAJA diteruskan melewati wajah penjual sampai (0,75, 1,35, 19,6)
  — berkas harus MENEMBUS target seperti senter asli.
- **Cangkang rambut sphere-segment WAJIB punya celah phi di depan**
  (phiStart π/2+0,95, panjang 2π−1,9): band 360° melintasi wajah
  persis di ketinggian mata (kasus "band biru" Wiryo).
- **Massa rambut samping kepala: skala ≤ (0,14–0,17, ±0,5, ±0,6)** —
  ellipsoid 0,19 yang lebih besar terbaca sebagai bola/balon menelan
  kepala (kasus penjual putaran 1–2).
- Warung: lampu gantung di ATAS KONTER (-4,35, 1,82, -22,15), bukan di
  kepala Wiryo; kamera dialog dari TENGGARA — dinding sisi utara
  warung menelan frame dari arah timur-laut.

## FASE B/C (ringkas — detail di naskah tugas)

- Narasi: 33 baris Charon WEB (AI Studio, akun ranggaradiaputra692;
  style HANYA di kolom style). Verifikasi file tersimpan lokal +
  tempo 2,2–3,0 k/d per baris + transkrip 2 model. Pool API 3.8
  DILARANG; API 2.5 hanya cadangan dan temponya diukur sebelum dicampur.
- Suara pasar (Fase C): keramaian pasar CC0 (denting uang, timbangan,
  tawar-menawar samar tanpa kata jelas) mengelilingi L14–22, berhenti
  SEKETIKA di L21 akhir → HENING total L23 → sting jumpscare khas pola
  Ep.9–12 + sub-drop sinkron frame pertama L24. Suara penjual TIDAK
  diisi suara — "Beli apa, Dik?" dibacakan narator (satu narator utuh).
- Mix: bed malam pegunungan (angin sabana, jangkrik jauh), langkah di
  rumput, bunyi kilat ponsel L13. Caption ASS pola Ep.11/12 (pengaman
  lebar PIL + clamp).
- Render: GitHub Actions render3d.yml (JANGAN campur Box). Master
  1080×1920 + preview 720p. QC audit penuh pola Ep.11 v3 + SAPUAN
  FOKUS per sub-shot (standar baru #1) sebelum preview dikirim.
- JANGAN upload apa pun. Target tayang Sabtu 5 Des 18.30 WIB.
