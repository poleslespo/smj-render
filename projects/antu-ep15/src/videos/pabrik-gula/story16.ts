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
