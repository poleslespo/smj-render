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
