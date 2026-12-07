# Ep.14 — "Penumpang yang Tak Pernah Turun" (Bus Hantu Banyuwangi–Surabaya)

Staging source of truth. Naskah final: `~/workspace/goals/setan-malam-jumat-horror-animation-shorts/hidden_files/ep-14-bus-hantu/naskah-ep14.md` (33 baris, 356 kata, Charon). Fase A selesai: naskah + tokoh + set + 4 still kunci. Narasi/render/upload = Fase B/C (delegasi penuh user 4 Des 2026, tayang Minggu 6 Des 2026 18.30 WIB).

## Inti cerita (satu kalimat)

Seorang pemuda skeptis yang naik bus tua tak dikenal menjelang senja dan menguji keanehannya dengan stopwatch serta karcis justru membuktikan sendiri bahwa seluruh penumpang bus itu sudah berkain kafan — perjalanan tujuh jam selesai dalam lima menit, dan karcis di tangannya tercetak tahun 1965.

## Kanon (riset Holopis/Stanplat/Storyburn — kandidat-legenda.md, kandidat 1)

- Bus tua tanpa logo PO di jalur Banyuwangi–Surabaya sejak akhir 1980-an; berhenti untuk penunggu di pinggir jalan sepi.
- Semua penumpang diam membisu, berpakaian putih/era lama; bus melaju tanpa suara; kabin berbau menyan/melati (audio saja).
- Versi terkenal: turun di Terminal Purabaya ±5 menit setelah naik di Banyuwangi (jalan darat ±7 jam).
- Petugas terminal: seluruh penumpang bus itu "berkain kafan semua"; karcis tercetak **1965** — tahun warga mengaitkan bus yang celaka di jalur itu (Alas Gumitir).
- DILARANG: motif uang→daun (sudah Ep.13), nama PO nyata, korban teridentifikasi, gore. Kafan bersih, wajah mayat pucat tanpa luka.

## Tokoh (SEMUA BARU, prosedural 3D di dalam adegan)

| Tokoh | File | Wujud |
|---|---|---|
| Bagas (skeptis ±26) | `bagas3d.ts` | Flanel kotak marun + kaus hitam, jeans, ransel kecil; ponsel stopwatch "05:00" di tangan kanan, karcis kertas di tangan kiri. Pose: stand, walk, laugh, duduk, phone, bicara, ticket, berdiri, frozen, periksa. |
| Penumpang Sebelah (gaib, payload jumpscare) | `sebelah3d.ts` | Kain kafan PENUH satu volume lathe: tudung + jendela wajah + kain dagu + simpul atas dua ekor kaku + pita pengikat dada/pinggang; wajah mayat pucat cekung, mata redup tanpa kilau; TANPA kedip/napas/goyang secara desain. Pose: duduk (kelopak berat 0.30), menatap (terkunci terbuka). |
| Kenek (gaib) | `kenek3d.ts` | Seragam safari khaki pudar satu lathe, peci hitam, kantong ongkos, gulungan karcis; kepala SELALU menunduk, kelopak tetap 0.55, tanpa napas/kedip. Pose: panggil, tarik (telapak ke atas menarik ongkos), berdiri. |
| Sopir (gaib) | `sopir3d.ts` | Kemeja pudar era lama, celana gelap, topi pet sopir; DUDUK PERMANEN di kemudi — roda kemudi + kolom adalah bagian aktor; tangan terkunci 10-and-2; tak pernah menoleh (headYaw dibatasi ±0.3 di staging). |
| Penumpang kabin (gaib) | `penumpang3d.ts` varian ibu/bapak/perempuan | Ibu tua kerudung putih, bapak kopiah putih, perempuan muda rambut panjang (massa rambut jatuh) — semua pakaian putih era lama satu lathe panjang, kulit pucat, kelopak tetap 0.68, tanpa kilau mata. Pose: duduk, stand, bisik, sapa, tunjuk. |
| Petugas terminal (hidup) | `penumpang3d.ts` varian petugas | Seragam biru muda + topi pet; berkedip + bernapas (jam kedip bersama `cast14.ts`). |
| Ibu tua terminal (hidup) | `penumpang3d.ts` varian ibutua | Kerudung batik cokelat, sedikit bungkuk; menyampaikan peringatan L05–L06 tanpa penjelasan. |

Aturan bersama: rambut = massa padat; pakaian satu volume menyambung; wajah lengkap untuk semua figur termasuk minor; siluet tiap tokoh berbeda.

## Set (`bworld.ts` — BusWorld, EMPAT rig cahaya)

Geografi (meter):
- **TERMINAL (z −64..−32)** — fasad z −50 menghadap selatan, kanopi ke z −43, loket (−3, −46), bangku-bangku, bus reguler warna-warni parkir barat (−9.5, −44.5), papan "TERMINAL BANYUWANGI" barat, papan "TERMINAL PURABAYA" di tiang timur (9, −44) — set yang sama dipakai pagi dengan sudut kamera timur.
- **PINGGIR JALAN (z −26..−8)** — jalan aspal x penuh di z −20..−13.5, tiang halte (2.5, −13.2) + papan HALTE menghadap jalan, bangku tunggu + atap shelter, pohon rindang besar (−4.5, −11.5).
- **BUS (z +24.5..+35.5, apron sendiri)** — bus tua biru-putih pudar TANPA logo; lantai kabin y 0.55; lebar kabin x ±1.25; sopir depan-kiri (−0.62, 26.3) menghadap −z; spion di atas kaca depan (0, 2.18, 24.7) — beat L21 hidup di sini; pintu depan-kiri z 25.2–26.1; baris kursi z 28.2 / 29.4 / **30.6** / 31.8 / 33.0, pasangan x ±0.40 (lorong) & ±0.88 (jendela). **Bagas = baris 3 kiri lorong (−0.40, 30.6); Sebelah = jendela (−0.88, 30.6).** Bantalan kursi top y 1.06 (aktor duduk: grup di y 0.55). Cluster bus TIDAK melempar bayangan (Batch sendiri) agar kunci senja menembus jendela; lampu kubah kabin membawa rig MALAM.

Rig cahaya (`world.rig`, diatur per shot):
- **SIANG** — matahari tinggi hangat, langit biru, warna sebenarnya; kubah mati.
- **SENJA** — matahari rendah jingga dari barat, bayangan panjang, kubah kabin menyala redup (0.8).
- **MALAM** — bulan dingin di luar, kubah amber di dalam kabin (1.7); wajah tetap terbaca (aturan cerahin Ep.13); bintang menyala.
- **PAGI** — matahari timur rendah sejuk-terang, langit biru pucat.

## Peta zona per baris (L01–L33)

| Baris | Zona | Rig | Adegan |
|---|---|---|---|
| L01–L02 | A | SIANG | Hook paradoks di atas keramaian Terminal Banyuwangi (wide). |
| L03–L04 | A | SIANG | Bagas kehabisan bus terakhir; petugas: berikutnya besok pagi. |
| L05–L06 | A | SIANG | Ibu tua berbisik peringatan — teori warga, tanpa penjelasan. |
| L07 | B | SENJA | Bagas menunggu di halte pinggir jalan, langit jingga. |
| L08–L09 | B | SENJA | Bus tua berhenti; kenek memanggil "Surabaya, Surabaya"; Bagas naik sambil tertawa lewat pintu depan. |
| L10–L13 | C | MALAM awal (senja di jendela memudar) | Kabin: semua diam tak berkedip; stopwatch dinyalakan; penumpang dihitung (serba putih); sebelah diajak bicara, tak menjawab. |
| L14 | C | MALAM | Karcis terbaca 1965 — ditertawakan sebagai salah cetak (close karcis). |
| L15–L16 | C | MALAM | Bus tanpa suara; jendela gelap total padahal baru senja. |
| L17 | C | MALAM | Kenek menarik ongkos tanpa menatap, tangan dingin. (= still S2, versi senja untuk Fase A; di episode baris ini sudah malam — staging still S2 dipertahankan, planner Fase C menyesuaikan rig ke MALAM.) |
| L18 | C | MALAM | Dada sebelah tak bergerak — tak bernapas. |
| L19–L20 | C | MALAM | Bagas berdiri bertanya → SELURUH penumpang menoleh serentak tanpa suara. |
| L21 | C | MALAM | Sopir tetap menatap jalan; di SPION matanya menatap Bagas (close spion). |
| L22 | C | MALAM | Bus berhenti di tengah gelap; semua suara lenyap. |
| **L23** | **D** | **MALAM** | **HENING — baris nyaris tanpa kejadian: mesin/napas/gerak berhenti total; hanya Bagas menoleh perlahan ke sebelahnya. (Fase C: hold hening ditambah di timing, pola Ep.13.)** |
| **L24** | **D** | **MALAM** | **JUMPSCARE — satu-satunya: Sebelah SUDAH berbalut kain kafan penuh, wajah mayat menatap balik dari jarak satu kursi pada frame pertama L24 + sting + jolt kamera, sinkron satu frame. Staging persis = still S3 / `JUMPSCARE14` di story14.ts.** |
| L25–L26 | E | PAGI | Bagas menjerit mundur; bus berhenti tepat di depan Terminal Purabaya; ia meloncat turun; bus lenyap tanpa suara. |
| L27–L30 | E | PAGI | Petugas: tak ada bus masuk sejak semalam; stopwatch 5 menit padahal sudah pagi; "berkain kafan semua"; 1965 = tahun celaka di Alas Gumitir. Twist membayar SEMUA petunjuk. |
| L31–L32 | E | PAGI | Konversi sebagai AKSI: hanya bus resmi dari dalam terminal; selalu memeriksa tahun karcis + menghitung penumpang. |
| L33 | E | PAGI | Residu: karcis 1965 masih di dompet, kertasnya tak menguning. (= still S4.) |

## Still kunci Fase A (`out/bus-hantu/stills/`, komposisi `BusScenes` frame 0–3)

| Still | Frame | Isi | Fokus (aturan Ep.12: di bidang tokoh) |
|---|---|---|---|
| S1 `final-S1-terminal-siang.jpg` | 0 | Wide terminal SIANG: Bagas + ibu tua berbisik + petugas menyapa; bus reguler + papan BANYUWANGI. | Bagas (0.4, 1.3, −43.6), cInf 3 |
| S2 `final-S2-dialog-bus-senja.jpg` | 1 | Dialog kabin SENJA (L17): kenek "tarik" menunduk menarik ongkos, Bagas "ticket", sebelah terkerudung diam, penumpang lain duduk di belakang, sopir di kemudi. | Bagas–Kenek (−0.15, 1.35, 30.35), cInf 3.5 |
| S3 `final-S3-JUMPSCARE-L24.jpg` | 2 | JUMPSCARE L24 (MALAM): sebelah "menatap" berkafan penuh vs Bagas "frozen" menoleh; kamera lorong depan TINGGI (0, 2.6, 28.8) agar kedua wajah terbaca profil — satu-satunya sudut yang lolos dari sandaran kursi; fill rendah 2.0 + rim dingin di belakang sebelah. | Kedua wajah (−0.70, 1.30, 30.60), cInf 4 |
| S4 `final-S4-residu-pagi.jpg` | 3 | Residu PAGI (L33): Bagas "periksa" membaca karcis 1965 dari dekat, petugas "tunjuk" menunjuk tahunnya, papan PURABAYA di belakang. | Karcis/wajah (6.95, 1.28, −43.2), cInf 3.5 |

Post chain stills: pola Ep.13 persis (ink → lens pre/main maxCoC 14 → bloom → NEUTRAL tone → grade); satu grade ringan bersama `GRADE14` — pewarnaan per waktu hidup di rig bworld; grade per rig menyusul di Fase C.

## Pelajaran Fase A yang dikunci

- KAMERA KABIN (koreksi Fase C, 5 Des — smoke test menemukan still S2/S3
  Fase A CACAT): sandaran kursi (puncak y 1,79) memblokir SEMUA sightline
  lorong di ketinggian mata — kamera S2/S3 awal hanya merekam sandaran
  hijau. Aturan: close-up dua tokoh HANYA dari lorong depan TINGGI
  (0, 2.6, 28.4–28.8, lolos sandaran baris 29.4 ±10 cm, sudut turun ±30°)
  agar kedua wajah terbaca profil; wide lorong merangkai celah gang
  x −0,15..+0,15 di ketinggian mata; close-up tangan/karcis duduk di
  celah baris. Kamera jendela DITOLAK: dari luar, tudung sebelah menutupi
  Bagas dan wajah mayatnya membelakangi lensa.
- KAKI DUDUK (koreksi Fase C, 5 Des): pose "frozen"/"laugh"/"berdiri"
  Bagas semula berkaki berdiri — di kursi, betisnya menembus bantalan
  dan ia terbaca berdiri DI ATAS kursi. Ketiganya kini berkaki duduk
  (frozen/laugh: waist 0,565; berdiri: setengah bangkit waist 0,74,
  kaki duduk). "phone" kini KHUSUS duduk (L11); "phonestand" baru
  untuk L28 di terminal. "bicara" KHUSUS duduk — L03 terminal memakai
  "stand". Kenek L17/S2 WAJIB y: CABIN (0,55) — tanpa y ia tenggelam
  0,55 m di bawah lantai kabin.
- Konvensi kelopak bersama adalah jumlah PENUTUPAN (0 = terbuka di rot −2.05, 1 = tertutup di −0.12, pola bimo3d) — sebelah3d/penumpang3d dikonversi ke konvensi ini (bug tertangkap sebelum render).
- Geometri kursi disetel ke aktor, bukan sebaliknya: bantalan top 1.06 = alas torso aktor duduk (grup y 0.55, waist 0.565, alas lokal −0.05), sepatu mendarat tepat di lantai kabin 0.55.
- Sisi tempat duduk dipilih dari matematika yaw: menghadap −z (yaw π), sisi lokal +x aktor memetakan ke dunia −x — jadi pasangan Bagas/Sebelah ditaruh di sisi kiri bus (−x) agar pose bicara/frozen Bagas (putaran ke lokal +x) menoleh TEPAT ke Sebelah.
- Sopir membawa kemudinya sendiri (aktor) — beat spion L21 tidak butuh prop set tambahan selain rumah spion + kaca di bworld.
