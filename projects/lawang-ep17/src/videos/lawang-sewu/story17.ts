// Ep.17 "Pintu yang Tak Pernah Sama Hitungannya" (Lawang Sewu,
// Semarang) — staging source of truth + episode planner, on the
// Ep.16 story16 pattern (LB/LE timing, 2 locked sub-shots per line,
// hard cuts; the ONLY camera exception is the B28 jolt).
//
// v2 (reference rebuild): all corridor staging now runs on the
// CURVED corridor's arc system from lworld17 (arcPt / arcYaw*),
// the last-door cluster on the east end-group transform (endPt /
// END_YAW), the hall/facade on the shifted z layout (+2.4), so the
// staging matches the real Lawang Sewu geometry.
//
// LOCKED RULES honoured:
//  - TIME VARIES: SIANG B1–8 → SORE B9–14 → MALAM B15–29 → PAGI
//    B30–33 (LawangWorld rigs).
//  - PLACES MOVE with the narration: facade/plaza → ticket hall →
//    kos window → east corridor → west corridor + stair hall →
//    the last door / basement threshold → facade → kos door.
//  - The counting device is PHYSICAL: chalk numbers live ON the
//    door leaves (lworld17), the inserted door (14) exists only
//    when the story inserts it, and the twist is shown, not told:
//    in round 2 and again in the morning the numbers sit ONE DOOR
//    WEST of where Bima put them, with a bare extra door in the row.
//  - HENING B27 (index 26): ONE locked shot, sway gate 0, the last
//    door standing half-open; JUMPSCARE B28 (index 27): ONE locked
//    over-shoulder close-up — the door SLAMS fully open on the
//    line's first frame with the Noni already standing in the
//    doorway + sting (mix) + camera jolt (frames LB[27]+1..+9).
//  - Every line is ACTED per the approved script's visual notes.
import { LB, LE, TOTAL } from "./timing17";
import type { GlbState } from "./glbactor17";
import {
  type LawangRig, arcPt, arcYawDoor, arcYawWin, arcYawTan,
  endPt, END_YAW, DOOR_S,
} from "./lworld17";

export type V3 = [number, number, number];
export const FPS17 = 30;
export { TOTAL };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const lineAt17 = (f: number) => { let s = 0; for (let i = 0; i < 33; i++) if (f >= LB[i]) s = i; return s; };
export const lineU17 = (f: number) => { const i = lineAt17(f); return clamp01((f - LB[i]) / Math.max(1, LE[i] - LB[i])); };

/** light rig per line (script time map); B25's flashback sub-shot
 *  cuts back to SIANG inside the MALAM line. */
export const rigAt17 = (f: number): LawangRig => {
  const i = lineAt17(f);
  if (i === 24 && subAt17(f).sub === 1) return "SIANG"; // B25 flashback
  if (i <= 7) return "SIANG";
  if (i <= 13) return "SORE";
  if (i <= 28) return "MALAM";
  return "PAGI";
};

const FRACS17: Record<number, number[]> = {};
for (let i = 0; i < 33; i++) FRACS17[i] = [0.5];
FRACS17[26] = []; // B27 HENING: one locked shot
FRACS17[27] = []; // B28 JUMPSCARE: one locked shot, never cut
export const subAt17 = (f: number): { line: number; sub: number; u: number } => {
  const i = lineAt17(f), u = lineU17(f);
  const fr = FRACS17[i] ?? [0.5];
  let sub = 0; for (const c of fr) if (u >= c) sub++;
  const bounds = [0, ...fr, 1];
  return { line: i, sub, u: (u - bounds[sub]) / (bounds[sub + 1] - bounds[sub]) };
};

/** ambient-motion gate: 0 across the whole B27 hening line and the
 *  hold gap before B28 (breath/bob/drift freeze with the corridor). */
export const swayAt17 = (f: number) => {
  if (lineAt17(f) === 26) return 0.0;
  if (f > LE[26] && f < LB[27]) return 0.0;
  return 1;
};
const AMBT17: number[] = (() => { const out = [0]; for (let f = 1; f <= TOTAL + 1; f++) out.push(out[f - 1] + swayAt17(f - 1) / FPS17); return out; })();
export const ambT17 = (f: number) => AMBT17[Math.max(0, Math.min(TOTAL, Math.floor(f)))];

// ---------------- the counting state ----------------
export const DOOR_X = DOOR_S; // compat alias (arc s of corridor doors)
/** chalk texture number per door (0 = bare). Round 1 (B11–14):
 *  Bima marks east→west, doors 13..0 carry 1..14. Round 2 (B16+):
 *  the SHIFTED state — door 13 bare, the "1" sits on door 12, every
 *  number one door west, the inserted door bare between 13 and 12.
 *  Round 3 (B21–29): fresh marks west→east, doors 0..13 carry
 *  1..14; the last door (15) never carries a number. Morning
 *  (B30–31): the shifted state again. B33: a "1" on the kos door. */
export const chalkAt17 = (f: number): number[] => {
  const out = new Array(19).fill(0);
  const i = lineAt17(f), u = lineU17(f);
  const full1 = () => { for (let d = 0; d < 14; d++) out[d] = 14 - d; };
  const shifted = () => { for (let d = 0; d <= 12; d++) out[d] = 13 - d; };
  const full3 = () => { for (let d = 0; d < 14; d++) out[d] = d + 1; };
  if (i < 10) return out;
  if (i === 10) { if (u > 0.5) out[13] = 1; return out; }
  if (i === 11) { const k = 1 + Math.floor(u * 6); for (let n = 1; n <= Math.min(6, k); n++) out[14 - n] = n; return out; }
  if (i === 12 || i === 13 || i === 14) { full1(); return out; }
  if (i >= 15 && i <= 19) { shifted(); return out; }
  if (i === 20) { out[0] = 1; if (u > 0.5) out[1] = 2; return out; }
  if (i === 21) { const k = 2 + Math.floor(u * 12); for (let n = 1; n <= Math.min(14, k); n++) out[n - 1] = n; return out; }
  if (i >= 22 && i <= 28) { full3(); return out; }
  if (i === 29 || i === 30) { shifted(); return out; }
  if (i === 31) { shifted(); return out; }
  if (i === 32) { shifted(); out[18] = 1; return out; }
  return out;
};
/** the inserted door exists in round 2 and in the morning reveal;
 *  in round 3 its place is taken by the last door instead. */
export const insertedAt17 = (f: number): boolean => {
  const i = lineAt17(f);
  return (i >= 15 && i <= 19) || i === 29 || i === 30;
};

// ---------------- door choreography ----------------
/** opening angle (rad) per door index. Entrance leaves work the
 *  tourist beats; door 13 stands ajar after B13 and shivers with
 *  its neighbours in B14; the LAST door (15) opens slowly in B24,
 *  holds half-open through the hening, SLAMS flat on B28's first
 *  frame and closes itself slowly across B29. */
export const doorAngleAt17 = (f: number): number[] => {
  const out = new Array(19).fill(0);
  const i = lineAt17(f), { sub, u } = subAt17(f), lu = lineU17(f);
  // main entrance (16 west / 17 east leaves)
  if (i === 0) { out[16] = 0.5; out[17] = 0.5; }
  if (i === 1) { out[16] = 1.6; out[17] = 1.6; }
  if (i === 9) { out[16] = out[17] = sub === 0 ? 1.6 : 1.6 * (1 - smooth(u)); }
  if (i === 31) { out[16] = 1.2; out[17] = 1.2; }
  // the far door ajar (B13) + the shiver (B14)
  if (i === 12 && lu > 0.55) out[13] = 0.30 * smooth((lu - 0.55) / 0.45);
  if (i === 13) {
    out[13] = 0.30;
    if (sub === 1) for (const d of [3, 6, 9, 11]) out[d] = 0.022 * Math.sin(f * 0.9 + d);
  }
  // the LAST door (15)
  if (i === 23) out[15] = 0.95 * smooth(clamp01((lu - 0.15) / 0.7));
  if (i === 24 || i === 25 || i === 26) out[15] = 0.95;
  if (i === 27) out[15] = 2.62; // SLAMMED flat on the jumpscare frame
  if (i === 28) out[15] = sub === 0 ? 2.62 : 2.62 * (1 - smooth(u));
  return out;
};

// ---------------- spatial helpers (arc / end-group) ----------------
/** point on the corridor arc as [x, z] */
const P = (s: number, rOff: number): [number, number] => arcPt(s, rOff);
/** point as a camera/focus V3 */
const A3 = (s: number, rOff: number, y: number): V3 => {
  const [x, z] = arcPt(s, rOff);
  return [x, y, z];
};
/** end-group point as [x, z] / V3 */
const E = (lx: number, lz: number): [number, number] => endPt(lx, lz);
const E3 = (lx: number, y: number, lz: number): V3 => {
  const [x, z] = endPt(lx, lz);
  return [x, y, z];
};
const yawD = (s: number, off = 0) => arcYawDoor(s) + off;   // facing the doors
const yawN = (s: number, off = 0) => arcYawWin(s) + off;    // facing the colonnade
const yawE = (s: number, off = 0) => arcYawTan(s) + off;    // facing east (+s)
const yawW = (s: number, off = 0) => arcYawTan(s) + Math.PI + off; // facing west
const endYaw = (yawLocal: number) => yawLocal + END_YAW;
/** walk along the arc at a fixed radial offset */
const arcWalk = (s0: number, rOff: number, s1: number, u: number, stride = 1.05) => {
  const s = lerp(s0, s1, u);
  const [x, z] = arcPt(s, rOff);
  return {
    x, z,
    yaw: arcYawTan(s) + (s1 < s0 ? Math.PI : 0),
    phase: (Math.abs(s1 - s0) * u / stride) % 1,
  };
};
const walkTo = (ax: number, az: number, bx: number, bz: number, u: number, y = 0, stride = 1.05) => {
  const x = lerp(ax, bx, u), z = lerp(az, bz, u);
  const dist = Math.hypot(bx - ax, bz - az);
  return { x, z, y, yaw: Math.atan2(bx - ax, bz - az), phase: (dist * u / stride) % 1 };
};
const polyWalk = (pts: [number, number][], lu: number, stride = 1.05) => {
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
export type EpStage17 = {
  bima?: GlbState; wiryo?: GlbState; rina?: GlbState; noni?: GlbState;
  turisa?: GlbState; turisb?: GlbState;
  fillI?: number;
};
const S = (x: number, z: number, yaw: number, pose: string, extra: Partial<GlbState> = {}): GlbState =>
  ({ x, z, yaw, pose, ...extra });
/** actor post on the arc */
const SA = (s: number, rOff: number, yaw: number, pose: string, extra: Partial<GlbState> = {}): GlbState => {
  const [x, z] = arcPt(s, rOff);
  return { x, z, yaw, pose, ...extra };
};
/** actor post in the east end-group's local frame */
const SE = (lx: number, lz: number, yawLocal: number, pose: string, extra: Partial<GlbState> = {}): GlbState => {
  const [x, z] = endPt(lx, lz);
  return { x, z, yaw: endYaw(yawLocal), pose, ...extra };
};

// shared posts
const BIMA_COUNTER = { x: -4.1, z: 10.45 };  // in front of the loket
const RINA_COUNTER = { x: -4.9, z: 12.15 };  // behind the loket
const LAST_LX = -0.79, LAST_LZ = 0.05;       // before the last door (end-local)

export const stageAt17 = (f: number): EpStage17 => {
  const i = lineAt17(f), { sub, u } = subAt17(f), lu = lineU17(f);
  const st: EpStage17 = {};
  switch (i) {
    case 0: // B1: the facade, doors without end (tourists cross the plaza)
      st.turisa = { ...walkTo(-9, 23.4, -1, 18.6, lu), pose: "walk" };
      st.turisb = { ...walkTo(7, 26.4, 1.5, 19.4, lu), pose: "walk" };
      break;
    case 1: // B2: tourists streaming in and out of the main entrance
      st.turisa = { ...polyWalk([[-0.4, 21.9], [-0.4, 17.6], [-0.6, 14.8], [-3, 11.9]], lu), pose: "walk" };
      st.turisb = { ...polyWalk([[0.5, 15.0], [0.5, 18.2], [4.5, 22.9]], lu), pose: "walk" };
      break;
    case 2: // B3: Bima leads the group down the curved corridor
      if (sub === 0) {
        st.bima = { ...arcWalk(13, -0.1, 3, u), pose: "walk", blink: 5 };
        st.turisa = { ...arcWalk(15.5, -0.95, 5.5, u), pose: "walk", blink: 3 };
        st.turisb = { ...arcWalk(17, 0.6, 7, u), pose: "walk", blink: 8 };
      } else {
        st.bima = SA(2.6, -0.15, yawW(2.6, 0.22), "talk", { blink: 5 });
        st.turisa = SA(5.6, -1.0, yawW(5.6, -0.33), "stand", { blink: 3 });
        st.turisb = SA(6.4, 0.7, yawW(6.4, -0.63), "stand", { blink: 8 });
      }
      break;
    case 3: // B4: he laughs the legend off, pointing at the old doors
      st.bima = SA(2.6, -0.7, yawD(2.6, 0.45), sub === 0 ? "laugh" : "point", { blink: 5 });
      st.turisa = SA(5.4, -1.1, yawW(5.4, -0.43), "stand", { blink: 3 });
      st.turisb = SA(6.2, 0.6, yawW(6.2, -0.73), "laugh", { blink: 8 });
      break;
    case 4: // B5: Wiryo delivers the RULE, quiet, in the corridor
      st.wiryo = SA(-3.6, -0.85, yawE(-3.6, -0.27), "talk", { headYaw: -0.08, blink: 7 });
      st.bima = SA(-1.7, -0.55, yawW(-1.7, -0.23), "stand", { headPitch: 0.05 + 0.07 * Math.sin(lu * 7.2), blink: 5 });
      break;
    case 5: // B6: the corridor empty — identical doors to the far end
      break;
    case 6: // B7: the kos window; the tower across the street
      st.bima = S(58.6, 22.3, -1.57, "stand", { blink: 5 });
      break;
    case 7: // B8: at the loket he folds the floor plan, scoffing
      st.bima = S(BIMA_COUNTER.x, BIMA_COUNTER.z, 0.1, "hold", { blink: 5 });
      st.rina = S(RINA_COUNTER.x, RINA_COUNTER.z, 3.14, "stand", { blink: 9 });
      break;
    case 8: // B9: Rina hands over chalk + the spare keys, teasing
      st.rina = S(RINA_COUNTER.x, RINA_COUNTER.z, 3.14, sub === 0 ? "give" : "laugh", { blink: 9 });
      st.bima = S(BIMA_COUNTER.x, BIMA_COUNTER.z, 0.05, sub === 0 ? "give" : "stand", { blink: 5 });
      break;
    case 9: // B10: the last tourists leave; the great doors close
      if (sub === 0) {
        st.turisa = { ...polyWalk([[2.5, 12.2], [0.3, 15.0], [0.3, 19.2], [3.5, 23.4]], u), pose: "walk", blink: 3 };
        st.turisb = { ...polyWalk([[3.4, 12.8], [0.8, 15.4], [0.9, 19.9], [5.5, 24.4]], u), pose: "walk", blink: 8 };
      }
      st.bima = S(1.8, 13.0, 2.9, "stand", { blink: 5 });
      break;
    case 10: // B11: the count begins — "1" on the first (east) door
      if (sub === 0) {
        st.bima = u < 0.42
          ? { ...arcWalk(15.5, -0.7, 19.2, u / 0.42), pose: "walk", blink: 5 }
          : SA(19.5, -1.32, yawD(19.5), "chalk", { blink: 5 });
      } else {
        st.bima = SA(16.5, -1.32, yawD(16.5), "chalk", { blink: 5 });
      }
      break;
    case 11: // B12: door by door, the marks march west, all in order
      st.bima = sub === 0
        ? { ...arcWalk(15.8, -1.05, 4, u), pose: "walk", blink: 5 }
        : { ...arcWalk(-2, -1.05, -13.5, u), pose: "walk", blink: 5 };
      break;
    case 12: // B13: at the far end, a shut door now stands ajar
      st.bima = SA(-16.5, -0.7, yawE(-16.5, -0.12), "stand", { headPitch: 0.04, blink: 5 });
      break;
    case 13: // B14: cold wind; every shut door creaks softly in turn
      st.bima = SA(-8, -0.4, yawD(-8, 0.9), "stand", { headYaw: 0.35 * Math.sin(lu * 5.2), blink: 5 });
      break;
    case 14: // B15: night; he starts over at the first door, torch up
      st.bima = SA(19.5, -1.35, yawD(19.5, 0.1), "torch", { blink: 5 });
      break;
    case 15: // B16: one MORE door than he marked — he counts again
      st.bima = SA(14.5, -1.05, yawD(14.5, 0.15), "stand", { headPitch: 0.16 + 0.05 * Math.sin(lu * 8.0), blink: 5 });
      break;
    case 16: // B17: RE-HOOK insert — the "1" sits on the neighbour door
      break; // pure door insert, no actors
    case 17: // B18: he checks his marks walking BACKWARD by the stair hall
      {
        const w = arcWalk(-14.5, -1.15, -4.5, lu);
        st.bima = { ...w, pose: "walk", blink: 5, yaw: arcYawDoor(lerp(-14.5, -4.5, lu)) };
      }
      break;
    case 18: // B19: at the corridor's end, a white dress stands still
      st.noni = SA(-19.3, 0.75, yawD(-19.3), "stand", {});
      st.bima = SA(11.5, -0.85, yawW(11.5, 0.07), "torch", { blink: 5 });
      break;
    case 19: // B20: one blink — gone; the end door shut again
      st.bima = SA(11.5, -0.85, yawW(11.5, 0.12), "frozen", { tremble: 0.7, blink: 5 });
      break;
    case 20: // B21: the third count, from the west wing eastward
      st.bima = sub === 0
        ? SA(-19.5, -1.32, yawD(-19.5), "chalk", { blink: 5 })
        : { ...arcWalk(-17, -1.05, -6, u), pose: "walk", blink: 5 };
      break;
    case 21: // B22: every door marked, every number right — till the last
      st.bima = sub === 0
        ? { ...arcWalk(2, -1.05, 12.5, u), pose: "walk", blink: 5 }
        : SA(18.4, -0.85, yawE(18.4, -0.22), "torch", { blink: 5 });
      break;
    case 22: // B23: the last door bears NO mark — and was not there yesterday
      st.bima = SE(LAST_LX, LAST_LZ, 1.57, "stand", { headPitch: -0.04, blink: 5 });
      break;
    case 23: // B24: it opens slowly — stairs down, flooded dark below
      st.bima = SE(lerp(LAST_LX, LAST_LX - 0.5, smooth(u)), LAST_LZ, 1.57, "torch", { blink: 5 });
      break;
    case 24: // B25: the rule returns — flashback sub cuts to Wiryo (SIANG)
      if (sub === 0) {
        st.bima = SE(LAST_LX, LAST_LZ, 1.57, "frozen", { blink: 5 });
      } else {
        st.wiryo = SA(-3.6, -0.85, yawE(-3.6, -0.27), "talk", { headYaw: -0.08, blink: 7 });
        st.bima = SA(-1.7, -0.55, yawW(-1.7, -0.23), "stand", { blink: 5 });
      }
      break;
    case 25: // B26: he steps in anyway, chalk raised for the last number
      st.bima = SE(-0.42, 0.08, 1.57, "chalk", { blink: 5 });
      break;
    case 26: // B27: HENING — the corridor freezes; only his torch lives
      st.bima = SE(LAST_LX, LAST_LZ, 1.57, "frozen", { blink: 5 });
      break;
    case 27: // B28: JUMPSCARE — the door SLAMS open; she is behind it
      st.noni = SE(1.26, 0, -1.57, "stand", {});
      st.bima = SE(-1.22, 0.38, 1.57, "frozen", { blink: 5 });
      st.fillI = 5.2;
      break;
    case 28: // B29: he falls back; broken chalk; the door closes itself
      if (sub === 0) {
        st.bima = SE(-0.99, 0.15, 1.57, "frozen", { tremble: 1, blink: 5 });
      } else {
        st.bima = SE(-1.54, 0.12, 1.57, "fall", { blink: 5 });
      }
      break;
    case 29: // B30: morning — the "1" has moved to the neighbour door
      st.bima = SA(17.2, -0.65, yawD(17.2, 0.25), "stand", { blink: 5 });
      st.wiryo = SA(19.6, -0.55, yawD(19.6, -0.35), "stand", { headPitch: 0.06, blink: 7 });
      break;
    case 30: // B31: the row in morning light — the sequence shifted by one
      break;
    case 31: // B32: conversion — he warns the new guide at the entrance
      st.bima = S(1.9, 18.5, 0.95, sub === 0 ? "talk" : "point", { blink: 5 });
      st.turisa = S(3.3, 19.5, -2.19, "stand", { blink: 3 });
      break;
    case 32: // B33: RESIDUE — a chalk "1" on his own kos door
      st.bima = S(54.3, 23.6, 1.35, "stand", { headPitch: 0.05, blink: 5 });
      break;
  }
  return st;
};

// ---------------- cameras ----------------
export type Cam17 = { pos: V3; look: V3; fov: number; roll: number };
type Key17 = { f: number; s: (f: number) => { pos: V3; look: V3; fov: number; roll: number } };
const full17 = (c: Partial<Cam17> & { pos: V3; look: V3 }): Cam17 => ({ fov: 44, roll: 0, ...c });
const runKeys17 = (keys: Key17[], f: number): Cam17 => {
  let cur = full17(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) { if (f < keys[i].f) break; cur = full17(keys[i].s(f)); }
  return cur;
};
const START17 = new Map<string, number>();
for (let f = 0; f < TOTAL; f++) { const { line, sub } = subAt17(f); const k = line + ":" + sub; if (!START17.has(k)) START17.set(k, f); }
const S17 = (line: number, sub: number, s: Key17["s"]): Key17 => ({ f: START17.get(line + ":" + sub) ?? LB[line], s });
const hold17 = (pos: V3, look: V3, fov = 44): Key17["s"] => () => ({ pos, look, fov, roll: 0 });

// ---- shared posts (v2 geometry) ----
const FACADE_WIDE = (): Key17["s"] => hold17([11, 3.4, 38.4], [-1, 5.8, 16.4], 52);
const FACADE_MID = (): Key17["s"] => hold17([6.5, 2.2, 29.4], [0, 3.4, 16.4], 46);
const PLAZA_DOORS = (): Key17["s"] => hold17([3.5, 1.8, 26.4], [0, 1.7, 16.6], 44);
const HALL_DOORS = (): Key17["s"] => hold17([0.2, 1.8, 11.0], [0, 1.6, 16.8], 46);
const HALL_WIDE = (): Key17["s"] => hold17([8.6, 2.6, 7.2], [-3, 1.2, 12.9], 54);
const COUNTER_2S = (): Key17["s"] => hold17([-4.5, 1.6, 8.5], [-4.5, 1.25, 11.8], 42);
const COUNTER_SIDE = (): Key17["s"] => hold17([-7.6, 1.7, 9.3], [-4.2, 1.25, 11.7], 42);
const CORR_E = (): Key17["s"] => hold17(A3(19.8, 0.9, 1.7), A3(0, -0.9, 1.3), 46);   // looking west
const CORR_W = (): Key17["s"] => hold17(A3(-19.8, 0.9, 1.7), A3(0, -0.9, 1.3), 46);  // looking east
const CORR_PAIR = (): Key17["s"] => hold17(A3(-2.65, 1.7, 1.6), A3(-2.65, -1.1, 1.3), 42); // B5 profile two-shot
const CORR_DOOR = (s: number): Key17["s"] => hold17(A3(s - 1.6, 1.35, 1.55), A3(s, -2.3, 1.35), 40);
const CORR_NORTH = (s: number): Key17["s"] => hold17(A3(s + 0.4, -1.95, 1.6), A3(s - 0.6, 1.2, 1.3), 44);
const INSERT_CAM = (): Key17["s"] => hold17(A3(17.7, 2.0, 1.5), A3(17.95, -2.34, 1.4), 56);
const STAIR_CAM = (): Key17["s"] => hold17(A3(-13.2, -1.7, 1.7), A3(-19.6, 1.0, 1.5), 46);
const LAST_WIDE = (): Key17["s"] => hold17(E3(-3.64, 1.7, -1.55), E3(0.46, 1.3, 0.1), 44);
const LAST_POST_CAM = (): Key17["s"] => hold17(E3(-3.29, 1.62, -0.2), E3(0.66, 1.35, 0), 40);
const BASEMENT_CAM = (): Key17["s"] => hold17(E3(1.6, 1.35, -0.7), E3(7.8, -1.9, 0.2), 46);
const SCARE_CAM = (): Key17["s"] => hold17(E3(-1.56, 1.58, 0.14), E3(0.91, 1.40, 0), 34);
const FALL_CAM = (): Key17["s"] => hold17(E3(-6.5, 2.2, -1.2), E3(0.2, 0.7, 0.1), 50);
const MORNING_ROW = (s: number): Key17["s"] => hold17(A3(s, 1.85, 1.7), A3(s + 5.5, -2.3, 1.3), 50);
const KOS_IN = (): Key17["s"] => hold17([61.6, 1.62, 20.7], [40, 4.6, 23], 44);
const KOS_WIN = (): Key17["s"] => hold17([58.7, 1.6, 20.7], [40, 4.6, 23], 44);
const KOS_DOOR = (): Key17["s"] => hold17([51.2, 1.5, 27.6], [56, 1.35, 22.9], 42);

const KEYS17: Key17[] = [
  S17(0, 0, FACADE_WIDE()),   // B1a the facade, endless doors
  S17(0, 1, FACADE_MID()),    // B1b closer on the door rows
  S17(1, 0, PLAZA_DOORS()),   // B2a tourists in/out (plaza side)
  S17(1, 1, HALL_DOORS()),    // B2b the stream from inside the hall
  S17(2, 0, CORR_E()),        // B3a leading the group westward
  S17(2, 1, CORR_DOOR(2.6)),  // B3b he talks, doors behind him
  S17(3, 0, CORR_DOOR(2.6)),  // B4a the laugh
  S17(3, 1, CORR_NORTH(2.6)), // B4b pointing at the doors
  S17(4, 0, CORR_PAIR()),     // B5a the RULE
  S17(4, 1, CORR_PAIR()),     // B5b held two-shot
  S17(5, 0, CORR_E()),        // B6a empty corridor, east view
  S17(5, 1, CORR_W()),        // B6b empty corridor, west view
  S17(6, 0, KOS_IN()),        // B7a Bima at his kos window
  S17(6, 1, KOS_WIN()),       // B7b the towers across the street
  S17(7, 0, COUNTER_2S()),    // B8a folding the plan at the loket
  S17(7, 1, HALL_WIDE()),     // B8b the hall, his resolve
  S17(8, 0, COUNTER_2S()),    // B9a the handover
  S17(8, 1, COUNTER_SIDE()),  // B9b Rina's teasing laugh
  S17(9, 0, HALL_DOORS()),    // B10a the last tourists leave
  S17(9, 1, HALL_DOORS()),    // B10b the great doors close (same post, state change)
  S17(10, 0, CORR_DOOR(19.5)),// B11a walk to door 1 + the chalk stroke
  S17(10, 1, CORR_DOOR(16.5)),// B11b the second door marked
  S17(11, 0, CORR_E()),       // B12a the marks march west
  S17(11, 1, CORR_W()),       // B12b the row complete behind him
  S17(12, 0, CORR_W()),       // B13a Bima west, the corridor east
  S17(12, 1, CORR_E()),       // B13b reverse: the far door ajar
  S17(13, 0, CORR_NORTH(-8)), // B14a cold wind through him
  S17(13, 1, CORR_E()),       // B14b doors shiver down the row
  S17(14, 0, CORR_DOOR(19.5)),// B15a night: back at door 1, torch up
  S17(14, 1, CORR_E()),       // B15b the dark row ahead
  S17(15, 0, CORR_NORTH(14.5)),// B16a counting again, baffled
  S17(15, 1, CORR_DOOR(16.5)),// B16b the marked row — plus one
  S17(16, 0, INSERT_CAM()),   // B17a the insert: two doors + the extra
  S17(16, 1, INSERT_CAM()),   // B17b held insert
  S17(17, 0, STAIR_CAM()),    // B18a backward check toward the stair hall
  S17(17, 1, CORR_DOOR(-6)),  // B18b marks passing
  S17(18, 0, CORR_E()),       // B19a the white dress, far west
  S17(18, 1, hold17(A3(-10, 1.45, 1.65), A3(-19.2, 0.5, 1.4), 42)), // B19b closer — same floor
  S17(19, 0, CORR_E()),       // B20 the blink — empty corridor, frozen Bima
  S17(19, 1, CORR_DOOR(11.5)),// B20b his shaking torch hand
  S17(20, 0, CORR_DOOR(-19.5)),// B21a third count: door 1 at the west end
  S17(20, 1, CORR_W()),       // B21b marking eastward
  S17(21, 0, CORR_E()),       // B22a the row complete again
  S17(21, 1, LAST_WIDE()),    // B22b he nears the last door
  S17(22, 0, LAST_WIDE()),    // B23a the unmarked last door
  S17(22, 1, LAST_POST_CAM()),// B23b his stare at it
  S17(23, 0, LAST_POST_CAM()),// B24a it opens slowly
  S17(23, 1, BASEMENT_CAM()), // B24b down the stair, water in the dark
  S17(24, 0, LAST_POST_CAM()),// B25a frozen at the threshold
  S17(24, 1, CORR_PAIR()),    // B25b FLASHBACK: Wiryo's rule (SIANG)
  S17(25, 0, LAST_POST_CAM()),// B26 he steps in, chalk raised
  S17(26, 0, LAST_POST_CAM()),// B27 HENING — the scare post, ghostless
  S17(27, 0, SCARE_CAM()),    // B28 JUMPSCARE — the only close-up
  S17(28, 0, LAST_POST_CAM()),// B29a the recoil
  S17(28, 1, FALL_CAM()),     // B29b on the floor; the door closes itself
  S17(29, 0, hold17(A3(16.5, 1.55, 1.55), A3(16.5, -2.3, 1.35), 48)), // B30a the moved "1" (on door 12)
  S17(29, 1, CORR_DOOR(18.0)),// B30b the bare extra door between them
  S17(30, 0, MORNING_ROW(6)), // B31a the shifted sequence (east half)
  S17(30, 1, MORNING_ROW(-8)),// B31b the shifted sequence (west half)
  S17(31, 0, FACADE_MID()),   // B32a morning facade: the warning
  S17(31, 1, PLAZA_DOORS()),  // B32b he points the new guide inside
  S17(32, 0, KOS_DOOR()),     // B33a the kos door, wide
  S17(32, 1, KOS_DOOR()),     // B33b held on the chalk "1"
];

/** THE sanctioned camera exception: the jolt lives ONLY on the
 *  jumpscare (B28, index 27). Frame LB[27] itself is pixel-clean
 *  (the scare lands composed); the flinch decays over the next
 *  9 frames — the operator's startle at the figure already there.
 *  The sting (mix stage) peaks exactly on LB[27]. */
export const camAt17 = (f: number): Cam17 => {
  const c = runKeys17(KEYS17, f);
  const j = f - LB[27];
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

// ---------------- lens (focus ON the subject — the Ep.12/16 law) --
type DofSubj = "bima" | "wiryo" | "rina" | "noni" | "mid" | "none";
const DOF_SUBJ: Record<number, DofSubj> = {
  0: "none", 1: "mid", 2: "bima", 3: "bima", 4: "wiryo", 5: "none",
  6: "none", 7: "bima", 8: "rina", 9: "bima", 10: "bima", 11: "bima",
  12: "bima", 13: "bima", 14: "bima", 15: "bima", 16: "none", 17: "bima",
  18: "noni", 19: "bima", 20: "bima", 21: "bima", 22: "bima", 23: "bima",
  24: "bima", 25: "bima", 26: "bima", 27: "noni", 28: "bima", 29: "mid",
  30: "none", 31: "bima", 32: "none",
};
export const dofAt17 = (f: number): { cInf: number; focus: V3 } => {
  const { line, sub } = subAt17(f);
  const c = camAt17(f);
  if (line === 0) return { cInf: 3, focus: [0, 5.5, 16.4] };                 // facade plane
  if (line === 5) return { cInf: 3, focus: A3(0, -2.3, 1.5) };               // the door row
  if (line === 6) return { cInf: 3, focus: [40, 6, 23] };                    // the towers across the street
  if (line === 16) return { cInf: 3.2, focus: A3(17.95, -2.34, 1.5) };       // the insert doors
  if (line === 23 && sub === 1) return { cInf: 3.5, focus: E3(7.4, -1.2, 0.2) }; // the flooded room
  if (line === 27) return { cInf: 3.2, focus: E3(1.26, 1.45, 0) };          // the Noni, filling the frame
  if (line === 30) return { cInf: 3, focus: A3(12, -2.3, 1.5) };             // the shifted row
  if (line === 32) return { cInf: 3.2, focus: [55.95, 1.45, 22.55] };        // the kos door's chalk "1"
  const st = stageAt17(f);
  const subj = DOF_SUBJ[line] ?? "mid";
  const actors = [st.bima, st.wiryo, st.rina, st.noni, st.turisa, st.turisb].filter(Boolean) as GlbState[];
  if (subj === "none" || actors.length === 0) {
    const fwd: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
    const len = Math.hypot(fwd[0], fwd[1], fwd[2]) || 1;
    return { cInf: 3, focus: [c.pos[0] + (fwd[0] / len) * 12, c.pos[1] + (fwd[1] / len) * 12, c.pos[2] + (fwd[2] / len) * 12] };
  }
  if (subj === "mid") {
    const mx = actors.reduce((s, a) => s + a.x, 0) / actors.length;
    const mz = actors.reduce((s, a) => s + a.z, 0) / actors.length;
    return { cInf: 3.5, focus: [mx, 1.45, mz] };
  }
  const a = st[subj] as GlbState | undefined;
  if (!a) return { cInf: 3.5, focus: c.look };
  return { cInf: 3.5, focus: [a.x, (a.y ?? 0) + 1.45, a.z] };
};
