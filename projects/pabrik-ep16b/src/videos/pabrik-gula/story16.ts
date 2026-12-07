// Ep.16 "Gilingan yang Tak Pernah Berhenti" (Pabrik Gula Gondang)
// — staging source of truth, Fase A scope: the KEY STILLS plus the
// 33-line scene map (the full episode planner is appended in Fase C
// once the narration timing exists — timing comes from the audio,
// never the other way round; the Ep.13–15 pattern).
//
// USER'S LOCKED RULES for this episode:
//  1. TIME MUST VARY (standing rule): PAGI bright in the cane yard
//     (L01–06) → SIANG bright, yard + office (L07–09) → SORE, the
//     shutdown + sealing (L10–12) → MALAM, the round (L13–21) →
//     TENGAH MALAM, the peak in the hall (L22–27) → PAGI bright,
//     the verification (L28–33). The FactoryWorld carries five rigs.
//  2. LOCATIONS MOVE with the narration — zone map in STAGING.md:
//     A halaman tebu (L01–07) · B kantor (L08–09) · C ruang giling
//     + ruang panel (L10–12) · D pos jaga + halaman (L13–15) ·
//     E ruang panel (L16–21 beats pass it) · F ruang giling
//     (L16–27) · G verifikasi pagi (L28–33). No zone dominates.
//  3. The approved 33-line script is the FULL story — never trimmed.
//  4. Horror must LAND; the L25 jumpscare is one designed beat:
//     tension build (L15–23) → HENING TOTAL (L24 — every machine
//     frozen, only Joko's torch on the giant roller) → on the first
//     frame of L25 the padlocked GIANT ROLLER roars into motion
//     BESIDE Joko's face AND the Dutch overseer is already standing
//     on the supervisor platform staring down + sting + camera
//     jolt, all synced on the same frame.
//  5. CONCEPT FRESHNESS (user 5 Dec): NO camera/photo (Ep.13), NO
//     stopwatch/time-slip (Ep.14), NO wager/red-thread (Ep.15).
//     The test is a PADLOCK + a SIGNED PAPER SEAL on the main
//     electrical panel, witnessed; the twist is a ghost SHIFT that
//     works the old milling schedule and files its own report; the
//     residue is a NEW page in old spelling in TODAY'S logbook.
//  6. NEW QUALITY STANDARDS (user 3 Dec): (a) DOF focus ON the
//     subject's plane in every shot; (b) clothing ONE continuous
//     volume; (c) hair a solid MASS; (d) every figure has a real
//     face, poses grounded, no black shots, true colours, motion
//     alive except the designed hening at L24; (e) interior
//     ceilings have bottom faces (Ep.14 lesson); (f) glass/mirror
//     behaves where the story uses it (truck windshields read as
//     glass; the panel's meter faces are textured, not mirrors).
//  7. CANON (script research): old Javanese sugar factories are
//     said to WORK BY THEMSELVES at night — machine and worker
//     sounds, rollers turning alone; Dutch-uniformed overseer
//     apparitions on the floor. BANNED outright: the "penganten
//     glepung" / human-foundation tumbal motif (never shown,
//     named, or hinted), gore, rituals/offerings on screen, real
//     company names, identified victims. The azan subuh is a time
//     marker only.
import type { JokoState } from "./joko3d";
import type { Warga16State } from "./warga16";
import type { PengawasState } from "./pengawas3d";
import type { FactoryRig } from "./fworld";

export type PabrikStill = {
  name: string;
  rig: FactoryRig;
  cam: { pos: [number, number, number]; look: [number, number, number]; fov: number };
  /** DOF focal point — BY THE RULE it sits ON the subject's plane. */
  focus: [number, number, number];
  cInf: number;
  fillI?: number;
  /** absolute angle of the milling line for this still (rad) */
  spin: number;
  /** the padlock + paper seal shown on the panel (L11 onward) */
  seal?: boolean;
  joko?: JokoState | null;
  karso?: Warga16State | null;
  dewi?: Warga16State | null;
  sopir?: Warga16State | null;
  pengawas?: PengawasState | null;
};

export const STILLS16: PabrikStill[] = [
  {
    // S1 — PAGI WIDE (zone A, L03–L06): the cane yard in full
    // milling-season life — the truck queue, the hall and chimney
    // behind, Joko issuing his challenge to Pak Karso while the
    // driver laughs from his cab. Everything sunlit and ordinary.
    // Focus ON Joko's plane; deep focus keeps the yard sharp.
    name: "S1-halaman-pagi",
    rig: "PAGI",
    // smoke round 1: the pair staged SOUTH of the truck line (the
    // trucks + hall are their backdrop, never a wall between the
    // camera and the actors); the pair faces each other along X and
    // the camera sits on the Z axis — both read in profile.
    cam: { pos: [-7.0, 2.3, 27.6], look: [-7.1, 1.35, 19.9], fov: 54 },
    focus: [-6.5, 1.4, 19.6], cInf: 3, fillI: 1.1, spin: 0.8,
    joko: { x: -6.5, z: 19.6, yaw: -1.45, pose: "talk", headYaw: 0.1, blink: 5 },
    karso: { x: -8.7, z: 20.0, yaw: 1.65, pose: "talk", headYaw: -0.1, blink: 7 },
    sopir: { x: -5.2, z: 17.6, yaw: -1.9, pose: "laugh", blink: 3 },
  },
  {
    // S2 — SORE, the sealing (zone C, L11): inside the panel room,
    // Joko fastens the PADLOCK on the main panel while Dewi SIGNS
    // the paper seal beside him — the test, witnessed. Warm evening
    // light through the door and window; the panel face reads
    // (dials, switches, the seam the seal crosses). Focus ON the
    // pair's plane at the panel.
    name: "S2-panel-sore",
    rig: "SORE",
    cam: { pos: [13.25, 1.72, -8.35], look: [10.95, 1.22, -11.45], fov: 50 },
    focus: [11.2, 1.3, -11.1], cInf: 3.5, fillI: 2.4, spin: 0, seal: true,
    joko: { x: 11.35, z: -10.95, yaw: Math.PI, pose: "seal", headPitch: 0.24, blink: 5 },
    dewi: { x: 10.52, z: -10.78, yaw: Math.PI - 0.18, pose: "sign", blink: 7 },
  },
  {
    // S3 — THE JUMPSCARE (L25) = JUMPSCARE16: MIDNIGHT in the
    // sealed hall. After L24's total freeze, the GIANT ROLLER is
    // already ROARING beside Joko's face (spin set mid-turn) and
    // the OVERSEER stands on the supervisor platform above-behind
    // the line, one hand on the rail, staring down at his shift.
    // Joko frozen, torch jerking up. The torch spot rakes the
    // roller; a cold rim traces the overseer's helmet and shoulders
    // against the dark hall. Focus between Joko and the roller face.
    name: "S3-JUMPSCARE-L25",
    rig: "TENGAH",
    // smoke rounds 1–2 rebuild: the geometry is unforgiving —
    // a camera that sees the platform (z −14.55) past Joko must
    // sit SOUTH-EAST of him, so Joko is staged RECOILING toward
    // camera (the scare reaction): face to camera, head flicked
    // toward the machine, the GIANT ROLLER mass at his back-left
    // shoulder, the overseer on-axis in the upper frame, carved
    // out of the dark by a cold shaft (eworld16 ghost spot).
    cam: { pos: [-2.2, 1.55, 1.3], look: [-4.5, 2.0, -8.0], fov: 48 },
    focus: [-4.2, 1.5, -4.6], cInf: 3.2, fillI: 2.6, spin: 2.3, seal: true,
    joko: { x: -3.3, z: -3.8, yaw: 0.62, pose: "frozen", headYaw: -0.35, headPitch: -0.04, blink: 5 },
    pengawas: { x: -5.2, z: -14.55, y: 3.05, yaw: 0.12, pose: "rail", headPitch: 0.34 },
  },
  {
    // S4 — PAGI, the verification (zone G, L28–L30): morning light
    // through the hall's high windows. The line is still and WARM;
    // bagasse is scattered fresh. Dewi holds the LOGBOOK open on
    // the new page; Joko stares at it, pale; Pak Karso delivers the
    // twist behind them. Focus ON Dewi + the book.
    name: "S4-verifikasi-pagi",
    rig: "PAGI",
    // smoke round 1 rebuild: the first camera stood behind Joko
    // and Dewi vanished behind him. Now Dewi faces EAST (front 3/4
    // to camera) with the logbook, the roller mass behind her,
    // Joko in profile facing her, Karso front-right by the unit.
    cam: { pos: [-1.2, 1.85, 0.9], look: [-5.2, 1.3, -3.7], fov: 50 },
    focus: [-5.6, 1.3, -3.4], cInf: 3.5, fillI: 1.6, spin: 0.12, seal: true,
    dewi: { x: -5.6, z: -3.4, yaw: 1.85, pose: "hold", headPitch: 0.22, blink: 7 },
    joko: { x: -3.9, z: -2.8, yaw: -1.9, pose: "stand", headYaw: -0.2, headPitch: 0.18, blink: 5 },
    karso: { x: -7.0, z: -3.3, yaw: 0.6, pose: "talk", headYaw: -0.1, blink: 3 },
  },
];

export const stillAt16 = (f: number): PabrikStill =>
  STILLS16[Math.max(0, Math.min(STILLS16.length - 1, f))];
/** THE jumpscare still (L25) — the Fase C planner reuses this exact
 *  staging for the scare frame; the sting + jolt sync to its first
 *  frame. */
export const JUMPSCARE16 = STILLS16[2];

// ================= 33-LINE SCENE MAP (Fase A staging) =============
// Every line ACTED (narration-acting rule): what the narration says
// is what is on screen, in the zone and the light of its hour. The
// Fase C planner turns this map into timed sub-shots (2 per line,
// locked cameras, hard cuts; the ONLY sanctioned camera exception
// is the L25 jolt). Camera intents are notes, not final posts.
export type LineMap = { line: number; zone: string; rig: FactoryRig; beat: string };
export const LINE_MAP16: LineMap[] = [
  { line: 1, zone: "C ruang giling", rig: "TENGAH", beat: "Hook paradoks: the line TURNING in the dark hall over a cutaway of the padlocked, sealed panel — the paradox in one breath (montage beat, the only non-chronological one)." },
  { line: 2, zone: "A halaman", rig: "PAGI", beat: "The warga theory stated as plain talk in bright daylight: Karso, flat and short — 'mesinnya kadang bekerja sendiri'." },
  { line: 3, zone: "A halaman", rig: "PAGI", beat: "Milling-season morning WIDE (S1 family): trucks queue, the hall roars NORMALLY, life everywhere." },
  { line: 4, zone: "A halaman", rig: "PAGI", beat: "Joko LAUGHS the story off at Karso (laugh pose), the trucks behind him." },
  { line: 5, zone: "A halaman", rig: "PAGI", beat: "Karso's rule, unexplained: 'ada yang manggil dari ruang giling, jangan disahut.' Two-shot; he does not elaborate." },
  { line: 6, zone: "A halaman", rig: "PAGI", beat: "The CHALLENGE (S1 EXACT): Joko, chin up — 'panel utama ia gembok dan segel di depan saksi' (talk pose)." },
  { line: 7, zone: "A halaman", rig: "SIANG", beat: "Noon: the DRIVER laughs from his cab — 'berani-beraninya jaga malam musim giling' (sopir laugh, S1 family, brighter rig)." },
  { line: 8, zone: "B kantor", rig: "SIANG", beat: "The office: Dewi shows Joko the LOGBOOK — its last page is the DAY shift's (hold pose; the book planted as a clue, unexplained)." },
  { line: 9, zone: "B kantor", rig: "SIANG", beat: "Joko flips the book's pages, smiling — 'buku kok bisa seram' (the book in his hands now, Dewi watching)." },
  { line: 10, zone: "C ruang giling", rig: "SORE", beat: "The shutdown: machine by machine the line winds DOWN (spin easing to 0 across the line's shots) until the factory is silent." },
  { line: 11, zone: "C ruang panel", rig: "SORE", beat: "THE SEALING (S2 EXACT): Joko padlocks the main panel; Dewi signs the paper seal across its door." },
  { line: 12, zone: "C ruang panel", rig: "SORE", beat: "Karso at the panel-room door, last word before going home: 'apa pun yang bunyi, jangan disahut.'" },
  { line: 13, zone: "D pos + halaman", rig: "MALAM", beat: "Night: Joko's ROUND begins — every door locked, the cane yard empty under the yard lamp (walk pose, torch swinging low)." },
  { line: 14, zone: "E ruang panel", rig: "MALAM", beat: "FALSE RELIEF: at ten he checks the seal — INTACT; a small laugh, back to the post (seal pose, torchlight on the paper)." },
  { line: 15, zone: "D halaman", rig: "MALAM", beat: "The first sign, smelled not seen: fresh BAGASSE scent — Joko stops mid-yard, frowning, sniffing the air toward the hall." },
  { line: 16, zone: "F ruang giling", rig: "MALAM", beat: "From inside the dark hall (he is outside its door): a slow CREAK, like a roller beginning to turn — the line stirs a fraction (spin creeps)." },
  { line: 17, zone: "D halaman", rig: "MALAM", beat: "Joko shakes his head at the hall door — 'paling ban berjalan bergeser' — talking himself down." },
  { line: 18, zone: "F ruang giling", rig: "MALAM", beat: "The sound SWELLS: iron clangs, steam hisses, a crowd of workers — the hall in full voice behind its locked door; the conveyor belt crawls (beltOff runs)." },
  { line: 19, zone: "E ruang panel", rig: "MALAM", beat: "He RUNS to the panel room: padlock locked, seal INTACT (seal pose at speed — hands hover, not touching; torch raking the paper)." },
  { line: 20, zone: "E→F", rig: "MALAM", beat: "Through the roar, a VOICE calls his NAME from the milling hall. Joko statues in the panel doorway, torch up (frozen-lite: cover pose next line)." },
  { line: 21, zone: "E ruang panel", rig: "MALAM", beat: "He almost answers — Karso's words return; both hands CLAMP over his mouth (cover pose). He does not answer." },
  { line: 22, zone: "F ruang giling", rig: "TENGAH", beat: "Torch raised, he walks into the hall he locked himself (torch pose, slow steps between the still machines)." },
  { line: 23, zone: "F ruang giling", rig: "TENGAH", beat: "He pushes the door; the roar STOPS dead. The hall dark and silent around him — one held breath (torch pose, machines frozen)." },
  { line: 24, zone: "F ruang giling", rig: "TENGAH", beat: "HENING — the torch beam on the FROZEN GIANT ROLLER; no sound remains. All machinery and ambient motion STOP (spin locked; the held frame before the scare; Fase C adds the hold in timing)." },
  { line: 25, zone: "F ruang giling", rig: "TENGAH", beat: "JUMPSCARE — S3/JUMPSCARE16 EXACT: the giant roller ROARS into motion beside Joko's face and the Dutch overseer is ALREADY standing on the platform, hand on the rail, staring down + sting + camera jolt on the first frame." },
  { line: 26, zone: "F→D", rig: "TENGAH", beat: "Joko falls back and RUNS for the post without looking back (run pose, hall door to yard, torch beam bouncing)." },
  { line: 27, zone: "D pos jaga", rig: "TENGAH", beat: "From the guard post window: the roar works on — and stops ALL AT ONCE just before the subuh call (a clock/watch beat; the hall falls silent as one)." },
  { line: 28, zone: "G ruang panel + giling", rig: "PAGI", beat: "Morning: Dewi checks the seal — INTACT — but the roller is WARM and bagasse is scattered fresh (Dewi at the panel, then her hand hovering over the roller; S4 family)." },
  { line: 29, zone: "B kantor", rig: "PAGI", beat: "The office: the logbook lies OPEN — a NEW PAGE in old spelling (close on the page; Dewi's hand stills above it)." },
  { line: 30, zone: "G ruang giling", rig: "PAGI", beat: "The page's tonnage MATCHES the bagasse on the floor (S4 EXACT: Dewi holds the book by the warm roller; Joko stares)." },
  { line: 31, zone: "G ruang giling", rig: "PAGI", beat: "Karso explains: 'itu shift mereka, mengikuti jadwal giling zaman dulu; yang memanggilmu mandornya' (S4, talk pose). Every clue re-read." },
  { line: 32, zone: "C ruang panel", rig: "SORE", beat: "CONVERSION AS ACTION: another evening — Joko seals the panel again, now as acknowledgment, not challenge; and never answers a call from the hall (seal pose, slower hands)." },
  { line: 33, zone: "B kantor", rig: "PAGI", beat: "RESIDUE: the page stays in the official book on the office shelf; no one dares tear it out (close on the book, morning light; the book closed and shelved, spine out)." },
];

// ================= EPISODE PLANNER (33 lines, timing16) ============
// The Ep.15 story15 pattern: LB/LE timing, sub-shot grammar, keyed
// LOCKED cameras with hard cuts (no drift, no tracking). Every line is
// ACTED — Joko laughs the rule off in the bright cane yard, stakes the
// padlock-and-seal challenge, watches the shutdown, seals the panel
// before witnesses, rounds the dark yard, smells fresh bagasse, hears
// the creak swell into a full ghost shift, runs to find the seal
// intact, nearly answers his name being called, walks into the hall
// he locked himself, freezes in the hening, meets the overseer face
// to face, runs for the post, and is verified in the morning by the
// warm roller and the new old-spelling page; the twist pays every
// clue and the conversion is shown as action (L32) + residue (L33).
// Geography is LOCKED in STAGING.md / fworld.ts: cane yard z +6..+32
// (trucks (−8,15), (0.5,15.6), (9.5,15.1); guard post x 17..20.5,
// z 19..22.5; gate z +24) · milling hall x −16..+6, z −16..+2 (main
// 3-roller unit x −6, z −6; second unit x +1.5; supervisor platform
// deck y 3.05, x −12.2..−0.8, z −15.3..−13.8; sliding door x 1..5.4
// on the south wall) · panel room x 8.5..13.5, z −12..−6.5 (MAIN
// PANEL at (11.0, 1.35, −11.80), door on the west wall) · office
// x 16..23, z −14..−7.5 (desk (19.6, −11), closed ledger on it).
// Zones A–G ALL used, moving with the narration (user rule 2 Dec;
// time varies: PAGI → SIANG → SORE → MALAM → TENGAH → PAGI).
// The episode's ONE zoom exception: the L25 camera JOLT (see
// camAt16). Locked stills reproduced: L06 = S1, L11 = S2 (SORE rig),
// L23b hold + L24 hening + L25 = S3/JUMPSCARE16 (the hening holds
// the jumpscare post WITHOUT the ghost yet), L30 = S4.
// TWO single-shot lines: L24 HENING (i=23) AND the L25 jumpscare
// (i=24) — cutting mid-scare would break the sting/jolt sync, the
// Ep.14 L24 lesson. L26's run is staged as TWO shots with the
// middle elided by the hard cut (sub 0: he flees the roller toward
// the hall door, past the camera; sub 1: he runs the yard from
// east of the truck queue to the guard post): a continuous
// polyline was tried first and FAILED smoke round 2 — no locked
// camera could hold a 34 m run inside a 30° horizontal field.
// CHEATS (documented, QC must verify they read): L09's page-flip is
// mimed (Joko has no book prop — Dewi's "hold" carries the book,
// his "talk" hand does the flipping); L16's creak is audio-led (the
// hall door is a solid panel — the rollers are not seen turning
// from outside); L23a→L23b jumps Joko from the door-side camera to
// the jumpscare post (the Ep.15 L23b pre-set pattern: the scare
// lands in a frame already composed); L26's run elides the middle
// (the hard cut jumps him from the hall door to east of the trucks
// — the full 34 m was unshootable with locked cameras, smoke
// round 2); L27's "guard post window" is
// staged outside the post (the hut is a closed box — no see-through
// window — so the hall is watched from beside the post, yard lamp
// in frame); L33's "shelved book" is the closed ledger on the
// office desk (no shelf prop in Fase A).
import { LB, LE, TOTAL } from "./timing16";

export type V3 = [number, number, number];
export const FPS16 = 30;
export { TOTAL };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const lineAt16 = (f: number) => { let s = 0; for (let i = 0; i < 33; i++) if (f >= LB[i]) s = i; return s; };
export const lineU16 = (f: number) => { const i = lineAt16(f); return clamp01((f - LB[i]) / Math.max(1, LE[i] - LB[i])); };

/** light rig per line: PAGI L01–06, SIANG L07–09, SORE L10–12,
 *  MALAM L13–21, TENGAH L22–27, PAGI L28–33. */
export const rigAt16 = (f: number): FactoryRig => {
  const i = lineAt16(f);
  if (i <= 5) return "PAGI";
  if (i <= 8) return "SIANG";
  if (i <= 11) return "SORE";
  if (i <= 20) return "MALAM";
  if (i <= 26) return "TENGAH";
  return "PAGI";
};

// sub-shot cuts inside each line (2 per line; L24 HENING and the L25
// JUMPSCARE are ONE locked shot each — see the header note).
// L26 (i=25) is the plain 0.5 cut: the run is staged as TWO shots
// with the middle elided by the hard cut (see case 25) — smoke
// round 2 proved a continuous 34 m polyline can never stay inside
// one locked camera's 30° horizontal field.
const FRACS16: Record<number, number[]> = {
  0: [0.5], 1: [0.5], 2: [0.5], 3: [0.5], 4: [0.5],
  5: [0.5], 6: [0.5], 7: [0.5], 8: [0.5], 9: [0.5],
  10: [0.5], 11: [0.5], 12: [0.5], 13: [0.5], 14: [0.5],
  15: [0.5], 16: [0.5], 17: [0.5], 18: [0.5], 19: [0.5],
  20: [0.5], 21: [0.5], 22: [0.5],
  23: [], // L24 HENING: one locked shot (the jumpscare post, ghostless)
  24: [], // L25 JUMPSCARE: one locked shot (S3/JUMPSCARE16), never cut
  25: [0.5], 26: [0.5], 27: [0.5], 28: [0.5], 29: [0.5],
  30: [0.5], 31: [0.5], 32: [0.5],
};
export const subAt16 = (f: number): { line: number; sub: number; u: number } => {
  const i = lineAt16(f), u = lineU16(f);
  const fr = FRACS16[i] ?? [0.5];
  let sub = 0; for (const c of fr) if (u >= c) sub++;
  const bounds = [0, ...fr, 1];
  return { line: i, sub, u: (u - bounds[sub]) / (bounds[sub + 1] - bounds[sub]) };
};

/** ambient-motion gate: 0 across the L23b pre-scare hold, the whole
 *  L24 hening line and the 56-frame hold gap before L25 — breath,
 *  bob and every ambient drift freeze with the hall (the designed
 *  silence before the scare). */
export const swayAt16 = (f: number) => {
  const { line, sub } = subAt16(f);
  if (line === 22 && sub === 1) return 0.0;
  if (line === 23) return 0.0;
  if (f > LE[23] && f < LB[24]) return 0.0;
  return 1;
};
const AMBT16: number[] = (() => { const out = [0]; for (let f = 1; f <= TOTAL + 1; f++) out.push(out[f - 1] + swayAt16(f - 1) / FPS16); return out; })();
export const ambT16 = (f: number) => AMBT16[Math.max(0, Math.min(TOTAL, Math.floor(f)))];

// ---------------- machinery ----------------
/** the milling line turns as ONE machine (fworld spinners + belt
 *  share one absolute angle). Rate in rad/s per line: the day shift
 *  roars (2.0), winds DOWN across L10, sits dead while sealed,
 *  CREEPS at L16, SWELLS at L18, ROARS through L19–L23a, FREEZES
 *  at L23b + L24 + the gap, ROARS at L25–L27a, then stops ALL AT
 *  ONCE at the end of L27b — and stays still for the morning
 *  verification (warm, but still). The angle is the INTEGRAL of
 *  the rate, so a freeze is exact: L24 passes the identical angle
 *  as L23's last frame (the STAGING rule). */
const spinRate16 = (f: number): number => {
  const i = lineAt16(f), { sub, u } = subAt16(f), lu = lineU16(f);
  switch (i) {
    case 0: return sub === 0 ? 2.0 : 0;        // L01a hall roaring; L01b panel cutaway
    case 1: return 0;                          // L02 dialogue (machine off-screen)
    case 2: case 3: case 4: case 5: case 6: case 7: case 8: return 2.0; // day shift roaring
    case 9: return 2.0 * (1 - smooth(lu));     // L10 shutdown wind-down
    case 10: case 11: case 12: case 13: case 14: return 0; // sealed, silent
    case 15: return 0.12;                      // L16 creak — a roller creeps
    case 16: return 0.05;                      // L17 "belt shifted"
    case 17: return lerp(0.4, 2.2, smooth(lu)); // L18 swell
    case 18: case 19: case 20: case 21: return 2.2; // roaring (L19–L22)
    case 22: return sub === 0 ? 2.2 : 0;       // L23a roar; L23b frozen hold
    case 23: return 0;                         // L24 HENING
    case 24: return 2.6;                       // L25 jumpscare roar
    case 25: return 2.6;                       // L26 roar works on
    case 26: return sub === 0 ? 2.6 : (u < 0.85 ? 2.6 : 0); // L27 stops all at once
    default: return 0;                         // L28–33 morning, still and warm
  }
};
const SPIN16: number[] = (() => { const out = [0]; for (let f = 1; f <= TOTAL + 1; f++) out.push(out[f - 1] + spinRate16(f - 1) / FPS16); return out; })();
export const spinAt16 = (f: number) => SPIN16[Math.max(0, Math.min(TOTAL, Math.floor(f)))];
export const beltAt16 = (f: number) => spinAt16(f) * 0.35;
/** the padlock + signed paper seal on the main panel: shown in the
 *  L01 paradox montage (the only non-chronological beat) and from
 *  the sealing (L11) onward — including the morning checks. */
export const sealAt16 = (f: number) => {
  const { line, sub } = subAt16(f);
  return (line === 0 && sub === 1) || line >= 10;
};
/** the hall sliding door's east-slide offset (m): shut for the
 *  whole locked night (the roar stays behind it, L16–L18), Joko
 *  pushes it open across L23a as he steps through, it stands open
 *  through his L26 flight, and it is shut again by L27 (closed
 *  between lines, never on camera). */
export const doorAt16 = (f: number): number => {
  const { line, sub, u } = subAt16(f);
  if (line < 22) return 0;
  if (line === 22) return sub === 0 ? 4.4 * smooth(clamp01(u / 0.3)) : 4.4;
  if (line <= 25) return 4.4;
  return 0;
};

// ---------------- helpers ----------------
/** linear walk from A to B across a sub-shot: position, travel yaw and a
 *  distance-driven gait phase (~1.05 m per full cycle, Ep.10 walkTo). */
const walkTo = (ax: number, az: number, bx: number, bz: number, u: number, y = 0, stride = 1.05) => {
  const x = lerp(ax, bx, u), z = lerp(az, bz, u);
  const dist = Math.hypot(bx - ax, bz - az);
  return { x, z, y, yaw: Math.atan2(bx - ax, bz - az), phase: (dist * u / stride) % 1 };
};
/** polyline walk (L19 run, L26 flight): waypoints the straight line
 *  must not cross (hall walls, trucks, the guard post). Position +
 *  travel yaw + cumulative gait phase (stride 1.4 m for a run). */
const polyWalk = (pts: [number, number][], lu: number, stride = 1.4) => {
  const segs: { a: [number, number]; b: [number, number]; d: number; start: number }[] = [];
  let total = 0;
  for (let k = 0; k < pts.length - 1; k++) {
    const d = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]);
    segs.push({ a: pts[k], b: pts[k + 1], d, start: total });
    total += d;
  }
  const dist = clamp01(lu) * total;
  let s = segs[segs.length - 1];
  for (const sg of segs) if (dist <= sg.start + sg.d) { s = sg; break; }
  const u = Math.min(1, Math.max(0, (dist - s.start) / s.d));
  return {
    x: lerp(s.a[0], s.b[0], u), z: lerp(s.a[1], s.b[1], u),
    yaw: Math.atan2(s.b[0] - s.a[0], s.b[1] - s.a[1]),
    phase: (dist / stride) % 1,
  };
};

// ---------------- stage state ----------------
export type EpStage16 = {
  joko?: JokoState;
  karso?: Warga16State;
  dewi?: Warga16State;
  sopir?: Warga16State;
  pengawas?: PengawasState;
  /** subject-fill intensity override (default 2.6 in eworld16). */
  fillI?: number;
};
const JK = (x: number, z: number, yaw: number, pose: JokoState["pose"], extra: Partial<JokoState> = {}): JokoState =>
  ({ x, z, yaw, pose, ...extra });
const WG = (x: number, z: number, yaw: number, pose: Warga16State["pose"], extra: Partial<Warga16State> = {}): Warga16State =>
  ({ x, z, yaw, pose, ...extra });
const PG = (x: number, z: number, yaw: number, pose: PengawasState["pose"], extra: Partial<PengawasState> = {}): PengawasState =>
  ({ x, z, yaw, pose, ...extra });

// shared posts (STAGING.md / fworld.ts geography)
const JOKO_YARD = { x: -6.5, z: 19.6 };   // S1 pair, south of the truck line
const KARSO_YARD = { x: -8.7, z: 20.0 };
const SOPIR_YARD = { x: -5.2, z: 17.6 };  // by truck 1's cab
const DEWI_OFFICE = { x: 19.6, z: -11.9 };
const JOKO_OFFICE = { x: 18.7, z: -10.6 };
const JOKO_PANEL = { x: 11.35, z: -10.95 }; // S2: hands UP at the padlock
const DEWI_PANEL = { x: 10.52, z: -10.78 };
const JOKO_ROLLER = { x: -3.3, z: -3.8 }; // the jumpscare spot, by the giant roller
const KARSO_DOOR = { x: 9.3, z: -8.6 };   // panel-room door, last word
const KARSO_LAST = { x: 10.0, z: -9.2 };  // L12: one step INTO the room from the door — the room is too small to hold the 2.9 m pair from any corner with Karso at the threshold (smoke round 2 sweep); he turns back to speak, door still behind him
const JOKO_DOORWAY = { x: 9.0, z: -8.3 }; // in the panel doorway, facing the hall
const RUN19: [number, number][] = [[4, 2], [6.8, 3.4], [7.3, -2.0], [7.5, -8.2], [9.0, -8.3]]; // RE-ROUTED Dec 7 (defect audit): the old line [[4,2],[8,4],[9,-7.5]] crossed the hall's SE corner AND the panel room's south wall + SW corner (nembus). This one stays in open yard west of both buildings, then turns through the panel room's REAL west-wall door opening (z −8.68..−7.73) into the doorway point.
const RUN26B: [number, number][] = [[14.5, 9], [16.5, 23.5]]; // east of the trucks → the post (L26b; the middle of the run is elided by the hard cut)

export const stageAt16 = (f: number): EpStage16 => {
  const i = lineAt16(f), { sub, u } = subAt16(f), lu = lineU16(f);
  const st: EpStage16 = {};
  switch (i) {
    case 0: // L01: hook paradox — the line TURNING in the dark hall,
      // cut to the padlocked, sealed panel (montage beat; no actors)
      break;
    case 1: // L02: the warga theory, plain talk in bright daylight
      // (v4 motion pass: Joko LISTENS with slow nods — a fixed
      // headYaw also disables the stand head-sway, so nod via
      // headPitch and let the sway live)
      st.joko = JK(JOKO_YARD.x, JOKO_YARD.z, -1.45, "stand", { headPitch: 0.05 + 0.09 * Math.sin(lu * 9.4), blink: 5 });
      st.karso = WG(KARSO_YARD.x, KARSO_YARD.z, 1.65, "talk", { headYaw: -0.1, blink: 7 });
      st.sopir = WG(SOPIR_YARD.x, SOPIR_YARD.z, -0.85, "stand", { blink: 3 });
      break;
    case 2: // L03: milling-season morning WIDE — trucks queue, the
      // hall roars NORMALLY, life everywhere (v4: Sopir turned
      // INTO the group — he was laughing at the truck's back)
      st.joko = JK(JOKO_YARD.x, JOKO_YARD.z, -1.45, "stand", { headPitch: 0.06, blink: 5 });
      st.karso = WG(KARSO_YARD.x, KARSO_YARD.z, 1.65, "stand", { blink: 7 });
      st.sopir = WG(SOPIR_YARD.x, SOPIR_YARD.z, -0.85, "laugh", { blink: 3 });
      break;
    case 3: // L04: Joko LAUGHS the story off at Karso
      // (solo close-up: he turns to the crowd, yaw −0.9, so his
      // face — not his back — reads from the south cameras)
      st.joko = JK(JOKO_YARD.x, JOKO_YARD.z, sub === 0 ? -1.45 : -0.9, "laugh", { blink: 5 });
      st.karso = WG(KARSO_YARD.x, KARSO_YARD.z, 1.65, "stand", { blink: 7 });
      st.sopir = WG(SOPIR_YARD.x, SOPIR_YARD.z, -0.85, "laugh", { blink: 3 });
      break;
    case 4: // L05: Karso's rule, unexplained — two-shot (v4:
      // Joko's fixed stare replaced by a slow listening nod)
      st.joko = JK(JOKO_YARD.x, JOKO_YARD.z, -1.45, "stand", { headPitch: 0.05 + 0.08 * Math.sin(lu * 7.0), blink: 5 });
      st.karso = WG(KARSO_YARD.x, KARSO_YARD.z, 1.65, "talk", { headYaw: -0.1, blink: 7 });
      break;
    case 5: // L06: THE CHALLENGE — S1 EXACT (Joko, chin up)
      st.joko = JK(JOKO_YARD.x, JOKO_YARD.z, sub === 0 ? -1.45 : -0.9, "talk", { headYaw: 0.2, blink: 5 });
      st.karso = WG(KARSO_YARD.x, KARSO_YARD.z, 1.65, "talk", { headYaw: -0.1, blink: 7 });
      st.sopir = WG(SOPIR_YARD.x, SOPIR_YARD.z, -0.85, "laugh", { blink: 3 });
      break;
    case 6: // L07: noon — the DRIVER laughs from his cab (v4
      // eyeline fix: the laugh is AT Joko's challenge, so Sopir
      // faces the pair (−0.85, was −1.9 = at the truck) and Joko
      // TURNS to the laughing driver (2.35 — Sopir is behind his
      // Karso-facing stance; a head turn cannot reach him))
      st.sopir = WG(SOPIR_YARD.x, SOPIR_YARD.z, -0.85, "laugh", { headYaw: -0.15, blink: 3 });
      st.joko = JK(JOKO_YARD.x, JOKO_YARD.z, 2.35, "stand", { headYaw: 0.15, blink: 5 });
      st.karso = WG(KARSO_YARD.x, KARSO_YARD.z, 1.65, "stand", { blink: 7 });
      break;
    case 7: // L08: the office — Dewi shows Joko the LOGBOOK (its last
      // page is the DAY shift's; the book planted as a clue) (v4
      // motion: Dewi TURNS the book toward Joko across the line;
      // Joko leans in to look, then back)
      st.dewi = WG(DEWI_OFFICE.x, DEWI_OFFICE.z, -0.60 + 0.14 * Math.sin(lu * Math.PI), "hold", { headPitch: 0.16, blink: 7 });
      st.joko = JK(JOKO_OFFICE.x, JOKO_OFFICE.z, 2.53, "stand", { headYaw: -0.2, headPitch: 0.15 + 0.12 * Math.sin(lu * Math.PI), blink: 5 });
      break;
    case 8: // L09: Joko flips the book's pages, smiling — "buku kok
      // bisa seram" (the flip is mimed — see the header note) (v4
      // motion: Dewi looks DOWN at the book, then UP at Joko as
      // he laughs it off)
      st.dewi = WG(DEWI_OFFICE.x, DEWI_OFFICE.z, -0.60, "hold", { headPitch: sub === 0 ? 0.24 : 0.02, blink: 7 });
      st.joko = JK(JOKO_OFFICE.x, JOKO_OFFICE.z, 2.53, sub === 0 ? "talk" : "laugh", { headPitch: 0.1, blink: 5 });
      break;
    case 9: // L10: the shutdown — machine by machine the line winds
      // DOWN (spin easing to 0) until the factory is silent (v4
      // motion: Joko's head PANS along the line as it stops)
      st.joko = JK(-3.5, -2.5, Math.PI, "stand", { headYaw: -0.3 + 0.6 * lu, headPitch: 0.1, blink: 5 });
      break;
    case 10: // L11: THE SEALING — S2 EXACT (Joko padlocks the main
      // panel; Dewi signs the paper seal across its door) (v4:
      // Joko leans in to inspect the seal mid-line)
      st.joko = JK(JOKO_PANEL.x, JOKO_PANEL.z, Math.PI, "seal", { headPitch: 0.24 + 0.10 * Math.sin(lu * Math.PI), blink: 5 });
      st.dewi = WG(DEWI_PANEL.x, DEWI_PANEL.z, Math.PI - 0.18, "sign", { blink: 7 });
      break;
    case 11: // L12: Karso at the panel-room door, last word before
      // going home — "apa pun yang bunyi, jangan disahut" (v4:
      // Joko TURNS his head from the panel to Karso as he speaks)
      st.karso = WG(KARSO_LAST.x, KARSO_LAST.z, 2.39, "talk", { headYaw: -0.1, blink: 7 });
      st.joko = JK(11.0, -10.4, -0.76, "stand", { headYaw: -0.3 + 0.4 * Math.min(1, lu * 2.2), blink: 5 });
      break;
    case 12: { // L13: night — Joko's ROUND begins, torch swinging low
      // (one continuous walk across the line, so it never jumps at
      // the sub-shot cut)
      const w = walkTo(-8, 8, 8, 8, lu);
      st.joko = JK(w.x, w.z, w.yaw, "walk", { phase: w.phase, headYaw: 0.1, blink: 5 });
      break;
    }
    case 13: // L14: FALSE RELIEF — at ten he checks the seal: INTACT
      if (sub === 0) {
        st.joko = JK(JOKO_PANEL.x, JOKO_PANEL.z, Math.PI, "seal", { headPitch: 0.24 + 0.10 * Math.sin(u * Math.PI), blink: 5 });
      } else { // a small laugh, back to the post
        st.joko = JK(11.2, -10.6, 0.8, "laugh", { blink: 5 });
      }
      break;
    case 14: // L15: the first sign, smelled not seen — fresh BAGASSE
      // scent; Joko stops mid-yard, frowning toward the hall (v4
      // motion: he SNIFFS — short head dips under a line envelope
      // — and his gaze drifts toward the hall)
      st.joko = JK(2, 10, Math.PI, "stand", { headYaw: 0.1 + 0.18 * Math.sin(lu * Math.PI * 2), headPitch: 0.12 + 0.13 * Math.sin(f * 0.55) * Math.max(0, Math.sin(lu * Math.PI)), blink: 5 });
      break;
    case 15: // L16: from inside the dark hall (he is outside its
      // door): a slow CREAK, like a roller beginning to turn (v4
      // motion: his head turns/tilts toward the door, listening)
      st.joko = JK(3, 4, Math.PI, "torch", { headYaw: 0.1 + 0.25 * Math.min(1, lu * 1.8), headPitch: 0.05 + 0.10 * Math.min(1, lu * 1.8), blink: 5 });
      break;
    case 16: // L17: Joko shakes his head at the hall door — "paling
      // ban berjalan bergeser" — talking himself down (the head
      // shake is a real per-frame headYaw oscillation, not a pose)
      st.joko = JK(3, 5.5, Math.PI, "talk", { headYaw: Math.sin(f * 0.5) * 0.3, blink: 5 });
      break;
    case 17: // L18: the sound SWELLS — iron clangs, steam hisses, a
      // crowd of workers; the hall in full voice behind its locked
      // door (EMPTY hall: the machines alone, the belt crawling)
      break;
    case 18: { // L19: he RUNS to the panel room — padlock locked,
      // seal INTACT (hands hover at the paper; torch raking it)
      if (sub === 0) {
        const w = polyWalk(RUN19, u);
        st.joko = JK(w.x, w.z, w.yaw, "run", { phase: w.phase, blink: 5 });
      } else {
        st.joko = JK(JOKO_PANEL.x, JOKO_PANEL.z, Math.PI, "seal", { headPitch: 0.24 + 0.10 * Math.sin(u * Math.PI), blink: 5 });
      }
      break;
    }
    case 19: // L20: through the roar, a VOICE calls his NAME from the
      // milling hall — Joko statues in the panel doorway, torch up
      st.joko = JK(JOKO_DOORWAY.x, JOKO_DOORWAY.z, -Math.PI / 2, "frozen", { tremble: 0.5, blink: 5 });
      break;
    case 20: // L21: he almost answers — Karso's words return; both
      // hands CLAMP over his mouth (cover pose). He does not answer.
      // (v4: the held statue now SHIVERS — tremble, as in L20)
      st.joko = JK(JOKO_DOORWAY.x, JOKO_DOORWAY.z, -Math.PI / 2, "cover", { tremble: 0.4, blink: 5 });
      break;
    case 21: { // L22: "senter terangkat, ia berjalan ke ruang
      // giling yang ia kunci sendiri" — he walks TO the hall door
      // (sub 0, outside camera) and stands before it, torch raised
      // (sub 1). RE-STAGED Dec 7 (defect order): the old staging
      // teleported him inside between L21 and L22; the entry is
      // now walked on camera and the door push belongs to L23,
      // exactly as the narration splits it.
      if (sub === 0) {
        const w = walkTo(3.0, 5.6, 3.2, 2.5, u);
        st.joko = JK(w.x, w.z, w.yaw, "walk", { phase: w.phase, blink: 5 });
      } else {
        st.joko = JK(3.2, 2.5, Math.PI, "torch", { headPitch: 0.06, blink: 5 });
      }
      break;
    }
    case 22: { // L23: "ia mendorong pintu; raungan berhenti
      // seketika" — sub 0: he PUSHES the sliding door open and
      // steps through the REAL opening into the hall (doorAt16
      // slides it as he comes); sub 1 HOLDS the jumpscare post at
      // the roller (ghostless) so the scare lands in a frame
      // already composed (Ep.15 L23b pattern).
      if (sub === 0) {
        const w = walkTo(3.2, 2.5, 0.4, -0.4, u);
        st.joko = JK(w.x, w.z, w.yaw, "walk", { phase: w.phase, blink: 5 });
      } else {
        // v4 RESTAGE (user catch #2): Joko faces the ROLLER and
        // the platform beyond it (yaw −2.35, back 3/4 to camera)
        // — he is LOOKING at what will appear, not posing at the
        // viewer. One continuous facing across L23b→L24→L25.
        st.joko = JK(JOKO_ROLLER.x, JOKO_ROLLER.z, -2.35, "torch", { headYaw: -0.35, headPitch: -0.04, blink: 5 });
        st.fillI = 2.6;
      }
      break;
    }
    case 23: { // L24 HENING — one locked shot: the torch beam on the
      // FROZEN GIANT ROLLER; no sound remains. NO overseer yet;
      // all ambient motion frozen by swayAt16. (v4: Joko's body
      // turns the last fraction toward the platform, −2.55, head
      // −0.35 → his gaze rests at ≈ −2.9, the overseer's bearing)
      st.joko = JK(JOKO_ROLLER.x, JOKO_ROLLER.z, -2.55, "torch", { headYaw: -0.35, headPitch: -0.04, blink: 5 });
      st.fillI = 2.6;
      break;
    }
    case 24: { // L25 JUMPSCARE — the giant roller ROARS into
      // motion beside Joko's face and the Dutch overseer is
      // ALREADY standing on the platform, hand on the rail,
      // staring down + sting + camera jolt. (v4 RESTAGE: same
      // facing as the hening — Joko's back 3/4 to camera, head
      // tipped UP at the platform (headPitch −0.12); the ghost
      // faces JOKO dead-on: bearing ghost→Joko = 0.175. The
      // viewer reads it over Joko's shoulder: he sees it, it
      // menaces him. Mechanics unchanged: appearance + sting +
      // jolt still land exactly at f3189.)
      st.joko = JK(JOKO_ROLLER.x, JOKO_ROLLER.z, -2.55, "frozen", { headYaw: -0.35, headPitch: -0.12, blink: 5 });
      st.pengawas = PG(-5.2, -14.55, 0.175, "rail", { y: 3.05, headPitch: 0.34 });
      st.fillI = 2.6;
      break;
    }
    case 25: { // L26: Joko falls back and RUNS for the post without
      // looking back — TWO shots with the middle elided by the hard
      // cut (the Ep.15 L17 pattern): sub 0 he flees the roller
      // toward the hall door and past the camera; sub 1 he runs
      // the yard from east of the trucks to the post. A continuous
      // 34 m polyline was tried first and FAILED smoke round 2:
      // the interior camera kept filming an empty hall while he
      // ran behind it, and the yard leg left the frame entirely.
      if (sub === 0) {
        // out through the STILL-OPEN sliding door (crosses the
        // wall plane at x ≈ 1.64, inside the opening — Dec 7 fix;
        // the old endpoint (2, 1.5) stopped him INSIDE the hall
        // against a then-solid wall)
        const w = walkTo(-3.3, -3.8, 3.0, 3.4, u, 0, 1.4);
        st.joko = JK(w.x, w.z, w.yaw, "run", { phase: w.phase, blink: 5 });
      } else {
        const w = polyWalk(RUN26B, u);
        st.joko = JK(w.x, w.z, w.yaw, "run", { phase: w.phase, blink: 5 });
      }
      break;
    }
    case 26: // L27: from the guard post the roar works on — and stops
      // ALL AT ONCE just before the subuh call (staged OUTSIDE the
      // post — the hut is a closed box; see the header note)
      if (sub === 0) {
        // v4 motion: he LISTENS at the post — head scanning the
        // yard slowly while the roar works on
        st.joko = JK(16.2, 22.2, Math.PI, "stand", { headYaw: 0.25 * Math.sin(f * 0.045), headPitch: 0.1, blink: 5 });
      }
      break;
    case 27: // L28: morning — Dewi checks the seal: INTACT — but the
      // roller is WARM and bagasse is scattered fresh
      // v4 REBUILD (user catch #3): she no longer statues — sub 0
      // she WALKS straight to the panel (approach along her final
      // facing, yaw π, so no snap) and puts both hands UP to the
      // seal; sub 1 she WALKS to the roller and lays her pointing
      // hand over it ("rol hangat"). The walk also carries her
      // arms clear of the skirt silhouette that swallowed them.
      if (sub === 0) {
        if (u < 0.45) {
          const w = walkTo(11.35, -8.6, JOKO_PANEL.x, JOKO_PANEL.z, Math.min(1, u / 0.45));
          st.dewi = WG(w.x, w.z, w.yaw, "walk", { phase: w.phase, blink: 7 });
        } else {
          st.dewi = WG(JOKO_PANEL.x, JOKO_PANEL.z, Math.PI, "seal", { headPitch: 0.3, blink: 7 });
        }
      } else {
        if (u < 0.5) {
          const w = walkTo(-1.2, -1.6, -3.0, -3.0, Math.min(1, u / 0.5));
          st.dewi = WG(w.x, w.z, w.yaw, "walk", { phase: w.phase, blink: 7 });
        } else {
          st.dewi = WG(-3.0, -3.0, -2.36, "point", { headPitch: 0.1, blink: 7 });
        }
      }
      break;
    case 28: // L29: the office — the logbook lies OPEN: a NEW PAGE in
      // old spelling (the page prop on the desk; Dewi points at it)
      // v4 motion: sub 0 Dewi bends over the page reading, then
      // lifts her head to Joko; Joko leans in over the page, then
      // looks up at her; sub 1 she POINTS, he follows to her face
      if (sub === 0) {
        st.dewi = WG(DEWI_OFFICE.x, DEWI_OFFICE.z, -0.60, "stand", { headPitch: 0.34 - 0.30 * Math.min(1, u * 1.6), blink: 7 });
        st.joko = JK(JOKO_OFFICE.x, JOKO_OFFICE.z, 2.53, "stand", { headYaw: -0.15, headPitch: 0.20 + 0.16 * Math.sin(u * Math.PI), blink: 5 });
      } else {
        st.dewi = WG(DEWI_OFFICE.x, DEWI_OFFICE.z, -0.60, "point", { headPitch: 0.3, blink: 7 });
        st.joko = JK(JOKO_OFFICE.x, JOKO_OFFICE.z, 2.53, "stand", { headYaw: -0.15 + 0.15 * Math.min(1, u * 1.6), headPitch: 0.36 - 0.30 * Math.min(1, u * 1.6), blink: 5 });
      }
      break;
    case 29: // L30: the page's tonnage MATCHES the bagasse on the
      // floor — S4 (Dewi holds the book by the warm roller) (v4:
      // eyeline — Karso now faces the PAIR (yaw 1.45, was 0.6 =
      // at the camera); he is not the speaker on this line, so he
      // LOOKS at the page with them (stand, head down) and only
      // talks on L31. Motion — Joko STEPS IN to the book along
      // his final facing (no snap); Dewi reads, then looks up)
      st.dewi = WG(-5.6, -3.4, 1.85, "hold", { headPitch: sub === 0 ? 0.22 + 0.08 * Math.sin(lu * Math.PI) : 0.30 - 0.18 * Math.min(1, u * 1.5), blink: 7 });
      if (sub === 0 && u < 0.5) {
        const w = walkTo(-2.86, -2.44, -3.9, -2.8, Math.min(1, u / 0.5));
        st.joko = JK(w.x, w.z, w.yaw, "walk", { phase: w.phase, blink: 5 });
      } else {
        st.joko = JK(-3.9, -2.8, -1.9, "stand", { headYaw: 0.17, headPitch: 0.18, blink: 5 });
      }
      st.karso = WG(-7.0, -3.3, 1.45, "stand", { headPitch: 0.25, blink: 3 });
      break;
    case 30: // L31: Karso explains — "itu shift mereka, mengikuti
      // jadwal giling zaman dulu; yang memanggilmu mandornya"
      // (v4: Karso faces the pair (1.45); Dewi — who had her back
      // to him — TURNS right around to the speaker across sub 0
      // (1.85 → 4.64 ≡ −1.64, his bearing from her); Joko's head
      // is on Karso (+0.17 from his Dewi-facing stance))
      if (sub === 0) {
        st.dewi = WG(-5.6, -3.4, 1.85 + (4.64 - 1.85) * smooth(Math.min(1, u / 0.55)), "hold", { headPitch: 0.22, blink: 7 });
      } else {
        st.dewi = WG(-5.6, -3.4, -1.64, "hold", { headPitch: 0.22, blink: 7 });
      }
      st.joko = JK(-3.9, -2.8, -1.9, "stand", { headYaw: 0.17, headPitch: 0.18, blink: 5 });
      st.karso = WG(-7.0, -3.3, 1.45, "talk", { headYaw: -0.1, blink: 3 });
      break;
    case 31: // L32: CONVERSION AS ACTION — another evening, Joko
      // seals the panel again, now as acknowledgment, not challenge
      // (v4 motion: sub 0 Joko WALKS to the panel along his final
      // facing (yaw π, no snap) and seals; then leans in to check
      // his own work. Dewi signs — her writing arm already moves)
      if (sub === 0 && u < 0.45) {
        const w = walkTo(11.35, -8.7, JOKO_PANEL.x, JOKO_PANEL.z, Math.min(1, u / 0.45));
        st.joko = JK(w.x, w.z, w.yaw, "walk", { phase: w.phase, blink: 5 });
      } else {
        st.joko = JK(JOKO_PANEL.x, JOKO_PANEL.z, Math.PI, "seal", { headPitch: 0.24 + 0.10 * Math.min(1, Math.max(0, (u - 0.45) / 0.55)), blink: 5 });
      }
      st.dewi = WG(DEWI_PANEL.x, DEWI_PANEL.z, Math.PI - 0.18, "sign", { headPitch: 0.15, blink: 7 });
      break;
    case 32: // L33: RESIDUE — the page stays in the official book on
      // the office desk; no one dares tear it out (close on the
      // closed ledger, morning light; then the office wide)
      if (sub === 1) {
        // v4 motion: Dewi WALKS in to the desk from the cabinet
        // side and settles facing Joko over the book; Joko is
        // already there, his head following book → Dewi
        if (u < 0.4) {
          const w = walkTo(20.2, -12.9, DEWI_OFFICE.x, DEWI_OFFICE.z, Math.min(1, u / 0.4));
          st.dewi = WG(w.x, w.z, w.yaw, "walk", { phase: w.phase, blink: 7 });
        } else {
          st.dewi = WG(DEWI_OFFICE.x, DEWI_OFFICE.z, -0.60, "stand", { headPitch: 0.1, blink: 7 });
        }
        // Joko does NOT walk here: the walk pose carries his lit
        // torch, whose beam pooled on the desk in the morning
        // office (smoke f-4498). He is already at the desk —
        // his head follows the BOOK, then lifts to Dewi as she
        // arrives (headYaw −0.28 → 0 = gaze on her final spot)
        st.joko = JK(JOKO_OFFICE.x, JOKO_OFFICE.z, 2.53, "stand", { headYaw: -0.28 + 0.28 * Math.min(1, u * 1.5), headPitch: 0.22 - 0.14 * Math.min(1, u * 1.5), blink: 5 });
      }
      break;
  }
  return st;
};

// ---------------- camera ----------------
export type Cam16 = { pos: V3; look: V3; fov: number; roll: number };
type Key16 = { f: number; s: (f: number) => { pos: V3; look: V3; fov: number; roll: number } };
const full16 = (c: Partial<Cam16> & { pos: V3; look: V3 }): Cam16 => ({ fov: 44, roll: 0, ...c });
const runKeys16 = (keys: Key16[], f: number): Cam16 => {
  let cur = full16(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) { if (f < keys[i].f) break; cur = full16(keys[i].s(f)); }
  return cur;
};
const START16 = new Map<string, number>();
for (let f = 0; f < TOTAL; f++) { const { line, sub } = subAt16(f); const k = line + ":" + sub; if (!START16.has(k)) START16.set(k, f); }
const S16 = (line: number, sub: number, s: Key16["s"]): Key16 => ({ f: START16.get(line + ":" + sub) ?? LB[line], s });
const hold16 = (pos: V3, look: V3, fov = 44): Key16["s"] => () => ({ pos, look, fov, roll: 0 });
// a FOLLOWING pan: the camera post stays put, the look point tracks
// a per-frame target (used only for the L19 run — a locked camera
// loses him off-axis at 45°; the pan keeps him centred while he
// runs away up the path toward the panel room)
const track16 = (pos: V3, target: (f: number) => V3, fov = 44): Key16["s"] => (f) => ({ pos, look: target(f), fov, roll: 0 });

// ---- shared camera posts ----
// cane yard (cameras south of the actors, looking north; the
// Joko–Karso pair face each other across the X axis, so both faces
// only read from the Z axis in profile — the Ep.14 S2 lesson)
const Y_WIDE = (): Key16["s"] => hold16([-7.0, 2.3, 27.6], [-7.1, 1.35, 19.9], 54); // S1 EXACT
const Y_PAIR = (): Key16["s"] => hold16([-7.6, 2.0, 26.0], [-7.6, 1.35, 19.8], 50); // due-south profile — pulled back so Karso's edge (13.7° off-axis before) stays in frame
const Y_JOKO = (): Key16["s"] => hold16([-6.5, 1.7, 23.5], [-6.5, 1.35, 19.6], 42);
const Y_KARSO = (): Key16["s"] => hold16([-8.7, 1.7, 24.0], [-8.7, 1.35, 20.0], 42);
const Y_TRUCK = (): Key16["s"] => hold16([-2.0, 2.5, 26.0], [-7.5, 1.4, 18.0], 54); // trucks + hall behind, pair in frame (smoke round 2 sweep: Karso sat 24° off-axis with the old look point)
const Y_SOPIR = (): Key16["s"] => hold16([-5.0, 1.8, 21.0], [-5.2, 1.3, 16.0], 44);
const Y_SOPIR_WIDE = (): Key16["s"] => hold16([-7.0, 2.8, 30.0], [-6.5, 1.3, 18.0], 52); // pulled further back so Karso (14° off-axis before) stays in frame with margin
const Y_WALK = (): Key16["s"] => hold16([-13.0, 2.0, 8.5], [0, 1.2, 8.0], 50); // ON the walk axis (west end): he recedes down the path — smoke round 2: a south camera lost him off-axis (34° > 15° half-FOV)
const Y_WALK2 = (): Key16["s"] => hold16([13.0, 2.0, 8.5], [0, 1.2, 8.0], 50); // ON the walk axis (east end): he approaches down the path
const Y_SNIFF = (): Key16["s"] => hold16([5.5, 1.8, 15.5], [2.0, 1.3, 9.5], 46);
const Y_SNIFF2 = (): Key16["s"] => hold16([3.5, 1.6, 13.5], [2.0, 1.35, 10.0], 40);
const Y_RUN19 = (): Key16["s"] => track16([6.5, 2.5, 12.0], (f) => { const { u } = subAt16(f); const w = polyWalk(RUN19, clamp01(u)); return [w.x, 1.2, w.z]; }, 56); // south of the run, panning north to follow him up the path (smoke round 5: the locked wide left him small at the right edge; the pan keeps him centred — he shrinks as he runs away, which reads as distance)
const Y_RUN26B = (): Key16["s"] => hold16([15.0, 2.2, 5.0], [15.5, 1.2, 16.0], 52); // north of the yard leg, looking south down it (he runs toward the camera, arriving at the post)
const Y_POST = (): Key16["s"] => hold16([12.0, 1.9, 21.5], [16.9, 1.3, 21.8], 56); // west of the post, looking east: Joko in profile beside the post's dark west window, lamp light on him (smoke round 5: Joko south of the post at (18,23.5) put the gate barrier arm (z 24, chest height, 0.5 m behind him) across the frame from EVERY eye-level angle; smoke round 6: at (16.2,20.7) he stood dead-centre in front of the window and hid it — he now stands at the wall's south end so the window reads beside him; fworld window moved proud of the wall so it is visible at all)
const Y_POST_HALL = (): Key16["s"] => hold16([14.0, 2.0, 22.0], [-5.0, 2.2, -6.0], 52); // the dark hall from the post — WEST of the hut: the old post (18.7, 1.9, 23.0) sat 0.5 m south of the hut's south wall, so its sightline ran straight THROUGH the hut and L27b rendered as a blank cream wall (QC v1, 7 Dec). Sightline from (14, 22) to (-5, -6) stays x <= 14, ~2.8 m clear of the hut's west face (x 16.8). A high variant over the roof (18.7, 4.2, 24.5) was tried and rejected — the post roof slab filled the frame's foreground. Cane truck 3 sits mid-frame as a dark yard mass; the hall roof + brick wall read above it
// office (cameras south-east, looking north-west at the desk)
const O_WIDE = (): Key16["s"] => hold16([22.3, 1.9, -8.2], [19.6, 1.1, -11.0], 60); // fov 60 so BOTH at the desk fit (smoke round 3 sweep: fov 50 cropped Joko's edge 2.9° past the frame)
const O_CLOSE = (): Key16["s"] => hold16([21.4, 2.3, -8.8], [19.5, 0.85, -11.1], 44); // the open page — pulled back so the whole page reads (smoke round 2: the tighter post clipped the title + first line at the right edge)
const O_PAGE2 = (): Key16["s"] => hold16([21.6, 2.0, -8.9], [19.5, 0.9, -11.1], 44);
const O_BOOK = (): Key16["s"] => hold16([20.5, 1.5, -9.8], [19.2, 0.85, -11.1], 38); // the closed ledger
// panel room (cameras inside the small room; S2 post is the anchor)
const P_S2 = (): Key16["s"] => hold16([13.25, 1.72, -8.35], [10.95, 1.22, -11.45], 50); // S2 EXACT
const P_CLOSE = (): Key16["s"] => hold16([12.6, 1.6, -9.6], [11.3, 1.25, -11.0], 40); // hands + lock + seal
const P_WIDE = (): Key16["s"] => hold16([13.3, 2.0, -6.9], [10.4, 1.3, -10.0], 64); // wide enough for the pair in the 5 m room — look between Karso and Joko (smoke round 3 sweep: the old look point put Karso's edge 2.3° past the frame)
const P_KARSO = (): Key16["s"] => hold16([12.6, 1.8, -7.2], [10.0, 1.3, -9.2], 48); // Karso's last word, a step in from the door — pulled back so his full 1.75 m figure fits (smoke round 3: the 2.0 m post cut him at the shins)
const P_SEAL2 = (): Key16["s"] => hold16([12.8, 1.7, -8.6], [11.3, 1.3, -10.9], 46);
const P_DOOR = (): Key16["s"] => hold16([12.5, 1.7, -7.0], [9.0, 1.3, -8.3], 46); // the doorway, voice from the hall
const P_DOOR_CLOSE = (): Key16["s"] => hold16([11.0, 1.6, -7.2], [9.0, 1.35, -8.3], 40);
const P_WIDE2 = (): Key16["s"] => hold16([12.5, 1.9, -7.5], [11.0, 1.3, -11.0], 52);
// milling hall (cameras inside, south-east of the line, looking north-west)
const H_SHUT = (): Key16["s"] => hold16([2.5, 2.0, 1.0], [-3.8, 1.3, -4.5], 58); // shutdown wide — look between Joko and the line so both read; fov 58 so Joko is not squeezed at the frame edge (smoke round 5: fov 50 put him 0.5° from the edge, left arm at the frame border)
const H_SHUT2 = (): Key16["s"] => hold16([-0.5, 1.7, 0.5], [-5.0, 1.3, -5.5], 46);
const H_DOOR = (): Key16["s"] => hold16([6.5, 1.8, 9.0], [3.0, 1.3, 3.5], 46); // outside the sliding door
const H_DOOR2 = (): Key16["s"] => hold16([4.5, 1.6, 7.0], [3.0, 1.4, 3.0], 48); // look between Joko (3,4) and the door (3,2) so BOTH read; fov 48 so his full figure + feet fit (smoke round 3: fov 44 cut his torch arm + half his head at the frame edge)
const H_DOOR3 = (): Key16["s"] => hold16([6.0, 1.7, 10.0], [3.0, 1.3, 5.0], 44);
const H_DOOR4 = (): Key16["s"] => hold16([0.5, 1.6, 9.5], [3.0, 1.35, 5.5], 40);
const H_ALIVE = (): Key16["s"] => hold16([4.5, 2.2, 0.5], [-5.0, 1.5, -6.0], 52); // the line alive
const H_ALIVE2 = (): Key16["s"] => hold16([-1.0, 1.8, -0.5], [-6.0, 1.4, -6.0], 44); // close on the main unit
const H_WALK = (): Key16["s"] => hold16([5.0, 2.2, 1.0], [0, 1.3, -2.0], 58); // walking in, hall + line (smoke round 2: the old look point lost him at the walk's start, 19° off-axis)
const H_PUSH = (): Key16["s"] => hold16([5.6, 1.7, 6.4], [3.1, 1.35, 2.0], 46); // L23a (Dec 7): south-east of the sliding door, looking at it — Joko pushes it open and steps through, all in frame
const H_WALK2 = (): Key16["s"] => hold16([-0.5, 1.7, 0.8], [-3.3, 1.3, -3.8], 44); // arriving at the roller
const H_FLEE = (): Key16["s"] => hold16([2.5, 1.9, 0.8], [-3.3, 1.3, -3.8], 50); // L26a: he flees the roller toward the door, past the camera
const H_ROLLER = (): Key16["s"] => hold16([2.0, 1.9, 0.8], [-3.3, 1.4, -3.8], 46); // door-side on Joko at the roller
const H_JUMP = (): Key16["s"] => hold16([-2.2, 1.55, 1.3], [-4.5, 2.0, -8.0], 48); // S3 EXACT
const H_DEWI28 = (): Key16["s"] => hold16([0.5, 1.8, 0.5], [-4.5, 1.2, -5.0], 48); // Dewi at the warm roller
// hall, PAGI verification (S4 post)
const S4_CAM = (): Key16["s"] => hold16([-1.2, 1.85, 0.9], [-5.2, 1.3, -3.7], 50); // S4 post
const S4_CLOSE = (): Key16["s"] => hold16([-2.5, 1.7, -0.5], [-5.6, 1.3, -3.4], 42);
const S4_KARSO = (): Key16["s"] => hold16([-4.5, 1.7, -0.8], [-7.0, 1.3, -3.3], 42);

const KEYS16: Key16[] = [
  S16(0, 0, H_ALIVE()),  // L01a the line TURNING in the dark hall
  S16(0, 1, P_CLOSE()),  // L01b cutaway: the padlocked, sealed panel
  S16(1, 0, Y_PAIR()),   // L02a the rule, two-shot
  S16(1, 1, Y_KARSO()),  // L02b Karso close: "jangan disahut"
  S16(2, 0, Y_WIDE()),   // L03a milling-season morning WIDE
  S16(2, 1, Y_TRUCK()),  // L03b the truck queue + hall behind
  S16(3, 0, Y_JOKO()),   // L04a Joko laughs the story off
  S16(3, 1, Y_WIDE()),   // L04b laugh wide
  S16(4, 0, Y_PAIR()),   // L05a Karso's rule, two-shot
  S16(4, 1, Y_KARSO()),  // L05b "ada yang manggil dari ruang giling"
  S16(5, 0, Y_WIDE()),   // L06a S1 EXACT: the challenge
  S16(5, 1, Y_JOKO()),   // L06b chin up, panel utama ia gembok
  S16(6, 0, Y_SOPIR()),  // L07a the driver laughs from his cab
  S16(6, 1, Y_SOPIR_WIDE()), // L07b "berani-beraninya jaga malam"
  S16(7, 0, O_WIDE()),   // L08a the office: Dewi shows the logbook
  S16(7, 1, O_CLOSE()),  // L08b close on the book
  S16(8, 0, O_CLOSE()),  // L09a Joko flips the pages
  S16(8, 1, O_WIDE()),   // L09b "buku kok bisa seram"
  S16(9, 0, H_SHUT()),   // L10a the shutdown: machines winding down
  S16(9, 1, H_SHUT2()),  // L10b the line falls silent
  S16(10, 0, P_S2()),    // L11a S2 EXACT: THE SEALING
  S16(10, 1, P_CLOSE()), // L11b hands at the lock + seal
  S16(11, 0, P_WIDE()),  // L12a Karso at the door, last word
  S16(11, 1, P_KARSO()), // L12b "apa pun yang bunyi, jangan disahut"
  S16(12, 0, Y_WALK()),  // L13a MALAM: the round begins
  S16(12, 1, Y_WALK2()), // L13b every door locked, yard empty
  S16(13, 0, P_S2()),    // L14a ten o'clock: the seal, INTACT
  S16(13, 1, P_SEAL2()), // L14b a small laugh, back to the post
  S16(14, 0, Y_SNIFF()), // L15a fresh bagasse scent, mid-yard
  S16(14, 1, Y_SNIFF2()),// L15b frowning toward the hall
  S16(15, 0, H_DOOR()),  // L16a a slow CREAK from the dark hall
  S16(15, 1, H_DOOR2()), // L16b like a roller beginning to turn
  S16(16, 0, H_DOOR3()), // L17a Joko shakes his head at the door
  S16(16, 1, H_DOOR4()), // L17b "paling ban berjalan bergeser"
  S16(17, 0, H_ALIVE()), // L18a the hall in FULL voice (empty shot)
  S16(17, 1, H_ALIVE2()),// L18b the belt crawls, the rollers turn
  S16(18, 0, Y_RUN19()), // L19a he RUNS to the panel room
  S16(18, 1, P_S2()),    // L19b gembok terkunci, segel tetap utuh
  S16(19, 0, P_DOOR()),  // L20a a VOICE calls his name
  S16(19, 1, P_DOOR_CLOSE()), // L20b statues in the doorway
  S16(20, 0, P_DOOR()),  // L21a he almost answers
  S16(20, 1, P_DOOR_CLOSE()), // L21b both hands over his mouth
  S16(21, 0, H_DOOR2()), // L22a he walks to the hall door, torch swinging (Dec 7 re-stage)
  S16(21, 1, H_DOOR()),  // L22b at the closed door, torch raised at it
  S16(22, 0, H_PUSH()),  // L23a he PUSHES the sliding door open and steps through
  S16(22, 1, H_JUMP()),  // L23b HOLD: the jumpscare post, ghostless
  S16(23, 0, H_JUMP()),  // L24 HENING: one locked shot, torch on the roller
  S16(24, 0, H_JUMP()),  // L25 S3 EXACT: the jumpscare frame
  S16(25, 0, H_FLEE()),  // L26a Joko flees the roller toward the door, past the camera
  S16(25, 1, Y_RUN26B()),// L26b arriving at the post
  S16(26, 0, Y_POST()),  // L27a from the post: the roar works on
  S16(26, 1, Y_POST_HALL()), // L27b it stops ALL AT ONCE before subuh
  S16(27, 0, P_S2()),    // L28a Dewi checks the seal: INTACT
  S16(27, 1, H_DEWI28()),// L28b her hand over the WARM roller
  S16(28, 0, O_CLOSE()), // L29a the logbook lies OPEN: the new page
  S16(28, 1, O_PAGE2()), // L29b Dewi's hand stills above it
  S16(29, 0, S4_CAM()),  // L30a S4 EXACT: tonnage matches the bagasse
  S16(29, 1, S4_CLOSE()),// L30b Dewi holds the book by the roller
  S16(30, 0, S4_CAM()),  // L31a "itu shift mereka"
  S16(30, 1, S4_KARSO()),// L31b "yang memanggilmu mandornya"
  S16(31, 0, P_S2()),    // L32a conversion: he seals the panel again
  S16(31, 1, P_WIDE2()), // L32b now as acknowledgment, not challenge
  S16(32, 0, O_BOOK()),  // L33a RESIDUE close: the page stays in the book
  S16(32, 1, O_WIDE()),  // L33b the office in full morning light
];

/** THE sanctioned camera exception (user's clarified zoom rule, 1 Dec):
 *  a jolt is allowed ONLY at the jumpscare, with a stated purpose.
 *  Frame LB[24] itself stays pixel-identical to the approved S3 still
 *  (the lock: first frame == JUMPSCARE16); the flinch runs over the
 *  next 9 frames (LB[24]+1..+9 = f3190–3198), decaying — the camera
 *  operator's startled reaction to the figure already standing there.
 *  The sting (mix stage) lands exactly on LB[24]. */
export const camAt16 = (f: number): Cam16 => {
  const c = runKeys16(KEYS16, f);
  const j = f - LB[24];
  if (j >= 1 && j <= 9) {
    const k = 1 - (j - 1) / 9;
    const h = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    return {
      pos: [c.pos[0] + (h(f) - 0.5) * 0.07 * k, c.pos[1] + (h(f + 5) - 0.5) * 0.05 * k, c.pos[2]],
      look: c.look, fov: c.fov, roll: (h(f + 9) - 0.5) * 0.05 * k,
    };
  }
  return c;
};

// ---------------- lens (the new focus rule: focus sits ON the subject) ----------------
// Default: the primary subject's own position (never a guessed world
// coordinate, never the far look point) at head height, gentle cInf —
// so the subject's CoC stays ~0 and the background stays readable.
// Wides without actors focus at a true depth-midpoint along the view
// axis (15 m out). Explicit overrides reproduce the approved stills.
type DofSubj = "joko" | "karso" | "dewi" | "sopir" | "pengawas" | "mid" | "none";
const DOF_SUBJ: Record<number, DofSubj> = {
  0: "none", 1: "karso", 2: "joko", 3: "joko", 4: "karso", 5: "joko",
  6: "sopir", 7: "dewi", 8: "joko", 9: "joko", 10: "joko", 11: "karso",
  12: "joko", 13: "joko", 14: "joko", 15: "joko", 16: "joko", 17: "none",
  18: "joko", 19: "joko", 20: "joko", 21: "joko", 22: "joko", 23: "joko",
  24: "joko", 25: "joko", 26: "joko", 27: "dewi", 28: "dewi", 29: "dewi",
  30: "karso", 31: "joko", 32: "none",
};
/** per-(line,sub) subject overrides for the cutaway sub-shots. */
const DOF_SUB_OVR: Record<string, DofSubj> = {
  "26:1": "none", // L27b: the dark hall from the post (no actor)
  "32:0": "none", // L33a: the closed ledger (override below pins it)
};
export const dofAt16 = (f: number): { cInf: number; focus: V3 } => {
  const { line, sub } = subAt16(f);
  const c = camAt16(f);
  // approved-still overrides (focus ON the still's subject plane)
  if (line === 0 && sub === 0) return { cInf: 3.5, focus: [-6, 1.5, -6] };   // L01a: the main roller
  if (line === 0 && sub === 1) return { cInf: 3.5, focus: [11.0, 1.3, -11.7] }; // L01b: the panel
  if (line === 5 && sub === 0) return { cInf: 3, focus: [-6.5, 1.4, 19.6] };   // L06a = S1
  if (line === 10 && sub === 0) return { cInf: 3.5, focus: [11.2, 1.3, -11.1] }; // L11a = S2
  if (line === 17) return { cInf: 3.5, focus: [-6, 1.5, -6] };               // L18: the line alive
  if (line === 22 && sub === 1) return { cInf: 3.2, focus: [-4.2, 1.5, -4.6] }; // L23b hold = S3 focus
  if (line === 23) return { cInf: 3.2, focus: [-4.2, 1.5, -4.6] };           // L24 hening = S3 focus
  if (line === 24) return { cInf: 3.2, focus: [-4.2, 1.5, -4.6] };           // L25 = S3 (Joko + roller)
  if (line === 26 && sub === 1) return { cInf: 3.5, focus: [-5, 2.0, -6] };  // L27b: the hall
  if (line === 28 && sub === 0) return { cInf: 3.5, focus: [19.6, 0.85, -11] }; // L29a: the new page
  if (line === 29 && sub === 0) return { cInf: 3.5, focus: [-5.6, 1.3, -3.4] }; // L30a = S4
  if (line === 32 && sub === 0) return { cInf: 3.5, focus: [19.2, 0.85, -11.1] }; // L33a: the ledger
  if (line === 32 && sub === 1) return { cInf: 3, focus: [19.35, 1.45, -11.1] }; // L33b: office wide — focus ON Dewi+Joko (was "none" → 15 m default → whole final shot soft; v2 defect class)
  const st = stageAt16(f);
  const subj = DOF_SUB_OVR[line + ":" + sub] ?? DOF_SUBJ[line] ?? "mid";
  // head height: standing actors ~1.45 above their floor, seated ~1.1
  const headY = 1.45;
  const headOf = (a: { y?: number; pose?: string }) => (a.y ?? 0) + (a.pose === "sit" ? 1.1 : headY);
  const actors = [st.joko, st.karso, st.dewi, st.sopir, st.pengawas].filter(Boolean) as { x: number; z: number; y?: number; pose?: string }[];
  if (subj === "none") {
    // empty wide: focus 15 m out along the view axis (true depth-mid)
    const fwd: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
    const len = Math.hypot(fwd[0], fwd[1], fwd[2]) || 1;
    return { cInf: 3, focus: [c.pos[0] + (fwd[0] / len) * 15, c.pos[1] + (fwd[1] / len) * 15, c.pos[2] + (fwd[2] / len) * 15] };
  }
  if (subj === "mid" || actors.length === 0) {
    const xs = actors.map((a) => a.x), zs = actors.map((a) => a.z);
    const mx = xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
    const mz = zs.reduce((a, b) => a + b, 0) / Math.max(1, zs.length);
    const my = actors.length ? actors.reduce((s, a) => s + headOf(a), 0) / actors.length : headY;
    return { cInf: 3.5, focus: [mx, my, mz] };
  }
  const a = st[subj] as { x: number; z: number; y?: number; pose?: string } | undefined;
  if (!a) return { cInf: 3.5, focus: c.look };
  return { cInf: 3.5, focus: [a.x, headOf(a), a.z] };
};
