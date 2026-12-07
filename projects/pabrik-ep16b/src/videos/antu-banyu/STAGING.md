# Ep.15 — "Tali yang Tak Pernah Kering" (Antu Banyu — Sungai Musi)

Staging source of truth. Naskah final: `~/workspace/goals/setan-malam-jumat-horror-animation-shorts/hidden_files/ep-15-antu-banyu/naskah-ep15.md` (33 baris, 360 kata, Charon). Fase A selesai: naskah + tokoh + set + 4 still kunci. Narasi/render/upload = Fase B/C. Tayang target: Senin 7 Des 2026 18.30 WIB (slot harian setelah Ep.14).

## Inti cerita (satu kalimat)

Seorang pemancing skeptis menguji aturan "putuskan tali bila kail tersangkut saat magrib" dengan taruhan dan penanda benang merah, tetapi yang memegang ujung talinya dari bawah air adalah tangan Antu Banyu — semalaman ia bukan memancing, melainkan sedang dipancing.

## Kanon (riset di naskah-ep15.md — Jurnal Bahasa 4(2) 2022; Kalpataru Univ. PGRI Palembang; Liputan6/Ali Hanafiah)

- Antu Banyu menghuni Sungai Musi; muncul saat air pasang / menjelang magrib.
- Tanda: bau amis tiba-tiba, permukaan tenang padahal bawahnya berputar, lendir tak dikenal di tangga kayu rumah tepian.
- Aturan pemancing: kail tersangkut saat magrib → PUTUSKAN tali, jangan ditarik, jangan menyelam. Sangkutan = cara Antu Banyu memancing manusia.
- Wujud: perpaduan manusia dan siamang/kera kecil — bulu panjang tebal, rambut hitam panjang berlendir, mulut monyong, gigi tajam, kuku panjang; berlendir, berbau amis.
- DILARANG: detail gore folklor (dibuang total), versi asal-usul putri terjun, korban teridentifikasi, ritual/pesugihan. Kengerian dari perilaku (memegang tali, memainkan korban, menyembul tanpa suara).

## Kesegaran konsep (arahan user 5 Des — TIDAK mengulang Ep.13/14)

- Uji skeptis: taruhan nelayan + penanda BENANG MERAH + hafalan kedalaman tiga depa (BUKAN stopwatch Ep.14, BUKAN kamera Ep.13).
- Twist: "pemancing yang dipancing" (BUKAN selip waktu, BUKAN bukti foto).
- Residu: ujung tali potongan yang tak pernah kering (dunia air, BUKAN kertas bertahun lama).

## Tokoh (SEMUA BARU, prosedural 3D di dalam adegan)

| Tokoh | File | Wujud |
|---|---|---|
| Rizal (skeptis ±25) | `rizal3d.ts` | Kaus teal pudar satu lathe + celana pendek gelap + ikat pinggang tali + sandal; rambut massa pendek; wajah rahang persegi (beda dari Bagas). Prop: joran (tangan kanan), timbangan gantung + ikan (tangan kiri, "weigh"), pisau ("cut"). Pose: stand, walk, laugh, talk, weigh, tie, sit, holdline, cast, lean, frozen, cut, row. |
| Wak Leman (±68) | `warga3d.ts` varian `leman` | Bungkuk ringan, kopiah hitam + massa rambut abu di sisi, kumis abu satu gumpalan padat, kemeja cokelat pudar + SARUNG kotak satu volume menyambung pinggang→bawah lutut. Pose: stand, walk, talk, tie, shout, point, hold, sit. |
| Sari (±19) | `warga3d.ts` varian `sari` | GAUN satu lathe menyambung leher→hem bawah lutut (teal-hijau) + selendang merah karat menyilang; rambut massa panjang + sanggul rendah. Pose: stand, walk, hold (baskom), point, talk, sit. |
| Pak Roni (±45) | `warga3d.ts` varian `roni` | Postur lebih lebar, topi merah pudar (kubah + brim), kumis tipis, kemeja kerja terbuka + kaus singlet, celana tergulung (IK penuh). Pose: stand, walk, talk, point, hold (keranjang), sit. |
| Antu Banyu (gaib) | `antu3d.ts` | Wujud kanon: kepala berwajah kulit berlendir (roughness rendah = basah), moncong monyong + gigi taring kecil, mata AMBER tanpa kedip (merah = pocong saja), massa rambut hitam basah panjang sampai air, bahu berbulu, satu lengan berbulu dengan tangan berkuku PANJANG pucat menggenggam tali. Pose: surface (jumpscare), rise, hand (hanya lengan + tangan di permukaan). Bagian di bawah y 0 tenggelam di bawah bidang air opak. |

Aturan bersama: rambut = massa padat; pakaian satu volume menyambung; wajah lengkap untuk semua figur termasuk minor; siluet tiap tokoh berbeda; lendir = gumpalan glossy (roughness 0.10) di tangga/dermaga — selalu ada sebagai dressing set.

## Set (`rworld.ts` — RiverWorld, LIMA rig cahaya)

Geografi (meter; sungai mengalir sepanjang X, air di SELATAN z +6..+95):
- **PASAR IKAN (x −24..−6, z −36..−25)** — 3 kios (atap miring merah/teal/kuning), meja + peti ikan perak, keranjang, timbangan gantung set, papan "PASAR IKAN — SUNGAI MUSI" di (−14, 3.3, −34.6); rumah latar di z −42, pohon tepian.
- **RUMAH PANGGUNG RIZAL (−15, −12)** — lantai y 2.0 di atas tiang, tangga kayu 7 anak turun ke SELATAN (z −7.6 → −4.2) + susuran tangan; lendir di anak tangga (y ±1.31 z −6.1; y ±0.78 z −5.0).
- **RUMAH RONI (17, −10)** — kembaran lebih kecil, dinding kehijauan, tangga 6 anak; lendir juga di tangganya.
- **DERMAGA (x 5.1..6.9)** — dek papan y 0.55, z −1..+17 di atas air, tiang tambat + gulungan tali; dua perahu tambat di sisi (3.4, 12.5) dan (9.2, 21); lendir di papan (6.25, 0.565, 11.5).
- **PERAHU HERO (2.5, 0.06, 30, yaw −0.10)** — perahu kayu grup sendiri: lantai atas y 0.12 dunia, bangku atas y 0.685 dunia (disetel ke aktor duduk: grup Rizal y 0.12, permukaan duduk = grup + 0.51); dayung bersandar. Rizal duduk di bangku timur (x lokal +0.75) → dunia (3.25, 30.08), menghadap +z (ke tengah sungai).
- **SUNGAI** — bidang air opak tekstur keruh hijau-cokelat (roughness 0.30, kilau basah); CAKRAM PUSARAN (2.7, 0.015, 31.2, r 3.1) di bawah perahu — permukaan tenang, bawahnya berputar (Fase C memutar cakramnya, bukan airnya); cincin riak di sekitar perahu (membeku di L24); tepian seberang z +88 (garis pohon gelap); jembatan jauh anonim di x +85 TIMUR (di x −52 maupun −78 menara-menaranya duduk persis di garis pandang barat kamera jumpscare dan terbaca sebagai SALIB bercahaya di depan glow magrib — tertangkap di smoke check Fase A dua ronde; barat set adalah arah matahari terbenam, tidak boleh ada siluet tinggi di sana).

Rig cahaya (`world.rig`, diatur per shot):
- **PAGI** — matahari timur rendah hangat, langit biru pucat, warna sebenarnya.
- **SIANG** — matahari tinggi, terang netral.
- **SORE** — matahari barat hangat lebih rendah, cahaya panjang di atas air, glow matahari tampak.
- **MAGRIB** — matahari di horizon barat (jingga #ff7a30), langit ungu-jingga memudar, lampu dermaga + rumah menyala hangat; wajah TETAP terbaca (fill membawa close-up; aturan cerahin Ep.13).
- **MALAM** — bulan dingin, lampu dermaga/rumah hangat, bintang menyala.

## Peta zona per baris (L01–L33)

Peta lengkap per baris (zona + rig + beat + akting) hidup di `story15.ts` (`LINE_MAP15`) — ringkasannya:

| Baris | Zona | Rig | Adegan |
|---|---|---|---|
| L01–L06 | A pasar ikan | PAGI | Hook paradoks + aturan warga + taruhan dipasang di atas kehidupan pasar pagi (S1 = L06). |
| L07–L09 | B rumah panggung | SIANG | Sari menemukan lendir di tangga; Rizal mengusapnya sambil tertawa. |
| L10–L11 | C dermaga | SORE | Uji disiapkan: benang merah diikat (Rizal "tie"), simpul terakhir oleh Wak Leman + pesan "jangan condongkan badanmu ke air". |
| L12 | C→D | SORE | Perahu meluncur ke tengah, berpapasan perahu tetangga yang bergegas pulang. |
| L13–L21 | D perahu | SORE | Hidup sungai normal → tanda-tanda (pusaran, bau amis) → sangkutan pertama = akar berlendir (lega palsu) → teriakan ke Wak → lemparan kedua → sangkutan melawan arus → tali terulur lewat tiga depa → benang merah meluncur menjauh. Tangan gaib "hand" sekilas di L19. (S2 = L13–L15.) |
| L22–L23 | D perahu | MAGRIB | Azan sayup; Wak berteriak menyuruh pulang; perahu bergeser sendiri, tali kendur-menegang menarik Rizal condong ke air. |
| **L24** | **D** | **MAGRIB** | **HENING TOTAL — tak ada riak, tak ada angin: Rizal membungkuk menatap air keruh tepat di bawah wajahnya. Semua gerak ambient + suara berhenti (Fase C menambah hold di timing, pola Ep.13/14).** |
| **L25** | **D** | **MAGRIB** | **JUMPSCARE — satu-satunya: wajah Antu Banyu menyembul sejengkal dari wajah Rizal pada frame pertama L25, tangannya yang berkuku panjang menggenggam tali + sting khas + jolt kamera, sinkron satu frame. Staging persis = still S3 / `JUMPSCARE15` di story15.ts.** |
| L26–L27 | D→E | MALAM | Rizal terjerembap ke buritan, memutus tali dengan satu tebasan pisau; mendayung sekuat tenaga tanpa menoleh; air berputar sekali lalu tenang. |
| L28–L31 | F dermaga/rumah | PAGI | Pak Roni menemukan lendir yang sama (S4 = L28); Wak Leman menjelaskan twist — semua petunjuk terbayar (dipilih sejak sebelum taruhan; napas = bau amis; pusaran = tubuhnya; akar = umpan; tali dimainkan bagai ikan). |
| L32 | F | PAGI | Konversi sebagai AKSI: pulang sebelum magrib; tali tersangkut diputus tanpa mengintip. |
| L33 | F rumah | PAGI | Residu: ujung tali potongannya tak pernah kering — tetap basah berlendir meski dijemur (close di cahaya pagi). |

## Desain jumpscare (L24 → L25)

- Bangun tegang L14–L23: tanda-tanda makin rapat, langit memudar ke magrib, peringatan Wak tak digubris, tali memainkan Rizal sampai badannya condong ke air.
- L24 HENING: riak/angin/suara sungai berhenti total; kamera terkunci di pos jumpscare; hanya Rizal membungkuk diam menatap air keruh di bawah wajahnya.
- L25 frame pertama: Antu Banyu SUDAH menyembul — wajah berbulu berlendir sejengkal dari wajah Rizal (staging S3: Rizal "lean" headPitch 0.50 di (3.25, 0.12, 30.08); Antu "surface" lift 0.22 di (3.32, 31.24) yaw π, headPitch −0.30 menengadah ke Rizal, tangan berkuku panjang menggenggam tali di permukaan (tangan lokal [−0.18, 0.30, 0.34])). Sting khas pola Ep.9–14 + sub-drop sinkron frame itu + JOLT kamera (satu-satunya pengecualian kamera yang diizinkan; frame pertama sendiri tetap pixel-identik dengan S3 — jolt berjalan di frame-frame berikutnya, pola Ep.14).
- Kamera S3: (5.9, 1.38, 31.15) → look (3.29, 0.97, 30.9), fov 44 — pasangan ini berhadapan sepanjang sumbu Z, jadi kedua wajah hanya terbaca dari sumbu X dalam profil (pelajaran Ep.14 S3; pos pertama di z 33.6 memfilmkan PUNGGUNG massa rambut hantu — tertangkap di smoke check Fase A). Fokus di titik tengah dua wajah (3.31, 1.02, 30.85), cInf 4. Fill 2.1 (wajah berlendir tak boleh terpapar rata, tapi harus terbaca di magrib); rim dingin 11 di belakang Antu memisahkan massa rambut basahnya dari air gelap magrib.

## Still kunci Fase A (`out/antu-banyu/stills/key-0..3.jpg`, komposisi `AntuScenes` frame 0–3)

| Still | Frame | Isi | Fokus (aturan Ep.12: di bidang tokoh) |
|---|---|---|---|
| key-0 `S1-pasar-pagi` | 0 | Wide pasar PAGI: Rizal "weigh" mengangkat timbangan + ikan (taruhan) berhadapan dengan Wak Leman "talk" di depan kios tengah; Sari "hold" baskom + Pak Roni "hold" keranjang ter-staging di tepi frame sebagai dressing pasar (di episode mereka dapat shot sendiri); papan PASAR IKAN + peti ikan. Wajah Rizal 3/4-belakang di still ini — shot dua-orang pasar Fase C memakai pos pasangan ala Ep.14 T_PAIR. | Rizal (−13.4, 1.35, −28.6), cInf 3 |
| key-1 `S2-perahu-sore` | 1 | Perahu tengah sungai SORE: Rizal "holdline" dua tangan di joran; tali turun ke air dengan penanda BENANG MERAH; tangan berkuku panjang gaib menggenggam tali di titik masuk air; cakram pusaran di bawah perahu; tepian seberang + jembatan jauh. | Rizal (3.25, 1.35, 30.3), cInf 3.5 |
| key-2 `S3-JUMPSCARE-L25` | 2 | JUMPSCARE L25 (MAGRIB): Rizal "lean" membungkuk vs Antu Banyu "surface" menyembul sejengkal dari wajahnya, tangan menggenggam tali. | Titik tengah dua wajah (3.31, 1.02, 30.85), cInf 4 |
| key-3 `S4-dermaga-pagi` | 3 | Verifikasi PAGI di dermaga: Pak Roni "point" menunjuk lendir di papan dermaga, Rizal "stand" pucat di sampingnya, Wak Leman "talk" menyampaikan twist. | Roni (6.0, 1.3, 9.3), cInf 3.5 |

Post chain stills: pola Ep.14 persis (ink → lens pre/main maxCoC 14 → bloom → NEUTRAL tone → grade); satu grade ringan bersama `GRADE15` — pewarnaan per waktu hidup di rig rworld; grade per rig menyusul di Fase C.

## Aturan produksi yang dikunci untuk Fase C

- Kamera: terkunci + hard cut sebagai default (2 sub-shot per baris); zoom hanya bertujuan (percakapan) — satu-satunya pengecualian lain adalah JOLT di L25. Tak ada drift/tracking.
- Gerak: hidup dan bervariasi di SETIAP shot (kehidupan pasar, air, dayung, daun) kecuali hening L24 yang didesain; tokoh yang disebut narasi melakukan persis tindakan itu (narration-acting, berlaku juga untuk backsound di Fase C).
- DOF: fokus di bidang subjek per sub-shot (sapu ketajaman sebelum preview, pelajaran Ep.12); pakaian satu volume; rambut massa; tak ada shot hitam; warna sesuai aslinya.
- Perahu: geometri disetel ke aktor (lantai 0.12 / bangku 0.685 dunia untuk grup Rizal y 0.12) — jangan ubah salah satu tanpa yang lain.
- Antu di bawah air: bagian tubuh di bawah y 0 disembunyikan bidang air opak — pose "hand" hanya sah dari kamera di atas permukaan; jangan pernah menaruh kamera di bawah y 0.3 menghadap titik munculnya.

## Pelajaran Fase A yang dikunci (smoke check still, 5 Des)

- SUMBU KAMERA PASANGAN: Rizal dan Antu berhadapan sepanjang sumbu Z — kedua wajah hanya terbaca dari sumbu X dalam profil (pos pertama S3 di belakang hantu memfilmkan punggung massa rambutnya). Berlaku untuk semua two-shot berhadapan episode ini.
- JEMBATAN DI TIMUR: siluet tinggi apa pun di barat (arah glow magrib) terbaca sebagai salib bercahaya di latar jumpscare; jembatan dipindah ke x +85 dan barat dibiarkan bersih.
- MANIK BENANG MERAH: jangan pernah memarkir bead di tengah tali pada shot jumpscare — dari kamera samping ia memproyeksi persis ke pipi hantu dan terbaca sebagai MATA MERAH (merah = pocong saja). Di S3 bead naik ke 0.15 (menempel lambung perahu).
- MATA ANTU: iris glossy di bawah key jingga magrib mekar (bloom) menjadi titik merah jenuh — iris Antu dibuat nyaris matte + emissive amber redup: terbaca EMAS, tidak pernah merah.
- GEOMETRI PERAHU KE AKTOR: lantai perahu y 0.12 dunia / bangku 0.685 dunia untuk grup Rizal y 0.12 (permukaan duduk = grup + 0.51) — ubah selalu berpasangan.
