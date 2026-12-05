// Ep.12 "Keranda yang Tak Pernah Pulang Kosong" (Lampor) — staging
// source of truth, Fase A scope: the KEY STILLS (the full 33-line
// episode planner is appended in Fase C once the narration timing
// exists — timing comes from the audio, never the other way round).
//
// USER'S STANDING NOTES locked for this episode (2 Dec 23:12):
//  1. LOCATIONS MOVE with the narration — no single place dominates:
//     A wide desa + houses (L01–02) · B pos ronda (L03–05, L22, L27–30)
//     · C jalan memandang selatan (L06–08) · D titik tunggu Galih +
//     rumah padam satu-satu (L09–12) · E arah datang rombongan
//     (L13–16) · F depan rumah Pak Danu (L17–21, L31 pagi) · G tepi
//     jalan tiarap + keranda lewat di atas (L23–26) · H tanah tempat
//     Galih jatuh (L33). Every line is staged where its words happen.
//  2. The approved 33-line script is the FULL story — never trimmed
//     for runtime; length follows the content.
//  3. Horror must LAND; the L24 jumpscare is one designed beat:
//     tension build → HENING → the bearer is suddenly THERE in front
//     of Galih's face + classic sting + one-frame camera jolt, all
//     synced on the same frame (planner detail in Fase C).
//
// Window index map (vworld registration order — 16 windows):
//   0,1 west z−38 · 2 west z−24 · 3,4 west z−8 · 5,6 west z+8 ·
//   7 west z+24 · 8,9 east z−30 · 10 east z−14 · 11,12 PAK DANU (z+4) ·
//   13,14 east z+18 · 15 east z+34.
import type { GalihState } from "./galih3d";
import type { SastroState } from "./sastro3d";
import type { LamporState, BearerState } from "./lampor3d";
import { LB, LE, TOTAL } from "./timing12";

export type LamporStill = {
  name: string;
  rig: "MALAM" | "PAGI";
  cam: { pos: [number, number, number]; look: [number, number, number]; fov: number };
  focus: [number, number, number];
  cInf: number;
  winLit: boolean[];
  lampor?: LamporState | null;
  galih?: GalihState | null;
  sastro?: SastroState | null;
  bearer?: BearerState | null;
  /** phone-torch cone target (the cone starts at Galih's right hand) */
  coneTo?: [number, number, number] | null;
  /** subject-fill intensity override (default 2.6 in eworld12). */
  fillI?: number;
};

const ALL_OFF = Array.from({ length: 16 }, () => false);
const ALL_ON = Array.from({ length: 16 }, () => true);

export const STILLS12: LamporStill[] = [
  {
    // S1 — the L17 wide (zone F/E): 23.00 has passed, EVERY window in
    // the village is dark, and down the empty street the lampor comes
    // flying EMPTY and high from the south; Galih films it, phone high.
    // DEEP FOCUS by user rule: the foreground actor is NEVER the blurred
    // one — focus sits midway (depth ≈12 m) with a gentle cInf 3, so
    // Galih (7.7 m, CoC ≈2 px) and the procession (16.8 m, ≈0.9 px)
    // are BOTH sharp; only the far mountain softens. (The first pass
    // focused on the procession at cInf 9 and Galih dissolved — user
    // verdict on the S1 still.)
    name: "S1-wide-desa-lampor-datang",
    rig: "MALAM",
    cam: { pos: [-3.2, 2.2, -36], look: [0.3, 1.9, -10], fov: 50 },
    focus: [-0.2, 1.9, -24.2], cInf: 3,
    winLit: ALL_OFF,
    lampor: { x: 0.2, z: -19.5, yaw: 0, loaded: false, phase: 0.15 },
    galih: { x: -0.9, z: -28.5, yaw: 0, pose: "record", blink: 5 },
  },
  {
    // S2 — THE JUMPSCARE (L24): Galih looks up from his prone terror
    // and a bearer is ALREADY standing in front of his face, void-hood
    // LEVEL at him, arms slightly open. His phone torch rakes up its
    // robe. Behind, the loaded keranda hangs low over the road.
    // Camera on the FRONT-LEFT diagonal, slightly low: the first two
    // passes sat almost on the Galih→bearer axis, so Galih's body and
    // box eclipsed the bearer and it read as "something behind him".
    // From (-2.8, 1.45, -4.6) the two separate by ≈14°: Galih's face
    // in ¾ profile at frame-left looking up, the bearer FULL and
    // unobstructed at centre-right, its level void facing him and the
    // camera. Fill dimmed (fillI 0.9) + the eworld rim light so the
    // robe stays near-black with a cold edge instead of bleaching
    // into a grey mass (user verdicts on the first S2 passes).
    name: "S2-jumpscare-L24",
    rig: "MALAM",
    cam: { pos: [-2.8, 1.45, -4.6], look: [0.62, 1.42, -5.7], fov: 47 },
    focus: [0.95, 1.66, -5.35], cInf: 2.4, fillI: 0.9,
    winLit: ALL_OFF,
    lampor: { x: 0.5, z: -1.5, yaw: 0, loaded: true, phase: 0.3, sway: 0.4 },
    galih: { x: 0.3, z: -6.05, yaw: 0, pose: "frozen", senter: true, tremble: 0.7, blink: 5 },
    bearer: { x: 0.95, z: -5.35, yaw: -2.42, pose: "loom" },
    coneTo: [0.95, 1.30, -5.42],
  },
  {
    // S3 — the L05 dialogue (zone B): early night at the pos ronda,
    // the village still lit behind them. Sastro sits on the bale in
    // batik + sarung telling the rule; Galih stands at the step with
    // his package box, listening. BOTH faces readable (dialogue rule).
    name: "S3-dialog-pos-ronda-L05",
    rig: "MALAM",
    cam: { pos: [-5.9, 1.75, -25.6], look: [-4.55, 1.25, -19.7], fov: 44 },
    focus: [-5.3, 1.35, -19.3], cInf: 4.2,
    winLit: ALL_ON,
    sastro: { x: -5.3, z: -19.3, y: 0.55, yaw: 2.2, pose: "sit", sitY: 0.40, headYaw: -0.55, blink: 3 },
    galih: { x: -3.95, z: -19.9, yaw: -1.15, pose: "stand", headYaw: 0.25, blink: 5 },
  },
  {
    // QC4 — the LOADED keranda close (zone F): the tied shroud aboard,
    // bearers stooped, flying low in front of Pak Danu's dark house.
    name: "QC4-keranda-berisi",
    rig: "MALAM",
    cam: { pos: [4.8, 1.5, 0.6], look: [0, 1.2, 5.6], fov: 46 },
    focus: [0, 1.5, 5.2], cInf: 3.4,
    winLit: ALL_OFF,
    lampor: { x: 0, z: 5.2, yaw: 0, loaded: true, phase: 0.45 },
  },
  {
    // QC5 — PAGI (zone F, L31): morning over Pak Danu's house — the
    // green door, the porch — colours true in daylight.
    name: "QC5-pagi-rumah-danu",
    rig: "PAGI",
    cam: { pos: [-3.4, 1.9, -6], look: [6.5, 1.5, 5.5], fov: 46 },
    focus: [7.1, 1.4, 4], cInf: 10,
    winLit: ALL_OFF,
    galih: { x: 2.5, z: 0.5, yaw: 2.2, pose: "stand", blink: 5 },
  },
];

/** still spec per stills-render frame index (0..4). */
export const stillAt12 = (f: number): LamporStill =>
  STILLS12[Math.max(0, Math.min(STILLS12.length - 1, f))];

/** the designed jumpscare still — Fase C's planner must reproduce this
 *  exact staging on L24's first frame (the Ep.11 pattern). */
export const JUMPSCARE12 = STILLS12[1];

// ================= EPISODE PLANNER (33 lines, timing12) ============
// The Ep.11 story11 pattern: LB/LE timing, sub-shot grammar, keyed
// LOCKED cameras with hard cuts (no drift, no tracking). Every line is
// ACTED — Galih walks the road south to his waiting point, follows the
// procession north step by step, looks up, falls, is dragged prone;
// Sastro shouts from the pos ronda and RUNS INTO FRAME at L25 (never
// pops); the lampor flies its locked route south -> Danu's house ->
// back south low and loaded over the prone pair. Geography is LOCKED
// in STAGING.md: road x -3.6..3.6 z -64..+46, Pak Danu east z +4
// (green door + porch), pos ronda west (-6.2, -20) with bale floor
// y 0.55 / bench top y 0.95, motor at (3.6, -22.5), Merapi z +105.
// Zones A-H ALL used, moving with the narration (user rule 2 Dec
// 23:12). The episode's ONE zoom exception: the L24 camera JOLT
// (see camAt12). Locked stills reproduced EXACT: L05a = S3,
// L17a = S1, L24 = S2/JUMPSCARE12, L31a = QC5.
export type V3 = [number, number, number];
export const FPS12 = 30;
export { TOTAL };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const lineAt12 = (f: number) => { let s = 0; for (let i = 0; i < 33; i++) if (f >= LB[i]) s = i; return s; };
export const lineU12 = (f: number) => { const i = lineAt12(f); return clamp01((f - LB[i]) / Math.max(1, LE[i] - LB[i])); };

// sub-shot cuts inside each line (2 per line; L13 gets 3, L24 is ONE locked shot)
const FRACS12: Record<number, number[]> = {
  0: [0.55], 1: [0.5], 2: [0.5], 3: [0.5], 4: [0.5],
  5: [0.5], 6: [0.5], 7: [0.5], 8: [0.5], 9: [0.5],
  10: [0.5], 11: [0.5], 12: [0.33, 0.66], 13: [0.5], 14: [0.5],
  15: [0.5], 16: [0.5], 17: [0.5], 18: [0.5], 19: [0.5],
  20: [0.5], 21: [0.5], 22: [0.5],
  23: [], // L24 JUMPSCARE: one locked shot (S2/JUMPSCARE12), never cut
  24: [0.5], 25: [0.5], 26: [0.5], 27: [0.5], 28: [0.5],
  29: [0.5], 30: [0.5], 31: [0.5], 32: [0.5],
};
export const subAt12 = (f: number): { line: number; sub: number; u: number } => {
  const i = lineAt12(f), u = lineU12(f);
  const fr = FRACS12[i] ?? [0.55];
  let sub = 0; for (const c of fr) if (u >= c) sub++;
  const bounds = [0, ...fr, 1];
  return { line: i, sub, u: (u - bounds[sub]) / (bounds[sub + 1] - bounds[sub]) };
};

/** ambient-motion gate: 0 across the L23b hening and the 56-frame hold
 *  gap before L24 — breath, tremble, head drift and lampor sway all
 *  freeze with the road (the designed silence before the scare). */
export const swayAt12 = (f: number) => {
  const { line, sub } = subAt12(f);
  if (line === 22 && sub === 1) return 0.0;
  if (f > LE[22] && f < LB[23]) return 0.0;
  return 1;
};
const AMBT12: number[] = (() => { const out = [0]; for (let f = 1; f <= TOTAL + 1; f++) out.push(out[f - 1] + swayAt12(f - 1) / FPS12); return out; })();
export const ambT12 = (f: number) => AMBT12[Math.max(0, Math.min(TOTAL, Math.floor(f)))];

// ---------------- helpers ----------------
/** linear walk from A to B across a sub-shot: position, travel yaw and a
 *  distance-driven gait phase (~1.05 m per full cycle, Ep.10 walkTo). */
const walkTo = (ax: number, az: number, bx: number, bz: number, u: number, y = 0) => {
  const x = lerp(ax, bx, u), z = lerp(az, bz, u);
  const dist = Math.hypot(bx - ax, bz - az);
  return { x, z, y, yaw: Math.atan2(bx - ax, bz - az), phase: (dist * u / 1.05) % 1 };
};

// ---------------- window states ----------------
/** L10: the village kills its lights ONE BY ONE along the road,
 *  south -> north (never all at once). Order = window index by house
 *  latitude, two per house where the house has two. */
const WIN_OFF_ORDER = [0, 1, 8, 9, 2, 10, 3, 4, 11, 12, 5, 6, 13, 14, 7, 15];
export const winLitAt12 = (f: number): boolean[] => {
  const i = lineAt12(f);
  if (i < 9) return [...ALL_ON]; // L01-L09: the village still lit
  if (i === 9) { // L10: one by one, paced across the whole line
    const off = Math.floor(lineU12(f) * 16);
    const lit = [...ALL_ON];
    for (let k = 0; k < off; k++) lit[WIN_OFF_ORDER[k]] = false;
    return lit;
  }
  return [...ALL_OFF]; // L11 on: every window dark
};

// ---------------- stage state ----------------
export type EpStage12 = {
  rig: "MALAM" | "PAGI";
  winLit: boolean[];
  coneTo?: V3 | null;
  conePoolY?: number;
  galih?: GalihState;
  sastro?: SastroState;
  lampor?: LamporState;
  bearer?: BearerState;
  /** the dropped package box on the ground (visible exactly when
   *  Galih's hand-box is hidden: phone/record/jatuh/tiarap poses). */
  boxAt?: [number, number] | null;
  /** the pole-gouge marks in the dirt at the fall spot (L33 reveal). */
  gouges?: boolean;
};
const G = (x: number, z: number, yaw: number, pose: GalihState["pose"], extra: Partial<GalihState> = {}): GalihState =>
  ({ x, z, yaw, pose, ...extra });
const SA = (x: number, z: number, yaw: number, pose: SastroState["pose"], extra: Partial<SastroState> = {}): SastroState =>
  ({ x, z, yaw, pose, ...extra });
const LP = (x: number, z: number, yaw: number, loaded: boolean, extra: Partial<LamporState> = {}): LamporState =>
  ({ x, z, yaw, loaded, ...extra });
const BR = (x: number, z: number, yaw: number, pose: BearerState["pose"]): BearerState =>
  ({ x, z, yaw, pose });

/** the lampor's line-long travel: z lerps across the whole line (not
 *  per sub-shot) so the flight stays continuous across hard cuts;
 *  gait phase is distance-driven. smoothIn eases into the Danu stop. */
const lampLine = (z0: number, z1: number, lu: number, x: number, loaded: boolean, smoothIn = false) => {
  const k = smoothIn ? smooth(lu) : lu;
  const z = lerp(z0, z1, k);
  const dist = Math.abs(z1 - z0);
  return LP(x, z, 0, loaded, { phase: (dist * k / 1.05) % 1, sway: 1 });
};

// shared posts (STAGING.md geography)
const WAIT = { x: -0.9, z: -28.5 };        // Galih's waiting point (S1)
const BALE_S = { x: -5.3, z: -19.3 };      // Sastro seated on the bale (S3)
const GALIH_POS = { x: -3.95, z: -19.9 };  // Galih at the pos ronda (S3)
const FALL = { x: 0.3, z: -6.05 };         // where Galih falls / looks up (S2)
const BOX_WAIT: [number, number] = [-1.9, -29.2];  // dropped box at the waiting point
const BOX_FALL: [number, number] = [1.35, -6.7];   // dropped box at the fall spot
const BOX_POS: [number, number] = [-3.8, -22.0];   // dropped box at the pos ronda (L32)
const DIALOG_S = { x: -4.2, z: -20.8 };    // Sastro, whisper dialogue (ground, SE of bale)
const DIALOG_G = { x: -2.9, z: -19.6 };    // Galih, whisper dialogue (ground, by the steps)

export const stageAt12 = (f: number): EpStage12 => {
  const i = lineAt12(f), { sub, u } = subAt12(f), lu = lineU12(f);
  const st: EpStage12 = { rig: "MALAM", winLit: winLitAt12(f) };
  switch (i) {
    case 0: // L01: wide desa, every window lit — no actors yet
      break;
    case 1: // L02: the village agrees to kill its lights; Galih walks in
      if (sub === 1) {
        const w = walkTo(0.8, -28, 0.2, -23, u);
        st.galih = G(w.x, w.z, w.yaw, "walk", { phase: w.phase });
      }
      break;
    case 2: // L03: Galih laughs the rule off at the pos ronda
      st.sastro = SA(BALE_S.x, BALE_S.z, 2.2, "sit", { y: 0.55, sitY: 0.40, headYaw: sub === 0 ? -0.55 : -0.3, blink: 3 });
      st.galih = G(GALIH_POS.x, GALIH_POS.z, -1.15, "laugh", { headYaw: sub === 0 ? 0.25 : 0.3, blink: 5 });
      break;
    case 3: // L04: "desa itu terlalu percaya cerita keranda terbang"
      st.sastro = SA(BALE_S.x, BALE_S.z, 2.2, "sit", { y: 0.55, sitY: 0.40, headYaw: -0.55, blink: 3 });
      st.galih = G(GALIH_POS.x, GALIH_POS.z, -1.15, "stand", { headYaw: sub === 0 ? 0.25 : -0.2, blink: 5 });
      break;
    case 4: // L05: "Beranikah ia lewat jalan desa tengah malam nanti?" — S3 EXACT, then tighter
      st.sastro = SA(BALE_S.x, BALE_S.z, 2.2, "sit", { y: 0.55, sitY: 0.40, headYaw: sub === 0 ? -0.55 : -0.4, blink: 3 });
      st.galih = G(GALIH_POS.x, GALIH_POS.z, -1.15, "stand", { headYaw: sub === 0 ? 0.25 : 0.4, blink: 5 });
      break;
    case 5: // L06: the creak from the south — he walks to his waiting point
      if (sub === 0) {
        const w = walkTo(-2.5, -21, -1.2, -26, u);
        st.galih = G(w.x, w.z, w.yaw, "walk", { phase: w.phase });
      } else {
        st.galih = G(WAIT.x, WAIT.z, Math.PI, "stand", { blink: 5 });
      }
      break;
    case 6: // L07: the sound heads north, to Merapi — he turns to look north
      st.galih = G(WAIT.x, WAIT.z, 0, "stand", { headPitch: sub === 1 ? -0.1 : 0.03, blink: 5 });
      break;
    case 7: // L08: "wajib tiarap dan tidak boleh menatap" — he mulls the rule
      st.galih = G(WAIT.x, WAIT.z, 0.5, "stand", { headYaw: sub === 0 ? -0.2 : 0.3, blink: 5 });
      break;
    case 8: // L09: waiting, phone lit to film the proof — box set down
      st.galih = G(WAIT.x, WAIT.z, Math.PI, "phone", { headPitch: sub === 1 ? -0.1 : -0.06, blink: 5 });
      st.boxAt = BOX_WAIT;
      break;
    case 9: // L10: eleven o'clock — the windows go out ONE BY ONE
      // (no ground box here: stand pose carries it — the double-box
      // defect in the first pass came from setting boxAt under a
      // carry pose; the box is set down only for phone/record/jatuh/tiarap)
      st.galih = G(WAIT.x, WAIT.z, 0.3, "stand", { headYaw: sub === 0 ? 0.3 : -0.4, blink: 5 });
      if (sub === 1) st.galih = G(WAIT.x, WAIT.z, -0.4, "stand", { headYaw: 0.5, blink: 5 });
      break;
    case 10: // L11: windows shut tight, nobody dares peek — the dark street
      st.galih = G(WAIT.x, WAIT.z, 0, "stand", { headYaw: sub === 0 ? 0 : -0.3, blink: 5 });
      if (sub === 1) st.galih = G(WAIT.x, WAIT.z, 0.4, "stand", { headYaw: -0.3, blink: 5 });
      break;
    case 11: // L12: alone in the dark street, he laughs at the fast-sleeping village
      st.galih = G(WAIT.x, WAIT.z, 0.3, "laugh", { headYaw: sub === 1 ? 0.2 : 0, blink: 5 });
      if (sub === 1) st.galih = G(WAIT.x, WAIT.z, 0.6, "laugh", { headYaw: 0.2, blink: 5 });
      break;
    case 12: // L13: the creak comes from the south — phone up, it closes in
      st.lampor = lampLine(-52, -44, lu, 0.2, false);
      st.galih = G(WAIT.x, WAIT.z, Math.PI, "phone", { headPitch: sub === 2 ? -0.1 : -0.06, blink: 5 });
      st.boxAt = BOX_WAIT;
      break;
    case 13: // L14: gamelan, faint, like a funeral procession far away
      st.lampor = lampLine(-44, -34, lu, 0.2, false);
      st.galih = G(WAIT.x, WAIT.z, Math.PI, "phone", { headPitch: sub === 1 ? -0.15 : -0.06, blink: 5 });
      st.boxAt = BOX_WAIT;
      break;
    case 14: // L15: phone raised HIGH — sure he will catch a real keranda
      st.lampor = lampLine(-34, -27, lu, 0.2, false);
      st.galih = G(WAIT.x, WAIT.z, Math.PI, "record", { headPitch: sub === 1 ? -0.25 : -0.22, blink: 5 });
      st.boxAt = BOX_WAIT;
      break;
    case 15: // L16: the screen catches only dark, wind, and the nearing creak
      st.lampor = lampLine(-27, -20, lu, 0.2, false);
      // v3: the south->north turn happens in sub0 (he turns to track the
      // keranda passing him), so at the sub1 cut he ALREADY faces north
      // and the front camera reads his face + phone from frame one.
      if (sub === 0) st.galih = G(WAIT.x, WAIT.z, lerp(Math.PI, 0, smooth(u)), "phone", { blink: 5 });
      else st.galih = G(WAIT.x, WAIT.z, 0, "phone", { headYaw: -0.3, blink: 5 });
      st.boxAt = BOX_WAIT;
      break;
    case 16: // L17: the EMPTY keranda floats past, light — S1 EXACT, then closer
      if (sub === 0) {
        st.lampor = LP(0.2, -19.5, 0, false, { phase: 0.15 });
        st.galih = G(WAIT.x, WAIT.z, 0, "record", { blink: 5 });
      } else {
        st.lampor = LP(0.2, lerp(-19.5, -18.5, u), 0, false, { phase: (u / 1.05) % 1, sway: 1 });
        st.galih = G(WAIT.x, WAIT.z, 0, "record", { headPitch: -0.2, blink: 5 });
      }
      st.boxAt = BOX_WAIT;
      break;
    case 17: // L18: the procession flies on toward Pak Danu's — Galih follows north
      st.lampor = lampLine(-18.5, -6, lu, 0.2, false);
      {
        const w = sub === 0 ? walkTo(-0.9, -28.5, -0.6, -25.8, u) : walkTo(-0.6, -25.8, -0.3, -23.0, u);
        st.galih = G(w.x, w.z, w.yaw, "walk", { phase: w.phase, senter: true });
        st.coneTo = [w.x, 0.9, w.z + 4]; st.conePoolY = 0;
      }
      break;
    case 18: // L19: Pak Danu, a week in bed — the procession eases into its stop
      st.lampor = lampLine(-6, 4, lu, 0.25, false, true);
      {
        const w = sub === 0 ? walkTo(-0.3, -23.0, 0.0, -20.3, u) : walkTo(0.0, -20.3, 0.2, -17.5, u);
        st.galih = G(w.x, w.z, w.yaw, "walk", { phase: w.phase, senter: true });
        st.coneTo = [w.x, 0.9, w.z + 4]; st.conePoolY = 0;
      }
      break;
    case 19: // L20: gamelan and creak STOP — the road goes fully silent
      st.lampor = LP(0.3, 4, 0, false, { phase: 0.3, sway: 0.12 });
      {
        const w = sub === 0 ? walkTo(0.2, -17.5, 0.25, -14.8, u) : walkTo(0.25, -14.8, 0.3, -12.0, u);
        st.galih = G(w.x, w.z, w.yaw, "walk", { phase: w.phase, senter: true });
        st.coneTo = [w.x, 0.9, w.z + 4]; st.conePoolY = 0;
      }
      break;
    case 20: // L21: it moves again — LOW, the poles creaking under weight
      st.lampor = lampLine(4, 1, lu, 0.4, true);
      {
        const w = sub === 0 ? walkTo(0.3, -12.0, 0.3, -10.5, u) : walkTo(0.3, -10.5, 0.3, -9.0, u);
        st.galih = G(w.x, w.z, w.yaw, "walk", { phase: w.phase, senter: true });
        st.coneTo = [w.x, 0.9, w.z + 4]; st.conePoolY = 0;
      }
      break;
    case 21: // L22: Sastro shouts from the pos ronda — Galih stops, looks back
      st.lampor = lampLine(1, -1, lu, 0.45, true);
      st.sastro = SA(-5.0, -19.8, 0.41, "shout", { y: 0.55, headYaw: 0.3, blink: 3 }); // v2: faces north-east at Galih (yaw 0 = north, back to the lens) + head turned toward the camera so the shout reads
      if (sub === 0) {
        const w = walkTo(0.3, -9.0, 0.3, -7.5, u);
        st.galih = G(w.x, w.z, w.yaw, "walk", { phase: w.phase, senter: true });
        st.coneTo = [w.x, 0.9, w.z + 4]; st.conePoolY = 0;
      } else {
        st.galih = G(0.3, -7.5, 2.6, "stand", { headYaw: -0.3, senter: true, blink: 5 });
        st.coneTo = [-3, 1.0, -16]; st.conePoolY = 0;
      }
      break;
    case 22: // L23: he looks UP instead — then the HOLD (hening, sway 0)
      if (sub === 0) {
        st.lampor = LP(0.5, lerp(-1, -1.5, u), 0, true, { phase: (0.5 * u / 1.05) % 1, sway: 1 });
        st.galih = G(FALL.x, FALL.z, 0, "stand", { headPitch: -0.25, senter: true, blink: 5 });
        st.coneTo = [0.5, 1.6, -1.5]; st.conePoolY = 0;
      } else {
        // the designed hening: frozen mid-look-up, sway gate 0 (see swayAt12)
        st.lampor = LP(0.5, -1.5, 0, true, { phase: 0.3, sway: 0 });
        st.galih = G(FALL.x, FALL.z, 0, "stand", { headPitch: -0.3, senter: true, blink: 5 });
        st.coneTo = [0.5, 1.6, -1.5]; st.conePoolY = 0;
      }
      break;
    case 23: // L24 JUMPSCARE — S2 EXACT: the moment he looks up, the
      // bearer is ALREADY there, 0.7 m in front of his face, void level.
      // First frame == JUMPSCARE12. Sting + camera jolt land on LB[23] at mix.
      st.lampor = LP(0.5, -1.5, 0, true, { phase: 0.3, sway: 0.4 });
      st.galih = G(0.3, -6.05, 0, "frozen", { senter: true, tremble: 0.7, blink: 5 });
      st.bearer = BR(0.95, -5.35, -2.42, "loom");
      st.coneTo = [0.95, 1.30, -5.42]; st.conePoolY = 0;
      break;
    case 24: // L25: Galih falls — Sastro RUNS IN from the pos ronda and drags him prone
      st.lampor = lampLine(-1.5, -4, lu, 0.5, true);
      if (sub === 0) {
        st.galih = G(FALL.x, FALL.z, 0, "jatuh", { tremble: 0.5, blink: 5 });
        const w = walkTo(-1.5, -13, 0.2, -8.5, u);
        st.sastro = SA(w.x, w.z, w.yaw, "walk", { phase: w.phase, blink: 3 });
      } else {
        // the drag itself happens IN THE CUT (no visible pop): sub1 he is
        // already prone, Sastro crouched over him pulling him flat
        st.galih = G(FALL.x, FALL.z, 0, "tiarap", { blink: 5 });
        st.sastro = SA(-1.2, -7.0, 1.0, "pull", { blink: 3 }); // v2 (QC-v1 BLOCKER #1 + MAJOR #2): WEST of Galih — clear of both bearer lines (x -0.12/+1.12), and out of the L26b lens sightline to his head; yaw 1.0 faces him
      }
      st.boxAt = BOX_FALL;
      break;
    case 25: // L26: the heavy keranda passes slowly RIGHT ABOVE them
      st.lampor = lampLine(-4, -8.5, lu, 0.5, true);
      st.galih = G(FALL.x, FALL.z, 0, "tiarap", { blink: 5 });
      st.sastro = SA(-1.2, -7.0, 1.0, "pull", { blink: 3 }); // v2 (QC-v1 #1/#2): same west post as L25b — Galih's head + hair stay readable while the keranda passes overhead
      st.boxAt = BOX_FALL;
      break;
    case 26: // L27: Sastro whispers — the lampor is a fetcher, South Sea to Merapi
      st.sastro = SA(DIALOG_S.x, DIALOG_S.z, 0.83, "whisper", { headYaw: sub === 1 ? -0.2 : 0, blink: 3 });
      st.galih = G(DIALOG_G.x, DIALOG_G.z, -2.31, "stand", { headYaw: sub === 1 ? -0.1 : 0.15, blink: 5 });
      break;
    case 27: // L28: it leaves empty, then stops at the house whose time has come
      st.sastro = SA(DIALOG_S.x, DIALOG_S.z, 0.83, "talk", { headYaw: sub === 1 ? 0.2 : 0, blink: 3 });
      st.galih = G(DIALOG_G.x, DIALOG_G.z, -2.31, "stand", { headYaw: sub === 1 ? 0.35 : 0.2, blink: 5 });
      break;
    case 28: // L29: that is why the village kills its lights — no eyes to meet it
      st.sastro = SA(DIALOG_S.x, DIALOG_S.z, 0.83, "talk", { headYaw: sub === 1 ? 0.2 : 0, blink: 3 });
      st.galih = G(DIALOG_G.x, DIALOG_G.z, -2.31, "stand", { headYaw: sub === 1 ? 0.1 : -0.15, blink: 5 });
      break;
    case 29: // L30: whoever is seen back is listed for the next fetching
      st.sastro = SA(DIALOG_S.x, DIALOG_S.z, 0.83, "whisper", { headYaw: sub === 1 ? -0.15 : 0, blink: 3 });
      st.galih = G(DIALOG_G.x, DIALOG_G.z, -2.31, "stand", { headYaw: sub === 1 ? -0.2 : 0.1, headPitch: 0.08, blink: 5 });
      break;
    case 30: // L31 PAGI: Pak Danu died at midnight — QC5 EXACT, then closer
      st.rig = "PAGI";
      if (sub === 0) st.galih = G(2.5, 0.5, 2.2, "stand", { blink: 5 });
      else st.galih = G(2.5, 0.5, 1.6, "stand", { headYaw: 0.2, blink: 5 });
      break;
    case 31: // L32: the new habit — at every creak he kills the lamp and lies prone
      st.galih = G(-2.8, -21.5, 0, "tiarap", { blink: 5 });
      if (sub === 0) st.sastro = SA(BALE_S.x, BALE_S.z, 2.2, "sit", { y: 0.55, sitY: 0.40, headYaw: -0.55, blink: 3 });
      st.boxAt = BOX_POS;
      break;
    case 32: // L33: in the dirt where he fell — the pole gouges stopped at his face
      st.galih = G(1.8, -5.6, -1.11, "senter", { headYaw: sub === 1 ? 0.2 : 0, blink: 5 });
      st.coneTo = [0.5, 0.05, -4.9]; st.conePoolY = 0;
      st.gouges = true;
      break;
  }
  return st;
};

// ---------------- cameras (LOCKED holds, hard cuts) ----------------
// Every key is a fixed post: position and look never move inside a shot.
// Portrait frame (1080x1920): horizontal half-FOV is only ~0.56x the
// vertical, so subjects must sit within ~13 deg of the look axis at
// fov 44-46 (the Ep.11 v2 lesson — wide road spans need the camera ON
// the road axis, never side-on). One sanctioned exception: the L24
// jolt (camAt12) — see below.
export type Cam12 = { pos: V3; look: V3; fov: number; roll: number };
type Key12 = { f: number; s: (f: number) => Cam12 };
const full12 = (c: Partial<Cam12> & { pos: V3; look: V3 }): Cam12 => ({ fov: 44, roll: 0, ...c });
const runKeys12 = (keys: Key12[], f: number): Cam12 => {
  let cur = full12(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) { if (f < keys[i].f) break; cur = full12(keys[i].s(f)); }
  return cur;
};
const START12 = new Map<string, number>();
for (let f = 0; f < TOTAL; f++) { const { line, sub } = subAt12(f); const k = line + ":" + sub; if (!START12.has(k)) START12.set(k, f); }
const S12 = (line: number, sub: number, s: Key12["s"]): Key12 => ({ f: START12.get(line + ":" + sub) ?? LB[line], s });
const hold12 = (pos: V3, look: V3, fov = 44): Key12["s"] => () => ({ pos, look, fov, roll: 0 });

const KEYS12: Key12[] = [
  S12(0, 0, hold12([-2.0, 2.0, -34], [0, 1.6, -8], 52)),                 // L01a wide desa: the lit street, Merapi ahead — v2: pulled forward, the west house at z-38 no longer crowds the left edge
  S12(0, 1, hold12([3.0, 1.9, -20], [-0.5, 1.3, 4], 50)),                // L01b closer down the road, lit windows both sides — v2: look lowered so the roofs clear the frame top
  S12(1, 0, hold12([0.5, 2.2, -32], [-2, 1.5, -8], 50)),                 // L02a wide: the village agrees — v2: moved west of the motor, its orange box no longer blobs the foreground
  S12(1, 1, hold12([3.6, 1.9, -32], [0, 1.2, -24], 48)),            // L02b Galih walks in toward the pos ronda — v2: camera pulled south so the walk STARTS in frame (old post sat due west of the lens, Galih out of frame)
  S12(2, 0, hold12([-5.9, 1.75, -25.6], [-4.55, 1.25, -19.7], 44)),      // L03a S3 terrace: he laughs it off
  S12(2, 1, hold12([-1.5, 1.7, -23.5], [-4.5, 1.3, -19.8], 48)),         // L03b two-shot from the road side — v2: old post put Galih half out of the left edge; the road-side angle keeps both whole, Sastro's face in 3/4
  S12(3, 0, hold12([-5.9, 1.75, -25.6], [-4.55, 1.25, -19.7], 44)),      // L04a S3 terrace: the mockery
  S12(3, 1, hold12([-6.2, 1.65, -23.0], [-3.95, 1.15, -19.9], 44)),       // L04b Galih close, south of the bale (beam clears — open side) — v2: pulled back + look lowered so his feet fit the frame
  S12(4, 0, hold12([-5.9, 1.75, -25.6], [-4.55, 1.25, -19.7], 44)),      // L05a S3 EXACT: "Beranikah ia lewat?"
  S12(4, 1, hold12([-5.2, 1.7, -23.8], [-4.6, 1.3, -19.6], 42)),         // L05b tighter two-shot
  S12(5, 0, hold12([-1.0, 1.8, -30.5], [-1.8, 1.2, -23], 46)),           // L06a he walks south to his waiting point, toward the lens — v2: old post aimed at the west house, Galih out of frame the whole walk
  S12(5, 1, hold12([0.3, 1.8, -23.5], [-0.5, 1.3, -30], 48)),            // L06b behind him: the road south, listening
  S12(6, 0, hold12([-0.5, 1.9, -36], [-1.5, 1.6, -10], 52)),             // L07a wide north: the road to Merapi — v2: pulled back so Galih reads at S1 depth; look west so the moon clears the frame edge
  S12(6, 1, hold12([1.2, 1.7, -23], [-0.7, 1.4, -28.5], 44)),            // L07b his face, looking north
  S12(7, 0, hold12([2.8, 1.6, -25], [-0.9, 1.3, -28.5], 44)),            // L08a mid-road: the rule sinks in
  S12(7, 1, hold12([0.5, 1.55, -26], [-0.9, 1.35, -28.5], 42)),          // L08b close: the skeptic's face
  S12(8, 0, hold12([3.2, 1.9, -24], [-0.9, 1.2, -28.5], 50)),            // L09a wide: waiting, phone lit
  S12(8, 1, hold12([-0.5, 1.6, -31.5], [-0.9, 1.35, -28.5], 44)),        // L09b from the south: his face + the phone
  S12(9, 0, hold12([0, 2.2, -34], [-4, 1.6, -8], 54)),                   // L10a down the road: windows going out one by one — v3 (QC-v1 #6): look shifted west 4 m, the moon clears the frame edge
  S12(9, 1, hold12([2.0, 2.0, -20], [-6.5, 1.5, -2], 54)),               // L10b the west row: near windows dark, far windows still lit, going out one by one — v2: old post framed one flat wall with one dark window, no contrast
  S12(10, 0, hold12([-3.0, 2.0, -33], [0, 1.3, -20], 52)),               // L11a the dark street, nobody peeking
  S12(10, 1, hold12([0.8, 1.6, -25.8], [-0.9, 1.3, -28.5], 44)),         // L11b close: alone in the dark
  S12(11, 0, hold12([2.6, 1.7, -25], [-0.9, 1.3, -28.5], 44)),           // L12a he laughs at the fast-sleeping village
  S12(11, 1, hold12([0.5, 1.55, -26], [-0.9, 1.35, -28.5], 42)),         // L12b closer: the laugh
  S12(12, 0, hold12([1.8, 1.7, -25.5], [-0.9, 1.4, -28.5], 44)),         // L13a he turns south: the creak — Galih listening, the dark southern road behind him (he HEARS it; the procession is first SEEN in b) — v2: old wide put Galih half out of frame and the procession a 20 m smudge
  S12(12, 1, hold12([0, 1.8, -40], [0, 1.8, -52], 50)),                  // L13b the procession, closing in — v2: moved south so it reads at 9 m instead of a 17 m silhouette
  S12(12, 2, hold12([1.5, 1.6, -25.5], [-0.9, 1.4, -28.5], 44)),         // L13c Galih: phone up, it is real
  S12(13, 0, hold12([-2.5, 1.9, -30], [0.2, 1.7, -42], 50)),             // L14a the gamelan approaches — v2: look was 6 m short, the procession sat half out of the left edge
  S12(13, 1, hold12([0.7, 1.6, -26], [-0.9, 1.4, -28.5], 42)),           // L14b Galih listens
  S12(14, 0, hold12([2.2, 1.7, -28.5], [-0.9, 1.5, -28.5], 44)),         // L15a phone raised HIGH — v2: profile from the east so the raised phone reads; from behind it hid behind his head
  S12(14, 1, hold12([-3.0, 2.0, -40], [-0.5, 1.6, -26], 52)),            // L15b wide: him below, the keranda above the road — v2: old post sat 3.5 m from the procession, bearers filled the frame and hid Galih
  S12(15, 0, hold12([-2.8, 1.9, -34], [0.2, 1.8, -24], 50)),             // L16a the keranda, near now — v2: old post put it 45° off-axis; pulled south so Galih + procession share the frame
  S12(15, 1, hold12([-0.9, 1.6, -24.5], [-0.9, 1.4, -28.5], 42)),         // L16b his screen shows only dark — v2: front view from the north so his face + the dark phone read; from behind the phone was a speck
  S12(16, 0, hold12([-3.2, 2.2, -36], [0.3, 1.9, -10], 50)),             // L17a S1 EXACT: the empty keranda floats in
  S12(16, 1, hold12([2.6, 1.9, -26], [0.8, 1.7, -19.5], 48)),            // L17b closer: the empty bier — v2: look shifted east, the front-right bearer was half cut at the frame edge
  S12(17, 0, hold12([-2.5, 1.9, -24], [0.2, 1.7, -14], 50)),             // L18a the procession flies toward Danu's — v2: look was 8 m past the bier, it sat 18° off-axis; aimed at its path midpoint now
  S12(17, 1, hold12([3.4, 1.9, -30], [-0.5, 1.2, -24.5], 48)),           // L18b Galih follows north, torch on — v2: the walk is -25.8→-23 in this half-line, not -23; old post left him 21° off-axis, out of frame
  S12(18, 0, hold12([-4.5, 2.0, -16], [0.3, 1.6, -2], 52)),             // L19a easing into the stop at Danu's — v2: pulled back + aimed at the bier; old post left the keranda half out of the left edge
  S12(18, 1, hold12([2.0, 1.9, -23], [0.1, 1.2, -19], 50)),              // L19b Galih closes in behind it — v2: old post left him 17° off-axis, only an orange sliver at the edge; aimed at his walk now
  S12(19, 0, hold12([5.5, 1.8, -2.5], [0, 1.4, 4], 54)),                // L20a the STOP: the bier hangs at Danu's door — v2: pulled back + widened; old post cut the outer bearers at both edges
  S12(19, 1, hold12([1.5, 1.6, -9.5], [0.3, 1.3, -13.4], 44)),           // L20b Galih stops far behind, watching
  S12(20, 0, hold12([6.5, 2.2, -6.0], [-0.5, 1.3, 2.5], 56)),            // L21a it moves again — LOW and heavy — v3 (QC-v1 #3): pulled back south + widened to 56, the keranda + both bearer pairs stay whole through the mid-line
  S12(20, 1, hold12([3.5, 1.9, -15], [0.3, 1.3, -10.5], 46)),           // L21b Galih still follows, torch on — v2: pulled back to 5.5 m; old post sat 2.3 m off his side and the walk pose read as a contortion
  S12(21, 0, hold12([-0.5, 1.7, -22.0], [-5.0, 1.4, -19.8], 46)),           // L22a Sastro shouts from the pos ronda — v2: camera shifted east for his profile; he faces Galih now
  S12(21, 1, hold12([2.5, 1.7, -10.5], [0.3, 1.3, -7.5], 44)),           // L22b Galih stops, looks back south — face to camera
  S12(22, 0, hold12([2.5, 1.6, -4.0], [0.3, 1.2, -6.05], 50)),           // L23a he looks UP at the keranda above — v3 (QC-v1 #4): front 3/4 from the north-east, so the look-up reads on his face; the procession sits behind the lens
  S12(22, 1, hold12([-2.0, 1.6, -4.0], [0.3, 1.2, -6.05], 50)),          // L23b HOLD: frozen mid-look, the hening — v3 (QC-v1 #4): front 3/4 from the north-west, same side as the L24 jumpscare post, so the bearer simply appears in the held frame; sway stays 0
  S12(23, 0, hold12([-2.8, 1.45, -4.6], [0.62, 1.42, -5.7], 47)),        // L24 S2 EXACT: the jumpscare frame
  S12(24, 0, hold12([3.5, 2.0, -2.0], [0.0, 0.7, -6.5], 50)),            // L25a fallen Galih, Sastro runs in from the south — v2 (QC-v1 #9): pulled east + up, the near-east bearer's robe no longer fills the foreground and Galih's head clears the frame edge; Sastro's run-in stays in frame
  S12(24, 1, hold12([0.3, 1.7, -13.0], [0.0, 0.5, -6.0], 54)),           // L25b Sastro drags him prone — v4 (QC-v1 BLOCKER #1): SOUTH on-axis post, Sastro now WEST of Galih — no bearer line crosses his body (projection overlap 0 at f3197/3215/3245); the bier sits end-on directly above him, Sastro at the right. (v3.1's south-east post failed because Sastro was EAST, between lens and Galih; this post is due south with Sastro west.)
  S12(25, 0, hold12([0, 0.9, -11.5], [-0.2, 1.5, -5], 56)),              // L26a low from the south: the bier comes over them — v3 (QC-v1 #2): look shifted west + widened to 56 so Sastro (now WEST of Galih) stays in frame right; the bier still comes over them
  S12(25, 1, hold12([5.5, 1.6, -13.5], [0.6, 0.7, -6.3], 52)),          // L26b side low: the heavy keranda passes overhead — v3: moved SOUTH off the keranda's z-axis (the old post sat on it, so the 4.9 m bier filled the frame top and hid Galih); from the south-east diagonal the bier reads end-on, -7..+12 deg, and the prone Galih + Sastro sit near centre
  S12(26, 0, hold12([-0.6, 1.7, -24.5], [-3.4, 1.3, -20.2], 46)),        // L27a two-shot: the whisper begins — v2: pulled back + aimed between them; old post cut Galih's left half at the frame edge
  S12(26, 1, hold12([-2.0, 1.55, -20.0], [-4.2, 1.25, -20.8], 42)),      // L27b close: Sastro whispers
  S12(27, 0, hold12([-3.0, 1.7, -16.8], [-3.6, 1.3, -20.2], 44)),        // L28a two-shot from the north
  S12(27, 1, hold12([-4.2, 1.55, -22.8], [-2.9, 1.3, -19.6], 42)),       // L28b close: Galih listens
  S12(28, 0, hold12([-2.0, 1.7, -16.5], [-3.6, 1.3, -20.2], 46)),        // L29a two-shot from the road — v2: north-east angle; old post sat 2.2 m behind Galih, his blurry back filled the frame
  S12(28, 1, hold12([-5.2, 1.6, -23.5], [-4.2, 1.25, -20.8], 42)),        // L29b close: Sastro, the lights-out rule — v2: moved south-west clear of Galih; old post sat 0.7 m behind Galih's head, the frame was one blurry blob
  S12(29, 0, hold12([-1.2, 1.7, -24.5], [-3.5, 1.3, -20.2], 48)),        // L30a two-shot: the listing — v2: pulled back + aimed between them; old post cut Galih's left half at the edge
  S12(29, 1, hold12([1.5, 1.5, -22.5], [-3.6, 1.2, -20.2], 48)),         // L30b low wide: the two of them under the bale roof — v2: moved south-east so Sastro is not hidden behind Galih; old post had Galih's back filling the frame
  S12(30, 0, hold12([-3.4, 1.9, -6], [6.5, 1.5, 5.5], 46)),              // L31a QC5 EXACT: morning at Danu's
  S12(30, 1, hold12([-1.0, 1.9, -7.0], [4.0, 1.4, 2.0], 50)),            // L31b closer: Galih + the green door — v2: pulled back to 10 m; old post left Galih a sliver at the right edge
  S12(31, 0, hold12([-0.5, 1.8, -26], [-3.5, 1.0, -20], 52)),            // L32a wide: prone Galih, Sastro watching from the bale
  S12(31, 1, hold12([2.5, 1.4, -16.5], [-2.8, 0.35, -21.0], 52)),        // L32b low: the new habit, face down — v3: pulled back north-east + look nudged north so the prone head (-7 deg) clears the left edge with margin; feet +3 deg, box +1 deg
  S12(32, 0, hold12([2.0, 1.0, -11.5], [1.0, 0.6, -5.0], 56)),           // L33a low on the dirt: the gouges, torch raking them — v3.1: swung SOUTH so the torch cone (a 1.5 m throw, foreshortened to a glow from the south-east) reads side-on; head -7 deg, gouges +4 deg
  S12(32, 1, hold12([4.0, 1.9, -1.2], [1.2, 0.5, -5.6], 50)),            // L33b wider: Galih + the marks where he fell — v2 (QC-v1 #7): pulled back + widened to 50, Galih stays whole to the last frame; gouges still in frame
];

/** THE sanctioned camera exception (user's clarified zoom rule, 1 Dec):
 *  a jolt is allowed ONLY at the jumpscare, with a stated purpose.
 *  Frame LB[23] itself stays pixel-identical to the approved S2 still
 *  (the lock: first frame == JUMPSCARE12); the flinch runs over the
 *  next 9 frames (LB[23]+1..+9), decaying — the camera operator's
 *  startled reaction to the figure already standing there. The sting
 *  (mix stage) lands exactly on LB[23]. */
export const camAt12 = (f: number): Cam12 => {
  const c = runKeys12(KEYS12, f);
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
 *  focus on the bearer, the stills-locked shots keep their approved
 *  focus, the gouge insert goes shallow on the dirt. */
export const dofAt12 = (f: number): { cInf: number; focus: V3 } => {
  const { line, sub } = subAt12(f);
  const c = camAt12(f);
  if (line === 23) return { cInf: 2.4, focus: [0.95, 1.66, -5.35] };
  if (line === 16 && sub === 0) return { cInf: 3, focus: [-0.2, 1.9, -24.2] };
  if (line === 4 && sub === 0) return { cInf: 4.2, focus: [-5.3, 1.35, -19.3] };
  if (line === 19 && sub === 0) return { cInf: 3.4, focus: [0, 1.5, 4.2] };
  if (line === 32 && sub === 0) return { cInf: 5.5, focus: [0.5, 0.1, -4.95] };
  // ---- v3 FOCUS REPAIR (user verdicts on preview v2, 3 Dec 20:06+):
  // an analytic CoC sweep over all 66 sub-shots (lens formula
  // cInf*|1 - focusDepth/depth|, x1.2 near) + frame checks found the
  // SUBJECT soft in 10 more shots, not just L31. Root cause pattern:
  // the focus POINT was picked by eyeballing z (e.g. z -19 "midway"
  // along the road) while the lens uses the point's VIEW-AXIS DEPTH —
  // off-axis points land metres deeper than intended, and the old
  // L31a override focused on the HOUSE (cInf 10) with Galih 5.6 m in
  // front of the plane (CoC 7.7 px = the blur the user screenshotted).
  // Every fix below puts the focus point ON the subject or at a true
  // depth-midpoint (point = cam + fwd x targetDepth), gentle cInf, so
  // subject CoC <= ~2 px and the background stays readable.
  if (line === 30 && sub === 0) return { cInf: 3, focus: [2.5, 1.4, 0.5] };   // L31a: ON Galih (was: the house, cInf 10)
  if (line === 30 && sub === 1) return { cInf: 3.5, focus: [2.5, 1.4, 0.5] }; // L31b: ON Galih (was: default far look)
  if (line === 1 && sub === 1) return { cInf: 3, focus: [0.7, 1.3, -25.6] };  // L02b wide: depth-mid of Galih's walk-in (was CoC 4.4)
  if (line === 5 && sub === 0) return { cInf: 3.5, focus: [-1.6, 1.3, -25] }; // L06a: he walks TOWARD the lens, focus at his end-depth (was 3.5)
  if (line === 12 && sub === 1) return { cInf: 3.5, focus: [0.2, 1.8, -48] }; // L13b: ON the closing procession (was 4.1)
  if (line === 14 && sub === 1) return { cInf: 4.5, focus: [-0.9, 1.6, -28.2] }; // L15b wide: depth-mid Galih/keranda (was 2.3/1.2 uneven)
  if (line === 15 && sub === 0) return { cInf: 4, focus: [-0.9, 1.7, -27.7] };   // L16a: depth-mid Galih + keranda (Galih was 4.3)
  if (line === 17 && sub === 0) return { cInf: 4, focus: [-0.3, 1.7, -15.8] };   // L18a: depth-mid of the fly-past (was 3.9)
  if (line === 19 && sub === 1) return { cInf: 4, focus: [0.3, 1.3, -12.2] };    // L20b: ON Galih closing in (was 2.6)
  if (line === 25 && sub === 0) return { cInf: 4.5, focus: [-0.2, 1.2, -6.3] };  // L26a: depth-mid of the prone pair + bier (Sastro was 2.4)
  // Wides with Galih in the close foreground: the default (focus = far
  // look) turned him into a smear (first pass: p804/p1205/p1338). Pull
  // the focus midway / onto him, S1 pattern. NOTE (v3): "midway" means
  // midway in VIEW-AXIS DEPTH — the first-pass points below were
  // re-measured in the v3 sweep: L07a's z -19 point sat at depth
  // 17.0 m with Galih at 7.5 m (CoC 4.5, the user's wide-shot blur);
  // L10a's z -22 point sat at 12.0 m with Galih at 5.6 m (CoC 4.8).
  if (line === 6 && sub === 0) return { cInf: 3, focus: [-0.9, 1.6, -25.5] };
  if (line === 9 && sub === 0) return { cInf: 3.5, focus: [-1.2, 1.6, -26] };
  if (line === 10 && sub === 0) return { cInf: 3, focus: [-0.9, 1.3, -28.5] };
  return { cInf: 4.5, focus: c.look };
};
