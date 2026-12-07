# Ep.16 — "Gilingan yang Tak Pernah Berhenti" (Pabrik Gula Gondang) — STAGING

Phase A deliverable: design + procedural cast + world + key stills.
Script: `hidden_files/ep-16-pabrik-gula/naskah-ep16.md` (33 lines, 360 words,
approved by the user 6 Dec 2026). Target air: **Tue 8 Dec 2026, 18:30 WIB**.
NO narration, NO episode render, NO audio in this phase.

## Core (one sentence)
A skeptic night guard padlocks and witness-seals the main electrical panel of
an old sugar factory — and at midnight the whole milling line roars alive with
no power, while the official logbook gains a new page in old spelling recording
that night's tonnage.

## Canon & guards (from the research file, binding)
- Old Javanese sugar factories are said to work BY THEMSELVES at night:
  machine and worker sounds, rollers turning alone; Dutch-uniformed overseer
  apparitions walk the floor. The ghost here is that overseer, on the
  supervisor platform, doing the job he died doing.
- BANNED outright: the "penganten glepung" / human-foundation tumbal motif —
  never shown, named, or hinted. No gore, no rituals/offerings on screen, no
  real company names, no identified victims. Generic colonial sugar factory.
- The subuh azan (L27) is a time marker only.

## Concept freshness (user rule 5 Dec — never repeat the previous episode)
| | Test | Twist | Residue |
|---|---|---|---|
| Ep.13 | camera / extra figure in photo | — | photo |
| Ep.14 | stopwatch + 1965 ticket (time slip) | — | old ticket |
| Ep.15 | wager + red thread | — | thread |
| **Ep.16** | **padlock + SIGNED PAPER SEAL on the main panel, witnessed** | **a ghost SHIFT works the old milling schedule and files its own report** | **a NEW page in old spelling in TODAY'S official logbook** |

## Cast (all-new procedural 3D, Ep.10 pattern — no clones)
| Figure | File | Read |
|---|---|---|
| **Joko** (±28, night guard) | `joko3d.ts` | steel-blue satpam lathe uniform, shoulder boards, badge, whistle cord, dark trousers (full IK), boots, rounder face; FLASHLIGHT prop in right hand. Poses: stand/walk/run/laugh/talk/point/seal/torch/cover (hands clamped over mouth, L21)/frozen/sit |
| **Pak Karso** (±58, senior foreman) | `warga16.ts` "karso" | grey swept-back hair MASS (no kopiah), grey moustache, olive shirt + deep-green plaid sarong as ONE volume, stoop 0.11 |
| **Mbak Dewi** (±31, admin) | `warga16.ts` "dewi" | cream blouse band + batik skirt as ONE lathe volume, side-part hair + small bun; carries the LOGBOOK ("hold"), signs the seal ("sign") |
| **Sopir truk** (±42, one scene L07) | `warga16.ts` "sopir" | mustard tee over a belly lathe, shorts + IK legs, big "laugh" |
| **THE PENGAWAS** (ghost) | `pengawas3d.ts` | Dutch overseer: pale skin, long narrow head, FIXED OPEN eyes (no blink — canon), stern angled brows, thin moustache, khaki tunic lathe (high collar, brass buttons, shoulder boards, Sam Browne belt + diagonal strap), PITH HELMET, trousers + boots, NO breath/sway. Poses: stand/rail/watch. Scaled 1.08 in the stills world |

Shared blink clock: `cast16.ts` (`lidAt16`, Ep.15 pattern; ghost excluded).

## Set — `fworld.ts` (`FactoryWorld`, five rigs: PAGI/SIANG/SORE/MALAM/TENGAH)
- **Milling hall** (x −16..+6, z −16..+2): brick, walls 6.5, gable roof slabs
  WITH bottom faces + ridge cap + a flat interior CEILING DECK at y 6.3
  (smoke-round fix — the gable alone leaked sky/stars into interiors).
  High windows on the south wall, sliding door, trusses, hanging lamps
  (lit on SORE only; dark once the panel is sealed).
- **Milling line** along z −6: main 3-roller unit at x −6 (rollers Ø ≈ 2 m —
  the jumpscare roller reads MASSIVE beside Joko), second unit x +1.5, drive
  gears, inclined conveyor with cane load, bagasse piles, steam pipes, valve
  wheel. ALL rollers/gears are `spinners[]` driven by ONE absolute angle
  (`world.machineSpin`); the belt scrolls via `world.beltOff` — the line
  turns as one machine, and freezes as one (L24).
- **Supervisor platform** on the north wall: deck y 3.05, x −12.2..−0.8,
  z −15.3..−13.8, double rails (top rail y 3.83 = the ghost's hand height),
  stairs at the east end.
- **Panel room** (x 8.5..13.5, z −12..−6.5): MAIN PANEL cabinet at
  (11.0, 1.35, −11.80), face texture with round dials/switches/"PANEL UTAMA"
  (canvas aspect matched to the 2.7×1.9 face — round-1 dials stretched to
  eggs); `sealKit` group = padlock + paper seal strip (red SEGEL stamp,
  Dewi's signature scrawl, "D. Anggraini", "17.42") crossing the door seam.
- **Office** (x 16..23): desk, chair, the logbook's home shelf, filing cabinet.
- **Guard post + gate** (x 17..20.5, z 19..22.5), yard lamp.
- **Cane yard** (south): three real-mesh cane trucks queuing at
  (−8, 15), (0.5, 15.6), (9.5, 15.1); chimney at (−21, −9), h 24.

## Zone map (all 33 lines — full beats in `story16.ts` LINE_MAP16)
A halaman tebu L01–07 · B kantor L08–09 · C ruang giling + panel L10–12 ·
D pos jaga + halaman L13–15 · E ruang panel L14/L19–21 · F ruang giling
L16–18 (sound through the door) + L22–27 · G verifikasi pagi L28–33.
Time: PAGI L01–06 → SIANG L07–09 → SORE L10–12 → MALAM L13–21 →
TENGAH MALAM L22–27 → PAGI L28–33. No zone, no hour dominates.

## Jumpscare design (the ONE designed scare — L24 → L25)
- Build: L15 fresh bagasse smell → L16 a single creak → L18 the hall in full
  voice behind its locked door → L19 seal intact → L20 his name called →
  L21 he clamps both hands over his mouth (Karso's rule) → L23 the roar
  STOPS DEAD as he opens the door.
- **L24 HENING TOTAL**: every spinner locked (machineSpin frozen), belt
  still, no ambient motion; only Joko's torch beam on the frozen giant
  roller. Fase C adds the hold in timing.
- **L25, first frame** (`JUMPSCARE16` = still S3 staging, verbatim): the
  padlocked GIANT ROLLER is already ROARING beside Joko's face (spin set
  mid-turn) AND the overseer is ALREADY standing on the platform, hand on
  the rail, staring down. Sting + camera jolt land on the same frame.
  Joko is staged recoiling toward camera (the geometry forces it: any
  camera that sees the platform past Joko sits south-east of him — his
  frozen stare to lens, head flicked toward the machine, IS the scare
  reaction). A cold shaft (spot) + rim carve the ghost out of the dark.

## Key stills — `out/pabrik-gula/stills/key-0..3.jpg` (540×960 proofs)
| Still | Content | Verdict (eye-checked, 4 smoke rounds) |
|---|---|---|
| key-0 S1 | PAGI cane-yard wide: Karso–Joko two-shot in profile, sopir laughing by truck 1, cane trucks + hall behind | PASS — all three fully in frame, grounded, bright morning |
| key-1 S2 | SORE panel room: Joko's hands UP at the padlock, Dewi signing the seal beside him, dials round, "PANEL UTAMA" | PASS — seal strip + SEGEL stamp + lock read at a glance |
| key-2 S3 | TENGAH jumpscare frame (above) | PASS — Joko's frozen face + torch, roller mass at his shoulder, overseer readable on the platform (helmet silhouette) |
| key-3 S4 | PAGI verification: Dewi with the open logbook by the warm roller, Joko staring, Karso delivering the twist | PASS — all three in frame, ceiling reads as ceiling |

Smoke-round fixes applied: ceiling deck + ridge cap (sky leak), panel
texture aspect (egg dials), seal/sign hand heights (hands now MEET the lock
and the paper), three full restages (yard pair south of the truck line;
verification trio fanned; jumpscare recoil composition + ghost shaft light).

## Locked for Phase C (do not re-derive)
- Planner turns LINE_MAP16 into timed sub-shots: 2 per line, LOCKED cameras,
  hard cuts; the only camera exception is the L25 jolt. Zoom only purposeful.
- Narration-acting per line, including audio: machine sound must track the
  line (creak L16, swell L18, dead stop L23, SILENCE L24, roar L25) —
  backsound follows the narration (Ep.13 lesson); eye-check captions in the
  FINAL master after any audio swap.
- DOF focus on the subject plane per sub-shot (cInf values in story16 are
  the starting points); per-rig grades arrive with the episode composition
  (stills use ONE shared mild grade, GRADE16).
- Machinery: spin is an ABSOLUTE angle per shot state — L24 must pass the
  identical angle as L23's last frame (frozen means frozen).
- Render route: GitHub Actions (never mix with Box chunks). NO upload in
  Phase C without the parent's own check + user preview (Ep.14 lesson).

## Phase A risks for Phase C
1. **Jumpscare geometry is tight.** The platform is 9 m behind the line;
   the S3 composition works from exactly one camera family (south-east,
   Joko recoiling). Any planner camera drift west/north loses either
   Joko's face or the ghost. Keep JUMPSCARE16 verbatim for L25.
2. **The ghost reads by light, not by model.** In TENGAH he needs BOTH the
   cold shaft spot and the rim (eworld16); without them he vanishes
   (round-2 failure). Carry both lights into the episode world.
3. **Face-to-face distances.** The S1 pair stands ~2.2 m apart in profile —
   fine; the L05/L06 two-shots must keep the side-axis camera (Ep.15
   lesson: never on the pair axis).
4. **Dewi's "hold" book reads carried, not read.** L29/L30 (the new page)
   need a dedicated closer two-shot or an over-shoulder of the page; the
   S4 wide alone won't sell the old-spelling page. A page close-up texture
   (old-spelling handwriting) is still to be built in Phase C.
5. **Interior brightness with the ceiling deck.** PAGI/SIANG hall interiors
   now sit in deck shade — hemi + subject fill carry them (S4 passes);
   watch L10's shutdown sequence (SORE, hall lamps on) for exposure drift
   as the lamps die with the shutdown.
6. **Bundler stale-still quirk (Ep.15 lesson) recurred mildly:** always
   verify md5 changes after an edit before trusting a re-render.
