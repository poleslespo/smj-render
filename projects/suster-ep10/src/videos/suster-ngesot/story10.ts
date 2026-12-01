// Ep.10 story planner + camera planner — story9/story9r's pattern (LB/LE
// timing, sub-shot grammar, keyed cameras, cuts only) driven by STAGING.md.
// Geography is LOCKED there: corridor z -4..22, Ruang Tiga west door z 17.5,
// Jaka's post (0.9, 14.9), Mirah manifests at the flour's north edge
// (-1.02, 18.6), drags SOUTH past Jaka, stops at (-1.05, 17.6) facing the
// door. Mirah appears in NO form before L16b. The episode's only close-up
// is L17a (S16). No big zooms anywhere — scares are hard cuts after holds.
// ADDENDUM (background variety): the POS SATPAM room behind the east wall
// (x 1.6..4.35, z -3.65..-0.35; Jaka's standing spot POSJ) takes the
// opening + vigil beats, bench-zone wides replace three S0 corridor wides,
// and L27 opens on the DEPAN exterior (world x ~49..71, z ~29..44). The
// drag core, the L16 reveal and the L17 close-up stay at Ruang Tiga.
import { LB, LE, TOTAL } from "./timing10";
import type { JakaPose } from "./jaka";

export const FPS = 30;
export { TOTAL };
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const lineAt = (f: number) => { let s = 0; for (let i = 0; i < 27; i++) if (f >= LB[i]) s = i; return s; };
export const lineU = (f: number) => { const i = lineAt(f); return clamp01((f - LB[i]) / Math.max(1, LE[i] - LB[i])); };

// sub-shot cuts inside each line (STAGING: 2 per line, L24 gets 3)
const FRACS: Record<number, number[]> = { 23: [0.3, 0.58] };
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
export type JakaSt = { x: number; z: number; yaw: number; pose: JakaPose; phase: number; tremble: number; senter?: boolean };
export type MirahSt = { mode: "drag" | "stand" | "bust"; x: number; z: number; y: number; ph: number; scale: number; tilt: number };
export type CardSt = { x: number; z: number; expr: string; sit: boolean; scale: number };
export type EpStage = {
  rig: Rig; flour: "none" | "fresh" | "marked"; door: number; lamp: boolean;
  chair: "door" | "gudang" | "hidden";
  coneTo?: V3; // flashlight cone on, aimed here (origin = Jaka's hand)
  jaka?: JakaSt; mirah?: MirahSt; buWarti?: CardSt; petugas?: CardSt; petugas2?: CardSt;
};
const J = (x: number, z: number, yaw: number, pose: JakaPose, extra: Partial<JakaSt> = {}): JakaSt =>
  ({ x, z, yaw, pose, phase: 0, tremble: 0, ...extra });
const M = (x: number, z: number, extra: Partial<MirahSt> = {}): MirahSt =>
  ({ mode: "drag", x, z, y: 0, ph: 0, scale: 1.1, tilt: 0, ...extra });
const C = (x: number, z: number, expr: string, extra: Partial<CardSt> = {}): CardSt =>
  ({ x, z, expr, sit: false, scale: 0.88, ...extra });

const POST = { x: 0.9, z: 14.9 };            // Jaka's corridor watch spot (L14, flashlight out)
const POSJ = { x: 2.8, z: -1.75 };           // Jaka inside the pos satpam (east of the desk)
const BENCH_J = { x: 1.12, z: 13.55 };       // bench scenes (S11 looks here)
const BENCH_W = { x: 1.28, z: 14.55 };
const DRAG_M = 0.55;                          // metres per drag cycle (2 plants)

export const stageAt10 = (f: number): EpStage => {
  const i = lineAt(f), { sub, u } = subAt(f);
  const st: EpStage = { rig: "MALAM", flour: "none", door: 0, lamp: false, chair: "door" };
  switch (i) {
    case 0: // L01: opens inside the POS SATPAM — Jaka on night duty
      if (sub === 0) st.jaka = J(POSJ.x, POSJ.z, -1.35, "stand"); break;
    case 1: break; // L02: empty corridor inserts, sound only. No Mirah, no flour.
    case 2: // L03 SIANG: Jaka laughing at the bench
      st.rig = "SIANG"; st.jaka = J(BENCH_J.x, BENCH_J.z, 2.6, "laugh"); break;
    case 3: // L04 SIANG: Bu Warti names Mirah (no apparition!)
      st.rig = "SIANG"; st.buWarti = C(BENCH_W.x, BENCH_W.z, "nervous"); break;
    case 4: // L05 SIANG->sore: Bu Warti gazes down the empty corridor
      st.rig = "SIANG"; st.buWarti = C(BENCH_W.x, BENCH_W.z, "nervous"); break;
    case 5: // L06: the bell rings by itself
      st.lamp = true; break;
    case 6: break; // L07: locked door, cut cable — facts only
    case 7: st.rig = "SIANG"; break; // L08 PAGI: the wheelchair facing the door
    case 8: // L09: Jaka resolves to prove it — the sack waits in the pos
      st.jaka = J(POSJ.x, POSJ.z, 0.8, "carry"); break;
    case 9: // L10: flour spread + wheelchair chained in the Gudang
      st.flour = "fresh";
      if (sub === 0) st.jaka = J(-0.3, 16.55, -Math.PI / 2, "scatter");
      else { st.chair = "gudang"; st.jaka = J(0.3, 12.3, Math.PI / 2, "push", { phase: (f / FPS) * 0.9 % 1 }); }
      break;
    case 10: // L11: vigil in the dark — inside the pos, phone recording
      st.flour = "fresh"; st.chair = "gudang";
      st.jaka = J(POSJ.x, POSJ.z, -1.35, "phone"); break;
    case 11: // L12: silence, then the bell twice — Jaka listens from the pos
      st.flour = "fresh"; st.chair = "gudang";
      st.jaka = J(POSJ.x, POSJ.z, -1.35, "phone");
      st.lamp = sub === 1; break;
    case 12: // L13: dragging heard from the north end — Jaka turns in the pos
      st.flour = "fresh"; st.chair = "gudang";
      st.jaka = J(POSJ.x, POSJ.z, 0.2, "stand"); break;
    case 13: { // L14: flashlight sweeps — corridor empty, dragging nears
      st.flour = "fresh"; st.chair = "gudang";
      st.jaka = J(POST.x, POST.z, 0, "senter", { senter: true });
      st.coneTo = sub === 0 ? [-1.48, 1.25, 17.4]
        : [lerp(-1.48, -1.0, smooth(u)), lerp(1.0, 0.12, smooth(u)), lerp(17.4, 18.6, smooth(u))];
      break;
    }
    case 14: // L15: drag lines + palm prints in the flour, NO footprints
      st.flour = "marked"; st.chair = "gudang";
      st.jaka = J(-0.1, 16.2, 0, "crouch", { senter: true });
      st.coneTo = [-1.02, 0.06, 17.5]; break;
    case 15: // L16: a) the hening hold; b) REVEAL — wide, hard cut
      st.flour = "marked"; st.chair = "gudang";
      st.jaka = J(-0.1, 16.2, 0, "senter", { senter: true });
      st.coneTo = [-1.48, 1.1, 17.5];
      if (sub === 1) st.mirah = M(-1.02, 18.6, { ph: 0.25 });
      break;
    case 16: // L17: a) THE close-up (bust); b) full figure at the light's edge
      st.flour = "marked"; st.chair = "gudang";
      st.jaka = J(-0.1, 16.2, 0, "senter", { senter: true });
      st.coneTo = [-1.3, 0.7, 18.3];
      st.mirah = sub === 0 ? M(-1.02, 18.55, { mode: "bust", scale: 1.5 }) : M(-1.02, 18.6, { ph: 0.25 });
      break;
    case 17: { // L18: she drags — hands plant and pull through the flour
      st.flour = "marked"; st.chair = "gudang";
      st.jaka = J(1.25, 17.9, 0, "senter", { senter: true, tremble: 0.5 });
      st.coneTo = [-1.05, 0.25, 18.1];
      const z = lerp(18.6, 18.02, smooth(u));
      st.mirah = M(-1.02, z, { ph: ((18.6 - z) / DRAG_M) % 1 });
      break;
    }
    case 18: { // L19: the dragging passes the frozen Jaka
      st.flour = "marked"; st.chair = "gudang";
      st.jaka = J(1.25, 17.9, 0, "senter", { senter: true, tremble: 1 });
      st.coneTo = [-1.05, 0.3, 17.8];
      const z = lerp(18.02, 17.72, smooth(u));
      st.mirah = M(-1.03, z, { ph: ((18.6 - z) / DRAG_M) % 1 });
      break;
    }
    case 19: // L20: she stops at the door; her hand rises to the handle
      st.flour = "marked"; st.chair = "gudang";
      st.jaka = J(1.25, 17.9, 0, "senter", { senter: true, tremble: 0.6 });
      st.coneTo = [-1.4, 0.9, 17.6];
      st.mirah = M(-1.05, 17.62, { ph: 0.02 }); break; // near hand planted far forward = the reach
    case 20: // L21: the hand falls, the head bows — then she is gone
      st.flour = "marked"; st.chair = "gudang";
      st.jaka = J(1.25, 17.9, 0, "senter", { senter: true, tremble: 0.8 });
      st.coneTo = [-1.3, 0.5, 17.6];
      if (sub === 0) st.mirah = M(-1.05, 17.62, { ph: 0.5 });
      break;
    case 21: // L22 SIANG: the old attendant tells it; Jaka listens, pale
      st.rig = "SIANG";
      st.petugas = C(1.02, 14.1, "neutral", { scale: 0.92 });
      st.jaka = J(1.14, 13.15, 2.9, "carry"); break;
    case 22: // L23 FLASHBACK: the fall on the stairs; her legs will not move
      st.rig = "FLASHBACK"; st.chair = "hidden";
      if (sub === 0) st.mirah = M(-1.0, -2.97, { mode: "stand", y: 0.68, scale: 0.88 }); // at the stair TOP: left foot stepped down to the 0.68 tread, right foot still on the 0.85 tread, right hand gripping the rail — the moment BEFORE the fall (pose authored in mirah3d stand)
      else st.mirah = M(-1.0, -2.85, { ph: 0.5, scale: 1.05 });
      break;
    case 23: // L24 FLASHBACK: the bell; she refuses the chair; the long drag
      st.rig = "FLASHBACK"; st.chair = "hidden";
      st.lamp = sub === 0;
      if (sub === 0) break;
      if (sub === 1) {
        st.mirah = M(-1.0, -2.85, { ph: 0.1, scale: 1.05 });
        st.petugas = C(-0.35, -1.5, "neutral", { scale: 0.92 });
        st.petugas2 = C(0.35, -2.3, "neutral", { scale: 0.92 });
      } else {
        const z = lerp(-2.85, 17.35, smooth(u));
        st.mirah = M(-0.9, z, { ph: ((z + 2.85) / DRAG_M) % 1 });
      }
      break;
    case 24: // L25 FLASHBACK: she arrives; her breath stops at the door
      st.rig = "FLASHBACK"; st.chair = "hidden"; st.flour = "none";
      st.mirah = M(-1.05, 17.55, { ph: sub === 0 ? 0.3 + u * 0.2 : 0.5 });
      if (sub === 1) st.petugas = C(-0.15, 16.5, "neutral", { scale: 0.92 });
      break;
    case 25: // L26: Jaka's new ritual — he opens Ruang Tiga, chair beside it
      st.flour = "marked";
      st.door = sub === 0 ? smooth(u) * 32 : 32;
      st.jaka = J(-0.8, 16.85, -Math.PI / 2, sub === 0 ? "open" : "stand"); break;
    case 26: // L27 PAGI: the yard outside first, then the wet palm print
      st.rig = "SIANG"; st.flour = "marked";
      if (sub === 0) st.jaka = J(57.0, 37.5, Math.PI, "carry"); // DEPAN exterior
      else st.jaka = J(-0.7, 16.85, -Math.PI / 2, "carry"); break;
  }
  return st;
};

// ---------------- cameras (STAGING S0-S16; cuts only) ----------------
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
const hold = (pos: V3, look: V3, fov = 44): Key["s"] => () => ({ pos, look, fov });
const driftZ = (pos: V3, look: V3, dz: number, fov = 44): Key["s"] => (f) => {
  const { u } = subAt(f); return { pos: [pos[0], pos[1], pos[2] + dz * u], look, fov };
};
const pushMicro = (pos: V3, look: V3, fov: number, k: number): Key["s"] => (f) => {
  const { u } = subAt(f), s = smooth(u) * k;
  return { pos: pos.map((v, ix) => v + (look[ix] - v) * s) as V3, look, fov };
};
const trackMirah: Key["s"] = (f) => {
  const mz = stageAt10(f).mirah?.z ?? 0;
  return { pos: [0.9, 1.8, mz - 6.2], look: [-0.5, 0.7, mz + 2.2], fov: 44 };
};

const KEYS: Key[] = [
  S(0, 0, pushMicro([0.2, 1.55, -2.3], [2.7, 1.0, -1.8], 44, 0.05)),       // L01a through the pos glass: Jaka on duty inside
  S(0, 1, hold([-0.5, 2.02, 15.15], [-1.56, 2.02, 16.7])),                 // L01b S4 INS bel
  S(1, 0, hold([0.72, 1.5, 14.15], [-1.5, 1.28, 17.3])),                   // L02a S1 MW door
  S(1, 1, hold([0.3, 0.4, 15.5], [-1.05, 0.04, 17.7])),                    // L02b S5 INS floor
  S(2, 0, hold([-0.85, 1.3, 10.4], [1.3, 1.0, 14.2])),                   // L03a S11 M bench
  S(2, 1, hold([-1.25, 1.5, 18.6], [1.25, 0.95, 12.6])),                   // L03b BANGKU wide: bench zone from the north
  S(3, 0, hold([-0.85, 1.3, 10.4], [1.3, 1.0, 14.2])),                   // L04a S11 M Bu Warti
  S(3, 1, hold([-0.1, 1.12, 12.9], [1.2, 0.78, 14.4], 40)),                // L04b INS hands/bag
  S(4, 0, hold([-1.3, 1.45, 18.8], [1.3, 1.0, 14.3])),                     // L05a BANGKU: Bu Warti gazes from the benches
  S(4, 1, hold([0.55, 0.85, 17.6], [-0.1, 1.25, 21.9])),                   // L05b S7 MW north end
  S(5, 0, hold([-0.5, 2.02, 15.15], [-1.56, 2.02, 16.7])),                 // L06a S4 INS bell rings
  S(5, 1, hold([0.72, 1.5, 14.15], [-1.5, 1.28, 17.3])),                   // L06b S1 MW door + lamp
  S(6, 0, hold([0.45, 1.32, 13.4], [-1.52, 1.12, 17.45], 42)),             // L07a S1-variant tighter MW (STAGING lists S1 twice in a row at L06b/L07a; tightened so framing never repeats consecutively)
  S(6, 1, hold([-0.5, 2.02, 15.15], [-1.56, 2.02, 16.7])),                 // L07b S4 INS cable
  S(7, 0, hold([0.42, 1.3, 16.9], [-1.05, 0.72, 19.5], 43)),               // L08a S2 MW wheelchair
  S(7, 1, hold([1.12, 1.62, -2.7], [-0.3, 1.2, 16.5])),                    // L08b S0 W morning
  S(8, 0, hold([3.7, 1.5, -0.85], [2.2, 1.0, -1.75])),                     // L09a POS inside: Jaka takes the sack
  S(8, 1, hold([-0.9, 1.85, 5.2], [2.3, 0.9, -1.8])),                      // L09b corridor south end: the lit pos in the dark
  S(9, 0, hold([0.3, 0.4, 15.5], [-1.05, 0.04, 17.7])),                    // L10a S5 INS flour spread
  S(9, 1, hold([-0.5, 1.3, 9.6], [1.55, 0.9, 12.2])),                      // L10b S15 MW Gudang
  S(10, 0, hold([3.6, 1.5, -1.5], [1.9, 0.95, -1.85])),                    // L11a POS vigil: Jaka + phone, jadwal board behind
  S(10, 1, hold([1.95, 1.5, -0.85], [-0.6, 0.75, 18.5])),                  // L11b POS POV through the glass down the dark corridor
  S(11, 0, hold([-1.2, 1.5, 3.5], [2.4, 1.0, -2.0])),                      // L12a from the west wall: the lit pos across the dark — the lull (locked)
  S(11, 1, hold([-0.5, 2.02, 15.15], [-1.56, 2.02, 16.7])),                // L12b S4 INS bell x2
  S(12, 0, hold([0.55, 0.85, 17.6], [-0.1, 1.25, 21.9])),                  // L13a S7 MW north end
  S(12, 1, hold([3.55, 1.5, -2.95], [2.8, 1.05, -1.7])),                   // L13b POS: Jaka turns toward the sound
  S(13, 0, hold([0.72, 1.5, 14.15], [-1.5, 1.28, 17.3])),                  // L14a S1 MW cone sweep door
  S(13, 1, hold([-1.3, 1.65, 11.6], [-0.5, 0.5, 18.3])),                   // L14b S8 W sweep flour
  S(14, 0, hold([0.3, 0.4, 15.5], [-1.05, 0.04, 17.7])),                   // L15a S5 INS drag marks
  S(14, 1, hold([-0.95, 1.42, 12.7], [0.85, 1.02, 14.95])),                // L15b S6 M Jaka crouched
  S(15, 0, hold([0.72, 1.5, 14.15], [-1.5, 1.28, 17.3])),                  // L16a S1 MW HOLD hening
  S(15, 1, hold([-1.3, 1.65, 11.6], [-0.5, 0.5, 18.3])),                   // L16b S8 W REVEAL
  S(16, 0, pushMicro([0.15, 0.85, 17.2], [-1.02, 0.62, 18.55], 40, 0.10)), // L17a S16 THE close-up
  S(16, 1, hold([-1.3, 1.65, 11.6], [-0.5, 0.5, 18.3])),                   // L17b S8 MW figure
  S(17, 0, hold([1.15, 0.55, 16.4], [-1.05, 0.3, 17.9])),                  // L18a S9 M drag
  S(17, 1, hold([0.3, 0.4, 15.5], [-1.05, 0.04, 17.7])),                   // L18b S5 INS palm in flour
  S(18, 0, hold([-1.3, 1.65, 11.6], [-0.5, 0.5, 18.3])),                   // L19a S8 W passing
  S(18, 1, hold([-0.95, 1.42, 12.7], [1.25, 1.0, 17.9])),                  // L19b S6 look-balik: Jaka on wall
  S(19, 0, pushMicro([0.72, 1.5, 14.15], [-1.5, 1.28, 17.3], 44, 0.06)),   // L20a S1 MW small push (sanctioned)
  S(19, 1, hold([-0.55, 1.12, 17.0], [-1.56, 1.08, 17.85])),               // L20b S10 INS handle reach
  S(20, 0, hold([1.15, 0.55, 16.4], [-1.05, 0.3, 17.9])),                  // L21a S9 M hand falls
  S(20, 1, hold([-1.3, 1.65, 11.6], [-0.5, 0.5, 18.3])),                   // L21b S8 W gone
  S(21, 0, hold([-0.85, 1.3, 10.4], [1.3, 1.0, 14.2])),                  // L22a S11 M attendant
  S(21, 1, hold([0.4, 1.75, 19.8], [1.2, 0.9, 13.8])),                     // L22b BANGKU wide from Ruang Tiga side
  S(22, 0, hold([0.95, 1.45, 0.55], [-0.95, 1.38, -2.95])),                // L23a S12 MW stairs: Mirah at the stair top stepping down (re-aimed at her new position; same camera post, fov 44)
  S(22, 1, hold([0.2, 0.5, -1.2], [-1.1, 0.35, -3.1])),                    // L23b S12 low: legs won't move
  S(23, 0, hold([-0.5, 2.02, 15.15], [-1.56, 2.02, 16.7])),                // L24a S4 INS bell (flashback)
  S(23, 1, hold([0.7, 1.3, -0.6], [-1.15, 0.75, -3.3])),                   // L24b S12 MW refusal
  S(23, 2, trackMirah),                                                    // L24c S14 W the long drag
  S(24, 0, hold([0.9, 0.5, 19.3], [-1.1, 0.3, 17.4])),                     // L25a S9 west variant: last pull
  S(24, 1, hold([0.72, 1.5, 14.15], [-1.5, 1.28, 17.3])),                  // L25b S1 MW breath stops
  S(25, 0, hold([0.85, 1.45, 14.6], [-1.15, 0.95, 18.2])),                 // L26a S13 MW ritual
  S(25, 1, hold([1.12, 1.62, -2.7], [-0.3, 1.2, 16.5])),                   // L26b S0 W
  S(26, 0, hold([54.5, 2.0, 41.5], [60.3, 1.8, 31.0])),                    // L27a DEPAN: morning yard, Jaka crosses to the facade
  S(26, 1, hold([-0.55, 1.12, 17.0], [-1.56, 1.08, 17.85])),               // L27b S10 INS wet palm print
];
export const camAt10 = (f: number): Cam => runKeys(KEYS, f);

/** lens: readable surroundings (rework band); only L17a goes shallow. */
export const dofAt10 = (f: number): { cInf: number; focus: V3 } => {
  const { line, sub } = subAt(f);
  const c = camAt10(f);
  if (line === 16 && sub === 0) return { cInf: 9, focus: [-1.02, 0.62, 18.55] };
  if (line === 19 && sub === 1) return { cInf: 5.5, focus: [-1.56, 1.08, 17.85] };
  if (line === 26 && sub === 1) return { cInf: 5.5, focus: [-1.56, 1.08, 17.85] };
  return { cInf: 4.5, focus: c.look };
};
