// Ep.13 "Pasar yang Tak Pernah Sepi" (Pasar Setan Gunung Lawu) —
// staging source of truth, Fase A scope: the KEY STILLS (the full
// 33-line episode planner is appended in Fase C once the narration
// timing exists — timing comes from the audio, never the other way
// round; the Ep.12 pattern).
//
// USER'S LOCKED RULES for this episode:
//  1. LOCATIONS MOVE with the narration — zone map in STAGING.md:
//     A sabana wide hook (L01–02) · B basecamp warung (L03–08) ·
//     C jalur malam (L09–10) · D sabana tiba + foto (L11–13) ·
//     E sabana pasar tak terlihat (L14–22) · F hening + JUMPSCARE
//     (L23–24) · G sabana sesudah (L25–26) · H warung saat turun
//     (L27–30) · I kebiasaan baru + foto (L31–33).
//  2. The approved 33-line script is the FULL story — never trimmed.
//  3. Horror must LAND; the L24 jumpscare is one designed beat:
//     tension build (L14–22) → HENING (L23) → the seller is suddenly
//     THERE in front of Bimo's face, offering a leaf + classic sting
//     + one-frame camera jolt, all synced on the same frame.
//  4. NEW QUALITY STANDARDS (user directive 3 Dec, after Ep.12 drew
//     three corrections): (a) DOF focus sits ON the subject's plane
//     in EVERY shot — the subject is never softer than the
//     background; (b) clothing is ONE continuous volume — no separate
//     cloth panels/flaps that can read as torn; (c) hair is a solid
//     MASS readable as hair under any cap/ikat — never a few strand
//     lines; (d) every figure has a real face, poses are grounded,
//     no black shots, true colours, motion alive except the designed
//     hening at L23.
//  5. CANON: the market is INVISIBLE — no stalls are ever built or
//     shown. Its presence is sound + traces (grass stirring, stones
//     shifting, shadows passing). The ONLY visible ghost is the
//     SELLER (penjual gaib): an old-time market trader — ikat kepala,
//     lurik shirt, PALE face — who manifests fully ONLY at the L24
//     jumpscare (offering a leaf) and as the fourth figure in the
//     L33 photo.
import type { BimoState } from "./bimo3d";
import type { LarasState } from "./laras3d";
import type { DimasState } from "./dimas3d";
import type { WiryoState } from "./wiryo3d";
import type { PenjualState } from "./penjual3d";

export type PasarStill = {
  name: string;
  cam: { pos: [number, number, number]; look: [number, number, number]; fov: number };
  /** DOF focal point — BY THE NEW RULE it sits ON the subject's
   *  plane (never a guessed coordinate in empty space). NIGHT RIG
   *  NOTE (4 Dec, user's "cerahin dikit"): the mworld hemi/key base
   *  and S4's fill were lifted once — faces must read clearly while
   *  the scene stays night; S4's fill stays the dimmest of the five. */
  focus: [number, number, number];
  cInf: number;
  bimo?: BimoState | null;
  laras?: LarasState | null;
  dimas?: DimasState | null;
  wiryo?: WiryoState | null;
  penjual?: PenjualState | null;
  /** headlamp/phone cone target (the cone starts at Bimo's headlamp
   *  or at Dimas's phone — see coneFrom). */
  coneTo?: [number, number, number] | null;
  coneFrom?: "bimo-head" | "dimas-hand";
  /** subject-fill intensity override (default 2.6 in eworld13). */
  fillI?: number;
  /** photo-flash light position + intensity (the L13/L33 photo beats:
   *  a hard frontal flash from the phone). */
  flashAt?: [number, number, number] | null;
  flashI?: number;
};

export const STILLS13: PasarStill[] = [
  {
    // S1 — the L11 WIDE (zone D/A): the trio arrives in the vast empty
    // savanna of Pos Lima — a sea of grass under stars, Lawu's peak
    // closing the north, NOBODY else there. Deep focus by the new
    // rule: the focal point sits at the trio's own depth (≈19 m along
    // the view axis) with a gentle cInf 3, so the hikers are exactly
    // as sharp as the grass around them; only the far peak card
    // softens. Bimo's headlamp throws the one cone of light.
    name: "S1-wide-sabana-L11",
    cam: { pos: [2.2, 2.7, 3.5], look: [0.2, 2.0, 34], fov: 52 },
    focus: [0.5, 1.5, 20.5], cInf: 3,
    bimo: { x: 0.2, z: 20.5, yaw: 0.15, pose: "walk", phase: 0.3, blink: 5 },
    laras: { x: 1.5, z: 19.6, yaw: 0.05, pose: "walk", phase: 0.55, blink: 7 },
    dimas: { x: -1.2, z: 19.9, yaw: 0.3, pose: "walk", phase: 0.8, blink: 9 },
    coneTo: [0.4, 0.7, 27], coneFrom: "bimo-head",
  },
  {
    // S2 — the L05 DIALOGUE (zone B): at the warung counter, Pak Wiryo
    // lays down the rules with NO explanation; the three listen.
    // Wiryo behind the counter (x −5.2 warung, counter front −3.92),
    // the trio on the clearing side facing west. EVERY face readable
    // (the dialogue rule); the warm warung lamp is the key. Focus ON
    // the counter plane, gentle cInf — nobody in the group may be
    // softer than the warung behind them. (First pass failed: the
    // camera sat north-east and the warung's north side wall filled
    // the frame, Dimas stood ON the bench — the camera now sits
    // SOUTH-EAST, clear of the wall, and the trio stands east of the
    // counter, off the bench.)
    name: "S2-dialog-basecamp-L05",
    cam: { pos: [1.6, 1.95, -16.9], look: [-4.35, 1.3, -22.3], fov: 47 },
    focus: [-4.0, 1.4, -22.0], cInf: 3.5, fillI: 3.4,
    wiryo: { x: -4.75, z: -22.1, yaw: 1.62, pose: "talk", headYaw: 0.2, blink: 3 },
    bimo: { x: -3.15, z: -21.5, yaw: -1.75, pose: "stand", headYaw: 0.35, blink: 5 },
    laras: { x: -2.95, z: -22.85, yaw: -1.4, pose: "stand", headYaw: 0.45, blink: 7 },
    dimas: { x: -3.3, z: -20.3, yaw: -1.95, pose: "stand", headYaw: 0.15, blink: 9 },
  },
  {
    // S3 — the L13 PHOTO (zone D): the three huddle in the empty
    // savanna and Dimas stretches his phone out for the group photo;
    // the flash fires. Camera sits just south of the phone, so the
    // shot reads AS the photo being taken: three faces lit hard by
    // the flash, Bimo laughing "pasarnya sedang tutup". Focus ON the
    // faces' plane.
    name: "S3-foto-bertiga-L13",
    cam: { pos: [0.3, 1.62, 16.9], look: [0.25, 1.33, 22.05], fov: 50 },
    focus: [0.25, 1.38, 21.95], cInf: 3,
    bimo: { x: 0.0, z: 22.05, yaw: 3.05, pose: "laugh", headYaw: -0.1, blink: 5 },
    laras: { x: 0.78, z: 22.2, yaw: 2.95, pose: "foto", headYaw: 0.05, blink: 7 },
    dimas: { x: -0.68, z: 21.95, yaw: 3.2, pose: "selfie", blink: 9 },
    flashAt: [-0.5, 1.5, 20.7], flashI: 14,
  },
  {
    // S4 — THE JUMPSCARE (L24) = JUMPSCARE13: Bimo turns — and the
    // seller is ALREADY standing in front of his face (0.7 m), level,
    // pale, his right arm extended offering a LEAF. Bimo's headlamp
    // rakes across the lurik shirt into the pale face. Camera DUE
    // WEST of the pair, on the perpendicular axis (first pass failed:
    // a southern camera saw only the seller's BACK — two figures
    // facing each other must be shot from the side): Bimo frame-right
    // in ¾ profile facing south-west, frozen mid-turn, eyes wide; the
    // seller frame-left in ¾ profile facing north-west, FULL and
    // unobstructed, his face readable at a glance — ikat kepala,
    // lurik, bakul at his side, the leaf on his extended hand BETWEEN
    // the two faces. Focus ON the seller's face, cInf 2.4; fill DIM
    // (0.9) + the cold rim behind the seller so the pale figure
    // separates from the night.
    name: "S4-JUMPSCARE-L24",
    cam: { pos: [-2.7, 1.5, 21.55], look: [0.52, 1.42, 21.62], fov: 46 },
    focus: [0.55, 1.48, 21.3], cInf: 2.4, fillI: 2.1,
    bimo: { x: 0.5, z: 22.0, yaw: 3.45, pose: "frozen", tremble: 0.7, headYaw: -0.25, headPitch: -0.05, blink: 5 },
    penjual: { x: 0.55, z: 21.28, yaw: -0.28, pose: "tawarkan", blink: 11 },
    coneTo: [0.75, 1.35, 19.6], coneFrom: "bimo-head",
  },
  {
    // S5 — the L33 PHOTO (zone I): the photo itself, seen as the
    // phone captured it — the three close together, flash-lit… and
    // behind Laras's shoulder the FOURTH figure stands in the dark,
    // one hand raised, offering. Camera at the phone (Dimas's arm
    // enters the frame's lower-left corner). The seller is dimmer
    // than the trio (he stood at the flash's edge) but his pale face
    // and raised hand must still READ. Focus ON the group's plane.
    name: "S5-foto-empat-L33",
    cam: { pos: [-0.45, 1.55, 18.3], look: [0.22, 1.32, 22.4], fov: 55 },
    focus: [0.25, 1.36, 22.2], cInf: 3,
    bimo: { x: 0.02, z: 22.2, yaw: 3.1, pose: "stand", headYaw: -0.05, blink: 5 },
    laras: { x: 0.68, z: 22.3, yaw: 3.0, pose: "foto", blink: 7 },
    dimas: { x: -0.62, z: 22.05, yaw: 3.25, pose: "selfie", blink: 9 },
    penjual: { x: 1.28, z: 23.0, yaw: 3.05, pose: "foto", blink: 11 },
    flashAt: [-0.35, 1.5, 20.6], flashI: 13,
  },
];

/** still spec per stills-render frame index (0..4). */
export const stillAt13 = (f: number): PasarStill =>
  STILLS13[Math.max(0, Math.min(STILLS13.length - 1, f))];

/** the designed jumpscare still — Fase C's planner must reproduce
 *  this exact staging on L24's first frame (the Ep.11/Ep.12 pattern):
 *  Bimo turns from the L23 hening and the seller is already there,
 *  0.7 m in front of his face, leaf extended; sting + camera jolt land
 *  on the same frame at mix. */
export const JUMPSCARE13 = STILLS13[3];

// ================= EPISODE PLANNER (33 lines, timing13) ============
// The Ep.12 story12 pattern: LB/LE timing, sub-shot grammar, keyed
// LOCKED cameras with hard cuts (no drift, no tracking). Every line is
// ACTED — the trio walks the trail up to Pos Lima, photographs the
// empty savanna, hears the invisible market close in, answers it
// (Laras right, Bimo wrong), freezes in the hening, and meets the
// seller face to face; Wiryo explains the twist back at the warung.
// Geography is LOCKED in STAGING.md: basecamp z −31..−13 (warung west,
// counter front x −3.92, Wiryo x ≈ −4.75), trail S (0.8,−15) → (0.4,9),
// savanna z +8..+84, market point ≈ (0.5, +22), Lawu peak card z +135.
// Zones A–I ALL used, moving with the narration (user rule 2 Dec
// 23:12). The episode's ONE zoom exception: the L24 camera JOLT
// (see camAt13). Locked stills reproduced: L11a = S1, L13a = S3
// (camera widened per the Fase-C planner note: Dimas's arm + phone
// must stay in frame), L24 = S4/JUMPSCARE13, L33a = S5.
// THE VOICE comes from the SOUTH (z < 22, the trail side): Laras
// answers toward it (L18), Bimo bargains toward it (L20), then throws
// WITHOUT facing it (L22, facing north) — so L23's slow turn ends
// facing south, straight into the seller (S4).
// Camera mirror rule (STAGING): looking north (+z), EAST (+x) is LEFT
// in frame, WEST is RIGHT. Group ±2 m needs camera ≥4.5 m + fov ≥50.
import { LB, LE, TOTAL } from "./timing13";

export type V3 = [number, number, number];
export const FPS13 = 30;
export { TOTAL };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const lineAt13 = (f: number) => { let s = 0; for (let i = 0; i < 33; i++) if (f >= LB[i]) s = i; return s; };
export const lineU13 = (f: number) => { const i = lineAt13(f); return clamp01((f - LB[i]) / Math.max(1, LE[i] - LB[i])); };

// sub-shot cuts inside each line (2 per line; L13 gets 3, L24 is ONE locked shot)
const FRACS13: Record<number, number[]> = {
  0: [0.5], 1: [0.5], 2: [0.5], 3: [0.5], 4: [0.5],
  5: [0.5], 6: [0.5], 7: [0.5], 8: [0.5], 9: [0.5],
  10: [0.5], 11: [0.5], 12: [0.33, 0.66], 13: [0.5], 14: [0.5],
  15: [0.5], 16: [0.5], 17: [0.5], 18: [0.5], 19: [0.5],
  20: [0.5], 21: [0.5], 22: [0.5],
  23: [], // L24 JUMPSCARE: one locked shot (S4/JUMPSCARE13), never cut
  24: [0.5], 25: [0.5], 26: [0.5], 27: [0.5], 28: [0.5],
  29: [0.5], 30: [0.5], 31: [0.5], 32: [0.5],
};
export const subAt13 = (f: number): { line: number; sub: number; u: number } => {
  const i = lineAt13(f), u = lineU13(f);
  const fr = FRACS13[i] ?? [0.5];
  let sub = 0; for (const c of fr) if (u >= c) sub++;
  const bounds = [0, ...fr, 1];
  return { line: i, sub, u: (u - bounds[sub]) / (bounds[sub + 1] - bounds[sub]) };
};

/** ambient-motion gate: 0 across the L23b hening and the 56-frame hold
 *  gap before L24 — breath, tremble, head drift all freeze with the
 *  savanna (the designed silence before the scare). */
export const swayAt13 = (f: number) => {
  const { line, sub } = subAt13(f);
  if (line === 22 && sub === 1) return 0.0;
  if (f > LE[22] && f < LB[23]) return 0.0;
  return 1;
};
const AMBT13: number[] = (() => { const out = [0]; for (let f = 1; f <= TOTAL + 1; f++) out.push(out[f - 1] + swayAt13(f - 1) / FPS13); return out; })();
export const ambT13 = (f: number) => AMBT13[Math.max(0, Math.min(TOTAL, Math.floor(f)))];

// ---------------- helpers ----------------
/** linear walk from A to B across a sub-shot: position, travel yaw and a
 *  distance-driven gait phase (~1.05 m per full cycle, Ep.10 walkTo). */
const walkTo = (ax: number, az: number, bx: number, bz: number, u: number, y = 0) => {
  const x = lerp(ax, bx, u), z = lerp(az, bz, u);
  const dist = Math.hypot(bx - ax, bz - az);
  return { x, z, y, yaw: Math.atan2(bx - ax, bz - az), phase: (dist * u / 1.05) % 1 };
};

// ---------------- stage state ----------------
export type EpStage13 = {
  bimo?: BimoState;
  laras?: LarasState;
  dimas?: DimasState;
  wiryo?: WiryoState;
  penjual?: PenjualState;
  /** headlamp cone target (from Bimo's headlamp; cone OFF on the two
   *  photo beats L13/L33, where the flash owns the light). */
  coneTo?: V3 | null;
  /** photo-flash light position + intensity (first 8 frames of the
   *  L13a / L33a sub-shot only — a burst, not a held light). */
  flashAt?: V3 | null;
  flashI?: number;
  /** subject-fill intensity override (default 2.6 in eworld13). */
  fillI?: number;
};
const B = (x: number, z: number, yaw: number, pose: BimoState["pose"], extra: Partial<BimoState> = {}): BimoState =>
  ({ x, z, yaw, pose, ...extra });
const L = (x: number, z: number, yaw: number, pose: LarasState["pose"], extra: Partial<LarasState> = {}): LarasState =>
  ({ x, z, yaw, pose, ...extra });
const D = (x: number, z: number, yaw: number, pose: DimasState["pose"], extra: Partial<DimasState> = {}): DimasState =>
  ({ x, z, yaw, pose, ...extra });
const W = (x: number, z: number, yaw: number, pose: WiryoState["pose"], extra: Partial<WiryoState> = {}): WiryoState =>
  ({ x, z, yaw, pose, ...extra });
const P = (x: number, z: number, yaw: number, pose: PenjualState["pose"], extra: Partial<PenjualState> = {}): PenjualState =>
  ({ x, z, yaw, pose, ...extra });

// shared posts (STAGING.md geography)
const WIRYO = { x: -4.75, z: -22.1 };   // behind the counter
const TRIO_B = { x: -3.15, z: -21.5 };  // Bimo, east of the counter
const TRIO_L = { x: -2.95, z: -22.85 }; // Laras
const TRIO_D = { x: -3.3, z: -20.3 };   // Dimas
const SAV_B = { x: 0.0, z: 22.0 };      // Bimo at the market point
const SAV_L = { x: 1.1, z: 21.7 };      // Laras
const SAV_D = { x: -1.0, z: 21.9 };     // Dimas
/** headlamp throw: 4.5 m ahead of Bimo in his facing direction. */
const coneAhead = (b: BimoState): V3 => {
  const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
  return [b.x + fx * 4.5, 0.9, b.z + fz * 4.5];
};

export const stageAt13 = (f: number): EpStage13 => {
  const i = lineAt13(f), { sub, u } = subAt13(f), lu = lineU13(f);
  const st: EpStage13 = {};
  switch (i) {
    case 0: // L01: the wide empty savanna — the market is heard, nothing is seen
    case 1: // L02: the savanna is EMPTY — no actors, the grass and stones only
      break;
    case 2: // L03: Wiryo asks — "rombongan kalian bertiga saja?"
      st.wiryo = W(WIRYO.x, WIRYO.z, 1.62, "talk", { headYaw: sub === 0 ? 0.2 : 0.3, blink: 3 });
      st.bimo = B(TRIO_B.x, TRIO_B.z, -1.75, "stand", { headYaw: sub === 0 ? 0.35 : 0.2, blink: 5 });
      st.laras = L(TRIO_L.x, TRIO_L.z, -1.4, "stand", { headYaw: 0.45, blink: 7 });
      st.dimas = D(TRIO_D.x, TRIO_D.z, -1.95, "stand", { headYaw: 0.15, blink: 9 });
      break;
    case 3: // L04: "Bertiga itu ganjil... digenapkan di atas" — Wiryo points up the trail
      st.wiryo = W(WIRYO.x, WIRYO.z, 1.62, sub === 0 ? "talk" : "tunjuk", { headYaw: -0.1, headPitch: sub === 1 ? -0.15 : 0, blink: 3 });
      st.bimo = B(TRIO_B.x, TRIO_B.z, -1.75, "stand", { headYaw: sub === 0 ? 0.25 : -0.2, blink: 5 });
      st.laras = L(TRIO_L.x, TRIO_L.z, -1.4, "stand", { headYaw: 0.45, blink: 7 });
      st.dimas = D(TRIO_D.x, TRIO_D.z, -1.95, "stand", { headYaw: 0.15, blink: 9 });
      break;
    case 4: // L05: the rules — answer as if buying, throw money toward the voice
      st.wiryo = W(WIRYO.x, WIRYO.z, 1.62, "talk", { headYaw: sub === 0 ? -0.2 : 0.2, blink: 3 });
      st.bimo = B(TRIO_B.x, TRIO_B.z, -1.75, "stand", { headYaw: sub === 0 ? 0.25 : 0.3, blink: 5 });
      st.laras = L(TRIO_L.x, TRIO_L.z, -1.4, "stand", { headYaw: 0.45, blink: 7 });
      st.dimas = D(TRIO_D.x, TRIO_D.z, -1.95, "stand", { headYaw: 0.15, blink: 9 });
      break;
    case 5: // L06: "Jangan menawar, jangan mengabaikan" — the rules sink in
      st.wiryo = W(WIRYO.x, WIRYO.z, 1.62, "talk", { headYaw: sub === 0 ? 0.2 : -0.3, blink: 3 });
      st.bimo = B(TRIO_B.x, TRIO_B.z, -1.75, "stand", { headYaw: sub === 0 ? 0.3 : -0.2, blink: 5 });
      st.laras = L(TRIO_L.x, TRIO_L.z, -1.4, "stand", { headYaw: sub === 0 ? 0.3 : 0.45, blink: 7 });
      st.dimas = D(TRIO_D.x, TRIO_D.z, -1.95, "stand", { headYaw: 0.15, blink: 9 });
      break;
    case 6: // L07: Bimo LAUGHS the market off — "pasar tanpa penjual kok harus pakai aturan"
      st.wiryo = W(WIRYO.x, WIRYO.z, 1.62, "stand", { headYaw: -0.2, blink: 3 });
      st.bimo = B(TRIO_B.x, TRIO_B.z, -1.75, "laugh", { headYaw: sub === 0 ? 0.25 : 0.35, blink: 5 });
      st.laras = L(TRIO_L.x, TRIO_L.z, -1.4, "stand", { headYaw: 0.3, blink: 7 });
      st.dimas = D(TRIO_D.x, TRIO_D.z, -1.95, "stand", { headYaw: 0.15, blink: 9 });
      break;
    case 7: // L08: "akal-akalan warung" — Bimo's skepticism, Laras uneasy
      st.wiryo = W(WIRYO.x, WIRYO.z, 1.62, "stand", { headYaw: -0.3, blink: 3 });
      st.bimo = B(TRIO_B.x, TRIO_B.z, -1.75, "stand", { headYaw: sub === 0 ? 0.2 : 0.4, blink: 5 });
      st.laras = L(TRIO_L.x, TRIO_L.z, -1.4, "stand", { headYaw: sub === 0 ? 0.2 : 0.45, blink: 7 });
      st.dimas = D(TRIO_D.x, TRIO_D.z, -1.95, "stand", { headYaw: 0.15, blink: 9 });
      break;
    case 8: { // L09: the three climb at night, chasing the sunrise — trail z −14 → −4
      const w = sub === 0 ? walkTo(0.8, -14, 0.5, -9, u) : walkTo(0.5, -9, 0.2, -4, u);
      st.bimo = B(w.x, w.z, w.yaw, "walk", { phase: w.phase });
      const wl = sub === 0 ? walkTo(1.6, -14.9, 1.3, -9.9, u) : walkTo(1.3, -9.9, 1.0, -4.9, u);
      st.laras = L(wl.x, wl.z, wl.yaw, "walk", { phase: wl.phase });
      const wd = sub === 0 ? walkTo(-0.2, -15.2, -0.5, -10.2, u) : walkTo(-0.5, -10.2, -0.8, -5.2, u);
      st.dimas = D(wd.x, wd.z, wd.yaw, "walk", { phase: wd.phase });
      st.coneTo = coneAhead(st.bimo);
      break;
    }
    case 9: { // L10: Bimo RECORDS the whole way, out to prove the market isn't there — trail z −4 → +6
      const w = sub === 0 ? walkTo(0.2, -4, -0.2, 1, u) : walkTo(-0.2, 1, 0.4, 6, u);
      st.bimo = B(w.x, w.z, w.yaw, "record", { phase: w.phase });
      const wl = sub === 0 ? walkTo(1.0, -4.9, 0.6, 0.1, u) : walkTo(0.6, 0.1, 1.2, 5.1, u);
      st.laras = L(wl.x, wl.z, wl.yaw, "walk", { phase: wl.phase });
      const wd = sub === 0 ? walkTo(-0.8, -5.2, -1.2, -0.2, u) : walkTo(-1.2, -0.2, -0.6, 4.8, u);
      st.dimas = D(wd.x, wd.z, wd.yaw, "walk", { phase: wd.phase });
      st.coneTo = coneAhead(st.bimo);
      break;
    }
    case 10: // L11: past midnight, they reach the empty savanna of Pos Lima — S1 EXACT, then closer
      if (sub === 0) {
        st.bimo = B(0.2, 20.5, 0.15, "walk", { phase: 0.3, blink: 5 });
        st.laras = L(1.5, 19.6, 0.05, "walk", { phase: 0.55, blink: 7 });
        st.dimas = D(-1.2, 19.9, 0.3, "walk", { phase: 0.8, blink: 9 });
      } else {
        const w = walkTo(0.2, 20.5, 0.2, 21.8, u);
        st.bimo = B(w.x, w.z, w.yaw, "walk", { phase: w.phase });
        const wl = walkTo(1.5, 19.6, 1.4, 20.9, u);
        st.laras = L(wl.x, wl.z, wl.yaw, "walk", { phase: wl.phase });
        const wd = walkTo(-1.2, 19.9, -1.1, 21.2, u);
        st.dimas = D(wd.x, wd.z, wd.yaw, "walk", { phase: wd.phase });
      }
      st.coneTo = coneAhead(st.bimo);
      break;
    case 11: // L12: only wind, scattered stones, dark as far as the eye can see
      st.bimo = B(SAV_B.x, SAV_B.z, 0.15, "stand", { headYaw: sub === 0 ? -0.3 : 0.3, blink: 5 });
      st.laras = L(SAV_L.x, SAV_L.z, 0.05, "stand", { headYaw: sub === 0 ? 0.3 : -0.3, blink: 7 });
      st.dimas = D(SAV_D.x, SAV_D.z, 0.3, "stand", { headYaw: sub === 0 ? -0.2 : 0.2, blink: 9 });
      st.coneTo = coneAhead(st.bimo);
      break;
    case 12: // L13: the group photo with the phone flash — S3 staging, then the laugh + the review
      if (sub === 0) {
        st.bimo = B(0.0, 22.05, 3.05, "laugh", { headYaw: -0.1, blink: 5 });
        st.laras = L(0.78, 22.2, 2.95, "foto", { headYaw: 0.05, blink: 7 });
        st.dimas = D(-0.68, 21.95, 3.2, "selfie", { blink: 9 });
        // the flash burst: first 8 frames of the sub-shot only
        if (f < LB[12] + 8) { st.flashAt = [-0.5, 1.5, 20.7]; st.flashI = 14; }
      } else if (sub === 1) {
        st.bimo = B(0.0, 22.05, 3.05, "laugh", { headYaw: -0.1, blink: 5 });
        st.laras = L(0.78, 22.2, 2.95, "foto", { headYaw: 0.05, blink: 7 });
        st.dimas = D(-0.68, 21.95, 3.2, "selfie", { blink: 9 });
      } else {
        st.bimo = B(0.0, 22.05, 3.05, "stand", { headYaw: 0.2, blink: 5 });
        st.laras = L(0.78, 22.2, 2.95, "foto", { headYaw: 0.05, blink: 7 });
        st.dimas = D(-0.68, 21.95, 3.2, "foto", { blink: 9 });
      }
      break;
    case 13: // L14: from the middle of the savanna, the market crowd is heard — nobody there
      st.bimo = B(SAV_B.x, SAV_B.z, 0.15, "stand", { headYaw: sub === 0 ? -0.3 : 0.3, blink: 5 });
      st.laras = L(SAV_L.x, SAV_L.z, 0.05, "dengar", { headYaw: sub === 0 ? -0.4 : 0.4, blink: 7 });
      st.dimas = D(SAV_D.x, SAV_D.z, 0.3, "stand", { headYaw: sub === 0 ? 0.2 : -0.2, blink: 9 });
      st.coneTo = coneAhead(st.bimo);
      break;
    case 14: // L15: coins, scales, haggling — the savanna stays empty
      st.bimo = B(SAV_B.x, SAV_B.z, 0.15, "record", { headYaw: sub === 0 ? -0.2 : 0.2, blink: 5 });
      st.laras = L(SAV_L.x, SAV_L.z, 0.05, "dengar", { headYaw: sub === 0 ? 0.4 : -0.4, blink: 7 });
      st.dimas = D(SAV_D.x, SAV_D.z, 0.3, "stand", { headYaw: sub === 0 ? -0.2 : 0.2, blink: 9 });
      st.coneTo = coneAhead(st.bimo);
      break;
    case 15: // L16: the crowd sounds closer, surrounding them from every direction
      st.bimo = B(SAV_B.x, SAV_B.z, 0.15, "stand", { headYaw: sub === 0 ? -0.4 : 0.4, blink: 5 });
      st.laras = L(SAV_L.x, SAV_L.z, 0.05, "dengar", { headYaw: sub === 0 ? 0.4 : -0.4, blink: 7 });
      st.dimas = D(SAV_D.x, SAV_D.z, 0.3, "stand", { headYaw: sub === 0 ? 0.3 : -0.3, blink: 9 });
      st.coneTo = coneAhead(st.bimo);
      break;
    case 16: // L17: one voice asks, very close — "Beli apa, Dik?" (from the south)
      st.bimo = B(SAV_B.x, SAV_B.z, 0.15, "stand", { headYaw: sub === 0 ? 0.3 : 0.5, blink: 5 });
      st.laras = L(SAV_L.x, SAV_L.z, 0.05, "dengar", { headYaw: sub === 0 ? 0.5 : 0.6, headPitch: -0.05, blink: 7 });
      st.dimas = D(SAV_D.x, SAV_D.z, 0.3, "stand", { headYaw: sub === 0 ? 0.2 : 0.4, blink: 9 });
      st.coneTo = coneAhead(st.bimo);
      break;
    case 17: // L18: Laras answers CORRECTLY — leaf in her left hand, coin thrown south
      if (sub === 0) {
        st.laras = L(1.1, 21.2, 3.1, "lempar", { blink: 7 });
        st.bimo = B(SAV_B.x, SAV_B.z, 0.15, "stand", { headYaw: 0.4, blink: 5 });
        st.dimas = D(SAV_D.x, SAV_D.z, 0.3, "stand", { headYaw: 0.3, blink: 9 });
      } else {
        st.laras = L(1.1, 21.2, 3.1, "stand", { headYaw: -0.2, blink: 7 });
        st.bimo = B(SAV_B.x, SAV_B.z, 0.15, "stand", { headYaw: 0.4, blink: 5 });
        st.dimas = D(SAV_D.x, SAV_D.z, 0.3, "stand", { headYaw: 0.3, blink: 9 });
      }
      st.coneTo = coneAhead(st.bimo);
      break;
    case 18: // L19: the crowd passes Laras by, as if she has finished shopping
      st.laras = L(1.1, 21.2, 3.1, "stand", { headYaw: sub === 0 ? -0.3 : 0.2, blink: 7 });
      st.bimo = B(SAV_B.x, SAV_B.z, 0.15, "stand", { headYaw: sub === 0 ? 0.3 : -0.3, blink: 5 });
      st.dimas = D(SAV_D.x, SAV_D.z, 0.3, "stand", { headYaw: sub === 0 ? 0.2 : -0.2, blink: 9 });
      st.coneTo = coneAhead(st.bimo);
      break;
    case 19: // L20: Bimo BARGAINS — "Kok mahal, kurangilah sedikit." (facing the voice, south)
      st.bimo = B(SAV_B.x, SAV_B.z, 3.1, "bargain", { headYaw: sub === 0 ? 0.1 : -0.15, blink: 5 });
      st.laras = L(SAV_L.x, SAV_L.z, 0.05, "dengar", { headYaw: sub === 0 ? -0.4 : -0.5, blink: 7 });
      st.dimas = D(SAV_D.x, SAV_D.z, 0.3, "stand", { headYaw: sub === 0 ? -0.3 : -0.4, blink: 9 });
      st.coneTo = coneAhead(st.bimo);
      break;
    case 20: // L21: at once the crowd around Bimo stops — every seller turned to him
      st.bimo = B(SAV_B.x, SAV_B.z, 3.1, "stand", { headYaw: sub === 0 ? -0.3 : 0.3, blink: 5 });
      st.laras = L(SAV_L.x, SAV_L.z, 0.05, "stand", { headYaw: -0.4, blink: 7 });
      st.dimas = D(SAV_D.x, SAV_D.z, 0.3, "stand", { headYaw: -0.3, blink: 9 });
      st.coneTo = coneAhead(st.bimo);
      break;
    case 21: // L22: he throws his money laughing, WITHOUT facing the voice (facing north)
      if (sub === 0) {
        st.bimo = B(SAV_B.x, SAV_B.z, 0.1, "throw", { blink: 5 });
        st.laras = L(SAV_L.x, SAV_L.z, 0.05, "dengar", { headYaw: -0.5, blink: 7 });
        st.dimas = D(SAV_D.x, SAV_D.z, 0.3, "stand", { headYaw: -0.3, blink: 9 });
      } else {
        st.bimo = B(SAV_B.x, SAV_B.z, 0.2, "laugh", { blink: 5 });
        st.laras = L(SAV_L.x, SAV_L.z, 0.05, "stand", { headYaw: -0.5, blink: 7 });
        st.dimas = D(SAV_D.x, SAV_D.z, 0.3, "frozen", { blink: 9 });
      }
      st.coneTo = coneAhead(st.bimo);
      break;
    case 22: // L23: HENING — Bimo turns slowly; the hold freezes him mid-turn (sway 0)
      if (sub === 0) {
        st.bimo = B(0.5, 22.0, lerp(0.2, 1.2, smooth(u)), "stand", { headYaw: lerp(0, -0.4, smooth(u)), headPitch: lerp(0.1, -0.05, smooth(u)), blink: 5 });
        st.laras = L(SAV_L.x, SAV_L.z, 0.05, "stand", { headYaw: -0.4, blink: 7 });
        st.dimas = D(SAV_D.x, SAV_D.z, 0.3, "frozen", { blink: 9 });
        st.coneTo = coneAhead(st.bimo);
      } else {
        // the designed hening: frozen at the jumpscare body pose, seller NOT yet there
        st.bimo = B(0.5, 22.0, 3.45, "frozen", { tremble: 0.7, headYaw: -0.25, headPitch: -0.05, blink: 5 });
        st.laras = L(SAV_L.x, SAV_L.z, 0.05, "stand", { headYaw: -0.4, blink: 7 });
        st.dimas = D(SAV_D.x, SAV_D.z, 0.3, "frozen", { blink: 9 });
        // headlamp now rakes the empty grass where the seller will appear
        st.coneTo = [0.75, 1.35, 19.6];
      }
      break;
    case 23: // L24 JUMPSCARE — S4 EXACT: the seller is ALREADY there, 0.7 m from Bimo's face
      st.bimo = B(0.5, 22.0, 3.45, "frozen", { tremble: 0.7, headYaw: -0.25, headPitch: -0.05, blink: 5 });
      st.penjual = P(0.55, 21.28, -0.28, "tawarkan", { blink: 11 });
      st.coneTo = [0.75, 1.35, 19.6];
      st.fillI = 2.1;
      break;
    case 24: // L25: Bimo falls back, Laras drags him away from the middle of the savanna
      if (sub === 0) {
        st.bimo = B(0.5, 22.0, 0.2, "jatuh", { tremble: 0.5, blink: 5 });
        st.laras = L(1.1, 21.7, 3.1, "tarik", { blink: 7 });
        st.dimas = D(SAV_D.x, SAV_D.z, 0.3, "frozen", { blink: 9 });
      } else {
        st.bimo = B(0.5, 21.0, 0.2, "jatuh", { tremble: 0.5, blink: 5 });
        st.laras = L(1.1, 20.6, 3.1, "tarik", { blink: 7 });
        const wd = walkTo(-1.0, 21.9, -0.9, 20.4, u);
        st.dimas = D(wd.x, wd.z, wd.yaw, "walk", { phase: wd.phase });
      }
      st.coneTo = coneAhead(st.bimo);
      break;
    case 25: { // L26: behind them the market is heard again, slowly receding — they walk south
      const w = sub === 0 ? walkTo(0.5, 21.0, 0.45, 18.5, u) : walkTo(0.45, 18.5, 0.4, 16.0, u);
      st.bimo = B(w.x, w.z, w.yaw, "walk", { phase: w.phase, headYaw: sub === 1 ? -0.4 : 0 });
      const wl = sub === 0 ? walkTo(1.1, 20.6, 1.05, 18.1, u) : walkTo(1.05, 18.1, 1.0, 15.6, u);
      st.laras = L(wl.x, wl.z, wl.yaw, "walk", { phase: wl.phase, headYaw: sub === 1 ? -0.4 : 0 });
      const wd = sub === 0 ? walkTo(-0.9, 20.4, -0.85, 17.9, u) : walkTo(-0.85, 17.9, -0.8, 15.4, u);
      st.dimas = D(wd.x, wd.z, wd.yaw, "walk", { phase: wd.phase });
      st.coneTo = coneAhead(st.bimo);
      break;
    }
    case 26: // L27: Wiryo explains — Laras survived because she bought correctly, to the end
      st.wiryo = W(WIRYO.x, WIRYO.z, 1.62, "talk", { headYaw: sub === 0 ? 0.2 : -0.2, blink: 3 });
      st.bimo = B(TRIO_B.x, TRIO_B.z, -1.75, "stand", { headYaw: sub === 0 ? 0.25 : 0.3, blink: 5 });
      st.laras = L(TRIO_L.x, TRIO_L.z, -1.4, "stand", { headYaw: 0.45, blink: 7 });
      st.dimas = D(TRIO_D.x, TRIO_D.z, -1.95, "stand", { headYaw: 0.15, blink: 9 });
      break;
    case 27: // L28: bargaining means a serious buyer — so the seller comes to serve you face to face
      st.wiryo = W(WIRYO.x, WIRYO.z, 1.62, "talk", { headYaw: sub === 0 ? -0.2 : 0.2, blink: 3 });
      st.bimo = B(TRIO_B.x, TRIO_B.z, -1.75, "stand", { headYaw: sub === 0 ? 0.3 : -0.2, blink: 5 });
      st.laras = L(TRIO_L.x, TRIO_L.z, -1.4, "stand", { headYaw: 0.45, blink: 7 });
      st.dimas = D(TRIO_D.x, TRIO_D.z, -1.95, "stand", { headYaw: 0.15, blink: 9 });
      break;
    case 28: // L29: Bimo's money was found turned to leaves — there, leaves are money
      st.wiryo = W(WIRYO.x, WIRYO.z, 1.62, "talk", { headYaw: sub === 0 ? 0.2 : -0.3, blink: 3 });
      st.bimo = B(TRIO_B.x, TRIO_B.z, -1.75, "stand", { headYaw: sub === 0 ? -0.2 : 0.25, blink: 5 });
      st.laras = L(TRIO_L.x, TRIO_L.z, -1.4, "stand", { headYaw: 0.45, blink: 7 });
      st.dimas = D(TRIO_D.x, TRIO_D.z, -1.95, "stand", { headYaw: 0.15, blink: 9 });
      break;
    case 29: // L30: the odd group is always evened out — Dimas reviews the photo on his phone
      if (sub === 0) {
        st.wiryo = W(WIRYO.x, WIRYO.z, 1.62, "talk", { headYaw: 0.2, blink: 3 });
        st.bimo = B(TRIO_B.x, TRIO_B.z, -1.75, "stand", { headYaw: 0.3, blink: 5 });
        st.laras = L(TRIO_L.x, TRIO_L.z, -1.4, "stand", { headYaw: 0.45, blink: 7 });
        st.dimas = D(TRIO_D.x, TRIO_D.z, -1.95, "foto", { blink: 9 });
      } else {
        st.wiryo = W(WIRYO.x, WIRYO.z, 1.62, "stand", { headYaw: -0.2, blink: 3 });
        st.bimo = B(TRIO_B.x, TRIO_B.z, -1.75, "stand", { headYaw: 0.3, blink: 5 });
        st.laras = L(TRIO_L.x, TRIO_L.z, -1.4, "stand", { headYaw: 0.3, blink: 7 });
        st.dimas = D(TRIO_D.x, TRIO_D.z, -1.95, "foto", { blink: 9 });
      }
      break;
    case 30: { // L31: since then Bimo never climbs Lawu with an odd group — trail, counting heads
      const w = sub === 0 ? walkTo(0.8, -10, 0.5, -5, u) : walkTo(0.5, -5, 0.2, 0, u);
      st.bimo = B(w.x, w.z, w.yaw, "walk", { phase: w.phase, headYaw: sub === 1 ? -0.5 : 0 });
      const wl = sub === 0 ? walkTo(1.6, -10.9, 1.3, -5.9, u) : walkTo(1.3, -5.9, 1.0, -0.9, u);
      st.laras = L(wl.x, wl.z, wl.yaw, "walk", { phase: wl.phase });
      const wd = sub === 0 ? walkTo(-0.2, -11.2, -0.5, -6.2, u) : walkTo(-0.5, -6.2, -0.8, -1.2, u);
      st.dimas = D(wd.x, wd.z, wd.yaw, "walk", { phase: wd.phase });
      st.coneTo = coneAhead(st.bimo);
      break;
    }
    case 31: // L32: every voice offering, he answers buying and throws money toward it
      if (sub === 0) {
        st.bimo = B(SAV_B.x, SAV_B.z, 0.15, "stand", { headYaw: 0.4, blink: 5 });
        st.laras = L(SAV_L.x, SAV_L.z, 0.05, "stand", { headYaw: 0.3, blink: 7 });
        st.dimas = D(SAV_D.x, SAV_D.z, 0.3, "stand", { headYaw: 0.2, blink: 9 });
      } else {
        st.bimo = B(SAV_B.x, SAV_B.z, 3.1, "throw", { blink: 5 });
        st.laras = L(SAV_L.x, SAV_L.z, 0.05, "stand", { headYaw: -0.3, blink: 7 });
        st.dimas = D(SAV_D.x, SAV_D.z, 0.3, "stand", { headYaw: -0.2, blink: 9 });
      }
      st.coneTo = coneAhead(st.bimo);
      break;
    case 32: // L33: in that night's photo, the fourth figure raises a hand, as if offering wares
      if (sub === 0) {
        st.bimo = B(0.02, 22.2, 3.1, "stand", { headYaw: -0.05, blink: 5 });
        st.laras = L(0.68, 22.3, 3.0, "foto", { blink: 7 });
        st.dimas = D(-0.62, 22.05, 3.25, "selfie", { blink: 9 });
        st.penjual = P(1.28, 23.0, 3.05, "foto", { blink: 11 });
        if (f < LB[32] + 8) { st.flashAt = [-0.35, 1.5, 20.6]; st.flashI = 13; }
      } else {
        st.bimo = B(0.02, 22.2, 3.1, "stand", { headYaw: -0.05, blink: 5 });
        st.laras = L(0.68, 22.3, 3.0, "foto", { blink: 7 });
        st.dimas = D(-0.62, 22.05, 3.25, "selfie", { blink: 9 });
        st.penjual = P(1.28, 23.0, 3.05, "foto", { blink: 11 });
      }
      break;
  }
  return st;
};

// ---------------- cameras (LOCKED holds, hard cuts) ----------------
// Every key is a fixed post: position and look never move inside a shot.
// Portrait frame (1080x1920): horizontal half-FOV is only ~0.56x the
// vertical, so subjects must sit within ~13 deg of the look axis at
// fov 44-46 (the Ep.11 v2 lesson). One sanctioned exception: the L24
// jolt (camAt13) — see below. Dialogue posts (P1–P4) all sit SOUTH /
// SOUTH-EAST of the warung (STAGING: the north side wall swallows the
// frame from the north-east); L23b reuses the L24 post exactly, so the
// seller simply appears in the held frame at the cut (Ep.12 v3).
export type Cam13 = { pos: V3; look: V3; fov: number; roll: number };
type Key13 = { f: number; s: (f: number) => Cam13 };
const full13 = (c: Partial<Cam13> & { pos: V3; look: V3 }): Cam13 => ({ fov: 44, roll: 0, ...c });
const runKeys13 = (keys: Key13[], f: number): Cam13 => {
  let cur = full13(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) { if (f < keys[i].f) break; cur = full13(keys[i].s(f)); }
  return cur;
};
const START13 = new Map<string, number>();
for (let f = 0; f < TOTAL; f++) { const { line, sub } = subAt13(f); const k = line + ":" + sub; if (!START13.has(k)) START13.set(k, f); }
const S13 = (line: number, sub: number, s: Key13["s"]): Key13 => ({ f: START13.get(line + ":" + sub) ?? LB[line], s });
const hold13 = (pos: V3, look: V3, fov = 44): Key13["s"] => () => ({ pos, look, fov, roll: 0 });

// dialogue posts (warung, all from the south / south-east)
const P1 = (): Key13["s"] => hold13([-2.0, 1.7, -17.2], [-4.0, 1.3, -22.0], 48);   // side profile: Wiryo + trio face each other
const P2 = (): Key13["s"] => hold13([-2.2, 1.65, -19.6], [-4.75, 1.35, -22.1], 42); // Wiryo close, from the trio side
const P3 = (): Key13["s"] => hold13([-0.6, 1.6, -18.6], [-3.1, 1.3, -21.7], 44);   // trio close, from the south-east
const P4 = (): Key13["s"] => hold13([-1.2, 1.55, -19.2], [-3.0, 1.35, -22.2], 42); // Bimo/Laras close

const KEYS13: Key13[] = [
  S13(0, 0, hold13([0.5, 2.6, 10], [0.5, 1.8, 40], 54)),                 // L01a wide savanna: the market is heard, nothing is seen
  S13(0, 1, hold13([-2, 2.0, 10], [2, 1.5, 45], 56)),                    // L01b wider from the west, Lawu ahead — QC v2: camera at (-6,14) sat
  // 0.5 m from trail pine (-5.5,14), whose canopy covered the top 40% of the
  // frame for the whole shot; moved east/south clear of it, same wide look
  S13(1, 0, hold13([7, 2.4, 20], [-2, 1.6, 42], 54)),                    // L02a from the east: the savanna is empty — QC v1: camera at z 12 sat
  // directly behind trail pine (6,16), which filled the whole frame; moved
  // 8 m north past it (same look) so the frame is open savanna + mountains
  S13(1, 1, hold13([0, 1.2, 16], [0.5, 1.2, 30], 50)),                   // L02b low across the grass: stones, no sellers
  S13(2, 0, P1()),                                                        // L03a dialogue side: "rombongan kalian bertiga saja?"
  S13(2, 1, P2()),                                                        // L03b Wiryo close, asking
  S13(3, 0, P2()),                                                        // L04a Wiryo: "bertiga itu ganjil"
  S13(3, 1, P3()),                                                        // L04b trio listens — "digenapkan"
  S13(4, 0, P1()),                                                        // L05a the rules, side profile
  S13(4, 1, P2()),                                                        // L05b Wiryo close: answer as if buying
  S13(5, 0, P1()),                                                        // L06a "jangan menawar, jangan mengabaikan"
  S13(5, 1, P3()),                                                        // L06b trio close: the rules sink in
  S13(6, 0, P3()),                                                        // L07a Bimo laughs it off
  S13(6, 1, P4()),                                                        // L07b Bimo close, laughing
  S13(7, 0, P4()),                                                        // L08a Bimo: "akal-akalan warung"
  S13(7, 1, P3()),                                                        // L08b Laras uneasy beside him
  S13(8, 0, hold13([0.5, 1.8, 2], [0.2, 1.3, -10], 50)),                 // L09a the three climb toward the lens, up the trail
  S13(8, 1, hold13([1.5, 1.9, -18], [0, 1.3, -6], 50)),                  // L09b from behind: the gapura frames them
  S13(9, 0, hold13([7, 1.7, -1.5], [0, 1.3, -1.5], 54)),                   // L10a side profile east: Bimo records, walking north — QC v1: the first
  // east camera (4.5,-2) sat behind trail pine (3,1); a west-side try missed
  // Bimo because he is at z -4..+1 in L10 (not z -8 as first assumed). East
  // side at his TRUE mid-shot latitude (z -1.5), due west: Bimo centre-frame,
  // in frame most of the shot; pine (3,1) only grazes the right edge
  S13(9, 1, hold13([2.5, 1.6, 6], [0.2, 1.35, 0], 44)),                  // L10b front 3/4: phone up, proving it isn't there
  S13(10, 0, hold13([2.2, 2.7, 3.5], [0.2, 2.0, 34], 52)),               // L11a S1 EXACT: the wide arrival at Pos Lima
  S13(10, 1, hold13([-3.5, 1.9, 12], [0.3, 1.4, 21], 50)),               // L11b closer: they reach the market point
  S13(11, 0, hold13([0.5, 2.2, 8], [0.5, 1.6, 24], 54)),                 // L12a wide: only wind, stones, dark
  S13(11, 1, hold13([2.2, 1.6, 17], [0.2, 1.4, 22], 44)),                // L12b Bimo close, looking into the dark
  S13(12, 0, hold13([-0.3, 1.62, 16.4], [0.25, 1.33, 22.05], 54)),        // L13a S3 staging, WIDENED + pulled west: Dimas's arm + phone stay in frame
  S13(12, 1, hold13([1.8, 1.6, 18.5], [0.1, 1.35, 22.0], 44)),           // L13b Bimo laughs: "pasarnya sedang tutup"
  S13(12, 2, hold13([-2.0, 1.6, 18.0], [-0.68, 1.35, 21.95], 44)),       // L13c Dimas reviews the photo
  S13(13, 0, hold13([0.5, 2.4, 12], [0.3, 1.5, 22], 54)),                 // L14a wide: the crowd is heard from mid-savanna
  S13(13, 1, hold13([2.8, 1.6, 18.5], [1.1, 1.35, 21.7], 44)),           // L14b Laras close, listening
  S13(14, 0, hold13([-2.6, 1.7, 18.0], [0.0, 1.4, 22.0], 46)),           // L15a Bimo records the sound
  S13(14, 1, hold13([0.5, 2.2, 32], [0.3, 1.4, 22], 52)),                // L15b from the north: backs to the peak, market all around
  S13(15, 0, hold13([-5.5, 1.9, 21], [0.3, 1.4, 22], 50)),               // L16a from the west: it closes in
  S13(15, 1, hold13([5.5, 1.9, 23], [0.3, 1.4, 22], 50)),                // L16b from the east: surrounding them
  S13(16, 0, hold13([2.6, 1.6, 18.0], [1.1, 1.35, 21.7], 42)),           // L17a Laras hears the voice, very close
  S13(16, 1, hold13([-2.8, 1.7, 17.5], [0.5, 1.35, 21.8], 48)),          // L17b two-shot: both turn toward the voice
  S13(17, 0, hold13([2.4, 1.55, 17.8], [1.1, 1.3, 21.4], 44)),           // L18a Laras answers: leaf + coin toward the voice
  S13(17, 1, hold13([-3.0, 1.9, 16.5], [0.5, 1.35, 21.8], 50)),          // L18b wider: the crowd passes her by
  S13(18, 0, hold13([0.5, 2.0, 14], [0.5, 1.4, 22], 52)),                 // L19a wide: the market moves past them
  S13(18, 1, hold13([1.8, 1.6, 18.5], [0.0, 1.35, 22.0], 44)),           // L19b Bimo watches, still skeptical
  S13(19, 0, hold13([1.6, 1.6, 18.2], [0.0, 1.35, 22.0], 44)),           // L20a Bimo bargains, facing the voice
  S13(19, 1, hold13([-3.2, 1.9, 16.8], [0.3, 1.35, 21.9], 50)),          // L20b wider: Laras + Dimas react
  S13(20, 0, hold13([0.5, 1.9, 16.5], [0.2, 1.35, 22.0], 50)),           // L21a Bimo centre: the crowd stops, every seller turned to him
  S13(20, 1, hold13([2.0, 1.6, 18.8], [0.0, 1.4, 22.0], 42)),            // L21b Bimo close, head turning
  S13(21, 0, hold13([1.8, 1.65, 26.5], [0.0, 1.35, 22.0], 44)),          // L22a from the north: he throws without facing the voice
  S13(21, 1, hold13([2.8, 1.6, 26.0], [0.2, 1.35, 21.9], 46)),           // L22b laughing, back to the voice
  S13(22, 0, hold13([2.6, 1.6, 18.4], [0.4, 1.35, 22.0], 46)),           // L23a he turns slowly; the grass south of him is EMPTY
  S13(22, 1, hold13([-2.7, 1.5, 21.55], [0.52, 1.42, 21.62], 46)),        // L23b HOLD: same post as L24 — the seller will appear in this frame
  S13(23, 0, hold13([-2.7, 1.5, 21.55], [0.52, 1.42, 21.62], 46)),        // L24 S4 EXACT: the jumpscare frame
  S13(24, 0, hold13([2.8, 1.7, 18.2], [0.6, 1.0, 21.9], 48)),            // L25a Bimo down, Laras pulls
  S13(24, 1, hold13([-2.8, 1.8, 17.0], [0.4, 1.0, 21.0], 50)),           // L25b dragged south, Dimas retreats
  S13(25, 0, hold13([3.0, 1.9, 10], [0.4, 1.3, 18], 50)),                // L26a walking south toward the lens, market behind them
  S13(25, 1, hold13([5.0, 2.0, 14], [0.3, 1.3, 20], 52)),                // L26b from the east, looking back north
  S13(26, 0, P1()),                                                        // L27a Wiryo explains, side profile
  S13(26, 1, P2()),                                                        // L27b Wiryo close: Laras bought correctly
  S13(27, 0, P1()),                                                        // L28a bargaining = a serious buyer
  S13(27, 1, P3()),                                                        // L28b trio close: the seller comes to serve you
  S13(28, 0, P2()),                                                        // L29a Wiryo close: the money turned to leaves
  S13(28, 1, P1()),                                                        // L29b side: leaves are money there
  S13(29, 0, P3()),                                                        // L30a Dimas reviews the photo with the other two leaning in
  S13(29, 1, hold13([-1.8, 1.55, -18.4], [-3.3, 1.2, -20.3], 42)),        // L30b Dimas close: the photo now holds four people
  S13(30, 0, hold13([0.5, 1.8, 2], [0.2, 1.3, -7], 50)),                  // L31a trail again: Bimo leads, counting heads
  S13(30, 1, hold13([2.4, 1.6, -1], [0.2, 1.35, -5], 44)),                // L31b Bimo looks back at his even group
  S13(31, 0, hold13([2.6, 1.6, 18.2], [0.0, 1.35, 22.0], 44)),           // L32a he hears the voice again
  S13(31, 1, hold13([-2.4, 1.6, 18.4], [0.0, 1.35, 22.0], 44)),          // L32b he answers: coin thrown toward the voice
  S13(32, 0, hold13([-0.45, 1.55, 18.3], [0.22, 1.32, 22.4], 55)),        // L33a S5 EXACT: the photo itself — four people
  S13(32, 1, hold13([3.6, 1.5, 20.6], [1.0, 1.45, 22.9], 48)),          // L33b closer on the fourth figure: hand raised, offering — QC v1: at fov 42
  // the raised hand (1.54 m) sat half-cut at the frame's right edge; fov 48 +
  // look shifted toward the hand puts hand + face + Laras all inside the frame
];

/** THE sanctioned camera exception (user's clarified zoom rule, 1 Dec):
 *  a jolt is allowed ONLY at the jumpscare, with a stated purpose.
 *  Frame LB[23] itself stays pixel-identical to the approved S4 still
 *  (the lock: first frame == JUMPSCARE13); the flinch runs over the
 *  next 9 frames (LB[23]+1..+9), decaying — the camera operator's
 *  startled reaction to the figure already standing there. The sting
 *  (mix stage) lands exactly on LB[23]. */
export const camAt13 = (f: number): Cam13 => {
  const c = runKeys13(KEYS13, f);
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
type DofSubj = "bimo" | "laras" | "dimas" | "wiryo" | "penjual" | "mid" | "none";
const DOF_SUBJ: Record<number, DofSubj> = {
  0: "none", 1: "none", 2: "wiryo", 3: "wiryo", 4: "wiryo", 5: "wiryo",
  6: "bimo", 7: "bimo", 8: "bimo", 9: "bimo", 10: "mid", 11: "bimo",
  12: "mid", 13: "laras", 14: "bimo", 15: "mid", 16: "laras", 17: "laras",
  18: "mid", 19: "bimo", 20: "bimo", 21: "bimo", 22: "bimo", 23: "penjual",
  24: "bimo", 25: "mid", 26: "wiryo", 27: "wiryo", 28: "wiryo", 29: "dimas",
  30: "bimo", 31: "bimo", 32: "mid",
};
export const dofAt13 = (f: number): { cInf: number; focus: V3 } => {
  const { line, sub } = subAt13(f);
  const c = camAt13(f);
  // approved-still overrides (focus ON the still's subject plane)
  if (line === 10 && sub === 0) return { cInf: 3, focus: [0.5, 1.5, 20.5] };   // L11a = S1
  if (line === 12 && sub === 0) return { cInf: 3, focus: [0.25, 1.38, 21.95] }; // L13a = S3
  if (line === 23) return { cInf: 2.4, focus: [0.55, 1.48, 21.3] };            // L24 = S4 (seller's face)
  if (line === 32 && sub === 0) return { cInf: 3, focus: [0.25, 1.36, 22.2] }; // L33a = S5
  if (line === 32 && sub === 1) return { cInf: 3, focus: [1.28, 1.4, 23.0] };  // L33b: ON the fourth figure
  if (line === 24) return { cInf: 3.5, focus: [0.5, 0.8, sub === 0 ? 22.0 : 21.0] }; // L25: Bimo on the ground
  const st = stageAt13(f);
  const subj = DOF_SUBJ[line] ?? "mid";
  if (subj === "none") {
    // empty wide: focus 15 m out along the view axis (true depth-mid)
    const fwd: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
    const len = Math.hypot(fwd[0], fwd[1], fwd[2]) || 1;
    return { cInf: 3, focus: [c.pos[0] + (fwd[0] / len) * 15, c.pos[1] + (fwd[1] / len) * 15, c.pos[2] + (fwd[2] / len) * 15] };
  }
  const actors = [st.bimo, st.laras, st.dimas, st.wiryo, st.penjual].filter(Boolean) as { x: number; z: number }[];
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
