// Ep.14 "Penumpang yang Tak Pernah Turun" (Bus Hantu
// Banyuwangi–Surabaya) — staging source of truth, Fase A scope: the
// KEY STILLS (the full 33-line episode planner is appended in Fase C
// once the narration timing exists — timing comes from the audio,
// never the other way round; the Ep.13 pattern).
//
// USER'S LOCKED RULES for this episode:
//  1. TIME MUST VARY (user directive 4 Dec, now a standing rule):
//     the episode is NOT flattened to all-night — SIANG bright at
//     Terminal Banyuwangi (L01–06) → SENJA at the roadside + boarding
//     (L07–09) → MALAM in the cabin (L10–24) → PAGI bright at
//     Terminal Purabaya (L25–33). The BusWorld carries four rigs.
//  2. LOCATIONS MOVE with the narration — zone map in STAGING.md:
//     A terminal siang (L01–06) · B pinggir jalan senja (L07–09) ·
//     C kabin berjalan (L10–22) · D hening + JUMPSCARE (L23–24) ·
//     E terminal pagi (L25–33).
//  3. The approved 33-line script is the FULL story — never trimmed.
//  4. Horror must LAND; the L24 jumpscare is one designed beat:
//     tension build (L10–22) → HENING (L23) → the neighbour who sat
//     motionless the whole ride is ALREADY in full kain kafan, his
//     corpse face staring back at one seat's distance + classic
//     sting + one-frame camera jolt, all synced on the same frame.
//  5. NEW QUALITY STANDARDS (user directive 3 Dec, after Ep.12):
//     (a) DOF focus sits ON the subject's plane in EVERY shot;
//     (b) clothing is ONE continuous volume — no cloth panels/flaps
//     that can read as torn; (c) hair is a solid MASS; (d) every
//     figure has a real face, poses are grounded, no black shots,
//     true colours, motion alive except the designed hening at L23.
//  6. CANON (riset Holopis/Stanplat/Storyburn): an old unmarked bus
//     on the Banyuwangi–Surabaya route; every passenger silent, in
//     white era clothes; the famous ride ends at Purabaya ±5 minutes
//     after boarding; the terminal officer says the passengers were
//     "berkain kafan semua"; the ticket is printed 1965. NO real bus
//     company names; NO "money becomes leaves" (already Ep.13); the
//     1965 crash is anonymous folklore — no identified victims.
import type { BagasState } from "./bagas3d";
import type { KenekState } from "./kenek3d";
import type { SopirState } from "./sopir3d";
import type { SebelahState } from "./sebelah3d";
import type { PenumpangState } from "./penumpang3d";
import type { BusRig } from "./bworld";

export type BusStill = {
  name: string;
  rig: BusRig;
  cam: { pos: [number, number, number]; look: [number, number, number]; fov: number };
  /** DOF focal point — BY THE RULE it sits ON the subject's plane
   *  (never a guessed coordinate in empty space). */
  focus: [number, number, number];
  cInf: number;
  /** subject-fill intensity override (eworld14 default 2.6). */
  fillI?: number;
  bagas?: BagasState | null;
  kenek?: KenekState | null;
  sopir?: SopirState | null;
  sebelah?: SebelahState | null;
  ibu?: PenumpangState | null;
  bapak?: PenumpangState | null;
  perempuan?: PenumpangState | null;
  petugas?: PetugasState | null;
  ibutua?: PenumpangState | null;
};
type PetugasState = PenumpangState;

/** seated actors stand their group on the cabin floor (y = 0.55):
 *  waist 0.565 → torso base rests on the 1.06 cushion, shoes on the
 *  floor. Standing on the ground/terminal floor: y = 0. */
const CABIN = 0.55;

export const STILLS14: BusStill[] = [
  {
    // S1 — SIANG WIDE (zone A, L03–L06): bright midday at Terminal
    // Banyuwangi. Bagas has just missed the last bus; the officer
    // tells him the next one leaves tomorrow; the old woman leans in
    // with her unexplained warning. The colourful REGULAR bus parked
    // west and the BANYUWANGI board close the frame — everything
    // normal and sunlit, so the night ride reads as its opposite.
    // Focus ON Bagas's plane; deep focus (cInf 3) keeps the terminal
    // as sharp as the people.
    name: "S1-terminal-siang",
    rig: "SIANG",
    cam: { pos: [6.8, 2.7, -34.5], look: [-1.5, 1.35, -45.5], fov: 52 },
    focus: [0.4, 1.3, -43.6], cInf: 3, fillI: 1.2,
    bagas: { x: 0.4, z: -43.6, yaw: 2.6, pose: "stand", headYaw: -0.3, blink: 5 },
    ibutua: { x: 1.55, z: -44.3, yaw: -2.2, pose: "bisik", headYaw: 0.25, blink: 7 },
    petugas: { x: -2.6, z: -45.6, yaw: 0.7, pose: "sapa", blink: 3 },
  },
  {
    // S2 — SENJA DIALOGUE inside the bus (zone B→C, L17): the
    // conductor collects the fare without ever looking at a face —
    // head bowed, palm up — while Bagas, ticket in hand, watches him.
    // Orange dusk rakes through the window openings from the west;
    // the cabin dome lights are already on. The other passengers sit
    // silent behind them: the neighbour hooded and still at the
    // window, the old woman and the young woman across the aisle.
    // Focus ON the Bagas–Kenek plane (the Ep.12 rule).
    // CAMERA FIX v4 (5 Des, smoke test): the window-band camera
    // (v3) put the neighbour's hood between lens and Bagas — from
    // outside-left she occludes him entirely, and the bus's blue band
    // ate the bottom half of the frame. The pair face each other
    // across the X axis, so BOTH faces only read from the Z axis
    // (front or rear, in profile) — and every along-z sightline is
    // blocked by a seat back (top y 1.79) unless the camera sits HIGH:
    // (0, 2.6, 28.4) clears row 29.4 by ~10 cm and shows both faces
    // in profile at a ~30° down-angle, the only angle that works.
    name: "S2-dialog-bus-senja",
    rig: "SENJA",
    cam: { pos: [0.0, 2.65, 28.4], look: [-0.3, 1.4, 30.4], fov: 52 },
    focus: [-0.15, 1.35, 30.35], cInf: 3.5, fillI: 2.6,
    sopir: { x: -0.62, z: 26.3, y: CABIN, yaw: Math.PI, pose: "drive" },
    bagas: { x: -0.40, z: 30.6, y: CABIN, yaw: Math.PI, pose: "ticket", headYaw: 0.3, blink: 5 },
    kenek: { x: 0.02, z: 30.15, y: CABIN, yaw: -1.85, pose: "tarik" },
    sebelah: { x: -0.88, z: 30.6, y: CABIN, yaw: Math.PI, pose: "duduk" },
    ibu: { x: -0.88, z: 31.8, y: CABIN, yaw: Math.PI, pose: "duduk", blink: 7 },
    perempuan: { x: 0.88, z: 30.6, y: CABIN, yaw: Math.PI, pose: "duduk", blink: 9 },
    bapak: { x: 0.88, z: 33.0, y: CABIN, yaw: Math.PI, pose: "duduk", blink: 11 },
  },
  {
    // S3 — THE JUMPSCARE (L24) = JUMPSCARE14: after the total
    // silence of L23, Bagas's slow turn completes — the neighbour is
    // ALREADY in full kain kafan, the corpse face staring back at
    // one seat's distance. Camera IN THE ROW GAP before row 3 (the
    // Ep.13 S4 lesson: two figures facing each other shot from the
    // side, neither occluding the other) — close and claustrophobic,
    // both faces filling the frame. Fill kept LOW (2.0) so the pale
    // shroud and corpse face are not bleached flat; the cold rim
    // behind the neighbour traces the hood against the dark cabin.
    // Focus ON the two faces' plane; the passengers behind soften
    // into witnesses.
    // CAMERA FIX v4 (5 Des, smoke test): the window-band camera
    // (v3) showed the BACK of the neighbour's hood — her corpse face
    // turns toward Bagas (+x), away from the window. The jumpscare
    // pair face each other across the X axis, so both faces only read
    // from the Z axis in profile; the high front-aisle camera
    // (0, 2.6, 28.4) is the only post that clears the seat backs
    // (see S2 note) and shows the corpse face AND Bagas's startle.
    name: "S3-JUMPSCARE-L24",
    rig: "MALAM",
    cam: { pos: [0.0, 2.6, 28.8], look: [-0.65, 1.4, 30.6], fov: 52 },
    focus: [-0.70, 1.30, 30.60], cInf: 4, fillI: 2.0,
    bagas: { x: -0.40, z: 30.6, y: CABIN, yaw: Math.PI, pose: "frozen", headYaw: 0.52, blink: 5 },
    sebelah: { x: -0.88, z: 30.6, y: CABIN, yaw: Math.PI, pose: "menatap", headYaw: -0.52 },
    ibu: { x: -0.88, z: 31.8, y: CABIN, yaw: Math.PI, pose: "duduk", blink: 7 },
    bapak: { x: 0.88, z: 31.8, y: CABIN, yaw: Math.PI, pose: "duduk", blink: 11 },
    perempuan: { x: 0.40, z: 33.0, y: CABIN, yaw: Math.PI, pose: "duduk", blink: 9 },
  },
  {
    // S4 — PAGI RESIDUE (zone E, L32–L33): bright morning at
    // Terminal Purabaya — the PURABAYA board behind them. Bagas holds
    // the 1965 ticket up close, reading it again; the officer points
    // at the year on it. The horror verified in full daylight: the
    // paper has not yellowed at all. Focus ON the ticket/faces plane.
    name: "S4-residu-pagi",
    rig: "PAGI",
    cam: { pos: [4.35, 1.85, -39.2], look: [7.05, 1.22, -43.3], fov: 47 },
    focus: [6.95, 1.28, -43.2], cInf: 3.5, fillI: 1.2,
    bagas: { x: 6.6, z: -43.2, yaw: 2.75, pose: "periksa", headYaw: -0.15, blink: 5 },
    petugas: { x: 7.75, z: -43.5, yaw: -2.5, pose: "tunjuk", headYaw: 0.2, blink: 3 },
  },
];

export const stillAt14 = (f: number): BusStill =>
  STILLS14[Math.max(0, Math.min(STILLS14.length - 1, f))];

/** THE jumpscare still (L24) — the Fase C planner reuses this exact
 *  staging for the scare frame; the sting + jolt sync to its first
 *  frame. */
export const JUMPSCARE14 = STILLS14[2];

// ================= EPISODE PLANNER (33 lines, timing14) ============
// The Ep.13 story13 pattern: LB/LE timing, sub-shot grammar, keyed
// LOCKED cameras with hard cuts (no drift, no tracking). Every line is
// ACTED — Bagas misses the last bus, is warned, waits at dusk, boards
// the ghost bus, tests it (stopwatch, counting, talking, ticket) and
// fails, freezes in the hening, meets the kafan neighbour face to
// face, and is verified at Purabaya in the morning; the twist pays
// every clue and the conversion is shown as action (L31–32) + residue
// (L33). Geography is LOCKED in STAGING.md: terminal z −64..−32
// (loket −3,−46; BANYUWANGI board west; PURABAYA board east 9,−44) ·
// roadside z −26..−8 (halte 2.5,−13.2; big tree −4.5,−11.5) · the bus
// z +24..+36 on its own apron (door front-left z 25.2–26.1; driver
// −0.62,26.3; rows 28.2/29.4/30.6/31.8/33.0; Bagas row 3 aisle-left
// −0.40,30.6; Sebelah window −0.88,30.6; mirror 0,2.18,24.7).
// Zones A–E ALL used, moving with the narration (user rule 2 Dec
// 23:12; time varies: SIANG → SENJA → MALAM → PAGI). The episode's
// ONE zoom exception: the L24 camera JOLT (see camAt14). Locked stills
// reproduced: L03–L06 wide = S1, L17 = S2 (rig MALAM in the episode —
// the still was shot SENJA for Fase A; planner switches the rig),
// L24 = S3/JUMPSCARE14, L33 = S4.
// CHEATS (documented, QC must verify they read): the bus apron sits
// ~30 m north of the roadside halte, so L07 (halte) → L08 (bus door)
// is a hard cut, not a continuous arrival; L26's "bus lenyap" is a cut
// from the apron (bus present) to the terminal (no bus in frame) —
// the bus itself never moves. L21's "eyes in the mirror": v2's flat
// card could not show a reflection; v3 renders a LIVE reflection
// into the mirror (bworld mirrorRT) and both L21 cameras frame the
// mirror itself — QC eye-checks the reflection reads.
import { LB, LE, TOTAL } from "./timing14";

export type V3 = [number, number, number];
export const FPS14 = 30;
export { TOTAL };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const lineAt14 = (f: number) => { let s = 0; for (let i = 0; i < 33; i++) if (f >= LB[i]) s = i; return s; };
export const lineU14 = (f: number) => { const i = lineAt14(f); return clamp01((f - LB[i]) / Math.max(1, LE[i] - LB[i])); };

/** light rig per line: SIANG L01–06, SENJA L07–09, MALAM L10–24, PAGI L25–33. */
export const rigAt14 = (f: number): BusRig => {
  const i = lineAt14(f);
  if (i <= 5) return "SIANG";
  if (i <= 8) return "SENJA";
  if (i <= 23) return "MALAM";
  return "PAGI";
};

// sub-shot cuts inside each line (2 per line; L24 is ONE locked shot)
const FRACS14: Record<number, number[]> = {
  0: [0.5], 1: [0.5], 2: [0.5], 3: [0.5], 4: [0.5],
  5: [0.5], 6: [0.5], 7: [0.5], 8: [0.5], 9: [0.5],
  10: [0.5], 11: [0.5], 12: [0.5], 13: [0.5], 14: [0.5],
  15: [0.5], 16: [0.5], 17: [0.5], 18: [0.5], 19: [0.5],
  20: [0.5], 21: [0.5], 22: [0.5],
  23: [], // L24 JUMPSCARE: one locked shot (S3/JUMPSCARE14), never cut
  24: [0.5], 25: [0.5], 26: [0.5], 27: [0.5], 28: [0.5],
  29: [0.5], 30: [0.5], 31: [0.5], 32: [0.5],
};
export const subAt14 = (f: number): { line: number; sub: number; u: number } => {
  const i = lineAt14(f), u = lineU14(f);
  const fr = FRACS14[i] ?? [0.5];
  let sub = 0; for (const c of fr) if (u >= c) sub++;
  const bounds = [0, ...fr, 1];
  return { line: i, sub, u: (u - bounds[sub]) / (bounds[sub + 1] - bounds[sub]) };
};

/** ambient-motion gate: 0 across the L23b hening and the 56-frame hold
 *  gap before L24 — breath, tremble, head drift all freeze with the
 *  cabin (the designed silence before the scare). */
export const swayAt14 = (f: number) => {
  const { line, sub } = subAt14(f);
  if (line === 22 && sub === 1) return 0.0;
  if (f > LE[22] && f < LB[23]) return 0.0;
  return 1;
};
const AMBT14: number[] = (() => { const out = [0]; for (let f = 1; f <= TOTAL + 1; f++) out.push(out[f - 1] + swayAt14(f - 1) / FPS14); return out; })();
export const ambT14 = (f: number) => AMBT14[Math.max(0, Math.min(TOTAL, Math.floor(f)))];

// ---------------- helpers ----------------
/** linear walk from A to B across a sub-shot: position, travel yaw and a
 *  distance-driven gait phase (~1.05 m per full cycle, Ep.10 walkTo). */
const walkTo = (ax: number, az: number, bx: number, bz: number, u: number, y = 0) => {
  const x = lerp(ax, bx, u), z = lerp(az, bz, u);
  const dist = Math.hypot(bx - ax, bz - az);
  return { x, z, y, yaw: Math.atan2(bx - ax, bz - az), phase: (dist * u / 1.05) % 1 };
};
/** runTo: walkTo's running twin (v3, defect 5) — longer cycle
 *  (1.5 m), paired with the bagas3d "run" pose's wider gait. */
const runTo = (ax: number, az: number, bx: number, bz: number, u: number, y = 0) => {
  const x = lerp(ax, bx, u), z = lerp(az, bz, u);
  const dist = Math.hypot(bx - ax, bz - az);
  return { x, z, y, yaw: Math.atan2(bx - ax, bz - az), phase: (dist * u / 1.5) % 1 };
};

// ---------------- stage state ----------------
export type EpStage14 = {
  bagas?: BagasState;
  kenek?: KenekState;
  sopir?: SopirState;
  sebelah?: SebelahState;
  ibu?: PenumpangState;
  bapak?: PenumpangState;
  perempuan?: PenumpangState;
  petugas?: PenumpangState;
  ibutua?: PenumpangState;
  /** subject-fill intensity override (default 2.6 in eworld14). */
  fillI?: number;
};
const BG = (x: number, z: number, yaw: number, pose: BagasState["pose"], extra: Partial<BagasState> = {}): BagasState =>
  ({ x, z, yaw, pose, ...extra });
const KN = (x: number, z: number, yaw: number, pose: KenekState["pose"], extra: Partial<KenekState> = {}): KenekState =>
  ({ x, z, yaw, pose, ...extra });
const SP = (x: number, z: number, yaw: number, pose: SopirState["pose"], extra: Partial<SopirState> = {}): SopirState =>
  ({ x, z, yaw, pose, ...extra });
const SB = (x: number, z: number, yaw: number, pose: SebelahState["pose"], extra: Partial<SebelahState> = {}): SebelahState =>
  ({ x, z, yaw, pose, ...extra });
const PN = (x: number, z: number, yaw: number, pose: PenumpangState["pose"], extra: Partial<PenumpangState> = {}): PenumpangState =>
  ({ x, z, yaw, pose, ...extra });

// shared posts (STAGING.md geography)
const BAGAS_SEAT = { x: -0.40, z: 30.6 };   // row 3, aisle-left
const SEBELAH_SEAT = { x: -0.88, z: 30.6 }; // row 3, window
const IBU_SEAT = { x: -0.88, z: 31.8 };
const BAPAK_SEAT = { x: 0.88, z: 33.0 };
const PEREMPUAN_SEAT = { x: 0.88, z: 30.6 };
const SOPIR_SEAT = { x: -0.62, z: 26.3 };
const BAGAS_LOKET = { x: 0.4, z: -43.6 };
const IBUTUA_POST = { x: 1.55, z: -44.3 };
const PETUGAS_POST = { x: -2.6, z: -45.6 };
const BAGAS_PURABAYA = { x: 6.6, z: -43.2 };
const PETUGAS_PURABAYA = { x: 7.75, z: -43.5 };
/** the ghost cabin: all passengers seated, facing −z (yaw π), lids
 *  fixed by design (no blink), no breathing — Bagas is the only
 *  living thing in the cabin until L25. */
const ghostCabin = (extra: Partial<EpStage14> = {}): EpStage14 => ({
  sopir: SP(SOPIR_SEAT.x, SOPIR_SEAT.z, Math.PI, "drive", { y: CABIN }),
  sebelah: SB(SEBELAH_SEAT.x, SEBELAH_SEAT.z, Math.PI, "duduk", { y: CABIN }),
  ibu: PN(IBU_SEAT.x, IBU_SEAT.z, Math.PI, "duduk", { y: CABIN }),
  bapak: PN(BAPAK_SEAT.x, BAPAK_SEAT.z, Math.PI, "duduk", { y: CABIN }),
  perempuan: PN(PEREMPUAN_SEAT.x, PEREMPUAN_SEAT.z, Math.PI, "duduk", { y: CABIN }),
  ...extra,
});

export const stageAt14 = (f: number): EpStage14 => {
  const i = lineAt14(f), { sub, u } = subAt14(f), lu = lineU14(f);
  const st: EpStage14 = {};
  switch (i) {
    case 0: { // L01: hook paradox over the busy bright terminal — Bagas walks in
      const w = walkTo(4.5, -39.5, BAGAS_LOKET.x, BAGAS_LOKET.z, sub === 0 ? u : 1);
      st.bagas = BG(w.x, w.z, w.yaw, sub === 0 ? "walk" : "stand", { phase: w.phase, headYaw: 0.2, blink: 5 });
      st.petugas = PN(PETUGAS_POST.x, PETUGAS_POST.z, 0.7, "sapa", { blink: 3 });
      st.ibutua = PN(IBUTUA_POST.x, IBUTUA_POST.z, -2.2, "stand", { blink: 7 });
      break;
    }
    case 1: { // L02: "tujuh jam, tak tercatat pernah berangkat" — wide, then Bagas at loket
      if (sub === 0) {
        st.bagas = BG(2.8, -41.5, 2.9, "walk", { phase: u * 0.6, headYaw: -0.2, blink: 5 });
        st.petugas = PN(PETUGAS_POST.x, PETUGAS_POST.z, 0.7, "sapa", { blink: 3 });
        st.ibutua = PN(IBUTUA_POST.x, IBUTUA_POST.z, -2.2, "stand", { blink: 7 });
      } else {
        st.bagas = BG(BAGAS_LOKET.x, BAGAS_LOKET.z, 2.6, "stand", { headYaw: -0.3, blink: 5 });
        st.petugas = PN(PETUGAS_POST.x, PETUGAS_POST.z, 0.7, "sapa", { blink: 3 });
        st.ibutua = PN(IBUTUA_POST.x, IBUTUA_POST.z, -2.2, "stand", { blink: 7 });
      }
      break;
    }
    case 2: // L03: "Bagas kehabisan bus terakhir" — at the loket
      // ("stand", not "bicara": "bicara" is a SEATED pose — it would
      // sit Bagas on thin air at the terminal)
      st.bagas = BG(BAGAS_LOKET.x, BAGAS_LOKET.z, 2.6, "stand", { headYaw: sub === 0 ? -0.3 : -0.45, blink: 5 });
      st.petugas = PN(PETUGAS_POST.x, PETUGAS_POST.z, 0.7, "sapa", { blink: 3 });
      st.ibutua = PN(IBUTUA_POST.x, IBUTUA_POST.z, -2.2, "stand", { blink: 7 });
      break;
    case 3: // L04: "berikutnya baru besok pagi" — petugas answers
      st.bagas = BG(BAGAS_LOKET.x, BAGAS_LOKET.z, 2.6, "stand", { headYaw: -0.3, blink: 5 });
      st.petugas = PN(PETUGAS_POST.x, PETUGAS_POST.z, 0.7, sub === 0 ? "sapa" : "tunjuk", { headYaw: 0.1, blink: 3 });
      st.ibutua = PN(IBUTUA_POST.x, IBUTUA_POST.z, -2.2, "stand", { blink: 7 });
      break;
    case 4: // L05: the old woman leans in — the warning, unexplained
      st.bagas = BG(BAGAS_LOKET.x, BAGAS_LOKET.z, 2.6, "stand", { headYaw: 0.35, blink: 5 });
      st.petugas = PN(PETUGAS_POST.x, PETUGAS_POST.z, 0.7, "sapa", { blink: 3 });
      st.ibutua = PN(IBUTUA_POST.x, IBUTUA_POST.z, -2.2, "bisik", { headYaw: 0.3, blink: 7 });
      break;
    case 5: // L06: "tidak seperti penumpang biasa" — Bagas listens, uneasy
      st.bagas = BG(BAGAS_LOKET.x, BAGAS_LOKET.z, 2.6, "stand", { headYaw: sub === 0 ? 0.35 : 0.1, blink: 5 });
      st.petugas = PN(PETUGAS_POST.x, PETUGAS_POST.z, 0.7, "sapa", { blink: 3 });
      st.ibutua = PN(IBUTUA_POST.x, IBUTUA_POST.z, -2.2, "bisik", { headYaw: 0.25, blink: 7 });
      break;
    case 6: // L07: SENJA — Bagas waits at the roadside halte
      st.bagas = BG(2.2, -12.4, Math.PI, "stand", { headYaw: sub === 0 ? -0.4 : 0.4, blink: 5 });
      break;
    case 7: { // L08: the old bus stops; the kenek calls "Surabaya, Surabaya"
      if (sub === 0) { // wide: bus + kenek at the door, Bagas approaching
        // (v3: the walk ends a half-metre shorter — at u→1 he hugged
        // the frame edge; L08b's close post picks him up at the door)
        const w = walkTo(-5.5, 25.6, -3.0, 25.62, u);
        st.bagas = BG(w.x, w.z, w.yaw, "walk", { phase: w.phase, headYaw: 0.15, blink: 5 });
        st.kenek = KN(-1.55, 24.55, -1.57, "panggil"); // v3: clear of the door steps (he stood ON step B — feet buried in it)
      } else { // kenek close, calling — Bagas almost at the door
        st.bagas = BG(-2.4, 25.65, 1.57, "stand", { headYaw: -0.2, blink: 5 });
        st.kenek = KN(-1.55, 24.55, -1.57, "panggil");
      }
      break;
    }
    case 8: { // L09: Bagas boards laughing — steps up THROUGH the open
      // door (v3 repair: v2 walked him through the solid wall beside
      // it — the door is a real opening now, with real steps), seated
      if (sub === 0) {
        let b: BagasState;
        if (u < 0.38) { // apron approach to the step base
          const w = walkTo(-2.4, 25.65, -1.95, 25.60, u / 0.38);
          b = BG(w.x, w.z, w.yaw, "walk", { phase: w.phase, headYaw: 0.2, blink: 5 });
        } else if (u < 0.72) { // up step B (top 0.14), then step A (top 0.36)
          const k = (u - 0.38) / 0.34;
          const y = k < 0.5 ? lerp(0, 0.14, k * 2) : lerp(0.14, 0.36, k * 2 - 1);
          b = BG(lerp(-1.95, -1.38, k), lerp(25.60, 25.65, k), 1.45, "walk",
            { y, phase: (k * 0.9) % 1, headYaw: 0.2, blink: 5 });
        } else { // through the doorway, up onto the cabin floor
          const k = (u - 0.72) / 0.28;
          b = BG(lerp(-1.38, -0.78, k), lerp(25.65, 25.95, k), 1.11, "walk",
            { y: lerp(0.36, CABIN, smooth(k)), phase: (0.9 + k * 0.5) % 1, headYaw: 0.2, blink: 5 });
        }
        st.bagas = b;
        st.kenek = KN(-1.78, 24.82, -1.57, "berdiri"); // stepped aside to the front corner, clear of the doorway
        st.sopir = SP(SOPIR_SEAT.x, SOPIR_SEAT.z, Math.PI, "drive", { y: CABIN });
      } else {
        const g = ghostCabin();
        Object.assign(st, g);
        st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "laugh", { y: CABIN, headYaw: 0.3, blink: 5 });
      }
      break;
    }
    case 9: { // L10: inside — everyone sits silent, not one blinks
      const g = ghostCabin();
      Object.assign(st, g);
      st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "duduk", { y: CABIN, headYaw: sub === 0 ? 0.3 : -0.3, blink: 5 });
      break;
    }
    case 10: { // L11: Bagas lights the stopwatch on his phone
      const g = ghostCabin();
      Object.assign(st, g);
      st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "phone", { y: CABIN, headYaw: 0.15, blink: 5 });
      break;
    }
    case 11: { // L12: he counts the passengers one by one — all in white
      const g = ghostCabin();
      Object.assign(st, g);
      st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "duduk", { y: CABIN, headYaw: sub === 0 ? 0.45 : -0.45, blink: 5 });
      break;
    }
    case 12: { // L13: he talks to the neighbour — no answer, no turn
      const g = ghostCabin();
      Object.assign(st, g);
      st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "bicara", { y: CABIN, headYaw: 0.5, blink: 5 });
      break;
    }
    case 13: { // L14: the ticket reads 1965 — laughed off as a misprint
      const g = ghostCabin();
      Object.assign(st, g);
      st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "ticket", { y: CABIN, headYaw: 0.2, blink: 5 });
      break;
    }
    case 14: { // L15: the bus rolls without engine sound; no lights outside
      const g = ghostCabin();
      Object.assign(st, g);
      st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "duduk", { y: CABIN, headYaw: 0.55, blink: 5 });
      break;
    }
    case 15: { // L16: barely dusk, yet the road is usually busy till night
      const g = ghostCabin();
      Object.assign(st, g);
      st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "duduk", { y: CABIN, headYaw: sub === 0 ? 0.55 : 0.1, blink: 5 });
      break;
    }
    case 16: { // L17: the kenek takes the fare without looking — cold hand (S2 staging, MALAM rig)
      const g = ghostCabin();
      Object.assign(st, g);
      st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "ticket", { y: CABIN, headYaw: 0.3, blink: 5 });
      // v3 repair (defect 2): a half-step forward-right vs the S2
      // post — from the L17b close camera his body filled half the
      // frame and cut across the ticket; he now stands clear of the
      // C_TICKET sightline (L17a's high post still reads the pair).
      st.kenek = KN(0.16, 29.95, -1.85, "tarik", { y: CABIN });
      break;
    }
    case 17: { // L18: the neighbour's chest does not move — not breathing
      const g = ghostCabin();
      Object.assign(st, g);
      st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "duduk", { y: CABIN, headYaw: 0.5, blink: 5 });
      break;
    }
    case 18: { // L19: Bagas stands to ask the kenek why this bus is so strange
      const g = ghostCabin();
      Object.assign(st, g);
      st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "berdiri", { y: CABIN, headYaw: sub === 0 ? -0.2 : 0.2, blink: 5 });
      break;
    }
    case 19: { // L20: EVERY passenger turns to him at once, silently
      const g = ghostCabin({
        ibu: PN(IBU_SEAT.x, IBU_SEAT.z, Math.PI, "duduk", { y: CABIN, headYaw: 0 }),
        bapak: PN(BAPAK_SEAT.x, BAPAK_SEAT.z, Math.PI, "duduk", { y: CABIN, headYaw: 0.5 }),
        perempuan: PN(PEREMPUAN_SEAT.x, PEREMPUAN_SEAT.z, Math.PI, "duduk", { y: CABIN, headYaw: 0.5 }),
        sebelah: SB(SEBELAH_SEAT.x, SEBELAH_SEAT.z, Math.PI, "duduk", { y: CABIN, headYaw: -0.52 }),
      });
      Object.assign(st, g);
      st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "berdiri", { y: CABIN, headYaw: sub === 0 ? -0.3 : 0.3, blink: 5 });
      break;
    }
    case 20: { // L21: only the driver keeps facing the road — but in the
      // mirror his eyes watch Bagas (v3 repair, defect 4: the mirror
      // is now a LIVE reflection — see bworld — and both L21 cameras
      // frame mirror + driver + the road through the real glass)
      const g = ghostCabin();
      Object.assign(st, g);
      st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "berdiri", { y: CABIN, headYaw: 0.15, blink: 5 });
      if (sub === 0) st.sopir = SP(SOPIR_SEAT.x, SOPIR_SEAT.z, Math.PI, "drive", { y: CABIN, headYaw: -0.35 }); // L21a: glance at the mirror (5 Des QC v1: eyes never visible)
      break;
    }
    case 21: { // L22: the bus stops in the dark; every sound in the cabin dies
      const g = ghostCabin();
      Object.assign(st, g);
      st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "duduk", { y: CABIN, headYaw: sub === 0 ? 0.1 : 0.35, blink: 5 });
      break;
    }
    case 22: { // L23 HENING: no engine, no breath — only Bagas turning
      // slowly toward the seat beside him. L23b holds the EXACT
      // jumpscare post so the scare lands in a frame already composed.
      const g = ghostCabin();
      Object.assign(st, g);
      if (sub === 0) {
        st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "frozen", { y: CABIN, headYaw: 0.52 * smooth(u), blink: 5 });
      } else {
        st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "frozen", { y: CABIN, headYaw: 0.52, blink: 5 });
      }
      break;
    }
    case 23: { // L24 JUMPSCARE: S3 EXACT — the neighbour is ALREADY in
      // full kain kafan, corpse face staring back one seat away
      const g = ghostCabin({
        sebelah: SB(SEBELAH_SEAT.x, SEBELAH_SEAT.z, Math.PI, "menatap", { y: CABIN, headYaw: -0.52 }),
        ibu: PN(IBU_SEAT.x, IBU_SEAT.z, Math.PI, "duduk", { y: CABIN }),
        bapak: PN(BAPAK_SEAT.x, BAPAK_SEAT.z, Math.PI, "duduk", { y: CABIN }),
        perempuan: PN(0.40, 33.0, Math.PI, "duduk", { y: CABIN }),
      });
      Object.assign(st, g);
      st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "frozen", { y: CABIN, headYaw: 0.52, blink: 5 });
      st.fillI = 2.0;
      break;
    }
    case 24: { // L25: Bagas jerks back — the bus stops right in front of Terminal Purabaya
      if (sub === 0) {
        const g = ghostCabin();
        Object.assign(st, g);
        st.bagas = BG(BAGAS_SEAT.x, BAGAS_SEAT.z, Math.PI, "berdiri", { y: CABIN, headYaw: -0.3, blink: 5 });
      } else { // v3 repair (defect 5): the flight STARTS inside the
        // cabin — Bagas RUNS the aisle from row 3 to the open door
        // (v2 teleported him straight onto the apron, already off
        // the bus; the standing rule: animate the full motion).
        // The run threads the AISLE CENTRE (x −0.06): the seat lanes
        // (x −0.40) would drive his legs through the seat backs.
        const g = ghostCabin();
        Object.assign(st, g);
        if (u < 0.14) { // step out of his seat into the aisle
          const k = u / 0.14;
          st.bagas = BG(lerp(BAGAS_SEAT.x, -0.06, k), lerp(BAGAS_SEAT.z, 29.85, k), Math.PI, "run",
            { y: CABIN, phase: (k * 0.5) % 1, headYaw: 0.1, blink: 5 });
        } else if (u < 0.70) { // the run down the aisle, past the silent rows
          const r = runTo(-0.06, 29.85, -0.06, 26.95, (u - 0.14) / 0.56, CABIN);
          st.bagas = BG(r.x, r.z, r.yaw, "run", { y: CABIN, phase: (0.5 + r.phase) % 1, headYaw: 0.1, blink: 5 });
        } else { // veer left onto the doorway threshold
          const k = (u - 0.70) / 0.30;
          st.bagas = BG(lerp(-0.06, -1.02, k), lerp(26.95, 25.85, k), lerp(Math.PI, Math.PI * 1.5, k), "run",
            { y: CABIN, phase: (0.47 + k * 0.8) % 1, headYaw: 0.1, blink: 5 });
        }
      }
      break;
    }
    case 25: { // L26: he leaps down; the bus rolls off soundlessly, then is gone
      if (sub === 0) { // v3 repair (defect 5): the exit CONTINUES across
        // the cut — down the two door steps, a short run clear of the
        // bus, then the turn back (v2: he was simply standing there).
        if (u < 0.30) { // threshold → step A (0.55 → 0.36)
          const k = u / 0.30;
          st.bagas = BG(lerp(-1.02, -1.40, k), lerp(25.85, 25.65, k), -2.05, "walk",
            { y: lerp(CABIN, 0.36, smooth(k)), phase: (k * 0.45) % 1, headYaw: 0.2, blink: 5 });
        } else if (u < 0.50) { // step A → step B → the ground
          const k = (u - 0.30) / 0.20;
          const y = k < 0.5 ? lerp(0.36, 0.14, k * 2) : lerp(0.14, 0, (k - 0.5) * 2);
          st.bagas = BG(lerp(-1.40, -1.95, k), 25.60, -1.65, "walk",
            { y, phase: (0.45 + k * 0.5) % 1, headYaw: 0.2, blink: 5 });
        } else if (u < 0.82) { // a few running steps clear of the bus
          const r = runTo(-1.95, 25.60, -3.05, 24.70, (u - 0.50) / 0.32);
          st.bagas = BG(r.x, r.z, r.yaw, "run", { phase: r.phase, headYaw: 0.1, blink: 5 });
        } else { // stops and turns back at the bus
          const k = (u - 0.82) / 0.18;
          st.bagas = BG(-3.05, 24.70, lerp(-2.26, 1.15, smooth(k)), "stand", { headYaw: -0.4, blink: 5 });
        }
      } else { // terminal PAGI: Bagas walks in — no bus anywhere (the cut IS the vanishing)
        const w = walkTo(1.5, -38.5, 4.5, -41.5, u);
        st.bagas = BG(w.x, w.z, w.yaw, "walk", { phase: w.phase, headYaw: 0.3, blink: 5 });
      }
      break;
    }
    case 26: // L27: the officer approaches, baffled — no bus has come in since last night
      st.bagas = BG(BAGAS_PURABAYA.x, BAGAS_PURABAYA.z, 2.75, "stand", { headYaw: sub === 0 ? 0.2 : -0.2, blink: 5 });
      st.petugas = PN(PETUGAS_PURABAYA.x, PETUGAS_PURABAYA.z, -2.5, "sapa", { headYaw: 0.15, blink: 3 });
      break;
    case 27: // L28: the stopwatch reads five minutes — yet it is already morning
      // ("phonestand": standing at the terminal — "phone" is the SEATED twin)
      st.bagas = BG(BAGAS_PURABAYA.x, BAGAS_PURABAYA.z, 2.75, "phonestand", { headYaw: -0.15, blink: 5 });
      st.petugas = PN(PETUGAS_PURABAYA.x, PETUGAS_PURABAYA.z, -2.5, "sapa", { headYaw: 0.15, blink: 3 });
      break;
    case 28: // L29: "berkain kafan semua, tak ada yang hidup"
      st.bagas = BG(BAGAS_PURABAYA.x, BAGAS_PURABAYA.z, 2.75, "stand", { headYaw: -0.15, blink: 5 });
      st.petugas = PN(PETUGAS_PURABAYA.x, PETUGAS_PURABAYA.z, -2.5, "sapa", { headYaw: 0.1, blink: 3 });
      break;
    case 29: // L30: 1965 was the year the bus crashed at Alas Gumitir
      st.bagas = BG(BAGAS_PURABAYA.x, BAGAS_PURABAYA.z, 2.75, "stand", { headYaw: sub === 0 ? -0.15 : 0.2, blink: 5 });
      st.petugas = PN(PETUGAS_PURABAYA.x, PETUGAS_PURABAYA.z, -2.5, sub === 0 ? "tunjuk" : "sapa", { headYaw: 0.1, blink: 3 });
      break;
    case 30: { // L31: conversion as ACTION — only official buses, from inside the terminal
      const w = walkTo(5.5, -41.5, -1.5, -44.5, u);
      st.bagas = BG(w.x, w.z, w.yaw, "walk", { phase: w.phase, headYaw: 0.2, blink: 5 });
      if (sub === 1) st.petugas = PN(PETUGAS_POST.x, PETUGAS_POST.z, 0.7, "sapa", { blink: 3 });
      break;
    }
    case 31: { // L32: every ride he checks the ticket year and counts the passengers
      if (sub === 0) {
        st.bagas = BG(-1.5, -44.5, 2.6, "periksa", { headYaw: 0.1, blink: 5 });
        st.petugas = PN(PETUGAS_POST.x, PETUGAS_POST.z, 0.7, "sapa", { blink: 3 });
      } else { // counting the passengers: standing, head scanning the rows
        st.bagas = BG(-1.5, -44.5, 2.6, "stand", { headYaw: 0.45, blink: 5 });
        st.petugas = PN(PETUGAS_POST.x, PETUGAS_POST.z, 0.7, "sapa", { blink: 3 });
      }
      break;
    }
    case 32: // L33: S4 EXACT — the 1965 ticket, still in his wallet, paper not yellowed at all
      st.bagas = BG(BAGAS_PURABAYA.x, BAGAS_PURABAYA.z, 2.75, "periksa", { headYaw: -0.15, blink: 5 });
      st.petugas = PN(PETUGAS_PURABAYA.x, PETUGAS_PURABAYA.z, -2.5, "tunjuk", { headYaw: 0.2, blink: 3 });
      break;
  }
  return st;
};

// ---------------- camera ----------------
export type Cam14 = { pos: V3; look: V3; fov: number; roll: number };
type Key14 = { f: number; s: (f: number) => { pos: V3; look: V3; fov: number; roll: number } };
const full14 = (c: Partial<Cam14> & { pos: V3; look: V3 }): Cam14 => ({ fov: 44, roll: 0, ...c });
const runKeys14 = (keys: Key14[], f: number): Cam14 => {
  let cur = full14(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) { if (f < keys[i].f) break; cur = full14(keys[i].s(f)); }
  return cur;
};
const START14 = new Map<string, number>();
for (let f = 0; f < TOTAL; f++) { const { line, sub } = subAt14(f); const k = line + ":" + sub; if (!START14.has(k)) START14.set(k, f); }
const S14 = (line: number, sub: number, s: Key14["s"]): Key14 => ({ f: START14.get(line + ":" + sub) ?? LB[line], s });
const hold14 = (pos: V3, look: V3, fov = 44): Key14["s"] => () => ({ pos, look, fov, roll: 0 });

// ---- shared camera posts ----
// terminal (cameras south of the canopy, looking north at the facade)
const T_WIDE = (): Key14["s"] => hold14([6.8, 2.7, -34.5], [-1.5, 1.35, -45.5], 52); // S1 EXACT
const T_WIDE_EAST = (): Key14["s"] => hold14([-2.0, 2.7, -34.5], [6.0, 1.35, -42.0], 52); // S1 mirrored east: the PURABAYA board (5 Des QC v1: L26b showed the BANYUWANGI board at Purabaya)
const T_LOKET = (): Key14["s"] => hold14([2.5, 1.7, -40.5], [-2.5, 1.3, -45.5], 46);
const T_PAIR = (): Key14["s"] => hold14([-3.5, 1.7, -40.0], [0.8, 1.3, -43.8], 44); // Bagas + ibutua two-shot
const T_PURABAYA = (): Key14["s"] => hold14([3.5, 1.9, -38.5], [7.2, 1.4, -43.5], 48);
const T_BOARD = (): Key14["s"] => hold14([10.5, 1.6, -38.0], [7.5, 1.3, -43.5], 42);
// roadside halte
const R_HALTE = (): Key14["s"] => hold14([5.5, 1.8, -9.5], [2.2, 1.3, -13.0], 48);
const R_ROAD = (): Key14["s"] => hold14([-3.0, 1.7, -9.0], [2.5, 1.4, -14.0], 52);
// bus exterior
const B_DOOR = (): Key14["s"] => hold14([-3.95, 1.8, 22.4], [-1.25, 1.3, 25.7], 47); // door + kenek calling (v3: pulled back/west so the boarding reads whole — v2's post cropped Bagas at the frame edge and hid him behind the kenek)
const B_WIDE = (): Key14["s"] => hold14([-7.6, 2.5, 15.8], [-0.3, 1.35, 27.5], 55);  // the ghost bus at dusk (v3: reframed — v2 cropped the walking Bagas at the right frame edge)
const B_APRON = (): Key14["s"] => hold14([-4.5, 1.8, 21.5], [-1.5, 1.2, 25.8], 48); // PAGI apron, Bagas stepping off
// cabin (all inside the x ±1.25 shell — the seat backs top out at
// y 1.79, so an along-z sightline is BLOCKED by every intervening
// row: the pair at row 3 face each other across the X axis, so both
// faces only read from the Z axis in profile, from a HIGH front-aisle
// post (0, 2.6, 28.4) that clears row 29.4 by ~10 cm; wides thread
// the aisle gap x −0.15..+0.15 at eye level; close-ups sit in a row
// gap — 5 Des fix)
const C_ROW3 = (): Key14["s"] => hold14([0.0, 2.65, 28.4], [-0.3, 1.4, 30.4], 52); // high front aisle (S2 post)
const C_JUMP = (): Key14["s"] => hold14([0.0, 2.6, 28.8], [-0.65, 1.4, 30.6], 52); // S3 EXACT (high front aisle)
const C_REAR = (): Key14["s"] => hold14([0.0, 1.7, 33.8], [-0.2, 1.3, 29.5], 50); // rear aisle, threading the gap
const C_FRONT = (): Key14["s"] => hold14([0.0, 1.7, 27.0], [-0.2, 1.3, 31.0], 50); // front aisle, threading the gap
const C_WINDOW = (): Key14["s"] => hold14([0.0, 2.6, 28.4], [-1.25, 1.5, 30.6], 50); // high front-aisle post, looking at the window (5 Des QC v1: any aisle-level post puts Sebelah's hood 1 m from the lens — a white blob; from the high post she is a silhouette against the dark window)
const C_DRIVER = (): Key14["s"] => hold14([1.05, 2.0, 28.6], [-0.45, 1.62, 25.9], 50); // driver rear-3/4 from the right aisle, facing the road; mirror at the frame's top edge (v3 — v2 cropped him beside a dead dash; the pair can't share a centred portrait frame, so he takes this one and the mirror takes L21a)
const C_MIRROR = (): Key14["s"] => hold14([0.28, 1.84, 26.35], [0.0, 2.10, 24.72], 33); // v3 repair (defect 4): ON the mirror, close — the live reflection (angled at Bagas, as the driver aims it) shows him standing behind; the road runs through the glass around it. (Driver + mirror can't share a portrait frame from inside the cabin — 37° apart vs a 24° horizontal fov — so L21a is the mirror's own shot, L21b the driver's.)
const C_TICKET = (): Key14["s"] => hold14([0.3, 1.65, 29.3], [-0.42, 1.15, 30.6], 40); // Bagas's hands + ticket (RESTORED 5 Des: the low post reads the ticket + money fine — L14a/L17b verified in QC v1)
const C_AISLE_RUN = (): Key14["s"] => hold14([0.05, 2.35, 34.3], [-0.35, 1.15, 27.0], 50); // v3 (defect 5): high REAR aisle — Bagas's flight down the aisle toward the door, the whole cabin depth in frame
const C_PHONE = (): Key14["s"] => hold14([0.0, 2.6, 28.4], [-0.3, 1.45, 30.4], 42); // high post looking at the RAISED phone at his chest (5 Des QC v2: phone now held up clear of the seat backs)
const C_SEBELAH = (): Key14["s"] => hold14([0.0, 2.6, 28.8], [-0.88, 1.4, 30.6], 44); // the neighbour, close (high front aisle)
const C_HIGH_FRONT = (): Key14["s"] => hold14([0.0, 2.6, 27.2], [-0.2, 1.3, 31.0], 52); // high front aisle: faces read over the seat backs (5 Des QC v1: L20 turn invisible at eye level)
const C_HIGH_BACK = (): Key14["s"] => hold14([0.0, 2.6, 27.6], [0.2, 1.35, 32.2], 52); // high front post reframed on the REAR rows (5 Des QC v1: a rear camera only sees seat backs — seated faces point away from it; the rear rows' turned faces only read from the front)

const KEYS14: Key14[] = [
  S14(0, 0, T_WIDE()),   // L01a S1 wide: hook over the busy terminal
  S14(0, 1, T_LOKET()),  // L01b loket side: Bagas arriving
  S14(1, 0, T_WIDE()),   // L02a wide again: "tujuh jam"
  S14(1, 1, T_PAIR()),   // L02b Bagas + petugas at the loket
  S14(2, 0, T_PAIR()),   // L03a "kehabisan bus terakhir"
  S14(2, 1, T_LOKET()),  // L03b petugas close
  S14(3, 0, T_LOKET()),  // L04a "besok pagi"
  S14(3, 1, T_PAIR()),   // L04b Bagas listening
  S14(4, 0, T_PAIR()),   // L05a the old woman leans in
  S14(4, 1, hold14([-1.5, 1.6, -40.2], [1.4, 1.3, -44.2], 42)), // L05b ibutua close, whispering
  S14(5, 0, hold14([-1.5, 1.6, -40.2], [1.4, 1.3, -44.2], 42)), // L06a ibutua: "tidak seperti penumpang biasa"
  S14(5, 1, T_PAIR()),   // L06b Bagas uneasy
  S14(6, 0, R_HALTE()),  // L07a SENJA: Bagas waits at the halte
  S14(6, 1, R_ROAD()),   // L07b wide roadside, tree + empty road
  S14(7, 0, B_WIDE()),   // L08a the old bus stops (hard cut from halte)
  S14(7, 1, B_DOOR()),   // L08b kenek calls "Surabaya, Surabaya"
  S14(8, 0, B_DOOR()),   // L09a Bagas boards, laughing
  S14(8, 1, C_ROW3()),   // L09b seated, laughing — first cabin frame
  S14(9, 0, C_REAR()),   // L10a rear aisle: everyone silent
  S14(9, 1, C_FRONT()),  // L10b front aisle: not one blinks
  S14(10, 0, C_PHONE()), // L11a the stopwatch lights up
  S14(10, 1, C_ROW3()),  // L11b Bagas counting time
  S14(11, 0, C_REAR()),  // L12a counting heads down the rows
  S14(11, 1, C_FRONT()), // L12b all in white, era clothes
  S14(12, 0, C_ROW3()),  // L13a Bagas talks to the neighbour
  S14(12, 1, C_SEBELAH()),// L13b the neighbour: no answer, no turn
  S14(13, 0, C_TICKET()),// L14a the ticket reads 1965
  S14(13, 1, C_ROW3()),  // L14b Bagas laughs it off
  S14(14, 0, C_WINDOW()),// L15a through the window: no lights outside
  S14(14, 1, C_REAR()),  // L15b the bus rolls without sound
  S14(15, 0, C_WINDOW()),// L16a window dark though barely dusk
  S14(15, 1, C_FRONT()), // L16b the road is usually busy till night
  S14(16, 0, C_ROW3()),  // L17a S2 staging: kenek takes the fare (MALAM rig)
  S14(16, 1, C_TICKET()),// L17b the cold hand takes the money (v3: the original post — the fix is the KENEK's new stance, clear of this sightline; a left-side post I tried sat inside the row-2 seat back)
  S14(17, 0, C_SEBELAH()),// L18a the neighbour's chest does not move
  S14(17, 1, C_ROW3()),  // L18b Bagas watches — not breathing
  S14(18, 0, C_FRONT()), // L19a Bagas stands to ask
  S14(18, 1, C_REAR()),  // L19b the cabin watches him stand
  S14(19, 0, C_HIGH_FRONT()), // L20a EVERY passenger turns at once
  S14(19, 1, C_HIGH_BACK()),  // L20b from the front: the rear rows turn toward him
  S14(20, 0, C_MIRROR()),// L21a the mirror — his eyes watch Bagas
  S14(20, 1, C_DRIVER()),// L21b the driver, still facing the road
  S14(21, 0, C_REAR()),  // L22a the bus stops in the dark
  S14(21, 1, C_FRONT()), // L22b every sound dies
  S14(22, 0, C_ROW3()),  // L23a he turns slowly
  S14(22, 1, C_JUMP()),  // L23b HOLD: the jumpscare post, empty of the scare yet
  S14(23, 0, C_JUMP()),  // L24 S3 EXACT: the jumpscare frame
  S14(24, 0, C_ROW3()),  // L25a Bagas jerks back in the cabin
  S14(24, 1, C_AISLE_RUN()), // L25b v3: Bagas RUNS the aisle to the door (was: already off the bus)
  S14(25, 0, B_APRON()), // L26a v3: down the door steps + a short run + the turn back — the bus is there
  S14(25, 1, T_WIDE_EAST()),  // L26b terminal PAGI: no bus — the cut IS the vanishing
  S14(26, 0, T_PURABAYA()), // L27a the officer approaches
  S14(26, 1, T_BOARD()), // L27b "no bus since last night"
  S14(27, 0, T_BOARD()), // L28a the stopwatch: five minutes
  S14(27, 1, T_PURABAYA()), // L28b yet it is already morning
  S14(28, 0, T_PURABAYA()), // L29a "berkain kafan semua"
  S14(28, 1, T_BOARD()), // L29b "tak ada yang hidup"
  S14(29, 0, T_BOARD()), // L30a 1965 = the crash at Alas Gumitir
  S14(29, 1, T_PURABAYA()), // L30b Bagas takes it in
  S14(30, 0, T_WIDE()),  // L31a walking to the official buses
  S14(30, 1, T_LOKET()), // L31b only from inside the terminal now
  S14(31, 0, T_LOKET()), // L32a checking the ticket year
  S14(31, 1, T_PAIR()),  // L32b counting the passengers
  S14(32, 0, hold14([4.35, 1.85, -39.2], [7.05, 1.22, -43.3], 47)), // L33a S4 EXACT
  S14(32, 1, T_BOARD()), // L33b the paper has not yellowed at all
];

/** THE sanctioned camera exception (user's clarified zoom rule, 1 Dec):
 *  a jolt is allowed ONLY at the jumpscare, with a stated purpose.
 *  Frame LB[23] itself stays pixel-identical to the approved S3 still
 *  (the lock: first frame == JUMPSCARE14); the flinch runs over the
 *  next 9 frames (LB[23]+1..+9), decaying — the camera operator's
 *  startled reaction to the figure already standing there. The sting
 *  (mix stage) lands exactly on LB[23]. */
export const camAt14 = (f: number): Cam14 => {
  const c = runKeys14(KEYS14, f);
  const j = f - LB[23];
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
type DofSubj = "bagas" | "kenek" | "sopir" | "sebelah" | "petugas" | "ibutua" | "mid" | "none";
const DOF_SUBJ: Record<number, DofSubj> = {
  0: "bagas", 1: "bagas", 2: "bagas", 3: "petugas", 4: "ibutua", 5: "bagas",
  6: "bagas", 7: "kenek", 8: "bagas", 9: "mid", 10: "bagas", 11: "mid",
  12: "bagas", 13: "bagas", 14: "mid", 15: "bagas", 16: "kenek", 17: "sebelah",
  18: "bagas", 19: "mid", 20: "sopir", 21: "mid", 22: "bagas", 23: "sebelah",
  24: "bagas", 25: "bagas", 26: "petugas", 27: "bagas", 28: "petugas", 29: "petugas",
  30: "bagas", 31: "bagas", 32: "bagas",
};
export const dofAt14 = (f: number): { cInf: number; focus: V3 } => {
  const { line, sub } = subAt14(f);
  const c = camAt14(f);
  // approved-still overrides (focus ON the still's subject plane)
  if (line === 0 && sub === 0) return { cInf: 3, focus: [0.4, 1.3, -43.6] };   // L01a = S1
  if (line === 16 && sub === 0) return { cInf: 3.5, focus: [-0.15, 1.35, 30.35] }; // L17a = S2 (midpoint: kenek + Bagas both sharp)
  if (line === 23) return { cInf: 4, focus: [-0.70, 1.30, 30.60] };            // L24 = S3 (both faces)
  if (line === 32 && sub === 0) return { cInf: 3.5, focus: [6.95, 1.28, -43.2] }; // L33a = S4
  if (line === 20 && sub === 0) return { cInf: 3.5, focus: [0, 2.15, 24.75] }; // L21a v3: focus ON the mirror plane (the reflection is the subject)
  const st = stageAt14(f);
  const subj = DOF_SUBJ[line] ?? "mid";
  if (subj === "none") {
    // empty wide: focus 15 m out along the view axis (true depth-mid)
    const fwd: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
    const len = Math.hypot(fwd[0], fwd[1], fwd[2]) || 1;
    return { cInf: 3, focus: [c.pos[0] + (fwd[0] / len) * 15, c.pos[1] + (fwd[1] / len) * 15, c.pos[2] + (fwd[2] / len) * 15] };
  }
  const actors = [st.bagas, st.kenek, st.sopir, st.sebelah, st.ibu, st.bapak, st.perempuan, st.petugas, st.ibutua].filter(Boolean) as { x: number; z: number }[];
  if (subj === "mid" || actors.length === 0) {
    const xs = actors.map((a) => a.x), zs = actors.map((a) => a.z);
    const mx = xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
    const mz = zs.reduce((a, b) => a + b, 0) / Math.max(1, zs.length);
    return { cInf: 3.5, focus: [mx, 1.35, mz] };
  }
  const a = st[subj] as { x: number; z: number } | undefined;
  if (!a) return { cInf: 3.5, focus: c.look };
  return { cInf: 3.5, focus: [a.x, 1.4, a.z] };
};
