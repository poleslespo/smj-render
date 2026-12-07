// Ep.15 "Tali yang Tak Pernah Kering" (Antu Banyu — Sungai Musi)
// — staging source of truth, Fase A scope: the KEY STILLS plus the
// 33-line scene map (the full episode planner is appended in Fase C
// once the narration timing exists — timing comes from the audio,
// never the other way round; the Ep.13/Ep.14 pattern).
//
// USER'S LOCKED RULES for this episode:
//  1. TIME MUST VARY (standing rule): PAGI bright at the fish
//     market (L01–06) → SIANG bright at the stilt house (L07–09) →
//     SORE on the jetty + mid-river (L10–21) → MAGRIB, the peak
//     (L22–25) → MALAM, the row home (L26–27) → PAGI bright, the
//     verification (L28–33). The RiverWorld carries five rigs.
//  2. LOCATIONS MOVE with the narration — zone map in STAGING.md:
//     A pasar ikan (L01–06) · B rumah panggung (L07–09) · C dermaga
//     (L10–12) · D perahu tengah sungai (L13–25) · E dayung pulang
//     (L26–27) · F dermaga + rumah pagi (L28–33). No zone dominates.
//  3. The approved 33-line script is the FULL story — never trimmed.
//  4. Horror must LAND; the L25 jumpscare is one designed beat:
//     tension build (L14–23) → HENING TOTAL (L24) → the Antu Banyu's
//     face SURFACES a hand's breadth from Rizal's face on the first
//     frame of L25, its long-nailed hand gripping his line + sting
//     + camera jolt, all synced on the same frame.
//  5. CONCEPT FRESHNESS (user 5 Dec): NO gadget test (Ep.14's
//     stopwatch / Ep.13's camera are banned), NO time-slip twist,
//     NO old-paper residue. The test is a fisherman's wager + a RED
//     THREAD marker + a memorised depth of three fathoms; the twist
//     is "the fisherman was being fished"; the residue is the cut
//     line end that never dries.
//  6. NEW QUALITY STANDARDS (user 3 Dec): (a) DOF focus ON the
//     subject's plane in every shot; (b) clothing ONE continuous
//     volume; (c) hair a solid MASS; (d) every figure has a real
//     face, poses grounded, no black shots, true colours, motion
//     alive except the designed hening at L24.
//  7. CANON (script research): Antu Banyu of Sungai Musi — furred
//     human/ape form, very long slimy black hair, protruding muzzle,
//     sharp teeth, long nails; signs = sudden fishy smell, a surface
//     calm over turning water, unknown slime on the wooden stairs;
//     the rule: a line snagged at magrib is CUT, never pulled — the
//     snag is how it fishes humans. The folklore's gore detail is
//     BANNED and absent; no identified victims; no rituals.
import type { RizalState } from "./rizal3d";
import type { WargaState } from "./warga3d";
import type { AntuState } from "./antu3d";
import type { RiverRig } from "./rworld";

export type AntuStill = {
  name: string;
  rig: RiverRig;
  cam: { pos: [number, number, number]; look: [number, number, number]; fov: number };
  /** DOF focal point — BY THE RULE it sits ON the subject's plane. */
  focus: [number, number, number];
  cInf: number;
  fillI?: number;
  rizal?: RizalState | null;
  leman?: WargaState | null;
  sari?: WargaState | null;
  roni?: WargaState | null;
  antu?: AntuState | null;
  /** the fishing line as a world prop: rod tip → water entry, with
   *  the RED THREAD marker riding at `bead` (0..1 along the line). */
  line?: { from: [number, number, number]; to: [number, number, number]; bead: number };
};

/** Rizal's seat in the hero boat: bench x +0.75 (boat at (2.5, 0.06,
 *  30), yaw −0.10) → world (3.25, 30.08); his group rides at the
 *  floor height y 0.12 (feet on the boat floor, seat = bench top). */
export const BOAT_Y = 0.12;
const RIZAL_SEAT = { x: 3.25, z: 30.08 };

export const STILLS15: AntuStill[] = [
  {
    // S1 — PAGI WIDE (zone A, L03–L06): the bright fish market.
    // Rizal holds the hanging scale HIGH with his catch — the bet
    // being made — while Wak Leman answers him shortly across the
    // stall counter. Sari crosses with a basin; Pak Roni watches
    // with his basket. Everything sunlit and ordinary: the market
    // board, the stalls, the fish crates. Focus ON Rizal's plane;
    // deep focus keeps the market as sharp as the people.
    name: "S1-pasar-pagi",
    rig: "PAGI",
    cam: { pos: [-7.4, 2.1, -20.2], look: [-13.8, 1.2, -29.2], fov: 56 },
    focus: [-13.4, 1.35, -28.6], cInf: 3, fillI: 1.2,
    rizal: { x: -13.4, z: -28.6, yaw: -1.9, pose: "weigh", headYaw: 0.2, blink: 5 },
    leman: { x: -15.5, z: -28.9, yaw: 0.85, pose: "talk", headYaw: -0.1, blink: 7 },
    sari: { x: -9.6, z: -27.4, yaw: -0.9, pose: "hold", blink: 9 },
    roni: { x: -17.8, z: -27.4, yaw: 0.75, pose: "hold", blink: 3 },
  },
  {
    // S2 — SORE on the water (zone D, L13–L15): Rizal mid-river in
    // the perahu, both hands on the rod — the test running. The line
    // drops from the rod tip to the water at the boat's side, the
    // RED THREAD marker riding it; below the calm surface the swirl
    // disc turns, and at the line's entry point a long-nailed HAND
    // breaks the surface, gripping it (small at this distance — the
    // close beats belong to Fase C; the still proves the staging).
    // Warm afternoon light, the far bank and the bridge behind.
    // Focus ON Rizal's plane.
    name: "S2-perahu-sore",
    rig: "SORE",
    // CAMERA FIX v2 (Fase A smoke check): the first post sat on the
    // near-bank side (z 22) — Rizal faces +z (out over the water),
    // so it shot his BACK and the SORE key shaded his front. The
    // camera now rides the far side (z 38.6): his front 3/4, the
    // rod and line read, and the near bank + market close the
    // background behind him.
    cam: { pos: [8.8, 2.3, 38.6], look: [3.0, 1.05, 30.4], fov: 50 },
    focus: [3.25, 1.35, 30.3], cInf: 3.5, fillI: 2.0,
    rizal: { x: RIZAL_SEAT.x, z: RIZAL_SEAT.z, y: BOAT_Y, yaw: -0.10, pose: "holdline", headYaw: 0.15, blink: 5 },
    antu: { x: 3.8, z: 33.3, yaw: Math.PI, pose: "hand", hand: [0.12, 0.07, 0.25] },
    line: { from: [3.55, 1.85, 32.2], to: [3.68, 0.03, 33.05], bead: 0.72 },
  },
  {
    // S3 — THE JUMPSCARE (L25) = JUMPSCARE15: after the total
    // silence of L24, Rizal bent far over the side, staring down —
    // the Antu Banyu's face is ALREADY there, surfaced a hand's
    // breadth from his, tilted up at him, its long-nailed hand
    // gripping his line at the surface. MAGRIB: the orange key rakes
    // low from the west; a cold rim behind the ghost separates its
    // wet hair mass from the darkening water. Fill kept LOW (1.7) so
    // the slimy face is not bleached flat. Focus ON the midpoint of
    // the two faces — both stay sharp (the Ep.12 rule).
    name: "S3-JUMPSCARE-L25",
    rig: "MAGRIB",
    // CAMERA FIX v2 (Fase A smoke check): the first post (z 33.6)
    // sat BEHIND the ghost — it filmed the back of its hair mass
    // and the top of Rizal's head; neither face read. The pair face
    // each other across the Z axis, so both faces only read from
    // the X axis in profile (the Ep.14 S3 lesson): the camera now
    // sits EAST of the pair, low, both faces in profile — Rizal's
    // downturned face, the ghost's upturned one.
    cam: { pos: [5.9, 1.38, 31.15], look: [3.29, 0.97, 30.9], fov: 44 },
    focus: [3.31, 1.02, 30.85], cInf: 4, fillI: 2.1,
    rizal: { x: RIZAL_SEAT.x, z: RIZAL_SEAT.z, y: BOAT_Y, yaw: -0.10, pose: "lean", headYaw: 0.05, headPitch: 0.50, blink: 5 },
    antu: { x: 3.32, z: 31.24, yaw: Math.PI, pose: "surface", lift: 0.26, headPitch: -0.30, hand: [-0.18, 0.30, 0.34] },
    // bead rides HIGH (0.15, against the hull): at mid-line it
    // projected exactly onto the ghost's cheek from the side camera
    // and read as a RED EYE (Fase A smoke check) — red eyes are the
    // pocong's alone.
    line: { from: [3.62, 1.18, 31.35], to: [3.50, 0.32, 30.92], bead: 0.15 },
  },
  {
    // S4 — PAGI, the verification (zone F, L28): on the jetty,
    // Pak Roni POINTS at the slime patch on the planks by his
    // mooring — the same slime as on Rizal's stairs. Rizal stands
    // pale beside him; Wak Leman delivers the twist. Bright morning,
    // the river calm behind them: the horror confirmed in daylight.
    // Focus ON Roni's plane (the pointer + the slime stay in frame).
    name: "S4-dermaga-pagi",
    rig: "PAGI",
    cam: { pos: [10.4, 2.0, 15.6], look: [6.0, 0.9, 8.6], fov: 50 },
    focus: [6.0, 1.3, 9.3], cInf: 3.5, fillI: 1.2,
    roni: { x: 6.0, z: 9.3, y: 0.55, yaw: 0.15, pose: "point", headYaw: 0.1, headPitch: 0.25, blink: 3 },
    rizal: { x: 5.55, z: 7.4, y: 0.55, yaw: 0.35, pose: "stand", headYaw: 0.3, blink: 5 },
    leman: { x: 6.45, z: 5.6, y: 0.55, yaw: 0.5, pose: "talk", headYaw: -0.15, blink: 7 },
  },
];

export const stillAt15 = (f: number): AntuStill =>
  STILLS15[Math.max(0, Math.min(STILLS15.length - 1, f))];

/** THE jumpscare still (L25) — the Fase C planner reuses this exact
 *  staging for the scare frame; the sting + jolt sync to its first
 *  frame. */
export const JUMPSCARE15 = STILLS15[2];

// ================= 33-LINE SCENE MAP (Fase A staging) =============
// Every line ACTED (narration-acting rule): what the narration says
// is what is on screen, in the zone and the light of its hour. The
// Fase C planner turns this map into timed sub-shots (2 per line,
// locked cameras, hard cuts; the ONLY sanctioned camera exception
// is the L25 jolt). Camera intents are notes, not final posts.
export type LineMap = { line: number; zone: string; rig: RiverRig; beat: string };
export const LINE_MAP15: LineMap[] = [
  { line: 1, zone: "A pasar ikan", rig: "PAGI", beat: "Hook paradoks over the busy bright market — wide: stalls, crowds of crates, the river behind; Rizal among the fishermen." },
  { line: 2, zone: "A pasar ikan", rig: "PAGI", beat: "The rule stated as plain fact over market life: Wak Leman's face, short and flat — 'putuskan tali, jangan ditarik'." },
  { line: 3, zone: "A pasar ikan", rig: "PAGI", beat: "Rizal LAUGHS the rule off at the stall, weighing his fish (S1 staging)." },
  { line: 4, zone: "A pasar ikan", rig: "PAGI", beat: "Rizal argues — 'kalau cuma akar?' — hand chopping the air, scale swinging (talk/weigh)." },
  { line: 5, zone: "A pasar ikan", rig: "PAGI", beat: "Leman answers SHORT: 'yang nyangkut di jam itu bukan akar.' Two-shot over the counter; he does not explain." },
  { line: 6, zone: "A pasar ikan", rig: "PAGI", beat: "The BET is struck: Rizal raises the scale high — double price if it is only a root (S1 EXACT)." },
  { line: 7, zone: "B rumah panggung", rig: "SIANG", beat: "Noon at the stilt house: Sari stops on the wooden stairs — a thick SLIME patch glistens on a step." },
  { line: 8, zone: "B rumah panggung", rig: "SIANG", beat: "Close on the slime: wet and fishy on a stair dry since morning; Sari recoils from the smell." },
  { line: 9, zone: "B rumah panggung", rig: "SIANG", beat: "Rizal wipes it, laughing — 'paling bekas keong' — and flicks it off his fingers." },
  { line: 10, zone: "C dermaga", rig: "SORE", beat: "At the jetty Rizal KNEELS and ties the RED THREAD marker on his line; his memorised depth: three fathoms (tie pose)." },
  { line: 11, zone: "C dermaga", rig: "SORE", beat: "Leman ties the last knot himself — 'jangan condongkan badanmu ke air' — unexplained, close on the hands." },
  { line: 12, zone: "C→D sungai", rig: "SORE", beat: "The perahu pushes off mid-river, passing the neighbour's boat hurrying HOME — the river emptying around him." },
  { line: 13, zone: "D perahu", rig: "SORE", beat: "Normal river life: two baung come up, children bathing at the far bank edge — everything ordinary (holdline, relaxed)." },
  { line: 14, zone: "D perahu", rig: "SORE", beat: "The signs begin: surface CALM while the water beneath TURNS (swirl disc), fish stop biting, the fishy smell rises; Rizal frowns at the water." },
  { line: 15, zone: "D perahu", rig: "SORE", beat: "First snag: Rizal pulls gently, smiling — he thinks he is about to win the bet." },
  { line: 16, zone: "D perahu", rig: "SORE", beat: "FALSE RELIEF: up comes an old root wrapped in slime; he laughs and lifts it high." },
  { line: 17, zone: "D perahu", rig: "SORE", beat: "'Cuma akar, Wak!' — he shouts to the bank; on the jetty Leman only STANDS, not laughing (long two-shot)." },
  { line: 18, zone: "D perahu", rig: "SORE", beat: "Greed: he casts AGAIN for a bigger fish (cast pose, body twisted)." },
  { line: 19, zone: "D perahu", rig: "SORE", beat: "The second snag — BEFORE the hook reaches the bottom; the line strains AGAINST the current. Below, unseen by him, a HAND holds it (antu 'hand', glimpsed low at the surface edge)." },
  { line: 20, zone: "D perahu", rig: "SORE", beat: "He pays out line fathom by fathom — PAST the three fathoms he knows by heart; his smile goes." },
  { line: 21, zone: "D perahu", rig: "SORE", beat: "The RED THREAD slides away from the boat as if the line's end is WALKING under the water; Rizal stares at it." },
  { line: 22, zone: "D perahu", rig: "MAGRIB", beat: "Orange sky, the magrib call faint from the bank; on the jetty Leman SHOUTS for him to come home (shout pose, long shot)." },
  { line: 23, zone: "D perahu", rig: "MAGRIB", beat: "The boat drifts by itself; the line slackens then STRAINS, pulling him leaning toward the water (lean pose begins)." },
  { line: 24, zone: "D perahu", rig: "MAGRIB", beat: "HENING — no ripple, no wind: Rizal bent over the side, staring into the murky water right under his face. All ambient motion and sound STOP (the held frame before the scare; Fase C adds the hold in timing)." },
  { line: 25, zone: "D perahu", rig: "MAGRIB", beat: "JUMPSCARE — S3/JUMPSCARE15 EXACT: the Antu Banyu's face surfaces a hand's breadth from his, furred and slime-wet, its long-nailed hand gripping his line + sting + camera jolt on the first frame." },
  { line: 26, zone: "D perahu", rig: "MALAM", beat: "Rizal flings himself to the stern, grabs the KNIFE, cuts the line with one slash (frozen → cut)." },
  { line: 27, zone: "E sungai", rig: "MALAM", beat: "He ROWS with all his strength, never looking back; the water turns once, then is calm (row pose, moonlight + the jetty lamp ahead)." },
  { line: 28, zone: "F dermaga/rumah", rig: "PAGI", beat: "Morning: Pak Roni finds the SAME slime on his stairs/jetty and points it out (S4 staging) — the verification." },
  { line: 29, zone: "F dermaga", rig: "PAGI", beat: "Leman: 'ia sudah memilihmu sejak semalam — sebelum taruhanmu dipasang.' Rizal takes it in." },
  { line: 30, zone: "F dermaga", rig: "PAGI", beat: "The twist pays the signs: 'bau amis itu napasnya; pusaran itu tubuhnya berputar di bawah perahumu.'" },
  { line: 31, zone: "F dermaga", rig: "PAGI", beat: "'Akar itu umpannya sampai magrib; talinya ia mainkan bagai ikan — sampai badanmu condong.' Every clue re-read." },
  { line: 32, zone: "F dermaga", rig: "PAGI", beat: "CONVERSION AS ACTION: Rizal home before magrib from now on; a snagged line he cuts WITHOUT peeking — shown: he packs the rod away as the light warms." },
  { line: 33, zone: "F rumah", rig: "PAGI", beat: "RESIDUE: the cut end of his line, hung to dry at the house — still wet and slimy, dripping once in full morning light (close on the line end; S4 family staging)." },
];

// ================= EPISODE PLANNER (33 lines, timing15) ============
// The Ep.14 story14 pattern: LB/LE timing, sub-shot grammar, keyed
// LOCKED cameras with hard cuts (no drift, no tracking). Every line is
// ACTED — Rizal laughs the rule off at the morning market, stakes the
// bet, finds the slime, ties the red thread, rows out, tests the
// river (baung, swirl, first snag = false-relief root), is fished in
// turn (second snag, fathoms paid out, the thread walking away),
// freezes in the hening, meets the Antu Banyu face to face, cuts the
// line, rows home, and is verified at the jetty in the morning; the
// twist pays every clue and the conversion is shown as action (L32)
// + residue (L33). Geography is LOCKED in STAGING.md: market
// x −24..−6, z −36..−25 (stalls −19.5/−14/−8.5) · Rizal's stilt house
// (−15,−12), stairs z −9.5..−6.1 (code, not the STAGING text's
// −7.6..−4.2) · jetty x 5.1..6.9, deck y 0.55, z −1..+17 (moored
// perahu (3.4,12.5) + (9.2,21)) · hero perahu (2.5,0.06,30), Rizal
// seated (3.25,30.08), group y 0.12 · swirl disc (2.7,0.015,31.2)
// · far bank z +88, bridge FAR EAST x +85 (never west — the sunset
// side must stay clean of tall silhouettes, Fase A lesson).
// Zones A–F ALL used, moving with the narration (user rule 2 Dec
// 23:12; time varies: PAGI → SIANG → SORE → MAGRIB → MALAM → PAGI).
// The episode's ONE zoom exception: the L25 camera JOLT (see
// camAt15). Locked stills reproduced: L06 = S1, L13 = S2 (SORE rig),
// L24 hening + L25 = S3/JUMPSCARE15 (the hening holds the jumpscare
// post WITHOUT the ghost yet), L28 = S4.
// TWO single-shot lines (not one): L24 HENING (i=23) AND the L25
// jumpscare (i=24) — cutting mid-scare would break the sting/jolt
// sync, the Ep.14 L24 lesson. The boat NEVER moves (the Ep.14 bus
// cheat): L12's "rowing out" is a hard cut jetty → mid-river.
// CHEATS (documented, QC must verify they read): L16's root is
// mimed — no root prop exists in Fase A (Rizal's "laugh" lift
// carries it, the narration names it); L33's drying line end is
// mimed the same way (Rizal at the house stairs, morning light).
import { LB, LE, TOTAL } from "./timing15";

export type V3 = [number, number, number];
export const FPS15 = 30;
export { TOTAL };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const lineAt15 = (f: number) => { let s = 0; for (let i = 0; i < 33; i++) if (f >= LB[i]) s = i; return s; };
export const lineU15 = (f: number) => { const i = lineAt15(f); return clamp01((f - LB[i]) / Math.max(1, LE[i] - LB[i])); };

/** light rig per line: PAGI L01–06, SIANG L07–09, SORE L10–21,
 *  MAGRIB L22–25, MALAM L26–27, PAGI L28–33. */
export const rigAt15 = (f: number): RiverRig => {
  const i = lineAt15(f);
  if (i <= 5) return "PAGI";
  if (i <= 8) return "SIANG";
  if (i <= 20) return "SORE";
  if (i <= 24) return "MAGRIB";
  if (i <= 26) return "MALAM";
  return "PAGI";
};

// sub-shot cuts inside each line (2 per line; L24 HENING and the L25
// JUMPSCARE are ONE locked shot each — see the header note).
const FRACS15: Record<number, number[]> = {
  0: [0.5], 1: [0.5], 2: [0.5], 3: [0.5], 4: [0.5],
  5: [0.5], 6: [0.5], 7: [0.5], 8: [0.5], 9: [0.5],
  10: [0.5], 11: [0.5], 12: [0.5], 13: [0.5], 14: [0.5],
  15: [0.5], 16: [0.5], 17: [0.5], 18: [0.5], 19: [0.5],
  20: [0.5], 21: [0.5], 22: [0.5],
  23: [], // L24 HENING: one locked shot (the jumpscare post, ghostless)
  24: [], // L25 JUMPSCARE: one locked shot (S3/JUMPSCARE15), never cut
  25: [0.5], 26: [0.5], 27: [0.5], 28: [0.5], 29: [0.5],
  30: [0.5], 31: [0.5], 32: [0.5],
};
export const subAt15 = (f: number): { line: number; sub: number; u: number } => {
  const i = lineAt15(f), u = lineU15(f);
  const fr = FRACS15[i] ?? [0.5];
  let sub = 0; for (const c of fr) if (u >= c) sub++;
  const bounds = [0, ...fr, 1];
  return { line: i, sub, u: (u - bounds[sub]) / (bounds[sub + 1] - bounds[sub]) };
};

/** ambient-motion gate: 0 across the L23b pre-scare hold, the whole
 *  L24 hening line and the 56-frame hold gap before L25 — breath,
 *  bob, the swirl disc and the ripple arcs all freeze with the river
 *  (the designed silence before the scare). */
export const swayAt15 = (f: number) => {
  const { line, sub } = subAt15(f);
  if (line === 22 && sub === 1) return 0.0;
  if (line === 23) return 0.0;
  if (f > LE[23] && f < LB[24]) return 0.0;
  return 1;
};
const AMBT15: number[] = (() => { const out = [0]; for (let f = 1; f <= TOTAL + 1; f++) out.push(out[f - 1] + swayAt15(f - 1) / FPS15); return out; })();
export const ambT15 = (f: number) => AMBT15[Math.max(0, Math.min(TOTAL, Math.floor(f)))];

// ---------------- helpers ----------------
/** linear walk from A to B across a sub-shot: position, travel yaw and a
 *  distance-driven gait phase (~1.05 m per full cycle, Ep.10 walkTo). */
const walkTo = (ax: number, az: number, bx: number, bz: number, u: number, y = 0) => {
  const x = lerp(ax, bx, u), z = lerp(az, bz, u);
  const dist = Math.hypot(bx - ax, bz - az);
  return { x, z, y, yaw: Math.atan2(bx - ax, bz - az), phase: (dist * u / 1.05) % 1 };
};

// ---------------- stage state ----------------
export type EpStage15 = {
  rizal?: RizalState;
  leman?: WargaState;
  sari?: WargaState;
  roni?: WargaState;
  antu?: AntuState;
  /** the fishing line as a world prop: rod tip → water entry, with
   *  the RED THREAD marker riding at `bead` (0..1 along the line).
   *  Absent where no rod is in hand (jetty tie, cast, cut, row). */
  line?: { from: [number, number, number]; to: [number, number, number]; bead: number };
  /** subject-fill intensity override (default 2.6 in eworld15). */
  fillI?: number;
};
const RZ = (x: number, z: number, yaw: number, pose: RizalState["pose"], extra: Partial<RizalState> = {}): RizalState =>
  ({ x, z, yaw, pose, ...extra });
const WG = (x: number, z: number, yaw: number, pose: WargaState["pose"], extra: Partial<WargaState> = {}): WargaState =>
  ({ x, z, yaw, pose, ...extra });
const AN = (x: number, z: number, yaw: number, pose: AntuState["pose"], extra: Partial<AntuState> = {}): AntuState =>
  ({ x, z, yaw, pose, ...extra });

// shared posts (STAGING.md geography; stairs z from rworld.ts code)
const RIZAL_MARKET = { x: -13.4, z: -28.6 };
const LEMAN_MARKET = { x: -15.5, z: -28.9 };
const SARI_MARKET = { x: -9.6, z: -27.4 };
const RONI_MARKET = { x: -17.8, z: -27.4 };
const SARI_STAIRS = { x: -15.0, z: -5.4 };   // foot of Rizal's house stairs, ground level
const RIZAL_STAIRS = { x: -14.2, z: -5.2 };
// v4: the rebuilt stairs (rworld v4) — step centres/tops for Rizal's
// house, and Sari's posts ON the flight. The old staging put her at
// the stair FOOT while the beat says she stops ON the stairs, and
// L09 popped Rizal in beside her (user review, defects 5 + 7).
const STAIR_ZS = [-9.62, -9.07, -8.52, -7.97, -7.42, -6.87, -6.32];
const STAIR_YS = [2.08, 1.76, 1.44, 1.12, 0.80, 0.48, 0.16];
const STAIR_Y = (z: number): number => {
  if (z >= -6.0) return 0;
  if (z < STAIR_ZS[0]) return STAIR_YS[0];
  let best = 0, bd = 1e9;
  STAIR_ZS.forEach((sz, i) => { const d = Math.abs(z - sz); if (d < bd) { bd = d; best = i; } });
  return STAIR_YS[best];
};
const SARI_STEP = { x: -15.0, z: -8.52, y: 1.44 };  // stopped ON the stairs, by the slime
const SARI_BACK = { x: -15.0, z: -9.07, y: 1.76 };  // one step up, recoiled
const SARI_FOOT = { x: -15.3, z: -5.6, y: 0 };      // run down to the yard for the laugh
const RIZAL_JETTY = { x: 5.9, z: 9.5 };      // deck y 0.55
const LEMAN_JETTY = { x: 6.4, z: 8.2 };
const LEMAN_SHOUT = { x: 6.2, z: 8.0 };      // shouting across the water
const RONI_JETTY = { x: 6.0, z: 9.3 };
const RIZAL_JETTY2 = { x: 5.55, z: 7.4 };
const LEMAN_JETTY2 = { x: 6.45, z: 5.6 };
const JETTY_Y = 0.55;
/** the line, S2 geometry (rod tip forward over the water); the bead
 *  rides it per line — 0.72 at rest, sliding away as the Antu Banyu
 *  walks the end under the water (L19–L21).
 *  v4 (user review, defect 8): the line now starts ON THE ROD TIP.
 *  The rod stands in Rizal's raised hands (world hand
 *  (3.38, 0.71, 30.42), tip ≈ (3.18, 1.13, 32.52) through the
 *  lean/hold transforms) — the old `from` floated 0.66 m above the
 *  real tip, so rod and line visibly parted company. The water end
 *  sways gently with the current and the bead trembles with the
 *  line's life; both freeze with the ambient clock in the hening. */
const lineS2 = (bead: number, f: number): EpStage15["line"] => {
  const t = ambT15(f);
  return {
    from: [3.20, 1.16, 32.50],
    to: [3.68 + Math.sin(t * 1.3) * 0.05, 0.03, 33.05 + Math.cos(t * 1.05) * 0.05],
    bead: bead + (Math.sin(t * 1.7) * 0.6 + Math.sin(t * 2.9) * 0.4) * 0.012,
  };
};
/** the line while Rizal leans over the side (L23–L25, S3 geometry). */
const lineLean = (bead: number): EpStage15["line"] =>
  ({ from: [3.62, 1.4, 31.5], to: [3.55, 0.1, 31.0], bead });
const LINE_S3: NonNullable<EpStage15["line"]> =
  { from: [3.62, 1.18, 31.35], to: [3.50, 0.32, 30.92], bead: 0.15 };

export const stageAt15 = (f: number): EpStage15 => {
  const i = lineAt15(f), { sub, u } = subAt15(f), lu = lineU15(f);
  const st: EpStage15 = {};
  switch (i) {
    case 0: { // L01: hook paradox over the busy bright market — Rizal walks in
      if (sub === 0) {
        const w = walkTo(-7.5, -25.5, RIZAL_MARKET.x, RIZAL_MARKET.z, u);
        st.rizal = RZ(w.x, w.z, w.yaw, "walk", { phase: w.phase, headYaw: 0.2, blink: 5 });
      } else {
        st.rizal = RZ(RIZAL_MARKET.x, RIZAL_MARKET.z, -1.9, "stand", { headYaw: 0.2, blink: 5 });
      }
      st.leman = WG(LEMAN_MARKET.x, LEMAN_MARKET.z, 0.85, "stand", { blink: 7 });
      st.sari = WG(SARI_MARKET.x, SARI_MARKET.z, -0.9, "hold", { blink: 9 });
      st.roni = WG(RONI_MARKET.x, RONI_MARKET.z, 0.75, "hold", { blink: 3 });
      break;
    }
    case 1: { // L02: the rule stated as plain fact — Leman's face, short and flat
      st.rizal = RZ(RIZAL_MARKET.x, RIZAL_MARKET.z, -1.9, "stand", { headYaw: 0.3, blink: 5 });
      st.leman = WG(LEMAN_MARKET.x, LEMAN_MARKET.z, 0.85, "talk", { headYaw: -0.1, blink: 7 });
      st.sari = WG(SARI_MARKET.x, SARI_MARKET.z, -0.9, "hold", { blink: 9 });
      st.roni = WG(RONI_MARKET.x, RONI_MARKET.z, 0.75, "hold", { blink: 3 });
      break;
    }
    case 2: // L03: Rizal LAUGHS the rule off at the stall
      // (solo close-up: he turns to the market crowd, yaw −0.9, so his
      // face — not his back — reads from the south cameras)
      st.rizal = RZ(RIZAL_MARKET.x, RIZAL_MARKET.z, sub === 0 ? -1.9 : -0.9, "laugh", { blink: 5 });
      st.leman = WG(LEMAN_MARKET.x, LEMAN_MARKET.z, 0.85, "stand", { blink: 7 });
      st.sari = WG(SARI_MARKET.x, SARI_MARKET.z, -0.9, "hold", { blink: 9 });
      st.roni = WG(RONI_MARKET.x, RONI_MARKET.z, 0.75, "hold", { blink: 3 });
      break;
    case 3: // L04: Rizal argues — "kalau cuma akar?" — hand chopping the air
      // (solo close-up first: turned to the crowd so the argument reads)
      st.rizal = RZ(RIZAL_MARKET.x, RIZAL_MARKET.z, sub === 0 ? -0.9 : -1.9, "talk", { headYaw: 0.2, blink: 5 });
      st.leman = WG(LEMAN_MARKET.x, LEMAN_MARKET.z, 0.85, "stand", { blink: 7 });
      st.sari = WG(SARI_MARKET.x, SARI_MARKET.z, -0.9, "hold", { blink: 9 });
      break;
    case 4: // L05: Leman answers SHORT — "yang nyangkut di jam itu bukan akar"
      st.rizal = RZ(RIZAL_MARKET.x, RIZAL_MARKET.z, -1.9, "stand", { headYaw: 0.35, blink: 5 });
      st.leman = WG(LEMAN_MARKET.x, LEMAN_MARKET.z, 0.85, "talk", { headYaw: -0.1, blink: 7 });
      break;
    case 5: // L06: THE BET — S1 EXACT (Rizal raises the scale high)
      // (solo close-up: he turns to the crowd, yaw −0.9, so the raised
      // scale + fish read from the south camera instead of hiding
      // behind his head)
      st.rizal = RZ(RIZAL_MARKET.x, RIZAL_MARKET.z, sub === 0 ? -1.9 : -0.9, "weigh", { headYaw: 0.2, blink: 5 });
      st.leman = WG(LEMAN_MARKET.x, LEMAN_MARKET.z, 0.85, "talk", { headYaw: -0.1, blink: 7 });
      st.sari = WG(SARI_MARKET.x, SARI_MARKET.z, -0.9, "hold", { blink: 9 });
      st.roni = WG(RONI_MARKET.x, RONI_MARKET.z, 0.75, "hold", { blink: 3 });
      break;
    case 6: // L07: SIANG — Sari stops ON THE STAIRS (v4: on a step,
      // by the slime — the old staging left her at the stair FOOT)
      st.sari = WG(SARI_STEP.x, SARI_STEP.z, Math.PI, "stand", { y: SARI_STEP.y, headPitch: 0.25, blink: 9 });
      break;
    case 7: { // L08: close on the slime — wet and fishy on a stair dry since morning
      if (sub === 0) {
        st.sari = WG(SARI_STEP.x, SARI_STEP.z, Math.PI, "point", { y: SARI_STEP.y, headPitch: 0.3, blink: 9 });
      } else { // she recoils from the smell — v4: she STEPS BACK up
        // one step, seen moving (the old version cut-jumped 0.5 m)
        const k = Math.min(1, u * 1.5);
        const w = walkTo(SARI_STEP.x, SARI_STEP.z, SARI_BACK.x, SARI_BACK.z, k);
        st.sari = WG(w.x, w.z, Math.PI, k < 1 ? "walk" : "stand",
          { y: lerp(SARI_STEP.y, SARI_BACK.y, k), phase: w.phase, headYaw: 0.3, headPitch: -0.05, blink: 9 });
      }
      break;
    }
    case 8: { // L09: Rizal comes DOWN the stairs and wipes it,
      // laughing — "paling bekas keong". v4 (user review, defect 7):
      // he ARRIVES on camera — walking down the west lane of the
      // flight (clear of the east handrail) to the slime step —
      // while Sari runs down ahead of him to the yard; nobody pops
      // into place. Sub 1 holds him AT the slime, laughing up at her.
      if (sub === 0) {
        const k = Math.min(1, u * 1.3);
        const w = walkTo(-15.05, -9.40, -15.02, -7.55, k);
        st.rizal = RZ(w.x, w.z, k < 1 ? w.yaw : 0.3, k < 1 ? "walk" : "stand", { y: STAIR_Y(w.z), phase: w.phase, blink: 5 });
        const k2 = Math.min(1, u * 1.25);
        const w2 = walkTo(SARI_BACK.x, SARI_BACK.z, SARI_FOOT.x, SARI_FOOT.z, k2);
        st.sari = WG(w2.x, w2.z, k2 < 1 ? w2.yaw : 1.22, k2 < 1 ? "walk" : "stand", { y: STAIR_Y(w2.z), phase: w2.phase, blink: 9 });
      } else {
        st.rizal = RZ(-15.02, -7.55, 0.3, "laugh", { y: 0.80, headYaw: 0.2, blink: 5 });
        st.sari = WG(SARI_FOOT.x, SARI_FOOT.z, 1.22, "stand", { headYaw: -0.2, blink: 9 });
      }
      break;
    }
    case 9: { // L10: at the jetty Rizal KNEELS and ties the RED THREAD (tie pose)
      st.rizal = RZ(RIZAL_JETTY.x, RIZAL_JETTY.z, 0.15, "tie", { y: JETTY_Y, blink: 5 });
      st.leman = WG(LEMAN_JETTY.x, LEMAN_JETTY.z, 0.3, "stand", { y: JETTY_Y, blink: 7 });
      break;
    }
    case 10: { // L11: Leman ties the last knot himself — "jangan condongkan badanmu"
      // v4 audit fix: Leman STEPS IN from his L10 post to Rizal's
      // side (he used to jump 0.4 m between the two lines), then ties
      st.rizal = RZ(RIZAL_JETTY.x, RIZAL_JETTY.z, 0.15, "tie", { y: JETTY_Y, blink: 5 });
      const kw = Math.min(1, lu * 1.6);
      const wl = walkTo(LEMAN_JETTY.x, LEMAN_JETTY.z, LEMAN_JETTY.x, LEMAN_JETTY.z + 0.4, kw);
      st.leman = kw < 1
        ? WG(wl.x, wl.z, wl.yaw, "walk", { y: JETTY_Y, phase: wl.phase, blink: 7 })
        : WG(LEMAN_JETTY.x, LEMAN_JETTY.z + 0.4, 0.1, "tie", { y: JETTY_Y, blink: 7 });
      break;
    }
    case 11: { // L12: the perahu pushes off mid-river (hard cut jetty → boat;
      // the boat itself never moves — the Ep.14 bus cheat)
      st.rizal = RZ(RIZAL_SEAT.x, RIZAL_SEAT.z, -0.10, "row", { y: BOAT_Y, phase: lu, blink: 5 });
      break;
    }
    case 12: // L13: normal river life — two baung up, children at the far bank (S2)
      st.rizal = RZ(RIZAL_SEAT.x, RIZAL_SEAT.z, -0.10, "holdline", { y: BOAT_Y, headYaw: 0.15, blink: 5, work: 0.18 });
      st.line = lineS2(0.72, f);
      break;
    case 13: // L14: the signs — surface CALM while the water beneath TURNS
      st.rizal = RZ(RIZAL_SEAT.x, RIZAL_SEAT.z, -0.10, "holdline", { y: BOAT_Y, headYaw: 0.1, headPitch: 0.15, blink: 5, work: 0.30 });
      st.line = lineS2(0.72, f);
      break;
    case 14: // L15: first snag — Rizal pulls gently, smiling, about to win
      st.rizal = RZ(RIZAL_SEAT.x, RIZAL_SEAT.z, -0.10, "holdline", { y: BOAT_Y, headYaw: 0.2, blink: 5, work: 0.55 });
      st.line = lineS2(0.70, f);
      break;
    case 15: // L16: FALSE RELIEF — up comes an old root wrapped in slime;
      // he laughs and lifts it high (the root itself is mimed — no
      // root prop exists in Fase A; the narration names it)
      st.rizal = RZ(RIZAL_SEAT.x, RIZAL_SEAT.z, -0.10, "laugh", { y: BOAT_Y, blink: 5 });
      break;
    case 16: { // L17: "Cuma akar, Wak!" — he shouts to the bank; Leman only STANDS
      if (sub === 0) { // standing in the boat, turned to the jetty (facing −z)
        // v4 audit fix: y was missing — his feet sank 0.12 under the
        // boat floor and his legs pierced the bench
        st.rizal = RZ(RIZAL_SEAT.x, RIZAL_SEAT.z, Math.PI, "talk", { y: BOAT_Y, headYaw: 0.1, blink: 5 });
      } else { // the cut to the jetty: Leman stands, not laughing
        st.leman = WG(LEMAN_SHOUT.x, LEMAN_SHOUT.z, 0.1, "stand", { y: JETTY_Y, blink: 7 });
      }
      break;
    }
    case 17: // L18: greed — he casts AGAIN for a bigger fish (v4: the
      // cast is ANIMATED across the line — phase drives the sweep)
      st.rizal = RZ(RIZAL_SEAT.x, RIZAL_SEAT.z, -0.10, "cast", { y: BOAT_Y, blink: 5, phase: lu });
      break;
    case 18: { // L19: the second snag — BEFORE the hook reaches the bottom;
      // below, unseen by him, a HAND holds the line (glimpsed low)
      st.rizal = RZ(RIZAL_SEAT.x, RIZAL_SEAT.z, -0.10, "holdline", { y: BOAT_Y, headYaw: 0.1, blink: 5, work: 0.80 });
      st.antu = AN(3.8, 33.3, Math.PI, "hand", { hand: [0.12, 0.07, 0.25] });
      st.line = lineS2(0.80 + 0.08 * lu, f);
      break;
    }
    case 19: // L20: he pays out line fathom by fathom — PAST his three fathoms
      st.rizal = RZ(RIZAL_SEAT.x, RIZAL_SEAT.z, -0.10, "holdline", { y: BOAT_Y, headYaw: 0.1, headPitch: 0.12, blink: 5, work: 0.65 });
      st.line = lineS2(0.88 + 0.07 * lu, f);
      break;
    case 20: // L21: the RED THREAD slides away — the line's end WALKS under water
      st.rizal = RZ(RIZAL_SEAT.x, RIZAL_SEAT.z, -0.10, "holdline", { y: BOAT_Y, headYaw: 0.05, headPitch: 0.15, blink: 5, work: 0.60 });
      st.line = lineS2(0.95, f);
      break;
    case 21: { // L22: orange sky, the magrib call; Leman SHOUTS for him to come home
      if (sub === 0) { // the boat drifts; the line strains — the lean begins
        st.rizal = RZ(RIZAL_SEAT.x, RIZAL_SEAT.z, -0.10, "lean", { y: BOAT_Y, headYaw: 0.05, headPitch: 0.30, blink: 5 });
        st.line = lineLean(0.5);
      } else {
        st.leman = WG(LEMAN_SHOUT.x, LEMAN_SHOUT.z, 0.1, "shout", { y: JETTY_Y, blink: 7 });
      }
      break;
    }
    case 22: { // L23: the boat drifts by itself; the line pulls him leaning
      // toward the water. L23b HOLDS the jumpscare post (ghostless)
      // so the scare lands in a frame already composed (Ep.14 L23b).
      st.rizal = RZ(RIZAL_SEAT.x, RIZAL_SEAT.z, -0.10, "lean", { y: BOAT_Y, headYaw: 0.05, headPitch: sub === 0 ? 0.30 : 0.50, blink: 5 });
      st.line = sub === 0 ? lineLean(0.5) : LINE_S3;
      if (sub === 1) st.fillI = 2.1;
      break;
    }
    case 23: { // L24 HENING — one locked shot: Rizal bent over the side,
      // staring into the murky water right under his face. NO Antu
      // yet; all ambient motion frozen by swayAt15.
      st.rizal = RZ(RIZAL_SEAT.x, RIZAL_SEAT.z, -0.10, "lean", { y: BOAT_Y, headYaw: 0.05, headPitch: 0.50, blink: 5 });
      st.line = LINE_S3;
      st.fillI = 2.1;
      break;
    }
    case 24: { // L25 JUMPSCARE — S3/JUMPSCARE15 EXACT: the Antu Banyu's face
      // is ALREADY there, surfaced a hand's breadth from his, its
      // long-nailed hand gripping his line + sting + camera jolt.
      st.rizal = RZ(RIZAL_SEAT.x, RIZAL_SEAT.z, -0.10, "lean", { y: BOAT_Y, headYaw: 0.05, headPitch: 0.50, blink: 5 });
      st.antu = AN(3.32, 31.24, Math.PI, "surface", { lift: 0.26, headPitch: -0.30, hand: [-0.18, 0.30, 0.34] });
      st.line = LINE_S3;
      st.fillI = 2.1;
      break;
    }
    case 25: { // L26: Rizal flings himself to the stern, grabs the KNIFE,
      // cuts the line with one slash (frozen → cut; Antu gone).
      // v4: the freeze SHAKES (tremble — he is terrified, not a
      // statue) and the slash is given its phase so the arm swings.
      if (sub === 0) {
        st.rizal = RZ(RIZAL_SEAT.x, RIZAL_SEAT.z, -0.10, "frozen", { y: BOAT_Y, headYaw: 0.3, blink: 5, tremble: 0.8 });
      } else {
        st.rizal = RZ(RIZAL_SEAT.x, RIZAL_SEAT.z, -0.10, "cut", { y: BOAT_Y, blink: 5, phase: u });
      }
      break;
    }
    case 26: { // L27: he ROWS with all his strength, never looking back;
      // the water turns once, then is calm (MALAM, jetty lamp ahead)
      st.rizal = RZ(RIZAL_SEAT.x, RIZAL_SEAT.z, -0.10, "row", { y: BOAT_Y, phase: lu, blink: 5 });
      break;
    }
    case 27: // L28: PAGI verification — S4 EXACT (Roni points at the slime)
      st.roni = WG(RONI_JETTY.x, RONI_JETTY.z, 0.15, "point", { y: JETTY_Y, headYaw: 0.1, headPitch: 0.25, blink: 3 });
      st.rizal = RZ(RIZAL_JETTY2.x, RIZAL_JETTY2.z, 0.35, "stand", { y: JETTY_Y, headYaw: 0.3, blink: 5 });
      st.leman = WG(LEMAN_JETTY2.x, LEMAN_JETTY2.z, 0.5, "talk", { y: JETTY_Y, headYaw: -0.15, blink: 7 });
      break;
    case 28: // L29: "ia sudah memilihmu sejak semalam — sebelum taruhanmu dipasang"
      st.rizal = RZ(RIZAL_JETTY2.x, RIZAL_JETTY2.z, 0.35, "stand", { y: JETTY_Y, headYaw: -0.15, blink: 5 });
      st.leman = WG(LEMAN_JETTY2.x, LEMAN_JETTY2.z, 0.5, "talk", { y: JETTY_Y, headYaw: 0.1, blink: 7 });
      break;
    case 29: // L30: "bau amis itu napasnya; pusaran itu tubuhnya berputar"
      st.rizal = RZ(RIZAL_JETTY2.x, RIZAL_JETTY2.z, 0.35, "stand", { y: JETTY_Y, headYaw: -0.15, blink: 5 });
      st.leman = WG(LEMAN_JETTY2.x, LEMAN_JETTY2.z, 0.5, "talk", { y: JETTY_Y, headYaw: 0.1, blink: 7 });
      break;
    case 30: // L31: "akar itu umpannya; talinya ia mainkan bagai ikan"
      st.rizal = RZ(RIZAL_JETTY2.x, RIZAL_JETTY2.z, 0.35, "stand", { y: JETTY_Y, headYaw: 0.2, blink: 5 });
      st.leman = WG(LEMAN_JETTY2.x, LEMAN_JETTY2.z, 0.5, "talk", { y: JETTY_Y, headYaw: -0.1, blink: 7 });
      break;
    case 31: { // L32: CONVERSION AS ACTION — Rizal walks home from the jetty.
      // TWO segments (a straight jetty→house line would cross open
      // water at y 0): north along the deck to its end (y 0.55), then
      // west along the bank to the house (y 0).
      let w: { x: number; z: number; yaw: number };
      let y: number;
      if (lu < 0.3) {
        w = walkTo(RIZAL_JETTY.x, RIZAL_JETTY.z, 6.0, -0.5, lu / 0.3);
        y = JETTY_Y;
      } else {
        w = walkTo(6.0, -0.5, -13.5, -4.5, (lu - 0.3) / 0.7);
        y = 0;
      }
      st.rizal = RZ(w.x, w.z, w.yaw, "walk", { y, phase: (29.9 * lu / 1.05) % 1, headYaw: 0.2, blink: 5 });
      break;
    }
    case 32: // L33: RESIDUE — the cut line end at the house, still wet
      // (the line end itself is mimed — no drying-line prop in Fase A)
      st.rizal = RZ(-14.6, -5.6, Math.PI, "stand", { headYaw: -0.2, headPitch: 0.15, blink: 5 });
      break;
  }
  return st;
};

// ---------------- camera ----------------
export type Cam15 = { pos: V3; look: V3; fov: number; roll: number };
type Key15 = { f: number; s: (f: number) => { pos: V3; look: V3; fov: number; roll: number } };
const full15 = (c: Partial<Cam15> & { pos: V3; look: V3 }): Cam15 => ({ fov: 44, roll: 0, ...c });
const runKeys15 = (keys: Key15[], f: number): Cam15 => {
  let cur = full15(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) { if (f < keys[i].f) break; cur = full15(keys[i].s(f)); }
  return cur;
};
const START15 = new Map<string, number>();
for (let f = 0; f < TOTAL; f++) { const { line, sub } = subAt15(f); const k = line + ":" + sub; if (!START15.has(k)) START15.set(k, f); }
const S15 = (line: number, sub: number, s: Key15["s"]): Key15 => ({ f: START15.get(line + ":" + sub) ?? LB[line], s });
const hold15 = (pos: V3, look: V3, fov = 44): Key15["s"] => () => ({ pos, look, fov, roll: 0 });

// ---- shared camera posts ----
// market (cameras south of the stalls, looking north; the Rizal–
// Leman pair face each other across the X axis, so both faces only
// read from the Z axis in profile — the Ep.14 S2 lesson)
const M_WIDE = (): Key15["s"] => hold15([-7.4, 2.1, -20.2], [-13.8, 1.2, -29.2], 56); // S1 EXACT
const M_PAIR = (): Key15["s"] => hold15([-14.2, 1.9, -22.0], [-14.5, 1.3, -28.8], 50); // due-south profile, pulled back: the pair spans 2.1 m — the closer post cropped Rizal at the frame edge (smoke check)
const M_RIZAL = (): Key15["s"] => hold15([-13.4, 1.7, -24.6], [-13.9, 1.3, -28.7], 42); // due-south profile: Rizal's raised scale hand is on his forward (west) side — a south-east post films his back and hides it
const M_LEMAN = (): Key15["s"] => hold15([-17.8, 1.7, -25.2], [-15.5, 1.3, -28.9], 42);
// stilt house (cameras south-east, looking north at the stairs)
const H_WIDE = (): Key15["s"] => hold15([-11.0, 2.2, -1.5], [-15, 1.6, -8.0], 52);
// v4: retargeted at the REBUILT stairs — the slime now sits on the
// steps at z −7.97/−7.42 and the pair plays on the flight itself
const H_SLIME = (): Key15["s"] => hold15([-13.0, 1.5, -3.2], [-15.05, 0.9, -7.45], 40);
const H_PAIR = (): Key15["s"] => hold15([-12.0, 1.8, -2.5], [-14.8, 1.5, -6.2], 46);
// jetty (cameras east/south-east, looking north-west at the deck)
const J_WIDE = (): Key15["s"] => hold15([10.5, 2.2, 16.5], [6.0, 1.0, 8.0], 52);
const J_TIE = (): Key15["s"] => hold15([8.6, 1.6, 12.5], [6.0, 0.9, 9.5], 42);
const J_LEMAN = (): Key15["s"] => hold15([8.8, 1.7, 11.0], [6.4, 1.2, 8.2], 44);
// boat (Rizal faces +z out over the water, so the front reads from
// the far/south side; the jumpscare pair face each other across Z,
// so both faces only read from the X axis in profile — S3's east post)
const D_WIDE = (): Key15["s"] => hold15([8.8, 2.3, 38.6], [3.0, 1.05, 30.4], 50); // S2 post
const D_CLOSE = (): Key15["s"] => hold15([5.6, 1.7, 34.0], [3.25, 1.2, 30.3], 42); // 4.4 m: the first post (6.9 m) left Rizal at ~25% frame height — too wide for the most-used boat camera (10 sub-shots)
const D_FLING = (): Key15["s"] => hold15([6.0, 1.8, 34.6], [3.25, 1.1, 30.05], 44); // L26a ONLY (v2 fix): D_CLOSE pulled back — the D_JUMP post (S3 EXACT) frames the LEAN, not the upright recoil: at "frozen" Rizal's head sits ~19° off-axis, outside its narrow portrait frame (v1: near-black empty shot, only an arm at the edge). Same east/south-east family, Rizal centred, boat + water in frame
const D_SIDE = (): Key15["s"] => hold15([7.6, 1.5, 30.5], [3.25, 1.1, 30.2], 46);
const D_HAND = (): Key15["s"] => hold15([5.9, 1.0, 34.6], [3.7, 0.2, 33.05], 38); // line entry + hand, closer (2.7 m) so the long nails read; y 1.0 (never below 0.3 over the water)
const D_PASS = (): Key15["s"] => hold15([12.5, 2.6, 33.0], [4.0, 1.0, 22.0], 55); // push-off wide: hero boat + moored perahu + jetty
const D_JUMP = (): Key15["s"] => hold15([5.9, 1.38, 31.15], [3.29, 0.97, 30.9], 44); // S3 EXACT
const D_SOUTH = (): Key15["s"] => hold15([3.0, 2.2, 40.5], [3.2, 1.0, 29.5], 50); // row home: jetty lamp ahead in frame
const D_ROW = (): Key15["s"] => hold15([8.8, 2.3, 38.6], [3.0, 1.05, 30.4], 50); // S2 post, MALAM rig
// jetty/house, PAGI verification (S4 post)
const F_WIDE = (): Key15["s"] => hold15([10.4, 2.0, 15.6], [6.0, 0.9, 8.6], 50); // S4 post
const F_PAIR = (): Key15["s"] => hold15([9.0, 1.8, 13.5], [6.2, 1.2, 7.0], 46);
const F_RONI = (): Key15["s"] => hold15([8.5, 1.7, 12.0], [6.0, 1.25, 9.3], 42);
const F_HOUSE = (): Key15["s"] => hold15([-12.2, 1.7, -2.8], [-14.8, 1.4, -5.8], 42); // residue close at the house stairs

const KEYS15: Key15[] = [
  S15(0, 0, M_WIDE()),   // L01a S1-family wide: hook over the busy market
  S15(0, 1, M_RIZAL()),  // L01b Rizal arriving at the stall
  S15(1, 0, M_PAIR()),   // L02a the rule, two-shot
  S15(1, 1, M_LEMAN()),  // L02b Leman close: "putuskan tali, jangan ditarik"
  S15(2, 0, M_WIDE()),   // L03a Rizal laughs the rule off
  S15(2, 1, M_RIZAL()),  // L03b laugh close
  S15(3, 0, M_RIZAL()),  // L04a "kalau cuma akar?" — arguing
  S15(3, 1, M_PAIR()),   // L04b scale swinging, Leman listening
  S15(4, 0, M_PAIR()),   // L05a the old man leans in
  S15(4, 1, M_LEMAN()),  // L05b "yang nyangkut di jam itu bukan akar"
  S15(5, 0, M_WIDE()),   // L06a S1 EXACT: the bet is struck
  S15(5, 1, M_RIZAL()),  // L06b the scale raised high
  S15(6, 0, H_WIDE()),   // L07a SIANG: the stilt house, Sari on the stairs
  S15(6, 1, H_SLIME()),  // L07b the slime glistens on a step
  S15(7, 0, H_SLIME()),  // L08a close on the slime: wet on a dry stair
  S15(7, 1, H_PAIR()),   // L08b Sari recoils from the smell
  S15(8, 0, H_PAIR()),   // L09a Rizal wipes it, laughing
  S15(8, 1, H_WIDE()),   // L09b "paling bekas keong"
  S15(9, 0, J_WIDE()),   // L10a SORE: the jetty, Rizal kneels to tie
  S15(9, 1, J_TIE()),    // L10b the red thread on the line
  S15(10, 0, J_TIE()),   // L11a Leman ties the last knot
  S15(10, 1, J_LEMAN()), // L11b "jangan condongkan badanmu ke air"
  S15(11, 0, D_WIDE()),  // L12a the perahu pushes off (hard cut)
  S15(11, 1, D_PASS()),  // L12b the neighbour's boat hurries home
  S15(12, 0, D_WIDE()),  // L13a S2 staging: normal river life
  S15(12, 1, D_CLOSE()), // L13b two baung come up
  S15(13, 0, D_CLOSE()), // L14a the signs: Rizal frowns at the water
  S15(13, 1, D_SIDE()),  // L14b surface calm, beneath it turning
  S15(14, 0, D_CLOSE()), // L15a first snag: he pulls gently, smiling
  S15(14, 1, D_HAND()),  // L15b the line strains
  S15(15, 0, D_CLOSE()), // L16a the old root comes up — false relief
  S15(15, 1, D_WIDE()),  // L16b he laughs, lifting it high
  S15(16, 0, D_CLOSE()), // L17a "Cuma akar, Wak!" — standing, turned to the bank
  S15(16, 1, J_WIDE()),  // L17b the cut to the jetty: Leman only stands
  S15(17, 0, D_CLOSE()), // L18a he casts again
  S15(17, 1, D_SIDE()),  // L18b body twisted, rod cocked
  S15(18, 0, D_CLOSE()), // L19a the second snag — against the current
  S15(18, 1, D_HAND()),  // L19b the HAND at the line's entry (glimpsed low)
  S15(19, 0, D_CLOSE()), // L20a paying out line, fathom by fathom
  S15(19, 1, D_HAND()),  // L20b past the three fathoms he knows
  S15(20, 0, D_SIDE()),  // L21a the red thread slides away
  S15(20, 1, D_HAND()),  // L21b the line's end walks under the water
  S15(21, 0, D_CLOSE()), // L22a MAGRIB: the lean begins, line strains
  S15(21, 1, J_WIDE()),  // L22b Leman SHOUTS for him to come home
  S15(22, 0, D_CLOSE()), // L23a the boat drifts by itself
  S15(22, 1, D_JUMP()),  // L23b HOLD: the jumpscare post, ghostless (hening pre-set)
  S15(23, 0, D_JUMP()),  // L24 HENING: one locked shot, no ripple, no wind
  S15(24, 0, D_JUMP()),  // L25 S3 EXACT: the jumpscare frame
  S15(25, 0, D_FLING()), // L26a Rizal flings himself upright — D_FLING (v2 fix, was D_JUMP: Rizal out of frame)
  S15(25, 1, D_CLOSE()), // L26b the knife slash — one cut
  S15(26, 0, D_SOUTH()), // L27a MALAM: rowing hard, jetty lamp ahead
  S15(26, 1, D_ROW()),   // L27b never looking back
  S15(27, 0, F_WIDE()),  // L28a S4 EXACT: Roni points at the slime
  S15(27, 1, F_RONI()),  // L28b the same slime, in the morning
  S15(28, 0, F_PAIR()),  // L29a "ia sudah memilihmu sejak semalam"
  S15(28, 1, F_WIDE()),  // L29b Rizal takes it in
  S15(29, 0, F_PAIR()),  // L30a "bau amis itu napasnya"
  S15(29, 1, F_RONI()),  // L30b "pusaran itu tubuhnya berputar"
  S15(30, 0, F_WIDE()),  // L31a "akar itu umpannya sampai magrib"
  S15(30, 1, F_PAIR()),  // L31b every clue re-read
  S15(31, 0, F_WIDE()),  // L32a conversion as action: walking home
  S15(31, 1, H_WIDE()),  // L32b home before magrib from now on
  S15(32, 0, F_HOUSE()), // L33a RESIDUE close: the line end, still wet
  S15(32, 1, H_WIDE()),  // L33b the house in full morning light
];

/** THE sanctioned camera exception (user's clarified zoom rule, 1 Dec):
 *  a jolt is allowed ONLY at the jumpscare, with a stated purpose.
 *  Frame LB[24] itself stays pixel-identical to the approved S3 still
 *  (the lock: first frame == JUMPSCARE15); the flinch runs over the
 *  next 9 frames (LB[24]+1..+9), decaying — the camera operator's
 *  startled reaction to the figure already standing there. The sting
 *  (mix stage) lands exactly on LB[24]. */
export const camAt15 = (f: number): Cam15 => {
  const c = runKeys15(KEYS15, f);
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
type DofSubj = "rizal" | "leman" | "sari" | "roni" | "antu" | "mid" | "none";
const DOF_SUBJ: Record<number, DofSubj> = {
  0: "rizal", 1: "leman", 2: "rizal", 3: "rizal", 4: "leman", 5: "rizal",
  6: "sari", 7: "sari", 8: "rizal", 9: "rizal", 10: "leman", 11: "rizal",
  12: "rizal", 13: "rizal", 14: "rizal", 15: "rizal", 16: "rizal", 17: "rizal",
  18: "rizal", 19: "rizal", 20: "rizal", 21: "rizal", 22: "rizal", 23: "rizal",
  24: "rizal", 25: "rizal", 26: "rizal", 27: "roni", 28: "leman", 29: "leman",
  30: "leman", 31: "rizal", 32: "rizal",
};
/** per-(line,sub) subject overrides for the cutaway sub-shots. */
const DOF_SUB_OVR: Record<string, DofSubj> = {
  "16:1": "leman", // L17b: the cut to Leman standing on the jetty
  "21:1": "leman", // L22b: Leman shouting from the jetty
};
export const dofAt15 = (f: number): { cInf: number; focus: V3 } => {
  const { line, sub } = subAt15(f);
  const c = camAt15(f);
  // approved-still overrides (focus ON the still's subject plane)
  if (line === 5 && sub === 0) return { cInf: 3, focus: [-13.4, 1.35, -28.6] };   // L06a = S1
  if (line === 12 && sub === 0) return { cInf: 3.5, focus: [3.25, 1.35, 30.3] }; // L13a = S2
  if (line === 23) return { cInf: 4, focus: [3.31, 1.02, 30.85] };               // L24 hening = S3 focus
  if (line === 24) return { cInf: 4, focus: [3.31, 1.02, 30.85] };               // L25 = S3 (both faces)
  if (line === 27 && sub === 0) return { cInf: 3.5, focus: [6.0, 1.3, 9.3] };    // L28a = S4
  const st = stageAt15(f);
  const subj = DOF_SUB_OVR[line + ":" + sub] ?? DOF_SUBJ[line] ?? "mid";
  // head height: boat-seated Rizal's head rides ~1.25, standing actors ~1.35
  const headY = line >= 11 && line <= 26 ? 1.25 : 1.35;
  if (subj === "none") {
    // empty wide: focus 15 m out along the view axis (true depth-mid)
    const fwd: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
    const len = Math.hypot(fwd[0], fwd[1], fwd[2]) || 1;
    return { cInf: 3, focus: [c.pos[0] + (fwd[0] / len) * 15, c.pos[1] + (fwd[1] / len) * 15, c.pos[2] + (fwd[2] / len) * 15] };
  }
  const actors = [st.rizal, st.leman, st.sari, st.roni, st.antu].filter(Boolean) as { x: number; z: number; y?: number }[];
  // v4: focus on the subject's OWN head plane — the old fixed
  // headY assumed ground level, so actors standing ON the stairs
  // (L07–L09) sat ~1.5 m in front of the focus plane
  const headOf = (a: { y?: number }) => (a.y ?? 0) + (line >= 11 && line <= 26 ? 1.23 : 1.45);
  if (subj === "mid" || actors.length === 0) {
    const xs = actors.map((a) => a.x), zs = actors.map((a) => a.z);
    const mx = xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
    const mz = zs.reduce((a, b) => a + b, 0) / Math.max(1, zs.length);
    const my = actors.length ? actors.reduce((s, a) => s + headOf(a), 0) / actors.length : headY;
    return { cInf: 3.5, focus: [mx, my, mz] };
  }
  const a = st[subj] as { x: number; z: number; y?: number } | undefined;
  if (!a) return { cInf: 3.5, focus: c.look };
  return { cInf: 3.5, focus: [a.x, headOf(a), a.z] };
};
