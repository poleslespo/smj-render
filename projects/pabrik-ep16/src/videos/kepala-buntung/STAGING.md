# Ep.11 "Langkah yang Tak Pernah Absen" (Kepala Buntung) — STAGING LOCK

Status tahap ini: tokoh + set + 3 still kunci + TIMING FINAL + STAGING PENUH 33 baris (2 Des 2026).
- Timing: `src/videos/kepala-buntung/timing11.ts` + `timing11.json` (generator `scripts/gen-timing11.mjs`). TOTAL 4482 frame = 149,4 dtk @30 fps. Lead-in 24f, jeda 11f antar-baris, TAHAN HENING 56f (1,87 dtk) setelah L23 — frame pertama L24 (jumpscare) = frame 3009.
- Narasi timed (atempo ke target 2,6 kata/detik, semua tempo akhir dalam band 2,2–3,0): `out/kepala-buntung/narasi-timed/line-01..33.wav`. L09 FINAL = take API-v3 (3,37 dtk, 2,67 kata/detik, "koridor" terverifikasi Whisper small+medium) — take lama dibackup `narasi-web/line-09-v2.wav`. 12 baris di-atempo: L02, L04, L07, L10, L14, L15, L17, L19, L24, L25, L26, L32.
- Staging penuh: `story11.ts` (stageAt11 / camAt11 / dofAt11 / swayAt11) + `eworld11.ts` (KepalaEpisodeWorld) + `Episode11.tsx`, komposisi Remotion `KepalaEp11` (TOTAL 4482f). 2–3 sub-shot per baris, kamera LOCKED hold + hard cut; view lebar dominan; rute Hendrik terkunci (gerbang → halaman → tangga → koridor → tiap pintu kelas → pintu aula).
- Jumpscare L24: frame pertama = S2/JUMPSCARE11 persis (tanpa offset); jolt kamera di-render pada frame 3010–3018 (9 frame, decaying) — flinch operator sesudah reveal; sting (mix) jatuh persis di frame 3009. L23b + gap hening dibekukan via swayAt11 = 0 (napas/getar/api lentera berhenti).
- Tangga: `stairWalk` — y mengikuti anak tangga (stairY, naik halus tiap tread); kaki IK mendarat di tread nyata. Pass-through tumpukan kursi L10 terjadi DI DALAM CUT (sub0 mendekat, sub1 sudah lewat) — tanpa clipping terlihat.
- Gelindingan L16/L26 hanya suara: tidak ada prop bola di set; visual = pintu + celah bawah pintu. Jangan dipalsukan dengan objek.
Naskah: `~/workspace/goals/setan-malam-jumat-horror-animation-shorts/hidden_files/ep-11-kepala-buntung/naskah-ep11.md` (33 baris).

## Geografi (sworld.ts, jangan digeser tanpa memperbarui file ini)
- Sumbu: z membesar ke utara. Halaman di selatan (z negatif), gedung di utara.
- **Halaman** y=0: paving x −14..14, z −36.5..−8.4; gerbang z −36 (pilar x ±1.9); pos penjaga (7.5, −32.5); tiang bendera (5.5, −20); lampu halaman (±6, −24); pohon (−9.5,−26), (10.5,−27), (−11.5,−15), (12,−17).
- **Podium** gedung: lantai FY = 0.86 (lantai kolonial ditinggikan). Podium x −13.4..13.4, z −9.6..40.2.
- **Tangga masuk**: 5 anak tangga (naik 0.17/biji), z −14.1..−9.6, lebar x ±1.7, rel kayu miring kedua sisi. Inilah "tangga" rute hantu — tokoh yang naik tangga BENAR-BENAR melangkah anak demi anak (aturan adegan sesuai cerita persis).
- **Teras** z −9.6..−8.2 di depan fasad (z −8.2). Pintu masuk ganda tengah x ±0.9. Papan "SEKOLAH WIJAYA" di atas portico.
- **Koridor** x −2.05..2.05, z −8.2..26, plafon abs 4.05. Pintu barat: KELAS VII z −3, KELAS VIII z 3, KELAS IX z 9.5. Pintu timur: RUANG GURU z −2, PERPUSTAKAAN z 6, LAB IPA z 14. Jam dinding 22.55 di dinding ujung utara (z 25.97, x 1.55).
- **Kelas IX (kelas lama)**: interior x −8.6..−2.25, z 5.5..13.5. Papan tulis di dinding barat (x −8.49) bertulis kapur ejaan lama "DJOEM'AT / 2 DESEMBER 2026" — petunjuk L18. Meja guru di ujung barat, bangku siswa 2×3, tumpukan kursi di sudut NE ruangan.
- **Aula**: x −6.6..6.6, z 26.2..39.6, plafon 5.6. Pintu ganda di z 26.16 (engsel di x ±0.95, membuka KE DALAM aula; `aulaDoorDeg`). Panggung z 35.2..39.6, atas 1.46 — kepala Hendrik disembunyikan DI BAWAH panggung. Tirai merah di dinding belakang. Papan tulis aula di dinding timur (x 6.49, z 28.9..32.5) — residu L33. Tumpukan kursi di dinding barat (z 28.2, 30.4).
- **Kursi koridor** (state `chairsState`): `block` = tumpukan penghalang L09–L10 di z ±12; `neat` = tumpukan rapi menempel dinding timur L11 (z 12.4); `none`.

## Rute Hendrik (terkunci oleh naskah)
Gerbang (z −36) → halaman → tangga masuk → teras → pintu masuk → koridor ke utara → berhenti sebentar di TIAP pintu kelas (z −3, 3, 9.5 barat; ia juga melewati pintu timur) → berhenti LAMA di pintu aula (z 26). Langkah selalu pukul 23.00. Ia tidak menyerang — hanya mengulang keliling periksanya.

## Tokoh (semua prosedural 3D in-scene, pola trio Ep.10)
- **Satria** (`satria3d.ts`): TU ±28, kemeja biru muda LENGAN PENDEK, celana hitam, lanyard + kartu ID, rambut belah samping. Prop: map berkas (tangan kiri), ponsel + senter (tangan kanan). Pose: stand, laugh, walk, senter, phone, crouch, open, frozen, jatuh (L25 terduduk membeku), stack.
- **Pak Darto** (`darto3d.ts`): penjaga ±62, jaket hijau tua lusuh TERBUKA di atas kaos oblong, peci hitam, kumis PUTIH, bungkuk permanen. Prop: gantungan kunci besar (tangan kiri), senter (tangan kanan). Pose: stand, talk, walk, keys, senter.
- **Meneer Hendrik** (`hendrik3d.ts`): TANPA KEPALA — tidak ada grup kepala sama sekali; kerah tinggi jas menutup leher, ditutup cakram kain gelap. TANPA darah/gore, tanpa material kulit di atas bahu. Jas wol abu-abu gelap kolonial + dasi + kemeja putih, sepatu bot tinggi. Lentera minyak di tangan kanan: api emissive + PointLight hangat NYATA yang ikut tangan + pool cahaya di lantai (di eworld). Pose: stand (berhenti memeriksa), walk (rute, lentera memimpin, lengan kaku), raise (L24).

## Still kunci (story11.ts `STILLS11`)
- **Frame 0 — S1 wide halaman (L20)**: kamera dekat gerbang (3.1, 1.75, −33.8) → fasad; Satria sendirian di tengah halaman (0, −19.5) menghadap gerbang. View lebar dominan.
- **Frame 1 — S2 JUMPSCARE L24, FRAME PERTAMA**: Satria (0, −16.2) baru berbalik ke gedung, senter menyala (frozen, tremble); Hendrik SUDAH berdiri 1.05 m di depannya (0.05, −15.15) menghadap Satria, pose `raise` — lentera terangkat setinggi kepala. Kamera di bahu kanan Satria (1.05, 1.62, −17.9). **Efek kamera kaget + sting jumpscare jatuh PERSIS di frame ini pada tahap mix — tidak sebelum/sesudah.** Inilah satu-satunya jumpscare episode ini (anatomi: bangun L20–L22 ≥10 dtk → reda/hening akhir L23 1–2 dtk → frame ini → aftermath L25 Satria jatuh terduduk).
- **Frame 2 — S3 dialog L04 (teras)**: Darto (−0.62, FY, −8.85) pose talk, Satria (0.58, FY, −8.8) memegang map; KEDUA wajah ke kamera (aturan dialog Ep.10 v3). Lampu teras hangat di belakang mereka.
- Frame 3–4: QC internal saja (kelas pagi, aula pagi) — bukan deliverable.

## Aturan produksi yang berlaku (dari Ep.10, jangan dilanggar)
Format Ep.11+: ±2,5 menit/33 baris; cerita mengalir nyambung; view lebar dominan; tokoh selalu bergerak (kecuali beat hening yang didesain); pencahayaan terbaca (tidak ada shot hitam — fill subjek di eworld); warna vivid sesuai warna asli (TONE.uSat 1.22 + grade malam v3); adegan sesuai cerita PERSIS (naik tangga = melangkah anak tangga); pose grounded — kaki IK menapak, duduk hanya di kursi nyata, tidak menembus benda; zoom hanya bermaksud (jumpscare memakai jolt singkat di frame L24 saja).
