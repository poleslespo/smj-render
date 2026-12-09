// Ep.17 v3 "Noni yang Tak Pernah Berhenti Berjalan" (Lawang Sewu,
// Semarang) — staging source of truth for the APPROVED v2 script
// (naskah-ep17-v2-noni.md). The rejected door-count staging is NOT
// reused; the sets (lworld17) and the Noni GLB are.
//
// STORY ENGINE (from the verified lore, not a template): the Noni
// paces the upper corridor. Her pacing range SHRINKS and MIGRATES
// toward Dimas across three rounds — full west stretch (B10–12),
// half corridor (B15–19), a few steps (B21–24) — she stops when he
// stops (B18/B19 sync), stops mid-corridor facing him (B25), the
// corridor goes silent (B26 HENING), and she is suddenly at arm's
// reach (B27 JUMPSCARE, the episode's only close-up).
//
// COLLISION DISCIPLINE (the v2 lesson — the user saw bodies crash
// through walls while stills-QC passed): every path below was
// laid out against the measured set geometry (lworld17):
//  - corridor walk lanes: the south wall's structural plane sits
//    at rOff −2.2 (0.3 thick centred −2.2); its brick wainscot
//    overlay reaches −2.03 and the PIERS between doors are centred
//    ON the wall plane, so the pier faces reach −1.845 — NOT the
//    −2.05 the v3 header claimed. Dimas's v3 door lane at −1.15
//    put his swinging limbs across the pier faces (the user's
//    0:39 catch: half his body inside a pier). v4: he works the
//    round at −0.55 (≥1.05 m clear of the piers, ≥2.3 m from the
//    colonnade balustrade face at +2.05; columns reach +2.01);
//    the mid lane −0.3 and the Noni's +0.55 stand as before.
//    Actor half-width ≈ 0.24 — no path comes within 0.4 m of
//    geometry.
//  - the facade's stone base band (y 0..0.9 at z 17.55..17.78)
//    spans the FULL facade width, entrance included, and the
//    plaza steps (tops 0.28/0.14) never reach its top: the set's
//    threshold is unwalkable. v3 sent the B2 tourists THROUGH it
//    at plaza level (the user's 0:05 catch: a waist-cut torso in
//    the doorway + a leg through the steps). v4 keeps every plaza
//    figure on the plaza (z ≥ 19.6, clear of the steps footprint
//    x −1.8..1.8 / z 17.6..19.0); the busy hall reads in B2b.
//  - B30 v3 walked Harso from OUTSIDE (1.9, 16.9) through the
//    door: his line crossed the facade wall plane west of the
//    opening and the open leaf + bench occluded the rest (the
//    user's 2:15 catch: a floating head + arm). v4 enters him
//    from INSIDE the hall, clear of wall, leaf and bench.
//  - the B4 entrance-door swing and the B30 morning entry path
//    were checked against the leaves' swept tips (see notes).
//  - stair paths ride the measured tread profile (stairY).
// Every movement segment is verified IN MOTION (clips gate)
// before the full render — never from stills alone.
//
// CAMERA: locked posts + hard cuts only; the single sanctioned
// exception is the B27 jolt (frames LB[26]+1..+9), as in v2.
import { LB, LE, TOTAL } from "./timing17v3";
import type { GlbState } from "./glbactor17v3";
import {
  type LawangRig, arcPt, arcYawDoor, arcYawWin, arcYawTan,
  hallPt, HALL_YAW,
} from "./lworld17";

export type V3 = [number, number, number];
export const FPS17 = 30;
export { TOTAL };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpAngle = (a: number, b: number, k: number) => {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * k;
};

export const lineAt17v3 = (f: number) => { let s = 0; for (let i = 0; i < 33; i++) if (f >= LB[i]) s = i; return s; };
export const lineU17v3 = (f: number) => { const i = lineAt17v3(f); return clamp01((f - LB[i]) / Math.max(1, LE[i] - LB[i])); };

/** light rig per line (script time map): SORE B1–14 → MALAM
 *  B15–29 → PAGI B30–31 → SIANG B32–33. */
export const rigAt17v3 = (f: number): LawangRig => {
  const i = lineAt17v3(f);
  if (i <= 13) return "SORE";
  if (i <= 28) return "MALAM";
  if (i <= 30) return "PAGI";
  return "SIANG";
};

const FRACS17V3: Record<number, number[]> = {};
for (let i = 0; i < 33; i++) FRACS17V3[i] = [0.5];
FRACS17V3[4] = [0.52];            // B5: stair descent / empty corridor
FRACS17V3[7] = [0.45];            // B8: laugh+walk / the climb
FRACS17V3[19] = [0.34, 0.67];     // B20: the empty-building sweep x3
FRACS17V3[28] = [0.46];           // B29: corridor run / stair run
FRACS17V3[25] = [];               // B26 HENING: one locked shot
FRACS17V3[26] = [];               // B27 JUMPSCARE: one locked shot
export const subAt17v3 = (f: number): { line: number; sub: number; u: number } => {
  const i = lineAt17v3(f), u = lineU17v3(f);
  const fr = FRACS17V3[i] ?? [0.5];
  let sub = 0; for (const c of fr) if (u >= c) sub++;
  const bounds = [0, ...fr, 1];
  return { line: i, sub, u: (u - bounds[sub]) / (bounds[sub + 1] - bounds[sub]) };
};

/** ambient-motion gate: 0 across the B26 hening line and the
 *  hold gap before B27 (breath/bob/curtain freeze with the room). */
export const swayAt17v3 = (f: number) => {
  if (lineAt17v3(f) === 25) return 0.0;
  if (f > LE[25] && f < LB[26]) return 0.0;
  return 1;
};
const AMBT: number[] = (() => { const out = [0]; for (let f = 1; f <= TOTAL + 1; f++) out.push(out[f - 1] + swayAt17v3(f - 1) / FPS17); return out; })();
export const ambT17v3 = (f: number) => AMBT[Math.max(0, Math.min(TOTAL, Math.floor(f)))];

// ---------------- spatial helpers ----------------
const A3 = (s: number, rOff: number, y: number): V3 => {
  const [x, z] = arcPt(s, rOff);
  return [x, y, z];
};
const yawD = (s: number, off = 0) => arcYawDoor(s) + off;    // facing the doors (south)
const yawN = (s: number, off = 0) => arcYawWin(s) + off;     // facing the colonnade (north)
const yawE = (s: number, off = 0) => arcYawTan(s) + off;     // facing east (+s)
const yawW = (s: number, off = 0) => arcYawTan(s) + Math.PI + off; // facing west (−s)
const hallYaw = (yawLocal: number) => yawLocal + HALL_YAW;
const H3 = (lx: number, y: number, lz: number): V3 => {
  const [x, z] = hallPt(lx, lz);
  return [x, y, z];
};
/** the stair-hall tread profile: step k spans local x
 *  [−2.02−0.42k, −1.60−0.42k] with top 0.242(k+1); the landing
 *  block (x ≤ −6.65) tops at 2.904. Measured off lworld17. */
export const stairY = (x: number) => {
  const k = Math.floor((-1.60 - x) / 0.42);
  if (k < 0) return 0;
  if (k > 11) return 2.904;
  return 0.242 * (k + 1);
};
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

// ---------------- the Noni's pacing ----------------
const NONI_OFF = 0.55;      // her lane: 1.5 m clear of the colonnade
const DIMAS_OFF = -0.3;     // Dimas's mid lane
type PaceRound = { c: number; A: number; w: number; phi0: number; start: number };
const R1: PaceRound = { c: -13.0, A: 4.2, w: 0.20, phi0: 2.2, start: 9 };   // B10–12: the west stretch
const R2: PaceRound = { c: -6.0, A: 3.2, w: 0.27, phi0: 0.9, start: 14 };   // B15–19: half the corridor
const R3: PaceRound = { c: -1.5, A: 1.1, w: 0.55, phi0: 0.4, start: 20 };   // B21–24: a few steps
const phiAt = (R: PaceRound, f: number) => R.phi0 + ((f - LB[R.start]) / FPS17) * R.w;
/** ∫|sin| from 0 to φ (φ ≥ 0) — the pacing distance kernel */
const Hint = (phi: number) => {
  const P = Math.PI * 2;
  const th = ((phi % P) + P) % P;
  const cyc = Math.floor(phi / P) * 4;
  return cyc + (th <= Math.PI ? 1 - Math.cos(th) : 3 + Math.cos(th));
};
const paceDist = (R: PaceRound, phi: number) => R.A * (Hint(phi) - Hint(R.phi0));
/** the B18 freeze frame: Dimas stops at 45% of B18 — she stops
 *  on the same frame (the sync beat the script is built on). */
const FF2 = () => LB[17] + Math.round(0.45 * (LE[17] - LB[17]));
const phiR2 = (f: number) => {
  const i = lineAt17v3(f), ff = FF2();
  if (i <= 16) return phiAt(R2, f);
  if (i === 17) return phiAt(R2, Math.min(f, ff));
  return phiAt(R2, ff) + ((f - LB[18]) / FPS17) * R2.w; // B19: resumes
};
const noniPace = (R: PaceRound, phi: number, faceBias: number, dimasS: number | null): GlbState => {
  const s = R.c + R.A * Math.cos(phi);
  const sf = Math.sin(phi);
  // travel facing, smoothed through the turnarounds (tanh blend —
  // she slows to nothing at each end, so the turn reads as a drift)
  let yaw = arcYawTan(s) + Math.PI * (0.5 + 0.5 * Math.tanh(3 * sf));
  if (faceBias > 0 && dimasS !== null) {
    const [nx, nz] = arcPt(s, NONI_OFF);
    const [dx, dz] = arcPt(dimasS, DIMAS_OFF);
    const biasYaw = Math.atan2(dx - nx, dz - nz);
    const dirBlend = clamp01((Math.abs(sf) - 0.12) / 0.25);
    yaw = lerpAngle(yaw, biasYaw, faceBias * (1 - dirBlend * 0.7));
  }
  const [x, z] = arcPt(s, NONI_OFF);
  return { x, z, yaw, pose: "pace", phase: (paceDist(R, phi) / 0.55) % 1 };
};
const noniStand = (s: number, faceS: number, faceOff = DIMAS_OFF): GlbState => {
  const [x, z] = arcPt(s, NONI_OFF);
  const [tx, tz] = arcPt(faceS, faceOff);
  return { x, z, yaw: Math.atan2(tx - x, tz - z), pose: "stand" };
};

// ---------------- stage state ----------------
export type EpStage17v3 = {
  dimas?: GlbState; harso?: GlbState; noni?: GlbState;
  turisa?: GlbState; turisb?: GlbState;
  fillI?: number; torchI?: number;
};
const S = (x: number, z: number, yaw: number, pose: string, extra: Partial<GlbState> = {}): GlbState =>
  ({ x, z, yaw, pose, ...extra });
const SA = (s: number, rOff: number, yaw: number, pose: string, extra: Partial<GlbState> = {}): GlbState => {
  const [x, z] = arcPt(s, rOff);
  return { x, z, yaw, pose, ...extra };
};
const SH = (lx: number, lz: number, yawLocal: number, pose: string, extra: Partial<GlbState> = {}): GlbState => {
  const [x, z] = hallPt(lx, lz);
  return { x, z, yaw: hallYaw(yawLocal), pose, ...extra };
};
/** stair-hall local walk with the tread profile under the feet */
const stairWalkH = (pts: [number, number][], lu: number, stride = 1.05) => {
  const w = polyWalk(pts, lu, stride);
  const [x, z] = hallPt(w.x, w.z);
  return { x, z, y: stairY(w.x), yaw: hallYaw(w.yaw), phase: w.phase };
};

// shared posts
const HARSO_POST: [number, number] = [-0.6, -0.2];   // stair-hall floor, by the stair base
const DIMAS_POST: [number, number] = [0.55, -0.2];   // facing him, corridor mouth beside
const DIMAS_SCARE_S = 3.6;                            // his post from B24 on (corridor s; B23's walk ends here)

export const stageAt17v3 = (f: number): EpStage17v3 => {
  const i = lineAt17v3(f), { sub, u } = subAt17v3(f), lu = lineU17v3(f);
  const st: EpStage17v3 = {};
  switch (i) {
    case 0: // B1: the facade, SORE — tourists cross the plaza
      // (v4: turisa's end point moved off the entrance-steps
      // footprint — at (−1, 18.6) she stood sunk into the step)
      st.turisa = { ...walkTo(-9, 23.4, -2.4, 20.8, lu), pose: "walk" };
      st.turisb = { ...walkTo(7, 26.4, 1.5, 19.4, lu), pose: "walk" };
      break;
    case 1: // B2: the busy hall — tourists stream in, Dimas guides
      if (sub === 0) {
        // v4: the stream stays ON THE PLAZA, approaching the
        // entrance across open ground (see header: the threshold
        // geometry is unwalkable). Both paths end clear of the
        // steps (z ≥ 19.6) and of the flag pole at (0, 21.5).
        st.turisa = { ...polyWalk([[-6.5, 24.5], [-2.2, 22.0], [-0.7, 19.9]], u), pose: "walk", blink: 3 };
        st.turisb = { ...polyWalk([[6.8, 25.8], [2.6, 22.4], [1.1, 20.1]], u), pose: "walk", blink: 8 };
      } else {
        st.dimas = { ...walkTo(-1, 13.8, -3.4, 12.9, Math.min(1, u * 1.6)), pose: u < 0.62 ? "walk" : "talk", blink: 5 };
        st.turisa = S(-5.5, 13.2, 2.6, "stand", { blink: 3 });
        st.turisb = S(3.4, 14.2, -2.4, "stand", { blink: 8 });
      }
      break;
    case 2: // B3: the door rows themselves (facade / corridor sweep)
      break;
    case 3: // B4: the closing round begins — Dimas crosses the hall
      if (sub === 0) {
        st.dimas = { ...walkTo(-6.5, 14.6, 2.5, 15.2, u), pose: "walk", blink: 5 };
      } else {
        // beside the entrance, pulling the great doors shut (the
        // leaves sweep checked: his post keeps 0.6 m from the tips)
        st.dimas = S(1.7, 15.3, -0.22, u < 0.8 ? "give" : "stand", { blink: 5 });
      }
      break;
    case 4: // B5: the last visitors descend the great stair; then
      // the upper corridor, empty (hard cut to silence)
      if (sub === 0) {
        st.turisa = { ...stairWalkH([[-5.3, -1.4], [-1.55, -1.4], [0.2, -0.6], [1.7, 0.0]], u), pose: "walk", blink: 3 };
        st.turisb = { ...stairWalkH([[-5.3, -2.3], [-1.55, -2.3], [0.2, -1.4], [1.7, -0.7]], Math.max(0, u - 0.12) / 0.88), pose: "walk", blink: 8 };
      }
      break;
    case 5: // B6: at the stair — Harso hands over the last keys
      st.harso = SH(HARSO_POST[0], HARSO_POST[1], Math.PI / 2, sub === 0 ? "give" : "stand", { blink: 7 });
      st.dimas = SH(DIMAS_POST[0], DIMAS_POST[1], -Math.PI / 2, sub === 0 ? "give" : "stand", { blink: 5 });
      break;
    case 6: // B7: the lore line, flat as a work fact (two-shot)
      st.harso = SH(HARSO_POST[0], HARSO_POST[1], Math.PI / 2, "talk", { blink: 7 });
      st.dimas = SH(DIMAS_POST[0], DIMAS_POST[1], -Math.PI / 2, "stand", { headPitch: 0.04, blink: 5 });
      break;
    case 7: // B8: Dimas laughs it off, turns, climbs the stair alone
      if (sub === 0) {
        st.dimas = u < 0.5
          ? SH(DIMAS_POST[0], DIMAS_POST[1], -Math.PI / 2, "laugh", { blink: 5 })
          : { ...stairWalkH([[0.55, -0.2], [-0.6, -0.9], [-1.5, -1.25]], (u - 0.5) * 2), pose: "walk", blink: 5 };
      } else {
        st.dimas = { ...stairWalkH([[-1.7, -1.4], [-5.6, -1.4]], u), pose: "walk", blink: 5 };
      }
      break;
    case 8: // B9: the upper corridor — checking the doors/windows
      // one by one from the east end (v4: lane −0.55, NOT the v3
      // door lane −1.15 — the piers' faces reach −1.845 and his
      // limbs swung across them; head still turned to the doors)
      st.dimas = { ...arcWalk(14, -0.55, 4, lu), pose: "walk", blink: 5, headYaw: -0.42 };
      break;
    case 9: // B10: first sighting — far west, pacing without sound
      st.dimas = SA(4.5, DIMAS_OFF, yawW(4.5), "stand", { blink: 5 });
      st.noni = noniPace(R1, phiAt(R1, f), 0, null);
      break;
    case 10: // B11: wall to wall in her stretch — she reads clearly
      st.noni = noniPace(R1, phiAt(R1, f), 0, null);
      break;
    case 11: // B12: he calls out softly — no reaction at all
      st.dimas = SA(4.5, DIMAS_OFF, yawW(4.5), "talk", { blink: 5 });
      st.noni = noniPace(R1, phiAt(R1, f), 0, null);
      break;
    case 12: // B13: one blink — the corridor is empty; a curtain sways
      break;
    case 13: // B14: a nervous laugh at himself; the round goes on
      st.dimas = SA(4.5, DIMAS_OFF, yawW(4.5), "laugh", { blink: 5 });
      break;
    case 14: // B15: the second round, from the other direction —
      // she is there again (torch up, night now)
      st.dimas = { ...arcWalk(12, DIMAS_OFF, 7, lu), pose: "walk", blink: 5 };
      st.noni = noniPace(R2, phiR2(f), 0, null);
      break;
    case 15: // B16: now her steps are HEARD — small shoes dragging
      // the old wooden floor (low camera at her hem)
      st.noni = noniPace(R2, phiR2(f), 0, null);
      break;
    case 16: // B17: her range is HALF what it was — and closer
      st.dimas = SA(6.2, DIMAS_OFF, yawW(6.2), "stand", { blink: 5 });
      st.noni = noniPace(R2, phiR2(f), 0.05, 6.2);
      break;
    case 17: // B18: he stops walking — at the same moment, so does she
      {
        const ff = FF2();
        const wu = clamp01((f - LB[17]) / Math.max(1, ff - LB[17]));
        const w = arcWalk(8.0, DIMAS_OFF, 6.3, wu);
        st.dimas = f < ff
          ? { ...w, pose: "walk", blink: 5 }
          : SA(6.3, DIMAS_OFF, yawW(6.3), "frozen", { blink: 5 });
        st.noni = noniPace(R2, phiR2(f), 0.05, 6.3);
      }
      break;
    case 18: // B19: he steps again — the steps in the corridor resume
      st.dimas = { ...arcWalk(6.3, DIMAS_OFF, 5.7, lu), pose: "walk", blink: 5 };
      st.noni = noniPace(R2, phiR2(f), 0.05, 5.7);
      break;
    case 19: // B20: no visitors, no other officers — the building
      // is empty (a three-beat sweep; Dimas's POV, he is not framed)
      break;
    case 20: // B21: the third round — the same corridor, on purpose,
      // torch brighter: he means to prove his eyes wrong
      st.dimas = { ...arcWalk(13, DIMAS_OFF, 9.6, lu), pose: "walk", blink: 5 };
      st.noni = noniPace(R3, phiAt(R3, f), 0.1, 9.6);
      st.torchI = 46;
      break;
    case 21: // B22: she is there — pacing a range now gone narrow
      st.dimas = { ...arcWalk(9.6, DIMAS_OFF, 5.2, lu), pose: "walk", blink: 5 };
      st.noni = noniPace(R3, phiAt(R3, f), 0.15, 5.2);
      break;
    case 22: // B23: a few steps, turn, a few steps — like waiting
      st.dimas = { ...arcWalk(5.2, DIMAS_OFF, 3.6, lu), pose: "walk", blink: 5 };
      st.noni = noniPace(R3, phiAt(R3, f), 0.3, 3.6);
      break;
    case 23: // B24: every time she turns, her face is a little
      // more toward him than the time before
      st.dimas = SA(DIMAS_SCARE_S, DIMAS_OFF, yawW(DIMAS_SCARE_S), "stand", { blink: 5 });
      st.noni = noniPace(R3, phiAt(R3, f), 0.3 + 0.45 * lu, DIMAS_SCARE_S);
      break;
    case 24: // B25: he steps back — her steps stop, mid-corridor,
      // facing down the corridor at him
      {
        st.dimas = { ...arcWalk(DIMAS_SCARE_S, DIMAS_OFF, DIMAS_SCARE_S + 0.7, Math.min(1, lu * 1.6)), pose: lu < 0.62 ? "walk" : "frozen", blink: 5, yaw: yawW(DIMAS_SCARE_S) };
        const endPhi = phiAt(R3, LE[23]);
        const sEnd = R3.c + R3.A * Math.cos(endPhi);
        if (lu < 0.3) {
          const s = lerp(sEnd, -0.9, smooth(lu / 0.3));
          const [x, z] = arcPt(s, NONI_OFF);
          st.noni = { x, z, yaw: arcYawTan(s), pose: "pace", phase: (lu * 2.2) % 1 };
        } else {
          st.noni = noniStand(-0.9, DIMAS_SCARE_S + 0.7);
        }
      }
      break;
    case 25: // B26: HENING — the corridor is silent; even his own
      // steps are gone. One locked shot, nothing moves.
      st.dimas = SA(DIMAS_SCARE_S + 0.7, DIMAS_OFF, yawW(DIMAS_SCARE_S + 0.7), "frozen", { blink: 5 });
      st.noni = { ...noniStand(-0.9, DIMAS_SCARE_S + 0.7), headPitch: 0.12 };
      break;
    case 26: // B27: JUMPSCARE — she is ALREADY in front of him,
      // at arm's reach, staring. The episode's only close-up.
      // Her head is bowed into shadow (headPitch) and the fill is
      // pulled down: the neutral Track B face reads too sweet in a
      // lit close-up; shadowed eyes + the sting carry the scare.
      st.dimas = SA(DIMAS_SCARE_S + 0.7, DIMAS_OFF, yawW(DIMAS_SCARE_S + 0.7), "frozen", { blink: 5 });
      {
        const [x, z] = arcPt(DIMAS_SCARE_S - 0.12, 0.28);
        const [tx, tz] = arcPt(DIMAS_SCARE_S + 0.7, DIMAS_OFF);
        st.noni = { x, z, yaw: Math.atan2(tx - x, tz - z), pose: "stand", headPitch: 0.17 };
      }
      st.fillI = 1.35;
      break;
    case 27: // B28: he falls — keys scatter — the corridor is empty
      st.dimas = SA(DIMAS_SCARE_S + 0.7, DIMAS_OFF, yawW(DIMAS_SCARE_S + 0.7), "fall", { blink: 5 });
      break;
    case 28: // B29: the round abandoned — he runs, down the stair,
      // never looking back
      if (sub === 0) {
        st.dimas = { ...arcWalk(DIMAS_SCARE_S + 0.7, DIMAS_OFF, 15, u, 1.15), pose: "run", blink: 5 };
      } else {
        st.dimas = u < 0.52
          ? { ...stairWalkH([[-6.9, -1.4], [-1.55, -1.4]], u / 0.52, 1.15), pose: "run", blink: 5 }
          : { ...stairWalkH([[-1.55, -1.4], [0.2, 0.4], [0.7, 2.2]], (u - 0.52) / 0.48, 1.15), pose: "run", blink: 5 };
      }
      break;
    case 29: // B30: morning — Harso finds him pale at the guard
      // post by the door, still holding the key bunch
      st.dimas = S(1.9, 14.3, -0.5, "stand", { headPitch: 0.3, tremble: 0.3, blink: 5 });
      {
        // v4: Harso enters from INSIDE the hall (from the west,
        // along the facade wall) — the v3 line from outside
        // (1.9, 16.9) crossed the wall plane west of the opening
        // and stacked him behind leaf + bench. The new line stays
        // ≥1.5 m inside the wall plane and ≥1.9 m clear of the
        // bench (x 3.5..6.5, z 13.2..13.8); he ends beside Dimas
        // and turns to face him (final yaw = atan2 toward Dimas).
        const hw = walkTo(-0.7, 15.9, 1.5, 15.05, Math.min(1, lu * 1.5));
        const yaw = lu < 0.6 ? hw.yaw : lerpAngle(hw.yaw, 2.65, smooth((lu - 0.6) / 0.3));
        st.harso = { ...hw, pose: lu < 0.66 ? "walk" : "stand", yaw, blink: 7 };
      }
      break;
    case 30: // B31: "Sudah kubilang, dia cuma berjalan…" — the same
      // words, now a warning (v4: Harso's post matches his B30 end)
      st.harso = S(1.5, 15.05, 2.65, "talk", { blink: 7 });
      st.dimas = S(1.9, 14.3, -0.5, "stand", { headPitch: 0.1, blink: 5 });
      break;
    case 31: // B32: midday, from across the street by Tugu Muda,
      // he stares up at the upper corridor
      st.dimas = S(30.6, 21.9, 1.32, "stand", { y: 0.06, headPitch: -0.12, blink: 5 });
      break;
    case 32: // B33: behind that far window, the white dress is
      // still pacing — slowly, without end (the lore's own residue)
      st.dimas = S(30.2, 20.6, 1.32, "stand", { y: 0.06, headPitch: -0.12, blink: 5 });
      {
        // inside the lit bay window on the backdrop building: a
        // short glide back and forth behind the mullions
        const ph = lu * Math.PI * 2 * 0.75;
        const z = 23.3 + 0.5 * Math.cos(ph);
        const sf = Math.sin(ph);
        const dist = ph <= Math.PI ? 0.5 * (1 - Math.cos(ph)) : 1.0 + 0.5 * (1 + Math.cos(ph));
        st.noni = {
          x: 35.58, z, y: 1.72,
          yaw: Math.PI * (0.5 + 0.5 * Math.tanh(3 * sf)),
          pose: "pace", phase: (dist / 0.55) % 1,
        };
      }
      break;
  }
  return st;
};

// ---------------- doors ----------------
/** entrance leaves 16/17 work the tourist + closing beats; every
 *  corridor door stays shut all episode (she never uses a door). */
export const doorAngleAt17v3 = (f: number): number[] => {
  const out = new Array(19).fill(0);
  const i = lineAt17v3(f), { sub, u } = subAt17v3(f);
  if (i === 0 || i === 1) { out[16] = 1.5; out[17] = 1.5; }
  if (i === 3 && sub === 1) { const a = 1.5 * (1 - smooth(clamp01((u - 0.15) / 0.65))); out[16] = a; out[17] = a; }
  if (i === 29) { out[16] = 0.55; out[17] = 0.55; }
  return out;
};

// ---------------- cameras ----------------
export type Cam17v3 = { pos: V3; look: V3; fov: number; roll: number };
type KeyV3 = { f: number; s: (f: number) => { pos: V3; look: V3; fov: number; roll: number } };
const full = (c: Partial<Cam17v3> & { pos: V3; look: V3 }): Cam17v3 => ({ fov: 44, roll: 0, ...c });
const runKeys = (keys: KeyV3[], f: number): Cam17v3 => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) { if (f < keys[i].f) break; cur = full(keys[i].s(f)); }
  return cur;
};
const START = new Map<string, number>();
for (let f = 0; f < TOTAL; f++) { const { line, sub } = subAt17v3(f); const k = line + ":" + sub; if (!START.has(k)) START.set(k, f); }
const SK = (line: number, sub: number, s: KeyV3["s"]): KeyV3 => ({ f: START.get(line + ":" + sub) ?? LB[line], s });
const hold = (pos: V3, look: V3, fov = 44): KeyV3["s"] => () => ({ pos, look, fov, roll: 0 });

// shared posts (v2-proven set-absolute posts kept where identical)
const FACADE_WIDE = (): KeyV3["s"] => hold([11, 3.4, 38.4], [-1, 5.8, 16.4], 52);
const FACADE_MID = (): KeyV3["s"] => hold([6.5, 2.2, 29.4], [0, 3.4, 16.4], 46);
// v4: re-aimed west — the v3 post's narrow portrait frustum lost
// BOTH plaza tourists for most of B2a once their paths stopped
// converging on the (unwalkable) doorway
const PLAZA_DOORS = (): KeyV3["s"] => hold([2.2, 1.9, 27.5], [-0.3, 1.6, 17.8], 44);
const HALL_DOORS = (): KeyV3["s"] => hold([0.2, 1.8, 11.0], [0, 1.6, 16.8], 46);
const HALL_WIDE = (): KeyV3["s"] => hold([8.6, 2.6, 7.2], [-3, 1.2, 12.9], 54);
const CORR_E = (): KeyV3["s"] => hold(A3(19.8, 0.9, 1.7), A3(0, -0.9, 1.3), 46);
// from the hall's south-west floor, looking north-east across
// the pair (two earlier posts failed the stills gate: (2.1, 2.0)
// put Harso behind the opening's jamb; (1.35, -0.55) was 0.87 m
// from Dimas and cropped the handover hands out of frame)
const STAIR_TWO = (): KeyV3["s"] => hold(H3(-2.9, 1.62, 1.9), H3(-0.05, 1.12, -0.2), 44);
const STAIR_TWO_CLOSE = (): KeyV3["s"] => hold(H3(-1.9, 1.6, 1.35), H3(-0.15, 1.24, -0.2), 40);
const COUNTER_CAM = (): KeyV3["s"] => hold([-1.2, 1.7, 6.8], [-4.5, 1.1, 11.5], 44);

const KEYSV3: KeyV3[] = [
  SK(0, 0, FACADE_WIDE()),        // B1a the facade in the sore light
  SK(0, 1, FACADE_MID()),         // B1b closer: towers, domes, the name's house
  SK(1, 0, PLAZA_DOORS()),        // B2a tourists streaming in
  SK(1, 1, HALL_WIDE()),          // B2b Dimas guiding inside the hall
  SK(2, 0, FACADE_MID()),         // B3a the facade's door/window rhythm
  SK(2, 1, CORR_E()),             // B3b the corridor's endless doors
  SK(3, 0, HALL_WIDE()),          // B4a the closing round crosses the hall
  SK(3, 1, HALL_DOORS()),         // B4b the great doors pulled shut
  SK(4, 0, hold(H3(0.9, 1.65, 1.95), H3(-3.4, 1.05, -1.4), 46)),   // B5a the last visitors descend (old post (1.7, 3.0) sat inside the south wall — blank frames in the b05 clip; reuses the verified B29b floor post)
  SK(4, 1, CORR_E()),             // B5b the upper corridor, empty
  SK(5, 0, STAIR_TWO()),          // B6a the key handover at the stair
  SK(5, 1, STAIR_TWO()),          // B6b held
  SK(6, 0, STAIR_TWO_CLOSE()),    // B7 the lore line, flat
  SK(7, 0, STAIR_TWO()),          // B8a the laugh, the turn
  SK(7, 1, hold(H3(0.9, 1.5, 1.95), H3(-4.2, 1.6, -1.4), 46)),  // B8b the climb (old post z 3.1 — same inside-the-south-wall family as B5a/B29b)
  SK(8, 0, hold(A3(17.5, 0.0, 1.65), A3(6, -1.0, 1.3), 46)),    // B9a checking from the east end
  SK(8, 1, hold(A3(2.0, 0.75, 1.6), A3(11, -1.0, 1.3), 46)),    // B9b the round continues west
  SK(9, 0, hold(A3(7.3, -0.15, 1.6), A3(-13, 0.5, 1.32), 46)),  // B10a over his shoulder: something far west
  SK(9, 1, hold(A3(7.3, -0.15, 1.6), A3(-13, 0.5, 1.32), 46)),  // B10b held — it paces
  SK(10, 0, hold(A3(-3.5, -0.5, 1.6), A3(-13, 0.5, 1.3), 44)),  // B11 she reads: wall to wall
  SK(11, 0, hold(A3(6.6, -0.35, 1.6), A3(-13, 0.5, 1.32), 50)), // B12 he calls — nothing turns
  SK(12, 0, hold(A3(-2.2, 0.1, 1.58), A3(-15, 0.55, 1.32), 46)),// B13 empty — only the curtain moves
  SK(13, 0, hold(A3(1.0, -0.35, 1.58), A3(4.5, -0.3, 1.36), 44)),// B14 his own face: the nervous laugh
  SK(14, 0, hold(A3(15.2, -0.1, 1.62), A3(-6, 0.45, 1.3), 46)), // B15a the second round begins
  SK(14, 1, hold(A3(15.2, -0.1, 1.62), A3(-6, 0.45, 1.3), 46)), // B15b she is there again
  SK(15, 0, hold(A3(-6.0, -0.55, 0.32), A3(-9.0, 0.55, 0.5), 44)),// B16 at the floor: her hem, her shoes
  SK(16, 0, hold(A3(10.8, -0.1, 1.68), A3(-6, 0.35, 1.3), 46)), // B17 the range, halved — readable
  SK(17, 0, hold(A3(10.4, 1.15, 1.62), A3(-6, 0.3, 1.32), 46)),  // B18a he walks, she paces (off-axis: on-axis post hid her behind Dimas — probes f2350/f2540)
  SK(17, 1, hold(A3(10.4, 1.15, 1.62), A3(-6, 0.3, 1.32), 46)),  // B18b both stopped
  SK(18, 0, hold(A3(10.4, 1.15, 1.62), A3(-6, 0.3, 1.32), 46)),  // B19 the steps resume, synced
  SK(19, 0, HALL_WIDE()),         // B20a the hall, empty
  SK(19, 1, HALL_DOORS()),        // B20b the entrance, locked
  SK(19, 2, COUNTER_CAM()),       // B20c the guard post, empty
  SK(20, 0, hold(A3(16.2, 0.0, 1.62), A3(-2, 0.4, 1.3), 46)),   // B21a the third round, torch bright
  SK(20, 1, hold(A3(16.2, 0.0, 1.62), A3(-2, 0.4, 1.3), 46)),   // B21b she is there
  SK(21, 0, hold(A3(3.4, 0.1, 1.58), A3(-1.5, 0.5, 1.32), 44)), // B22 the narrow range
  SK(22, 0, hold(A3(1.6, 0.15, 1.55), A3(-1.5, 0.5, 1.32), 44)),// B23 a few steps, turn, a few steps
  SK(23, 0, hold(A3(1.1, -0.7, 1.55), A3(-1.5, 0.5, 1.34), 44)),// B24 every turn, more of her face
  SK(24, 0, hold(A3(5.9, -0.1, 1.58), A3(-0.9, 0.4, 1.34), 46)),// B25 he steps back — she stops
  SK(25, 0, hold(A3(6.3, 0.0, 1.56), A3(-0.9, 0.35, 1.36), 46)),// B26 HENING — one locked shot
  SK(26, 0, hold(A3(5.35, -0.05, 1.52), A3(3.48, 0.28, 1.47), 34)),// B27 JUMPSCARE — arm's reach
  SK(27, 0, hold(A3(7.6, 0.1, 1.7), A3(4.3, -0.25, 0.75), 46)),  // B28 the fall, the scattered keys
  SK(28, 0, hold(A3(11.5, 1.3, 1.6), A3(9.5, 0.2, 1.15), 46)),  // B29a the corridor run
  SK(28, 1, hold(H3(0.9, 1.6, 1.95), H3(-3.2, 1.0, -1.3), 46)), // B29b down the stair, no looking back (old post (1.9, 3.3) sat inside the south wall — blank frame at the stills gate)
  SK(29, 0, hold([5.9, 1.85, 10.4], [1.65, 1.1, 14.8], 46)),    // B30 morning at the guard post
  SK(30, 0, hold([4.9, 1.68, 12.4], [1.6, 1.2, 14.9], 40)),     // B31 the warning, calmly given
  SK(31, 0, hold([23.8, 2.0, 17.2], [30.0, 1.6, 22.9], 46)),   // B32 by Tugu Muda, staring up (old post cropped the obelisk out of frame)
  SK(32, 0, hold([20.8, 1.85, 20.2], [35.6, 2.75, 23.35], 40)), // B33 the far window — still pacing
];

/** THE sanctioned camera exception: the jolt lives ONLY on the
 *  jumpscare (B27, index 26). Frame LB[26] itself is pixel-clean;
 *  the flinch decays over the next 9 frames. */
export const camAt17v3 = (f: number): Cam17v3 => {
  const c = runKeys(KEYSV3, f);
  const j = f - LB[26];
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

// ---------------- lens (focus ON the subject) ----------------
type DofSubj = "dimas" | "harso" | "noni" | "mid" | "none";
const DOF_SUBJ: Record<number, DofSubj> = {
  0: "none", 1: "mid", 2: "none", 3: "dimas", 4: "none", 5: "harso",
  6: "harso", 7: "dimas", 8: "dimas", 9: "noni", 10: "noni", 11: "noni",
  12: "none", 13: "dimas", 14: "noni", 15: "noni", 16: "noni", 17: "noni",
  18: "noni", 19: "none", 20: "dimas", 21: "noni", 22: "noni", 23: "noni",
  24: "noni", 25: "noni", 26: "noni", 27: "dimas", 28: "dimas", 29: "dimas",
  30: "harso", 31: "dimas", 32: "noni",
};
export const dofAt17v3 = (f: number): { cInf: number; focus: V3 } => {
  const { line } = subAt17v3(f);
  const c = camAt17v3(f);
  if (line === 0) return { cInf: 3, focus: [0, 5.5, 16.4] };
  if (line === 2) return { cInf: 3, focus: A3(0, -2.3, 1.5) };
  if (line === 12) return { cInf: 3, focus: A3(-13, 0.6, 1.4) };
  const st = stageAt17v3(f);
  const subj = DOF_SUBJ[line] ?? "mid";
  const actors = [st.dimas, st.harso, st.noni, st.turisa, st.turisb].filter(Boolean) as GlbState[];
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
