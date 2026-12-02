// Ep.11 staging — STILLS STAGE (belum timing final): the three key
// stills the user reviews before the full production, staged on the
// locked geography in sworld.ts (see STAGING.md). Frames 3-4 are
// internal QC proofs of the two interiors (kelas lama, aula) — not
// deliverables. The full 33-line planner grows from this file later;
// the L24 jumpscare staging below IS the episode's jumpscare frame and
// must not drift: L24's FIRST frame = STILLS11[1].
import { FY } from "./sworld";
import { LB, LE, TOTAL } from "./timing11";
import type { SatriaState, SatriaPose } from "./satria3d";
import type { DartoState, DartoPose } from "./darto3d";
import type { HendrikState, HendrikPose } from "./hendrik3d";

export type V3 = [number, number, number];
export type StillSpec = {
  name: string;
  rig: "MALAM" | "PAGI";
  cam: { pos: V3; look: V3; fov: number };
  focus: V3; cInf: number;
  chairs: "block" | "neat" | "none";
  aulaDoor: number;
  /** flashlight cone on, aimed at this point (origin = Satria's hand) */
  coneTo?: V3;
  /** ground height under the cone target for its splash pool
   *  (0 = yard, FY = podium; default FY) */
  poolY?: number;
  satria?: SatriaState;
  darto?: DartoState;
  hendrik?: HendrikState;
};

const S = (x: number, z: number, yaw: number, pose: SatriaState["pose"], extra: Partial<SatriaState> = {}): SatriaState =>
  ({ x, z, yaw, pose, ...extra });
const D = (x: number, z: number, yaw: number, pose: DartoState["pose"], extra: Partial<DartoState> = {}): DartoState =>
  ({ x, z, yaw, pose, ...extra });
const H = (x: number, z: number, yaw: number, pose: HendrikState["pose"], extra: Partial<HendrikState> = {}): HendrikState =>
  ({ x, z, yaw, pose, ...extra });

export const STILLS11: StillSpec[] = [
  {
    // S1 — WIDE halaman (L20): the yard's full breadth — gate behind the
    // camera, Satria small and alone mid-yard, the whole facade lit
    // behind him. Establishes the route's geography in one frame.
    // Camera sits closer with a downward tilt so the building + yard
    // FILL the frame (the first take left ±35% empty black sky) and the
    // SEKOLAH WIJAYA sign clears the roofline whole. His props read:
    // folder hanging vertically at his left side, flashlight in hand.
    name: "S1-wide-halaman",
    rig: "MALAM",
    cam: { pos: [2.5, 1.65, -29.0], look: [-0.25, -1.9, -10.0], fov: 50 },
    focus: [0, 1.2, -20.0], cInf: 5,
    chairs: "neat", aulaDoor: 0,
    satria: S(0, -20.0, Math.PI, "stand", { tremble: 0.35, senter: true, folderV: true }),
  },
  {
    // S2 — JUMPSCARE L24, FIRST FRAME: Satria has just turned back
    // toward the building and clicked his flashlight on — Hendrik is
    // ALREADY standing 1.05 m in front of him, lantern raised to head
    // height. Camera over Satria's right shoulder: his frozen back and
    // the cone in the foreground, the headless figure full-frame.
    // (Camera jolt + sting land on this frame at mix stage.)
    name: "S2-jumpscare-l24",
    rig: "MALAM",
    cam: { pos: [1.05, 1.62, -17.9], look: [0.02, 1.18, -15.1], fov: 46 },
    focus: [0.23, 1.2, -15.02], cInf: 4,
    chairs: "neat", aulaDoor: 0,
    // the beam ENDS on Hendrik's chest SURFACE (a few cm in front of
    // it), never at his centre — and its splash pool lies on the YARD.
    // Satria's flashlight hand is pulled down/back/out (handR) so a
    // clear air gap stays between his hand and Hendrik's chest.
    // Hendrik stands shifted toward the camera side (x 0.23): dead
    // centre, his raised lantern hung exactly behind Satria's head
    // from this camera and never read as a lantern at all.
    coneTo: [0.23, 1.28, -15.29],
    poolY: 0,
    satria: S(0, -16.2, 0, "frozen", { senter: true, tremble: 0.7, handR: [0.33, 0.12, 0.30] }),
    hendrik: H(0.23, -15.02, Math.PI, "raise"),
  },
  {
    // S3 — Dialog L04 di teras: "Itu Meneer Buntung," kata Pak Darto.
    // Both faces to camera (the Ep.10 v3 dialogue rule): Darto mid-talk
    // with the key ring at his side, Satria listening, folder in hand,
    // the entrance and its warm lamp behind them.
    name: "S3-dialog-l04",
    rig: "MALAM",
    cam: { pos: [0.1, 2.42, -13.4], look: [-0.02, 2.12, -8.8], fov: 44 },
    focus: [0, 2.2, -8.8], cInf: 4.5,
    chairs: "neat", aulaDoor: 0,
    darto: D(-0.55, -8.85, 2.92, "talk", { y: FY, headYaw: 0.18 }),
    satria: S(0.52, -8.8, -3.02, "stand", { y: FY, headYaw: -0.28 }),
  },
  {
    // QC4 (internal) — kelas lama interior in morning light: blackboard
    // with the old-spelling date, desks, the corner chair stack.
    name: "QC4-kelas-pagi",
    rig: "PAGI",
    cam: { pos: [-2.9, 2.25, 11.2], look: [-8.45, 2.05, 9.2], fov: 46 },
    focus: [-8.45, 2.2, 9.5], cInf: 5,
    chairs: "neat", aulaDoor: 0,
  },
  {
    // QC5 (internal) — aula interior in morning light: stage + curtain,
    // the aula blackboard, chair stacks along the west wall.
    name: "QC5-aula-pagi",
    rig: "PAGI",
    cam: { pos: [4.7, 2.5, 27.6], look: [-1.6, 1.7, 37.6], fov: 48 },
    focus: [0, 1.8, 36], cInf: 5,
    chairs: "neat", aulaDoor: 55,
  },
];

/** the episode's ONE jumpscare: L24's first frame (== STILLS11[1]).
 *  At mix stage the sting + camera jolt land exactly on this frame —
 *  never before, never after (the user's sync rule, 2 Dec). */
export const JUMPSCARE11 = STILLS11[1];

export const stillAt11 = (f: number): StillSpec => STILLS11[Math.max(0, Math.min(STILLS11.length - 1, f))];

// ================= EPISODE PLANNER (33 lines, timing11) ============
// The Ep.10 story10 pattern: LB/LE timing, sub-shot grammar, keyed
// LOCKED cameras with hard cuts (no drift, no tracking). Every line is
// ACTED — the character on screen performs the concrete action the
// narration names (stacking the chairs, climbing the steps tread by
// tread, opening the aula doors wide, falling seated at L25...).
// Geography is LOCKED in STAGING.md: yard y=0 (gate z -36), entrance
// steps z -14.1..-9.6 (5 treads), terrace/corridor/aula floor FY=0.86,
// corridor x -2.05..2.05 z -8.2..26, west class doors z -3 / 3 / 9.5,
// aula door z 26.16 (leaves open INTO the hall), stage z 35.2..39.6.
// Hendrik's route never varies: gate -> yard -> steps -> terrace ->
// corridor north, a short stop at EVERY west class door, a LONG stop
// at the aula door. Satria follows the same route after L13.
// The episode's ONE zoom exception: the L24 camera JOLT (see camAt11).
export const FPS11 = 30;
export { TOTAL };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const lineAt11 = (f: number) => { let s = 0; for (let i = 0; i < 33; i++) if (f >= LB[i]) s = i; return s; };
export const lineU11 = (f: number) => { const i = lineAt11(f); return clamp01((f - LB[i]) / Math.max(1, LE[i] - LB[i])); };

// sub-shot cuts inside each line (2-3 per line; L24 is ONE locked shot)
const FRACS11: Record<number, number[]> = {
  0: [0.55], 1: [0.5], 2: [0.55], 3: [0.5], 4: [0.5],
  5: [0.33, 0.66], 6: [0.33, 0.66], 7: [0.5], 8: [0.4, 0.7],
  9: [0.5], 10: [0.5], 11: [0.5], 12: [0.5], 13: [0.33, 0.66],
  14: [0.5], 15: [0.5], 16: [0.5], 17: [0.5], 18: [0.5],
  19: [0.5], 20: [0.5], 21: [0.33, 0.66], 22: [0.5],
  23: [], // L24 JUMPSCARE: one locked shot (S2/JUMPSCARE11), never cut
  24: [0.5], 25: [0.5], 26: [0.5], 27: [0.5], 28: [0.5],
  29: [0.5], 30: [0.5], 31: [0.5], 32: [0.5],
};
export const subAt11 = (f: number): { line: number; sub: number; u: number } => {
  const i = lineAt11(f), u = lineU11(f);
  const fr = FRACS11[i] ?? [0.55];
  let sub = 0; for (const c of fr) if (u >= c) sub++;
  const bounds = [0, ...fr, 1];
  return { line: i, sub, u: (u - bounds[sub]) / (bounds[sub + 1] - bounds[sub]) };
};

/** ambient-motion gate: 0 across the L23b hening and the 56-frame hold
 *  gap before L24 — breath, tremble, head drift and flame flicker all
 *  freeze with the corridor (the designed silence before the scare). */
export const swayAt11 = (f: number) => {
  const { line, sub } = subAt11(f);
  if (line === 22 && sub === 1) return 0.0;
  if (f > LE[22] && f < LB[23]) return 0.0;
  return 1;
};
const AMBT11: number[] = (() => { const out = [0]; for (let f = 1; f <= TOTAL + 1; f++) out.push(out[f - 1] + swayAt11(f - 1) / FPS11); return out; })();
export const ambT11 = (f: number) => AMBT11[Math.max(0, Math.min(TOTAL, Math.floor(f)))];

// ---------------- stairs ----------------
/** entrance steps: 5 treads, z -14.1 (yard, y 0) .. -9.6 (terrace, y FY).
 *  Body height rises smoothly over the first ~35% of each tread so the
 *  step-up reads as a step, not a pop. Corridor/terrace/kelas/aula
 *  floor is FY; yard is 0. */
export const stairY = (z: number) => {
  const t = Math.max(0, Math.min(5, (z + 14.1) / 0.9));
  const k = Math.floor(t), frac = t - k;
  const rise = k >= 5 ? 1 : smooth(frac / 0.35);
  return 0.172 * Math.min(5, k + rise);
};
/** linear walk from A to B across a sub-shot: position, travel yaw and a
 *  distance-driven gait phase (~1.05 m per full cycle, Ep.10 walkTo). */
const walkTo = (ax: number, az: number, bx: number, bz: number, u: number, y = 0) => {
  const x = lerp(ax, bx, u), z = lerp(az, bz, u);
  const dist = Math.hypot(bx - ax, bz - az);
  return { x, z, y, yaw: Math.atan2(bx - ax, bz - az), phase: (dist * u / 1.05) % 1 };
};
/** the same walk UP/DOWN the entrance steps: y follows the treads, so
 *  the IK feet land on a real tread each stride instead of floating
 *  through the risers. One foot per tread is impossible at this tread
 *  depth (0.9 m) — the gait stays the proven 1.05 m cycle, the body
 *  rises tread by tread. */
const stairWalk = (ax: number, az: number, bx: number, bz: number, u: number) => {
  const w = walkTo(ax, az, bx, bz, u);
  return { ...w, y: stairY(w.z) };
};

// ---------------- stage state ----------------
export type Rig11 = "MALAM" | "PAGI";
export type SatriaSt11 = { x: number; z: number; y?: number; yaw: number; pose: SatriaPose; phase?: number; tremble?: number; senter?: boolean; headYaw?: number; headPitch?: number; folderV?: boolean; handR?: [number, number, number]; blink?: number };
export type DartoSt11 = { x: number; z: number; y?: number; yaw: number; pose: DartoPose; phase?: number; headYaw?: number; senter?: boolean };
export type HendrikSt11 = { x: number; z: number; y?: number; yaw: number; pose: HendrikPose; phase?: number };
export type EpStage11 = {
  rig: Rig11; chairs: "block" | "neat" | "none"; aulaDoor: number;
  coneTo?: V3; conePoolY?: number;
  satria?: SatriaSt11; darto?: DartoSt11; hendrik?: HendrikSt11;
};
const SA = (x: number, z: number, yaw: number, pose: SatriaPose, extra: Partial<SatriaSt11> = {}): SatriaSt11 =>
  // folder hangs VERTICALLY at his side by default (S1 verdict: flat,
  // the slab reads as a floating plank from behind — caught on the
  // L31 smoke frame). Hidden anyway in phone/stack/crouch poses.
  ({ x, z, yaw, pose, folderV: true, ...extra });
const DA = (x: number, z: number, yaw: number, pose: DartoPose, extra: Partial<DartoSt11> = {}): DartoSt11 =>
  ({ x, z, yaw, pose, ...extra });
const HA = (x: number, z: number, yaw: number, pose: HendrikPose, extra: Partial<HendrikSt11> = {}): HendrikSt11 =>
  ({ x, z, yaw, pose, ...extra });

// shared posts (STAGING.md geography)
const TERR_S = { x: 0.52, z: -8.8 };   // Satria on the terrace (S3)
const TERR_D = { x: -0.55, z: -8.85 }; // Darto on the terrace (S3)
const AULA_STOP = { x: 0, z: 25.3 };   // Hendrik's long stop at the aula door

export const stageAt11 = (f: number): EpStage11 => {
  const i = lineAt11(f), { sub, u } = subAt11(f);
  const st: EpStage11 = { rig: "MALAM", chairs: "neat", aulaDoor: 0 };
  switch (i) {
    case 0: // L01: the steps walk the corridor — wide, then low on the boots
      if (sub === 0) { const w = walkTo(0, -6, 0, 2, u, FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      else { const w = walkTo(0, 0, 0, 6, u, FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      break;
    case 1: // L02: always stops at the aula door — walks up, then the long stop
      if (sub === 0) { const w = walkTo(0, 20, 0, 25.2, u, FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      else st.hendrik = HA(AULA_STOP.x, AULA_STOP.z, 0, "stand", { y: FY });
      break;
    case 2: // L03: Satria laughs the legend off (terrace, Darto beside him)
      st.satria = SA(TERR_S.x, TERR_S.z, -3.02, "laugh", { y: FY, folderV: true });
      st.darto = DA(TERR_D.x, TERR_D.z, 2.92, "stand", { y: FY, headYaw: sub === 0 ? 0.18 : 0.35 });
      break;
    case 3: // L04: "Itu Meneer Buntung" — S3 EXACT, then a tighter two-shot
      st.satria = SA(TERR_S.x, TERR_S.z, -3.02, "stand", { y: FY, headYaw: -0.28, folderV: true });
      st.darto = DA(TERR_D.x, TERR_D.z, 2.92, "talk", { y: FY, headYaw: 0.18 });
      break;
    case 4: // L05: Darto tells the rounds; Satria turns to look down the corridor
      if (sub === 0) {
        st.satria = SA(TERR_S.x, TERR_S.z, -3.02, "stand", { y: FY, headYaw: -0.5, folderV: true });
        st.darto = DA(TERR_D.x, TERR_D.z, 2.92, "talk", { y: FY, headYaw: 0.18 });
      } else {
        // v3 audit fix: he turns toward the camera side, head glancing
        // back at the entrance — the old staging faced him north for a
        // corridor camera that could only see the closed doors' backs.
        st.satria = SA(0.45, -8.8, -3.05, "stand", { y: FY, headYaw: 0.5, folderV: true });
        st.darto = DA(TERR_D.x, TERR_D.z, 2.92, "stand", { y: FY, headYaw: 0.1 });
      }
      break;
    case 5: // L06: the route — gate, steps, corridor (montage, 3 shots)
      if (sub === 0) { const w = walkTo(0, -36, 0, -30, u); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { phase: w.phase }); }
      else if (sub === 1) { const w = stairWalk(0, -14.1, 0, -9.6, u); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      else { const w = walkTo(0, -6, 0, 0, u, FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      break;
    case 6: // L07: a short stop at EVERY west class door — VII, VIII, IX
      if (sub === 0) {
        if (u < 0.6) { const w = walkTo(0, -6, 0, -3.6, Math.min(1, u / 0.6), FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
        else st.hendrik = HA(0, -3.2, -Math.PI / 2, "stand", { y: FY });
      } else if (sub === 1) {
        if (u < 0.6) { const w = walkTo(0, 0, 0, 2.4, Math.min(1, u / 0.6), FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
        else st.hendrik = HA(0, 2.6, -Math.PI / 2, "stand", { y: FY });
      } else {
        if (u < 0.6) { const w = walkTo(0, 6, 0, 8.9, Math.min(1, u / 0.6), FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
        else st.hendrik = HA(0, 9.1, -Math.PI / 2, "stand", { y: FY });
      }
      break;
    case 7: // L08: Satria sets out to prove it — senter up, corridor north
      if (sub === 0) {
        const w = walkTo(0, -6, 0, -1, u, FY);
        st.satria = SA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase, senter: true });
        st.coneTo = [w.x - 0.3, 1.0, w.z + 4]; st.conePoolY = FY;
      } else {
        const w = walkTo(0, -1, 0, 4, u, FY);
        st.satria = SA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase, senter: true });
        st.coneTo = [w.x - 0.3, 1.0, w.z + 4]; st.conePoolY = FY;
      }
      break;
    case 8: // L09: he stacks the chairs across the corridor, then walks off
      st.chairs = "block";
      if (sub === 0) st.satria = SA(-0.75, 11.0, 0.15, "stack", { y: FY });
      else if (sub === 1) { const w = walkTo(-0.5, 11, -0.5, 7, u, FY); st.satria = SA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase, senter: true }); st.coneTo = [w.x, 1.0, w.z - 4]; st.conePoolY = FY; }
      else { const w = walkTo(-0.4, 7, -0.4, 3.5, u, FY); st.satria = SA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      break;
    case 9: // L10: at eleven the steps come anyway — past the stack, untouched
      // the pass-through itself happens IN THE CUT (no visible clipping):
      // sub0 he approaches the stack, sub1 he is already past it.
      st.chairs = "block";
      if (sub === 0) { const w = walkTo(0, 8, 0, 11, u, FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      else { const w = walkTo(0, 13.5, 0, 17, u, FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      break;
    case 10: // L11 PAGI: the chairs are neat against the wall — Satria stares
      st.rig = "PAGI"; st.chairs = "neat";
      if (sub === 0) st.satria = SA(0.3, 10.5, Math.PI / 2, "stand", { y: FY, headYaw: 0.1 });
      else st.satria = SA(1.0, 11.8, 1.2, "stand", { y: FY, headYaw: 0.15 });
      break;
    case 11: // L12: phone recording — then only the lantern floats down the corridor
      if (sub === 0) st.satria = SA(0.8, 12.0, 0, "phone", { y: FY });
      else { const w = walkTo(0, 20, 0, 23, u, FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      break;
    case 12: // L13: Satria follows from the yard — Hendrik ahead at the steps
      if (sub === 0) {
        const w = walkTo(0, -30, 0, -24, u);
        st.satria = SA(w.x, w.z, w.yaw, "walk", { phase: w.phase, senter: true });
        st.coneTo = [w.x, 1.2, w.z + 6]; st.conePoolY = 0;
        const h = stairWalk(0, -14.1, 0, -12.0, u);
        st.hendrik = HA(h.x, h.z, h.yaw, "walk", { y: h.y, phase: h.phase });
      } else {
        st.satria = SA(0.9, -15.5, 0.3, "senter", { senter: true });
        st.coneTo = [0, 1.6, -11]; st.conePoolY = FY;
        const h = stairWalk(0, -12.5, 0, -10.5, u);
        st.hendrik = HA(h.x, h.z, h.yaw, "walk", { y: h.y, phase: h.phase });
      }
      break;
    case 13: // L14: up the steps, down the corridor, stop at a class door
      if (sub === 0) { const w = stairWalk(0, -14.1, 0, -9.6, u); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      else if (sub === 1) { const w = walkTo(0, -4, 0, 2, u, FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      else {
        if (u < 0.6) { const w = walkTo(0, 0, 0, 2.4, Math.min(1, u / 0.6), FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
        else st.hendrik = HA(0, 2.6, -Math.PI / 2, "stand", { y: FY });
      }
      break;
    case 14: // L15: at the aula door the steps stop for a LONG time
      if (sub === 0) { const w = walkTo(0, 21, 0, 25.2, u, FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      else st.hendrik = HA(AULA_STOP.x, AULA_STOP.z, 0, "stand", { y: FY });
      break;
    case 15: // L16: something round rolls inside the locked aula — Satria listens
      if (sub === 0) {
        st.satria = SA(0.9, 24.6, 0.35, "senter", { y: FY, senter: true, headYaw: -0.2 });
        st.coneTo = [0, 1.0, 26.1]; st.conePoolY = FY;
      }
      // sub1: the closed door, its dark bottom gap — the rolling is SOUND only
      // (no ball prop exists in the set; nothing is faked on screen).
      break;
    case 16: // L17: he crouches and peers under the door
      st.satria = SA(0.3, 24.9, 0, "crouch", { y: FY, senter: true });
      st.coneTo = [0, 0.12, 26.1]; st.conePoolY = FY;
      break;
    case 17: // L18 PAGI: the old classroom — the board in old spelling, then Satria
      st.rig = "PAGI";
      if (sub === 1) st.satria = SA(-6.2, 9.5, -Math.PI / 2, "stand", { y: FY, headYaw: 0.1 });
      break;
    case 18: // L19 PAGI: "kuncinya dipegang Pak Darto" — the ring, raised
      st.rig = "PAGI";
      st.satria = SA(TERR_S.x, TERR_S.z, -3.02, "stand", { y: FY, headYaw: -0.3, folderV: true });
      st.darto = DA(TERR_D.x, TERR_D.z, 2.92, "keys", { y: FY, headYaw: 0.18 });
      break;
    case 19: // L20: S1 WIDE yard — Satria waits alone mid-yard, breath held
      st.satria = SA(0, -20.0, Math.PI, "stand", { tremble: 0.35, senter: true, folderV: true });
      if (sub === 1) st.satria = SA(0, -20.0, Math.PI, "stand", { tremble: 0.35, senter: true, folderV: true, headYaw: -0.15 });
      break;
    case 20: // L21: eleven o'clock — the steps approach from the gate
      if (sub === 0) { const w = walkTo(0, -36, 0, -31, u); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { phase: w.phase }); }
      else {
        const w = walkTo(0, -28, 0, -23, u);
        st.hendrik = HA(w.x, w.z, w.yaw, "walk", { phase: w.phase });
        st.satria = SA(0, -20.0, Math.PI, "stand", { tremble: 0.4, senter: true, folderV: true });
      }
      break;
    case 21: // L22: past the yard, up the steps, away down the corridor
      if (sub === 0) {
        const w = stairWalk(0, -14.1, 0, -9.6, u);
        st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase });
        st.satria = SA(0, -20.0, 0.2, "stand", { tremble: 0.3, senter: true, folderV: true });
      } else if (sub === 1) { const w = walkTo(0, 0, 0, 8, u, FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      else { const w = walkTo(0, 14, 0, 20, u, FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      break;
    case 22: // L23: the corridor goes quiet — he exhales, turns to go in, HOLDS
      if (sub === 0) {
        // turning back toward the building: yaw eases from south (PI) to north (0)
        st.satria = SA(0, -16.2, lerp(Math.PI, 0.15, smooth(u)), "stand", { tremble: 0.35, senter: true });
      } else {
        // the designed hening: frozen mid-turn, sway gate 0 (see swayAt11)
        st.satria = SA(0, -16.2, 0.15, "stand", { senter: true });
      }
      break;
    case 23: // L24 JUMPSCARE — S2 EXACT: the moment the flashlight clicks on,
      // Hendrik is ALREADY there, 1.05 m in front of Satria, lantern raised.
      // First frame == JUMPSCARE11. Sting + camera jolt land on LB[23] at mix.
      st.satria = SA(0, -16.2, 0, "frozen", { senter: true, tremble: 0.7, handR: [0.33, 0.12, 0.30] });
      st.hendrik = HA(0.23, -15.02, Math.PI, "raise");
      st.coneTo = [0.23, 1.28, -15.29]; st.conePoolY = 0;
      break;
    case 24: // L25: Satria falls seated, frozen — Hendrik only walks past him
      if (sub === 0) {
        st.satria = SA(0, -16.2, 0, "jatuh", { tremble: 0.5, senter: true });
        const w = walkTo(0, -14.5, 0, -12.5, u);
        st.hendrik = HA(w.x, w.z, w.yaw, "walk", { phase: w.phase });
      } else {
        st.satria = SA(0, -16.2, 0, "jatuh", { tremble: 0.5, senter: true });
        const w = stairWalk(0, -14.1, 0, -9.6, u);
        st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase });
      }
      break;
    case 25: // L26: at the aula door he stops — inside, the round thing rolls
      if (sub === 0) { const w = walkTo(0, 21, 0, 25.2, u, FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      else st.hendrik = HA(AULA_STOP.x, AULA_STOP.z, 0, "stand", { y: FY });
      break;
    case 26: // L27 PAGI: Darto tells how Meneer Hendrik really died
      st.rig = "PAGI";
      st.satria = SA(TERR_S.x, TERR_S.z, -3.02, "stand", { y: FY, headYaw: -0.28, folderV: true });
      st.darto = DA(TERR_D.x, TERR_D.z, 2.92, "talk", { y: FY, headYaw: 0.18 });
      break;
    case 27: // L28 PAGI: the aula — the place it happened (no actors; the room tells it)
      st.rig = "PAGI";
      break;
    case 28: // L29 PAGI: buried in the yard — the head waits under the stage
      st.rig = "PAGI";
      if (sub === 0) {
        st.darto = DA(-0.8, -24, 2.6, "talk", { headYaw: 0.15 });
        st.satria = SA(0.6, -24.5, -2.8, "stand", { headYaw: 0.2 });
      }
      // sub1: low on the stage front — dark beneath it. No actors.
      break;
    case 29: // L30: every night he repeats his round — and stops at her door
      if (sub === 0) { const w = walkTo(0, -4, 0, 3, u, FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      else st.hendrik = HA(AULA_STOP.x, AULA_STOP.z, 0, "stand", { y: FY });
      break;
    case 30: // L31: before eleven, Satria throws the aula doors WIDE open
      if (sub === 0) {
        st.aulaDoor = smooth(u) * 80;
        st.satria = SA(0.85, 24.9, -0.4, "open", { y: FY });
      } else {
        st.aulaDoor = 80;
        const w = walkTo(0.6, 24.5, 0.2, 26.8, u, FY);
        st.satria = SA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase });
      }
      break;
    case 31: // L32: the steps enter the aula now — and the rolling is gone
      st.aulaDoor = 80;
      if (sub === 0) { const w = walkTo(0, 22, 0, 26, u, FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      else { const w = walkTo(0, 26.5, 0, 30, u, FY); st.hendrik = HA(w.x, w.z, w.yaw, "walk", { y: w.y, phase: w.phase }); }
      break;
    case 32: // L33 PAGI: every morning the aula board carries today's date
      st.rig = "PAGI"; st.aulaDoor = 55;
      if (sub === 1) st.satria = SA(4.6, 30.5, Math.PI / 2, "stand", { y: FY, headYaw: 0.1 });
      break;
  }
  return st;
};

// ---------------- cameras (LOCKED holds, hard cuts) ----------------
// Every key is a fixed post: position and look never move inside a shot.
// Corridor floor is FY (0.86) — no camera below y ~1.0 inside the building.
// One sanctioned exception: the L24 jolt (camAt11) — see below.
export type Cam11 = { pos: V3; look: V3; fov: number; roll: number };
type Key11 = { f: number; s: (f: number) => Cam11 };
const full11 = (c: Partial<Cam11> & { pos: V3; look: V3 }): Cam11 => ({ fov: 44, roll: 0, ...c });
const runKeys11 = (keys: Key11[], f: number): Cam11 => {
  let cur = full11(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) { if (f < keys[i].f) break; cur = full11(keys[i].s(f)); }
  return cur;
};
const START11 = new Map<string, number>();
for (let f = 0; f < TOTAL; f++) { const { line, sub } = subAt11(f); const k = line + ":" + sub; if (!START11.has(k)) START11.set(k, f); }
const S11 = (line: number, sub: number, s: Key11["s"]): Key11 => ({ f: START11.get(line + ":" + sub) ?? LB[line], s });
const hold11 = (pos: V3, look: V3, fov = 44): Key11["s"] => () => ({ pos, look, fov, roll: 0 });

const KEYS11: Key11[] = [
  S11(0, 0, hold11([1.2, 1.6, -7.5], [0, 1.1, 4], 46)),                    // L01a corridor: Hendrik walks north, lantern ahead
  S11(0, 1, hold11([-1.2, 1.05, -1.5], [0, 1.0, 4], 44)),                 // L01b low: boots + lantern pool on the floor
  S11(1, 0, hold11([1.3, 1.7, 14], [0, 1.2, 25], 46)),                    // L02a wide north end: he walks to the aula door
  S11(1, 1, hold11([1.0, 1.5, 20.5], [0, 1.2, 25.8], 44)),                // L02b the stop at the aula door
  S11(2, 0, hold11([0.1, 2.42, -13.4], [-0.02, 2.12, -8.8], 44)),         // L03a S3 terrace: Satria laughs it off
  S11(2, 1, hold11([-1.6, 1.9, -12.6], [0.2, 1.5, -8.8], 44)),            // L03b Darto turns to him
  S11(3, 0, hold11([0.1, 2.42, -13.4], [-0.02, 2.12, -8.8], 44)),         // L04a S3 EXACT: "Itu Meneer Buntung"
  S11(3, 1, hold11([0.6, 1.9, -11.6], [-0.1, 1.6, -8.8], 42)),            // L04b tighter two-shot
  S11(4, 0, hold11([0.1, 2.42, -13.4], [-0.02, 2.12, -8.8], 44)),         // L05a S3 terrace: Darto tells the rounds
  S11(4, 1, hold11([0.9, 1.5, -13.8], [0.0, 1.35, -8.8], 42)),            // L05b terrace two-shot up the stair axis — v3 audit fix: old [0.3,1.7,-4.5] sat INSIDE the corridor behind the closed entrance doors and rendered 65 frames of blank door-backs; a west-side retry put the stair rail across both men's legs, so the camera sits between the rails looking up at the terrace, Satria turning toward the entrance
  S11(5, 0, hold11([2.5, 1.8, -26], [0, 1.2, -35], 48)),                  // L06a gate: he enters the yard
  S11(5, 1, hold11([3.2, 1.6, -17], [0, 0.75, -12], 46)),                 // L06b the steps, tread by tread
  S11(5, 2, hold11([1.3, 1.6, -7.0], [0, 1.1, 2], 46)),                   // L06c corridor north
  S11(6, 0, hold11([1.4, 1.6, -6.5], [-0.5, 1.2, -3], 44)),               // L07a stop at KELAS VII
  S11(6, 1, hold11([-1.4, 1.6, -0.5], [0, 1.2, 3], 44)),                  // L07b stop at KELAS VIII
  S11(6, 2, hold11([1.4, 1.6, 5.5], [-0.3, 1.2, 9.5], 44)),               // L07c stop at KELAS IX
  S11(7, 0, hold11([1.3, 1.7, -7.5], [0, 1.2, 0], 46)),                   // L08a Satria sets out, senter up
  S11(7, 1, hold11([-1.2, 1.6, 8], [0, 1.2, 0], 46)),                     // L08b from the north: he walks on
  S11(8, 0, hold11([1.9, 1.7, 7.4], [-0.65, 1.15, 11.8], 44)),             // L09a stacking the chairs — v3 audit fix: old angle clipped his head at the frame corner early and hid him behind pile A later; recentred on Satria with the pile behind his hands
  S11(8, 1, hold11([-1.3, 1.6, 14.5], [0, 1.2, 9], 44)),                  // L09b walking off south, senter up
  S11(8, 2, hold11([1.2, 1.9, 20], [-0.3, 1.0, 11], 46)),                 // L09c wide: the stack bars the corridor
  S11(9, 0, hold11([1.4, 1.6, 6.5], [0, 1.0, 12.5], 44)),                 // L10a approaching the stack
  S11(9, 1, hold11([-1.2, 1.6, 19], [0, 1.1, 12], 44)),                   // L10b already past it — the stack untouched
  S11(10, 0, hold11([-1.4, 1.7, 6], [0.8, 1.1, 11.5], 46)),               // L11a PAGI wide: the neat stack
  S11(10, 1, hold11([-0.6, 1.5, 9.0], [1.2, 1.0, 12.4], 44)),             // L11b Satria stares at the tidy chairs
  S11(11, 0, hold11([1.9, 1.65, 16.2], [0.75, 1.25, 12.1], 44)),          // L12a phone up, recording north — v3 audit fix: old back view hid the phone entirely; front 3/4 from the north-east so the raised phone + lit screen read
  S11(11, 1, hold11([0.9, 1.6, 9.0], [0, 1.2, 23], 46)),                  // L12b only the lantern floats down the corridor
  S11(12, 0, hold11([2.8, 2.0, -35], [0, 1.1, -14], 50)),                 // L13a wide yard: Satria follows, Hendrik at the steps — v3 audit fix: old [6,2.2,-32] left Satria 16-26° off-axis (out of frame for the whole sub-shot); pulled to the gate axis so follower AND followed stay in frame
  S11(12, 1, hold11([3.0, 1.5, -19], [0, 1.2, -11], 46)),                 // L13b Satria at the steps' foot, looking up
  S11(13, 0, hold11([2.2, 1.9, -22.5], [0, 1.0, -12], 50)),               // L14a up the steps — v2 FIX: old [3.4,1.7,-18]/fov46 put Hendrik ~14° off-axis vs 13.4° half-FOV, ~60% out right at f1715; pulled back south + centred on the stair axis so he stays whole from the first tread, sign still in frame
  S11(13, 1, hold11([0.3, 1.9, -7.9], [0, 1.1, 0], 54)),                  // L14b corridor north — v2 FIX: old [1.3,1.6,-7.5] had him ~13° off-axis at the cut (f1757, half out right); centred on the corridor axis at its south end + widened so he enters whole (camera stays INSIDE — the entrance doors are closed, an exterior shot sees only the door)
  S11(13, 2, hold11([-1.5, 1.6, 6.5], [0, 1.2, 3], 44)),                  // L14c stop at KELAS VIII
  S11(14, 0, hold11([1.3, 1.7, 15], [0, 1.2, 25], 46)),                   // L15a wide north end: he walks to the door
  S11(14, 1, hold11([0.9, 1.5, 20.8], [0, 1.3, 26], 44)),                 // L15b the LONG stop at the aula door
  S11(15, 0, hold11([1.5, 1.6, 20.5], [0.3, 1.2, 25.5], 44)),             // L16a Satria listens at the aula door
  S11(15, 1, hold11([0.8, 1.05, 23.5], [0, 1.0, 26.2], 40)),              // L16b tight on the door's dark bottom gap
  S11(16, 0, hold11([1.6, 1.05, 21.5], [0.2, 0.5, 25.5], 44)),            // L17a Satria crouched at the door
  S11(16, 1, hold11([1.1, 1.0, 22.8], [0, 1.0, 26.1], 40)),               // L17b low: the gap, the floor trembling (sound beat)
  S11(17, 0, hold11([-2.9, 2.25, 11.2], [-8.45, 2.05, 9.2], 46)),         // L18a QC4 kelas: the old-spelling board
  S11(17, 1, hold11([-3.4, 1.9, 12.6], [-7.0, 1.6, 9.0], 44)),            // L18b Satria before the board
  S11(18, 0, hold11([0.1, 2.42, -13.4], [-0.02, 2.12, -8.8], 44)),        // L19a S3 terrace PAGI: Darto raises the keys
  S11(18, 1, hold11([0.9, 1.8, -11.8], [-0.4, 1.5, -8.8], 42)),           // L19b close on the key ring
  S11(19, 0, hold11([2.5, 1.65, -29.0], [-0.25, -1.9, -10.0], 50)),       // L20a S1 EXACT: wide yard, Satria waits
  S11(19, 1, hold11([2.2, 1.7, -24.5], [0, 1.3, -20], 46)),               // L20b closer: breath held
  S11(20, 0, hold11([3.5, 2.0, -27], [0, 1.2, -34], 48)),                 // L21a the gate: the steps approach
  S11(20, 1, hold11([2.8, 1.7, -18.5], [0, 1.2, -25], 46)),               // L21b Satria's back, Hendrik closing in
  S11(21, 0, hold11([4.5, 2.0, -22], [0, 1.2, -12], 48)),                 // L22a wide: yard + steps, Satria watching
  S11(21, 1, hold11([1.2, 1.6, -6.5], [0, 1.1, 6], 46)),                  // L22b corridor: the lantern recedes
  S11(21, 2, hold11([-1.2, 1.7, 8], [0, 1.2, 20], 46)),                   // L22c far north end: the steps fade
  S11(22, 0, hold11([2.0, 1.7, -19.5], [0, 1.05, -15], 46)),              // L23a Satria exhales, turns to go in
  S11(22, 1, hold11([1.6, 1.65, -19.0], [0, 1.05, -15.5], 46)),            // L23b HOLD: frozen mid-turn, the hening
  S11(23, 0, hold11([1.05, 1.62, -17.9], [0.02, 1.18, -15.1], 46)),       // L24 S2 EXACT: the jumpscare frame
  S11(24, 0, hold11([5.0, 2.1, -26], [0, 0.8, -14], 52)),                // L25a Satria seated, Hendrik walks past — v2 FIX: old [2.6,1.4,-18.5]/fov46 had Satria 2.3 m from the lens, only his legs in the corner; pulled far back SE + widened so seated Satria (0,-16.2) AND Hendrik (0,-14.5..-12.5) are whole together
  S11(24, 1, hold11([2.5, 2.0, -25], [0, 0.9, -13], 50)),                 // L25b Hendrik climbs the steps; Satria small behind — v2 FIX: old [4.0,1.8,-20]/fov48 cut Satria out entirely; pulled back + centred so seated Satria stays in frame with Hendrik on the stairs
  S11(25, 0, hold11([1.3, 1.7, 15], [0, 1.2, 25], 46)),                   // L26a wide north end: he walks to the door
  S11(25, 1, hold11([0.8, 1.5, 21], [0, 1.2, 26], 44)),                   // L26b the stop — the round thing rolls inside
  S11(26, 0, hold11([0.1, 2.42, -13.4], [-0.02, 2.12, -8.8], 44)),        // L27a S3 terrace PAGI: Darto tells it
  S11(26, 1, hold11([0.7, 1.9, -11.8], [-0.3, 1.6, -8.8], 42)),           // L27b closer on Darto
  S11(27, 0, hold11([4.7, 2.5, 27.6], [-1.6, 1.7, 37.6], 48)),            // L28a QC5 aula: stage + curtain
  S11(27, 1, hold11([2.5, 2.0, 30.5], [0, 1.8, 37.0], 46)),               // L28b the stage front
  S11(28, 0, hold11([3.5, 2.0, -28.5], [0, 1.2, -23], 48)),               // L29a PAGI yard: the burial ground
  S11(28, 1, hold11([-3.5, 1.5, 30.0], [0.5, 0.9, 37.5], 46)),            // L29b low on the stage front — dark beneath it
  S11(29, 0, hold11([1.3, 1.6, -7.5], [0, 1.1, 2], 46)),                  // L30a corridor: the round repeats
  S11(29, 1, hold11([0.9, 1.5, 20.8], [0, 1.3, 26], 44)),                 // L30b the stop at the door where his head waits
  S11(30, 0, hold11([1.5, 1.6, 20.5], [0.3, 1.3, 26], 44)),               // L31a Satria pulls the aula doors wide
  S11(30, 1, hold11([-1.4, 1.7, 18], [0, 1.3, 27], 46)),                  // L31b wide: both leaves open, he steps in
  S11(31, 0, hold11([1.3, 1.7, 16], [0, 1.2, 26], 46)),                   // L32a corridor: the steps enter the aula
  S11(31, 1, hold11([0, 2.2, 34], [0, 1.3, 26.5], 46)),                   // L32b from the stage: he walks in through the open doors
  S11(32, 0, hold11([-3.5, 2.0, 27.5], [6.0, 1.8, 30.5], 46)),            // L33a PAGI aula: the board on the east wall
  S11(32, 1, hold11([0.5, 1.9, 27.8], [5.5, 1.6, 30.5], 44)),             // L33b Satria before the aula board
];

/** THE sanctioned camera exception (user's clarified zoom rule, 1 Dec):
 *  a jolt is allowed ONLY at the jumpscare, with a stated purpose.
 *  Frame LB[23] itself stays pixel-identical to the approved S2 still
 *  (the lock: first frame == JUMPSCARE11); the flinch runs over the
 *  next 9 frames (LB[23]+1..+9), decaying — the camera operator's
 *  startled reaction to the figure already standing there. The sting
 *  (mix stage) lands exactly on LB[23]. */
export const camAt11 = (f: number): Cam11 => {
  const c = runKeys11(KEYS11, f);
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

/** lens: readable surroundings (Ep.10 rework band); the jumpscare holds
 *  focus on Hendrik, the door-gap inserts go shallow on the gap. */
export const dofAt11 = (f: number): { cInf: number; focus: V3 } => {
  const { line, sub } = subAt11(f);
  const c = camAt11(f);
  if (line === 23) return { cInf: 4, focus: [0.23, 1.2, -15.02] };
  if (line === 16 && sub === 1) return { cInf: 5.5, focus: [0, 1.0, 26.1] };
  if (line === 15 && sub === 1) return { cInf: 5.5, focus: [0, 1.0, 26.2] };
  if (line === 31 && sub === 1) return { cInf: 4.5, focus: [0, 1.3, 28] };
  return { cInf: 4.5, focus: c.look };
};
