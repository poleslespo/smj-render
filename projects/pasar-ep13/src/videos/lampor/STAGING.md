# STAGING — Ep.12 "Keranda yang Tak Pernah Pulang Kosong" (Lampor)

Naskah: `~/workspace/goals/setan-malam-jumat-horror-animation-shorts/hidden_files/ep-12-lampor/naskah-ep12.md`
(33 baris, DISETUJUI user 2 Des 2026). Target tayang: Jumat 4 Des 2026 18.30 WIB.
Set: `vworld.ts` (VillageWorld) · Tokoh: `galih3d.ts`, `sastro3d.ts`, `lampor3d.ts` · Still: `story12.ts`.

## ATURAN USER YANG TERKUNCI UNTUK EPISODE INI (2 Des 23:12, berlaku umum)

1. **TEMPAT PINDAH-PINDAH mengikuti narasi** — tidak ada satu lokasi/sudut yang
   mendominasi runtime. Peta lokasi wajib dipakai SEMUA (lihat tabel zona di bawah).
2. **Cerita TIDAK dipangkas** — 33 baris utuh; panjang video mengikuti isi
   sampai cerita tersampaikan penuh. Tidak ada baris yang dipotong demi runtime.
3. **Horor harus terasa; inti cerita NYAMPE** — jumpscare L24 satu beat yang
   didesain: bangun tegang → HENING → pengusung muncul MENDADAK di depan wajah
   Galih + sting khas + jolt kamera satu frame, sinkron di frame yang sama.
4. Semua aturan produksi berdiri lainnya berlaku penuh: format Ep.11+ (warna
   vivid sesuai warna asli, view lebar, tanpa shot hitam, tokoh baru prosedural,
   gerakan hidup terus kecuali beat hening), adegan = cerita persis, kamera
   grammar Ep.11 (kunci + hard cut; zoom hanya bertujuan), gate tempo narasi
   2,2–3,0 k/d (Charon WEB; pool API 3.8 DILARANG untuk SMJ).

## GEOGRAFI (vworld.ts — z membesar ke UTARA)

- Jalan tanah desa: x −3,6..3,6 · z −64 (selatan) .. +46 (utara), tanah dengan
  dua alur roda + batu berserak. Tanah pekarangan cokelat di kedua sisi.
- Rumah-rumah (dinding menghadap jalan, |x| pusat 9,6): barat z −38, −24, −8,
  +8, +24 · timur z −30, −14, +18, +34 — warna dinding/atap/pintu bervariasi
  (aturan variasi: bukan klon). **Rumah PAK DANU: timur z +4 — pintu HIJAU pudar
  #4a7a5c + beranda (2 tiang + atap kecil) + bangku** — satu-satunya rumah
  berberanda; terbaca sebagai "rumah itu" dari jauh.
- **16 jendela** terdaftar sebagai kartu nyala (indeks di story12.ts): menyala
  hangat + kolam cahaya di pekarangan; padam = kartu gelap. L10 dipentaskan
  dengan jendela padam SATU PER SATU menyusuri jalan (bukan serentak).
- **Pos ronda** barat (−6,2, −20): bale kayu panggung, lantai atas y 0,55,
  bangku/bale tidur atas y 0,95, dinding setengah di barat/utara, kentongan
  tergantung di tiang depan, lampu damar menyala di dalam (titik hangat tetap),
  tangga batu kecil di sisi jalan. Pohon rindang besar menaungi dari barat.
- Motor kurir Galih terparkir di (3,6, −22,5), box antar oranye di rak belakang.
- Tiang listrik timur x 5,4 di z −44, −20, +4, +28; dua lengan lampu jalan
  (MATI malam ini — desa gelap gulita sesuai aturan jam 23.00).
- Siluet MERAPI jauh di utara (kartu z +105, profil kawah) + punggungan lebih
  dekat (z +88); bulan + ±340 bintang; langit malam biru tua, TIDAK hitam pekat.
- Rig MALAM: fog #0a101d (14–82), kunci bulan dari tenggara. Rig PAGI: terang,
  warna asli benda (L31).

## PETA ZONA — lokasi per kelompok baris (WAJIB semua terpakai)

| Zona | Tempat | Baris |
|---|---|---|
| A | Wide desa + deretan rumah (jalan membentang, lampu jendela menyala) | L01–02 |
| B | Pos ronda (dialog Sastro–Galih; Sastro duduk di bale) | L03–05, L22, L27–30 |
| C | Jalan desa memandang ke SELATAN (arah asal rombongan: Laut Selatan) | L06–08 |
| D | Titik Galih menunggu di tepi jalan + rumah-rumah padam satu-satu | L09–12 |
| E | Jalan arah datangnya rombongan (memandang selatan, rombongan mendekat) | L13–16 |
| F | Depan rumah Pak Danu (rombongan berhenti; pagi harinya) | L17–21, L31 (PAGI) |
| G | Tepi jalan tempat tiarap + keranda lewat tepat di atas | L23–26 |
| H | Tanah tempat Galih jatuh (bekas congkelan pikulan) | L33 (penutup; L32 di B) |

Rute rombongan TETAP (sesuai kanon + naskah): muncul jauh di selatan
(z ≈ −52) → terbang ke utara di tengah jalan → BERHENTI di depan rumah Pak
Danu (z +4) sesaat → lanjut ke utara → berbalik pulang ke selatan RENDAH dan
BERAT (sudah berisi) → lewat tepat di atas Galih yang tiarap (zona G, sekitar
z −6) → hilang ke selatan. Keranda KOSONG terbang tinggi (float ±0,48),
BERISI terbang rendah (float ±0,20) + pengusung lebih membungkuk.

## TOKOH

- **Galih** (galih3d.ts) — pengantar paket malam ±24: jaket kurir ORANYE
  #d8542e + strip reflektif perak di dada, topi navy, box paket kardus
  (lakban menyilang + label putih) digendong lengan kiri pada pose carry;
  ponsel di tangan kanan = senter (kerucut cahaya dari tangan, pola Ep.11).
  Pose: stand, laugh (L03), walk, senter, phone, record (L15, ponsel tinggi),
  frozen, jatuh (L24/25), tiarap (L23 — seluruh figur dipitch ke depan di
  pitchG, tangan menutup kepala). Box dianggap DILETAK saat
  phone/record/jatuh/tiarap — prop box tergeletak di tanah dekat titik
  tunggu wajib muncul di planner Fase C untuk kontinuitas.
- **Kakek Sastro** (sastro3d.ts) — penjaga pos ronda ±70: bungkuk dalam
  permanen, kemeja BATIK cokelat (tekstur kanvas), SARUNG kotak hijau
  (rok kerucut di pinggang + paha sewarna), sandal, peci hitam, kumis +
  jenggot dagu abu-abu, KACAMATA bulat. Pose: stand, talk, sit (di bale,
  sitY 0,40 di atas lantai 0,55 = pinggul tepat di bangku 0,95), walk,
  shout (L22), pull (L25 — menarik Galih tiarap), whisper (L27).
- **Rombongan Lampor** (lampor3d.ts) — 4 pengusung jangkung ±2,0 m: jubah
  lathe nyaris hitam (#1e2026/#232028), kepala tertunduk berkerudung dengan
  WAJAH = cakram hitam kosong (gelap OLEH DESAIN, tanpa fitur muka sama
  sekali — kebalikan tokoh berwajah, disengaja sesuai kanon: pengusung
  lampor tak pernah terlihat jelas), tangan abu pucat menggenggam pikulan.
  Keranda: 2 pikulan bambu (cincin buku terlihat) + platform anyaman +
  kain putih menjuntai di sisi. KOSONG: kain lipat + bantal kecil.
  BERISI: sosok kain kafan terikat 3 tali + simpul di kepala.
  **BearerSolo** = pengusung yang sama sendirian, skala 1,09 — jumpscare L24.
- Pak Danu TIDAK tampil (hanya disebut) — rumahnya yang "berbicara".

## STILL KUNCI (story12.ts STILLS12 — gerbang Fase A)

0. **S1 wide (L17)**: dari ujung selatan jalan memandang utara — semua
   jendela PADAM, keranda kosong terbang datang dari selatan, Galih di
   kanan frame merekam dengan ponsel tinggi. Merapi siluet di ujung jalan.
1. **S2 JUMPSCARE (L24)** = `JUMPSCARE12`: pengusung solo TEPAT di depan
   wajah Galih (0,75 m), Galih frozen + senter menyorot ke atas jubahnya;
   keranda berisi menggantung rendah di latar. Planner Fase C WAJIB
   mereproduksi staging ini persis di frame pertama L24.
2. **S3 dialog (L05)** di pos ronda: Sastro duduk bercerita, Galih berdiri
   mendengar — KEDUA wajah terbaca kamera (aturan dialog Ep.11).
3. QC4: keranda berisi dekat (kafan terikat terbaca jelas).
4. QC5: PAGI di rumah Pak Danu (warna asli di cahaya pagi).

## FASE B/C (ringkas — detail di naskah tugas)

- Narasi: 33 baris Charon WEB (AI Studio, akun ranggaradiaputra692; style
  HANYA di kolom style). Verifikasi file tersimpan lokal + tempo 2,2–3,0
  k/d per baris + transkrip 2 model. Pool API 3.8 DILARANG; API 2.5 hanya
  cadangan dan temponya diukur sebelum dicampur.
- Mix: derit pikulan bambu + gamelan samar (CC0 Freesound), bed malam desa,
  HENING sebelum L24, sting jumpscare khas pola Ep.9–11 + sub-drop sinkron
  frame pertama L24. Caption ASS pola Ep.11 (pengaman lebar PIL + clamp).
- Render: GitHub Actions render3d.yml (JANGAN campur Box). Master
  1080×1920 + preview 720p. QC audit penuh pola Ep.11 v3.
- JANGAN upload apa pun. Target tayang Jumat 4 Des 18.30 WIB.
