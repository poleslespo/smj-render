// Ep.10 story planner + camera planner — story9/story9r's pattern (LB/LE
// timing, sub-shot grammar, keyed cameras, cuts only) driven by STAGING.md.
// Geography is LOCKED there: corridor z -4..22, Ruang Tiga west door z 17.5,
// Jaka's post (0.9, 14.9), Mirah manifests at the flour's north edge
// (-1.02, 18.6), drags SOUTH past Jaka, stops at (-1.05, 17.6) facing the
// door. Mirah appears in NO form before L16b. The episode's only close-up
// is L17a (S16).
// REWORK v2 (user verdicts on preview v1, 1 Dec 21:04–21:18): cameras
// are LOCKED holds with hard cuts by default — the L16 reveal included —
// with exactly TWO sanctioned slow push-ins whose dramatic purpose is
// stated at pushMicro below (user's clarified rule: zoom is banned only
// when it has no purpose). And EVERY line is ACTED: the character on screen performs
// the concrete action the narration names (patrol walk, writing the log
// book, pouring coffee, testing the dead bell, scattering flour, pushing
// the wheelchair, panning a phone recording, retreating along the wall…).
// Idle standing/sitting is not staging anymore.
// ADDENDUM (background variety): the POS SATPAM room behind the east wall
// (x 1.6..4.35, z -3.65..-0.35) takes the duty/vigil beats, bench-zone
// wides cover the SIANG talks, and L27 opens on the DEPAN exterior (world
// x ~49..71, z ~29..44). The drag core, the L16 reveal and the L17
// close-up stay at Ruang Tiga.
import { LB, LE, TOTAL } from "./timing10";
import type { JakaPose } from "./jaka3d";
import type { PetugasPose } from "./petugas3d";

export const FPS = 30;
export { TOTAL };
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const lineAt = (f: number) => { let s = 0; for (let i = 0; i < 27; i++) if (f >= LB[i]) s = i; return s; };
export const lineU = (f: number) => { const i = lineAt(f); return clamp01((f - LB[i]) / Math.max(1, LE[i] - LB[i])); };

// sub-shot cuts inside each line (default 1 cut; busier lines get more)
const FRACS: Record<number, number[]> = {
  0: [0.62],              // L01: patrol walk -> writing the log book
  5: [0.36, 0.66],        // L06: bell -> writing -> peering through the glass
  7: [0.4, 0.68],         // L08: chair insert -> walk up -> crouch & inspect
  8: [0.45],              // L09: pouring coffee -> setting out on patrol
  9: [0.34, 0.62],        // L10: scatter -> push the chair -> chain it
  11: [0.45, 0.72],       // L12: lull -> bell x2 -> Jaka startles
  12: [0.42],             // L13: empty north end -> Jaka hurries to the door
  21: [0.45, 0.7],        // L22: note-taking -> walk to the door -> hand on it
  23: [0.26, 0.5],        // L24: bell -> refusal -> the long drag
  26: [0.45, 0.72],       // L27: yard walk -> crouch at the print -> stand
};
export const subAt = (f: number): { line: number; sub: number; u: number } => {
  const i = lineAt(f), u = lineU(f);
  const fr = FRACS[i] ?? [0.55];
  let sub = 0; for (const c of fr) if (u >= c) sub++;
  const bounds = [0, ...fr, 1];
  return { line: i, sub, u: (u - bounds[sub]) / (bounds[sub + 1] - bounds[sub]) };
};

/** ambient-motion gate: near 0 across the L12 lull and the L16a hold */
export const swayAt10 = (f: number) => {
  const i = lineAt(f), { sub } = subAt(f);
  if (i === 15 && sub === 0) return 0.0;                    // L16a: the designed hening
  if (i === 11 && sub === 0) return 1 - 0.92 * smooth(lineU(f)); // L12a lull winds down
  if (i === 11 && sub === 1) return 0.35;
  return 1;
};
const AMBT: number[] = (() => { const out = [0]; for (let f = 1; f <= TOTAL + 1; f++) out.push(out[f - 1] + swayAt10(f - 1) / FPS); return out; })();
export const ambT10 = (f: number) => AMBT[Math.max(0, Math.min(TOTAL, Math.floor(f)))];

// ---------------- stage state ----------------
export type Rig = "MALAM" | "SIANG" | "FLASHBACK";
export type JakaSt = { x: number; z: number; yaw: number; pose: JakaPose; phase: number; tremble: number; senter?: boolean; creep?: boolean };
export type MirahSt = { mode: "drag" | "stand" | "bust"; x: number; z: number; y: number; ph: number; scale: number; tilt: number };
export type CardSt = { x: number; z: number; expr: string; sit: boolean; scale: number; gesture?: "chest" | "side" | "lap" | "point"; headYaw?: number };
/** Petugas Lama staging (v3: a real 3D actor, petugas3d.ts — the faceless
 *  card was user-rejected on preview v2). yaw/headYaw are explicit so a
 *  dialogue beat can hold BOTH faces to camera (v3 restage rule). */
export type PetugasSt = { x: number; z: number; yaw: number; pose: PetugasPose; phase?: number; headYaw?: number; scale: number };
export type EpStage = {
  rig: Rig; flour: "none" | "fresh" | "marked"; door: number; lamp: boolean;
  chair: "door" | "gudang" | "hidden" | "free";
  chairPos?: { x: number; z: number; ry: number }; // while chair === "free"
  coneTo?: V3; // flashlight cone on, aimed here (origin = Jaka's hand)
  jaka?: JakaSt; mirah?: MirahSt; buWarti?: CardSt; petugas?: PetugasSt; petugas2?: PetugasSt;
};
const J = (x: number, z: number, yaw: number, pose: JakaPose, extra: Partial<JakaSt> = {}): JakaSt =>
  ({ x, z, yaw, pose, phase: 0, tremble: 0, ...extra });
const M = (x: number, z: number, extra: Partial<MirahSt> = {}): MirahSt =>
  ({ mode: "drag", x, z, y: 0, ph: 0, scale: 1.1, tilt: 0, ...extra });
const C = (x: number, z: number, expr: string, extra: Partial<CardSt> = {}): CardSt =>
  ({ x, z, expr, sit: false, scale: 0.88, ...extra });
const P = (x: number, z: number, yaw: number, pose: PetugasPose, extra: Partial<PetugasSt> = {}): PetugasSt =>
  ({ x, z, yaw, pose, scale: 0.92, ...extra });

/** linear walk from A to B across a sub-shot: position, travel yaw and a
 *  distance-driven gait phase (~1.05 m per full cycle). */
const walkTo = (ax: number, az: number, bx: number, bz: number, u: number) => {
  const x = lerp(ax, bx, u), z = lerp(az, bz, u);
  const dist = Math.hypot(bx - ax, bz - az);
  return { x, z, yaw: Math.atan2(bx - ax, bz - az), phase: (dist * u / 1.05) % 1 };
};

const POST = { x: 0.9, z: 14.9 };            // Jaka's corridor watch spot (L14, flashlight out)
const POSJ = { x: 2.8, z: -1.75 };           // Jaka inside the pos satpam (east of the desk)
const DESK_W = { x: 2.78, z: -2.02 };        // standing at the desk, log book under his hands
const POSDOOR = { x: 2.0, z: -2.95 };        // at the pos glass door, looking out west
const BENCH_J = { x: 1.12, z: 13.55 };       // bench scenes (S11 looks here)
const BENCH_W = { x: 1.28, z: 14.2 }; // centred on a bench plank (planks at z 13.35/14.2/15.05, gaps between)
const DRAG_M = 0.55;                          // metres per drag cycle (2 plants)

export const stageAt10 = (f: number): EpStage => {
  const i = lineAt(f), { sub, u } = subAt(f);
  const st: EpStage = { rig: "MALAM", flour: "none", door: 0, lamp: false, chair: "door" };
  switch (i) {
    case 0: // L01: night duty — patrol walk, then writing the log book
      if (sub === 0) {
        const w = walkTo(-0.2, 8.5, -0.3, 12.3, u);
        st.jaka = J(w.x, w.z, w.yaw, "walk", { phase: w.phase, senter: true });
        st.coneTo = [w.x - 0.45, 0.75, w.z + 3.8];
      } else st.jaka = J(DESK_W.x, DESK_W.z, -Math.PI / 2, "write");
      break;
    case 1: break; // L02: empty corridor inserts, sound only. No Mirah, no flour.
    case 2: // L03 SIANG: Jaka laughing at the bench, then walking off
      st.rig = "SIANG";
      if (sub === 0) st.jaka = J(BENCH_J.x, BENCH_J.z, 2.6, "laugh");
      else { const w = walkTo(BENCH_J.x, BENCH_J.z, 0.7, 10.6, u); st.jaka = J(w.x, w.z, w.yaw, "walk", { phase: w.phase }); }
      break;
    case 3: // L04 SIANG: Bu Warti names Mirah — seated, POINTING down the
      // corridor as she says it, then clutching her chest, head turned
      st.rig = "SIANG";
      st.buWarti = sub === 0
        ? C(BENCH_W.x, BENCH_W.z, "nervous", { sit: true, gesture: "point", headYaw: 0.12 })
        : C(BENCH_W.x, BENCH_W.z, "nervous", { sit: true, gesture: "chest", headYaw: -0.5 });
      break;
    case 4: // L05 SIANG: Bu Warti stands and points down the empty corridor;
      // Jaka walks it slowly, checking the doors — "masih ronda"
      st.rig = "SIANG";
      if (sub === 0) st.buWarti = C(BENCH_W.x, BENCH_W.z, "nervous", { gesture: "point", headYaw: 0.05 });
      else { const w = walkTo(0.75, 11.8, 0.35, 15.6, u); st.jaka = J(w.x, w.z, w.yaw, "walk", { phase: w.phase }); }
      break;
    case 5: // L06: the bell rings by itself — Jaka, writing in the pos,
      // stops and peers out through the glass door
      if (sub === 0) st.lamp = true;
      else if (sub === 1) st.jaka = J(DESK_W.x, DESK_W.z, -Math.PI / 2, "write");
      else st.jaka = J(1.98, POSDOOR.z, -Math.PI / 2, "peek");
      break;
    case 6: // L07: Jaka tests the facts himself — tries the locked handle,
      // then reaches up and presses the dead bell / tugs its cut cable
      if (sub === 0) st.jaka = J(-0.85, 17.35, -Math.PI / 2, "open");
      else st.jaka = J(-1.02, 16.72, -1.61, "press");
      break;
    case 7: // L08 PAGI: the wheelchair facing the door — Jaka walks up to
      // it, circles to its front and crouches to inspect it
      st.rig = "SIANG";
      if (sub === 1) { const w = walkTo(0.2, 17.6, -0.6, 18.6, u); st.jaka = J(w.x, w.z, w.yaw, "walk", { phase: w.phase }); }
      else if (sub === 2) st.jaka = J(-1.0, 18.55, 0, "crouch");
      break;
    case 8: // L09: Jaka pours coffee for the vigil, then sets out
      // down the corridor, flashlight in hand, determined
      if (sub === 0) st.jaka = J(2.72, -1.42, -1.85, "pour");
      else { const w = walkTo(0.9, -0.2, 0.35, 3.6, u); st.jaka = J(w.x, w.z, w.yaw, "walk", { phase: w.phase, senter: true }); }
      break;
    case 9: // L10: flour scattered at the door; the wheelchair pushed
      // south and chained in the gudang
      st.flour = "fresh";
      if (sub === 0) st.jaka = J(-0.3, 16.55, -Math.PI / 2, "scatter");
      else if (sub === 1) {
        const cx = lerp(-0.98, -0.72, u), cz = lerp(19.45, 17.6, u);
        st.chair = "free"; st.chairPos = { x: cx, z: cz, ry: 0 };
        st.jaka = J(cx + 0.05, cz + 0.50, Math.PI, "push", { phase: (1.87 * u / 1.05) % 1 });
      } else { st.chair = "gudang"; st.jaka = J(0.40, 12.45, Math.PI / 2 + 0.4, "crouch"); }
      break;
    case 10: // L11: vigil in the dark — standing in the pos panning his
      // phone camera, then standing at the glass, still recording.
      // v4: the old sub-0 CROUCH read as Jaka perched inside the desk
      // volume (hips below desk-top height, legs hidden behind it —
      // user verdict on preview v3); standing is the clean read.
      st.flour = "fresh"; st.chair = "gudang";
      if (sub === 0) st.jaka = J(POSJ.x, POSJ.z, -1.35 + Math.sin(u * Math.PI) * 0.3, "phone2");
      else st.jaka = J(POSDOOR.x, POSDOOR.z, -Math.PI / 2 + (u - 0.5) * 0.55, "phone2");
      break;
    case 11: // L12: the lull (Jaka near-still at the glass), the bell
      // twice — and Jaka startles, frozen against the door frame
      st.flour = "fresh"; st.chair = "gudang";
      if (sub === 0) st.jaka = J(POSDOOR.x, POSDOOR.z, -Math.PI / 2, "phone2");
      else if (sub === 1) st.lamp = true;
      else st.jaka = J(POSDOOR.x, POSDOOR.z, -Math.PI / 2 + 0.45, "frozen", { tremble: 0.35 });
      break;
    case 12: // L13: dragging heard from the north end — Jaka hurries
      // across the pos to its glass door, flashlight up
      st.flour = "fresh"; st.chair = "gudang";
      if (sub === 1) { const w = walkTo(2.85, -2.3, 2.02, -2.92, u); st.jaka = J(w.x, w.z, w.yaw, "walk", { phase: w.phase }); }
      break;
    case 13: { // L14: flashlight sweeps the empty corridor; Jaka then
      // creeps forward, beam leading, as the dragging nears
      st.flour = "fresh"; st.chair = "gudang";
      if (sub === 0) {
        st.jaka = J(POST.x, POST.z, lerp(-0.45, 0.35, smooth(u)), "senter", { senter: true });
        st.coneTo = [lerp(-1.6, -0.9, smooth(u)), 1.1, lerp(16.8, 18.8, smooth(u))];
      } else {
        const w = walkTo(POST.x, POST.z, 0.55, 16.3, u);
        st.jaka = J(w.x, w.z, w.yaw, "walk", { phase: w.phase, senter: true });
        st.coneTo = [w.x - 1.35, 0.45, w.z + 2.0];
      }
      break;
    }
    case 14: // L15: Jaka crouches and creeps along the drag lines in the
      // flour, beam on the marks; then stands and sweeps the beam wide.
      // v4: the creep is REAL — his squat feet alternate planted steps
      // (creep phase is distance-driven: ~0.31 m of travel per cycle,
      // so a stance foot stays world-still). The old version slid the
      // static crouch 1.05 m and its legs read as broken/dangling.
      st.flour = "marked"; st.chair = "gudang";
      if (sub === 0) {
        const cz = lerp(16.3, 16.92, u);
        st.jaka = J(-0.08, cz, 0, "crouch", { senter: true, creep: true, phase: 2 * u });
        st.coneTo = [-1.02, 0.06, cz + 1.0];
      } else {
        st.jaka = J(-0.1, 16.3, lerp(-0.3, 0.3, smooth(u)), "senter", { senter: true });
        st.coneTo = [lerp(-1.7, -0.35, smooth(u)), 0.15, 18.2];
      }
      break;
    case 15: // L16: a) the hening hold; b) REVEAL — hard cut to the wide:
      // she is already mid-drag at the edge of his light
      st.flour = "marked"; st.chair = "gudang";
      st.jaka = J(-0.1, 16.2, 0, "senter", { senter: true });
      st.coneTo = [-1.48, 1.1, 17.5];
      if (sub === 1) { const z = lerp(18.78, 18.52, u); st.mirah = M(-1.02, z, { ph: 0.15 + (18.78 - z) / DRAG_M }); }
      break;
    case 16: // L17: a) THE close-up (bust, shoulders working, blink);
      // b) full figure dragging slowly at the light's edge
      st.flour = "marked"; st.chair = "gudang";
      st.jaka = J(-0.1, 16.2, 0, "senter", { senter: true });
      st.coneTo = [-1.3, 0.7, 18.3];
      st.mirah = sub === 0
        ? M(-1.02, 18.55, { mode: "bust", scale: 1.5, ph: lerp(0.1, 0.5, u) })
        : M(-1.02, lerp(18.6, 18.32, u), { ph: 0.2 + (18.6 - lerp(18.6, 18.32, u)) / DRAG_M });
      break;
    case 17: { // L18: she drags through the flour — Jaka backs away along
      // the east wall, step by step, beam shaking on her
      st.flour = "marked"; st.chair = "gudang";
      const z = lerp(18.6, 18.02, smooth(lineU(f)));
      st.mirah = M(-1.02, z, { ph: ((18.6 - z) / DRAG_M) % 1 });
      st.jaka = J(1.28, lerp(17.9, 17.1, lineU(f)), 0, "walk", { phase: (0.8 * lineU(f) / 1.05) % 1, senter: true, tremble: 0.4 });
      st.coneTo = [-1.05, 0.25, z + 0.1];
      break;
    }
    case 18: { // L19: she passes the frozen Jaka — his body turns,
      // trembling, to follow her past him ("Jaka yang membeku")
      st.flour = "marked"; st.chair = "gudang";
      const z = lerp(18.02, 17.72, smooth(lineU(f)));
      st.mirah = M(-1.03, z, { ph: ((18.6 - z) / DRAG_M) % 1 });
      st.jaka = J(1.25, 17.9, lerp(0.15, -0.4, smooth(lineU(f))), "senter", { senter: true, tremble: 1 });
      st.coneTo = [-1.05, 0.3, z + 0.15];
      break;
    }
    case 19: // L20: she stops at the door; her hand rises to the handle.
      // Jaka creeps one step closer despite himself, beam on her hand
      st.flour = "marked"; st.chair = "gudang";
      st.jaka = J(1.25, lerp(17.9, 17.72, u), 0, "senter", { senter: true, tremble: 0.6 });
      st.coneTo = [-1.4, 0.9, 17.6];
      st.mirah = M(-1.05, 17.62, { ph: 0.02 }); break; // near hand planted far forward = the reach
    case 20: // L21: the hand falls, the head bows — then she is gone, and
      // Jaka advances on the empty doorway, beam sweeping where she was
      st.flour = "marked"; st.chair = "gudang";
      if (sub === 0) {
        st.jaka = J(1.25, 17.9, 0, "senter", { senter: true, tremble: 0.8 });
        st.coneTo = [-1.3, 0.5, 17.6];
        st.mirah = M(-1.05, 17.62, { ph: 0.5 });
      } else {
        const w = walkTo(1.25, 17.9, -0.55, 17.15, u);
        st.jaka = J(w.x, w.z, w.yaw, "walk", { phase: w.phase, senter: true });
        st.coneTo = [-1.3, 0.6, 17.7];
      }
      break;
    case 21: // L22 SIANG: the old attendant tells it — Jaka takes notes,
      // then walks to Ruang Tiga and lays his hand on its door
      st.rig = "SIANG";
      if (sub === 0) {
        // v3 RESTAGE (user verdict on preview v2, 2 Dec): this is a
        // CONVERSATION — both faces must read, no backs to camera, no
        // faceless card. The attendant tells it facing camera 3/4 (the
        // Bu Warti bench grammar), head turned toward Jaka, hand
        // gesturing; Jaka beside him also turns to camera as he writes.
        st.petugas = P(1.02, 14.1, -2.67, "talk", { headYaw: -0.55 });
        st.jaka = J(1.14, 13.15, -2.5, "write");
      } else if (sub === 1) { const w = walkTo(0.7, 15.2, -0.5, 16.8, u); st.jaka = J(w.x, w.z, w.yaw, "walk", { phase: w.phase }); }
      else st.jaka = J(-0.8, 16.85, -Math.PI / 2, "open");
      break;
    case 22: // L23 FLASHBACK: the fall on the stairs — she teeters at the
      // top step (approved stand pose, tilt swaying), then her legs will
      // not move and she strains against the steps
      st.rig = "FLASHBACK"; st.chair = "hidden";
      if (sub === 0) st.mirah = M(-1.0, -2.97, { mode: "stand", y: 0.68, scale: 0.88, tilt: Math.sin(u * Math.PI * 2) * 0.02 + u * 0.035 });
      else st.mirah = M(-1.0, -2.85, { ph: 0.5 + u * 0.35, scale: 1.05, y: 0.62 });
      break;
    case 23: // L24 FLASHBACK: the bell; she refuses the chair and starts
      // dragging herself; then the long drag down the corridor (montage)
      st.rig = "FLASHBACK"; st.chair = "hidden";
      st.lamp = sub === 0;
      if (sub === 0) break;
      if (sub === 1) {
        st.mirah = M(-1.0, -2.85, { ph: lerp(0.05, 0.28, u), scale: 1.05, y: 0.62 });
        // v3: real 3D attendants WITH faces, staged INTO the widened
        // L24b frame (the old close post cropped them out entirely) —
        // bodies 3/4 to camera, heads turned toward Mirah as they coax
        st.petugas = P(0.0, -3.45, -0.55, "coax", { headYaw: -0.5 });
        st.petugas2 = P(0.52, -3.0, -0.3, "stand", { headYaw: -0.55 });
      } else {
        const z = lerp(5.0, 9.0, u);
        st.mirah = M(-0.95, z, { ph: ((z - 5.0) / DRAG_M) % 1 });
      }
      break;
    case 24: // L25 FLASHBACK: the last pulls — she arrives at the door,
      // her breath stops; the attendant hurries in to her
      st.rig = "FLASHBACK"; st.chair = "hidden"; st.flour = "none";
      st.mirah = M(-1.05, lerp(17.3, 17.55, u), { ph: lerp(0.26, 0.5, u) });
      if (sub === 1) { // v3: he hurries in on a diagonal toward her, legs
        // really walking (phase from distance), face to the new N-post
        const px = lerp(0.35, -0.35, smooth(u)), pz = lerp(15.0, 16.8, smooth(u));
        st.petugas = P(px, pz, Math.atan2(-0.7, 1.8), "walk", { phase: (1.93 * u / 1.05) % 1 });
      }
      break;
    case 25: // L26: Jaka's new ritual — he opens Ruang Tiga himself,
      // then pulls the wheelchair out and turns it square to the door
      st.flour = "marked";
      if (sub === 0) {
        st.door = smooth(u) * 32;
        st.jaka = J(-0.8, 16.85, -Math.PI / 2, "open");
      } else {
        st.door = 32;
        const cp = { x: lerp(-0.98, -1.06, u), z: lerp(19.45, 19.02, u), ry: lerp(0, 0.45, u) };
        st.chair = "free"; st.chairPos = cp;
        st.jaka = J(cp.x + 0.18, cp.z + 0.50, Math.PI + 0.15, "push", { phase: (0.5 * u / 1.05) % 1 });
      }
      break;
    case 26: // L27 PAGI: Jaka crosses the yard to the facade; inside, he
      // crouches at the door over the wet palm print, then stands over it
      st.rig = "SIANG"; st.flour = "marked";
      if (sub === 0) { const w = walkTo(57.0, 38.6, 59.4, 35.2, u); st.jaka = J(w.x, w.z, w.yaw, "walk", { phase: w.phase }); }
      else if (sub === 1) st.jaka = J(-0.7, 17.6, -Math.PI / 2, "crouch");
      else st.jaka = J(-0.78, 17.55, -Math.PI / 2, "open");
      break;
  }
  return st;
};

// ---------------- cameras (STAGING S0-S16; LOCKED holds, hard cuts) ----
// Every key is a fixed post: position and look never move inside a shot —
// no pushMicro, no drift, no tracking (rework v2 rule, user 1 Dec).
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Key = { f: number; s: (f: number) => Cam };
const full = (c: Partial<Cam> & { pos: V3; look: V3 }): Cam => ({ fov: 44, roll: 0, ...c });
const runKeys = (keys: Key[], f: number): Cam => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) { if (f < keys[i].f) break; cur = full(keys[i].s(f)); }
  return cur;
};
const START = new Map<string, number>();
for (let f = 0; f < TOTAL; f++) { const { line, sub } = subAt(f); const k = line + ":" + sub; if (!START.has(k)) START.set(k, f); }
const S = (line: number, sub: number, s: Key["s"]): Key => ({ f: START.get(line + ":" + sub) ?? LB[line], s });
const hold = (pos: V3, look: V3, fov = 44): Key["s"] => () => ({ pos, look, fov, roll: 0 });
/** THE sanctioned exception (user's clarified zoom rule, 1 Dec 21:18):
 *  a slow push-in is allowed ONLY where it has a one-sentence dramatic
 *  purpose. This episode has exactly two: L04a (the tense conversation —
 *  the camera leans in as Bu Warti names Mirah) and L17a (the episode's
 *  only close-up tightens on Mirah's face — deliberate scare emphasis).
 *  Everywhere else the camera is a locked hold. */
const pushMicro = (pos: V3, look: V3, fov: number, k: number): Key["s"] => (f) => {
  const { u } = subAt(f), s = smooth(u) * k;
  return { pos: pos.map((v, ix) => v + (look[ix] - v) * s) as V3, look, fov, roll: 0 };
};

const KEYS: Key[] = [
  S(0, 0, hold([0.6, 1.66, 21.2], [-0.15, 1.02, 10.2])),                   // L01a REUPLOAD v6 (anti-seret, revisi PEMBUKA saja): S3 BALIK-UTARA — reverse wide dari ujung utara, Jaka patroli MENDEKATI kamera, senter ke arah lensa. Pos digeser ke sisi timur + bidik ke jalur patroli: pos S3 mentah [-0.85,1.66,21.2] menaruh punggung kursi roda (home -0.98,19.45) persis di bawah lensa sebagai blob blur. v5 membuka dari pos selatan [0.95,1.7,3.8] memunggungi Jaka; isi adegan/acting identik, hanya sudut pembuka yang diganti.
  S(0, 1, hold([4.25, 1.8, -3.45], [2.45, 0.8, -2.0])),                    // L01b POS desk: writing the log book
  S(1, 0, hold([0.72, 1.5, 14.15], [-1.5, 1.28, 17.3])),                   // L02a S1 MW door
  S(1, 1, hold([0.3, 0.4, 15.5], [-1.05, 0.04, 17.7])),                    // L02b S5 INS floor
  S(2, 0, hold([-0.85, 1.3, 10.4], [1.3, 1.0, 14.2])),                      // L03a S11 M bench: the laugh
  S(2, 1, hold([-1.25, 1.5, 18.6], [1.25, 0.95, 12.6])),                   // L03b BANGKU wide: he walks off south
  S(3, 0, pushMicro([-0.85, 1.3, 10.4], [1.3, 1.0, 14.2], 44, 0.05)),      // L04a S11 M: Bu Warti points as she names her (sanctioned push #1: conversation tension)
  S(3, 1, hold([-0.1, 1.12, 12.9], [1.2, 0.78, 14.4], 40)),                // L04b INS: chest clutch, head turned away
  S(4, 0, hold([-1.3, 1.45, 18.8], [1.3, 1.0, 14.3])),                     // L05a BANGKU: Bu Warti standing, pointing north
  S(4, 1, hold([-0.9, 1.5, 9.8], [0.3, 1.0, 15.8])),                       // L05b Jaka walks the corridor checking doors
  S(5, 0, hold([-0.5, 2.02, 15.15], [-1.56, 2.02, 16.7])),                 // L06a S4 INS bell rings
  S(5, 1, hold([4.25, 1.8, -3.45], [2.45, 0.8, -2.0])),                    // L06b POS desk: writing, pen stops (same post as L01b, not consecutive)
  S(5, 2, hold([4.05, 1.7, -3.5], [1.85, 1.1, -2.95])),                    // L06c POS: peering through the glass door
  S(6, 0, hold([0.72, 1.5, 14.15], [-1.5, 1.28, 17.3])),                   // L07a S1 MW: trying the locked handle
  S(6, 1, hold([0.35, 1.55, 14.5], [-1.35, 1.5, 16.9])),                   // L07b pressing the dead bell, head up
  S(7, 0, hold([0.42, 1.3, 16.9], [-1.05, 0.72, 19.5], 43)),               // L08a S2 MW wheelchair
  S(7, 1, hold([1.3, 1.4, 16.6], [-0.9, 0.75, 19.3])),                     // L08b Jaka walks up to the chair
  S(7, 2, hold([0.9, 0.6, 17.2], [-1.0, 0.5, 19.4])),                      // L08c low: crouched at the chair, inspecting
  S(8, 0, hold([2.05, 2.25, -0.55], [2.55, 0.72, -1.5])),                  // L09a POS high over the desk: pouring coffee for the vigil
  S(8, 1, hold([1.12, 1.62, -2.7], [-0.3, 1.2, 16.5])),                    // L09b S0 W: he sets out down the corridor
  S(9, 0, hold([0.55, 0.85, 14.9], [-0.75, 0.25, 17.3])),                  // L10a crouched at the door, scattering flour (hand + sack in frame)
  S(9, 1, hold([1.45, 1.6, 14.6], [-0.85, 0.7, 18.6])),                    // L10b pushing the wheelchair south
  S(9, 2, hold([-0.75, 1.25, 9.3], [1.1, 0.85, 12.3])),                    // L10c MW Gudang: chaining it, crouched (aim widened — v2 QC: Jaka fell just out of frame)
  S(10, 0, hold([4.25, 1.7, -0.45], [2.25, 0.85, -1.95])),                // L11a POS vigil crouch: phone panning (pulled back — v2 QC: was a giant back-of-head at 0.85 m)
  S(10, 1, hold([4.15, 1.6, -3.5], [1.85, 1.05, -2.92])),                  // L11b POS: standing at the glass, recording
  S(11, 0, hold([-1.2, 1.5, 3.5], [2.4, 1.0, -2.0])),                      // L12a the lull: the lit pos across the dark (locked)
  S(11, 1, hold([-0.5, 2.02, 15.15], [-1.56, 2.02, 16.7])),                // L12b S4 INS bell x2
  S(11, 2, hold([4.1, 1.65, -3.45], [1.9, 1.05, -2.9])),                   // L12c POS: Jaka startles at the door
  S(12, 0, hold([0.55, 0.85, 17.6], [-0.1, 1.25, 21.9])),                  // L13a S7 MW north end, empty
  S(12, 1, hold([4.2, 1.7, -3.5], [2.3, 0.95, -2.45])),                    // L13b POS: hurrying to the glass door
  S(13, 0, hold([0.72, 1.5, 14.15], [-1.5, 1.28, 17.3])),                  // L14a S1 MW cone sweep at the door
  S(13, 1, hold([-1.3, 1.65, 11.6], [-0.5, 0.5, 18.3])),                   // L14b S8 W: Jaka creeps forward, beam leading
  S(14, 0, hold([0.95, 0.8, 14.2], [-0.65, 0.3, 17.4])),                   // L15a low over the flour: crouched, creeping along the marks
  S(14, 1, hold([-1.3, 1.65, 11.6], [-0.5, 0.5, 18.3])),                   // L15b S8 W: standing, sweeping the beam wide
  S(15, 0, hold([0.72, 1.5, 14.15], [-1.5, 1.28, 17.3])),                  // L16a S1 MW HOLD hening
  S(15, 1, hold([-1.3, 1.65, 11.6], [-0.5, 0.5, 18.3])),                   // L16b S8 W REVEAL (hard cut, locked)
  S(16, 0, pushMicro([0.15, 0.85, 17.2], [-1.02, 0.62, 18.55], 40, 0.09)), // L17a S16 THE close-up (sanctioned push #2: scare emphasis)
  S(16, 1, hold([-1.3, 1.65, 11.6], [-0.5, 0.5, 18.3])),                   // L17b S8 MW figure dragging
  S(17, 0, hold([1.15, 0.55, 16.4], [-1.05, 0.3, 17.9])),                  // L18a S9 M drag; Jaka backing along the wall
  S(17, 1, hold([0.3, 0.4, 15.5], [-1.05, 0.04, 17.7])),                   // L18b S5 INS palm in flour
  S(18, 0, hold([-1.3, 1.65, 11.6], [-0.5, 0.5, 18.3])),                   // L19a S8 W passing the frozen Jaka
  S(18, 1, hold([-0.95, 1.42, 12.7], [1.25, 1.0, 17.9])),                  // L19b S6: Jaka on the wall, turning to follow her
  S(19, 0, hold([0.72, 1.5, 14.15], [-1.5, 1.28, 17.3])),                  // L20a S1 MW: the stop at the door
  S(19, 1, hold([-0.55, 1.12, 17.0], [-1.56, 1.08, 17.85])),               // L20b S10 INS handle reach
  S(20, 0, hold([1.15, 0.55, 16.4], [-1.05, 0.3, 17.9])),                  // L21a S9 M hand falls
  S(20, 1, hold([0.72, 1.5, 14.15], [-1.5, 1.28, 17.3])),                  // L21b S1: Jaka advances on the empty doorway
  S(21, 0, hold([-0.85, 1.3, 10.4], [1.3, 1.0, 14.2])),                     // L22a S11 M: the telling, Jaka taking notes
  S(21, 1, hold([-1.3, 1.65, 11.6], [-0.5, 0.5, 18.3])),                   // L22b S8 W: Jaka walks to Ruang Tiga
  S(21, 2, hold([0.72, 1.5, 14.15], [-1.5, 1.28, 17.3])),                  // L22c S1: his hand on the door
  S(22, 0, hold([0.95, 1.45, 0.55], [-0.95, 1.38, -2.95])),                // L23a S12 MW stairs: Mirah teetering at the top step
  S(22, 1, hold([0.75, 1.15, -1.35], [-1.0, 0.55, -2.85])),                // L23b stairs: legs won't move, straining (close east post over the open side — v2 QC: farther posts left her small + camouflaged against the grey steps)
  S(23, 0, hold([-0.5, 2.02, 15.15], [-1.56, 2.02, 16.7])),                // L24a S4 INS bell (flashback)
  S(23, 1, hold([1.0, 1.4, 0.8], [-0.55, 0.6, -3.15], 52)),                // L24b stairs refusal (v3 repost): pulled back + widened so BOTH attendants stand IN frame with faces readable as she refuses them (v2's close east post cropped them out; the refusal needs someone to refuse)
  S(23, 2, hold([0.85, 1.55, 19.9], [-0.55, 0.55, 9.0])),                  // L24c locked from Ruang Tiga: the long drag approaches
  S(24, 0, hold([0.9, 0.5, 19.3], [-1.1, 0.3, 17.4])),                     // L25a S9 west variant: the last pulls
  S(24, 1, hold([-1.15, 1.7, 20.6], [-0.6, 0.8, 16.7])),                   // L25b N-post (v3): from the north end — Mirah at the door AND the attendant hurrying in both show their FACES (the old S1 post stood behind him); pulled up/back so she sits fully in frame, not cropped at the corner
  S(25, 0, hold([0.85, 1.45, 14.6], [-1.15, 0.95, 18.2])),                 // L26a S13 MW ritual: the door opens
  S(25, 1, hold([1.35, 1.5, 15.8], [-1.2, 0.8, 19.3])),                    // L26b positioning the wheelchair square to the door
  S(26, 0, hold([54.5, 2.0, 41.5], [60.3, 1.8, 31.0])),                    // L27a DEPAN: morning yard, Jaka crosses to the facade
  S(26, 1, hold([0.35, 1.25, 16.35], [-1.25, 0.8, 17.75])),                // L27b INS: crouched over the wet palm print (pulled back — v2 QC: Jaka was cropped out of the old post)
  S(26, 2, hold([0.72, 1.5, 14.15], [-1.5, 1.28, 17.3])),                  // L27c S1: standing at the door, hand beside the print
];
export const camAt10 = (f: number): Cam => runKeys(KEYS, f);

/** lens: readable surroundings (rework band); only L17a goes shallow. */
export const dofAt10 = (f: number): { cInf: number; focus: V3 } => {
  const { line, sub } = subAt(f);
  const c = camAt10(f);
  if (line === 16 && sub === 0) return { cInf: 9, focus: [-1.02, 0.62, 18.55] };
  if (line === 19 && sub === 1) return { cInf: 5.5, focus: [-1.56, 1.08, 17.85] };
  if (line === 26 && sub === 1) return { cInf: 5.5, focus: [-1.25, 0.8, 17.75] };
  return { cInf: 4.5, focus: c.look };
};
