// Ep.11 stills world — the Ep.10 eworld10 pattern scoped to the key
// stills: SchoolWorld (sworld) + the three REAL procedural 3D actors
// (satria3d / darto3d / hendrik3d) staged per still by story11. Per
// frame: cast staging first (their hand/lantern world positions drive
// the set's cone + lantern pool), then set states, then the subject
// fill (the Ep.10 rule: a face NEVER drowns in the night grade).
import * as THREE from "three";
import { SchoolWorld, FY } from "./sworld";
import { stillAt11, stageAt11, camAt11, ambT11 } from "./story11";
import { SatriaActor3D } from "./satria3d";
import { DartoActor3D } from "./darto3d";
import { HendrikActor3D } from "./hendrik3d";

/** fixed ambient time for the stills: chosen so the blink clocks sit
 *  open for both headed actors at every still. */
const T_STILL = 0.9;

export class KepalaStillsWorld {
  root = new THREE.Group();
  set = new SchoolWorld();
  private satria = new SatriaActor3D();
  private darto = new DartoActor3D();
  private hendrik = new HendrikActor3D();
  /** subject fill (Ep.10 verdict: no black/unclear shots) — a soft cool
   *  fill parked camera-side of the shot's subject. */
  private fill = new THREE.PointLight("#b9c8de", 0, 8, 1.7);
  focus: [number, number, number] = [0, 1.2, -19.5];
  cInf = 5;

  constructor() {
    this.root.add(this.set.root);
    this.root.add(this.satria.group);
    this.root.add(this.darto.group);
    this.root.add(this.hendrik.group);
    this.root.add(this.fill);
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const spec = stillAt11(f);
    const t = T_STILL;
    this.focus = spec.focus; this.cInf = spec.cInf;
    // ---- cast staging (before the set: hands/lantern drive its state) ----
    this.satria.group.visible = false;
    this.darto.group.visible = false;
    this.hendrik.group.visible = false;
    if (spec.satria) this.satria.update(spec.satria, t);
    if (spec.darto) this.darto.update(spec.darto, t);
    if (spec.hendrik) this.hendrik.update(spec.hendrik, t);
    // ---- set state from the spec ----
    this.set.rig = spec.rig;
    this.set.epCam = { pos: spec.cam.pos, look: spec.cam.look, fov: spec.cam.fov };
    this.set.chairsState = spec.chairs;
    this.set.aulaDoorDeg = spec.aulaDoor;
    this.set.focus = spec.focus; this.set.cInf = spec.cInf;
    this.set.conePoolY = spec.poolY ?? FY;
    if (spec.coneTo && spec.satria) {
      const hv = new THREE.Vector3();
      this.satria.handWorld(hv);
      this.set.coneFrom = [hv.x, hv.y, hv.z];
      this.set.coneTo = spec.coneTo;
      this.set.coneOn = true;
    } else this.set.coneOn = false;
    if (spec.hendrik) {
      const lv = new THREE.Vector3();
      this.hendrik.lanternWorld(lv);
      this.set.lanternAt = { x: lv.x, z: lv.z, y: spec.hendrik.y ?? 0, k: 1 };
    } else this.set.lanternAt = null;
    this.set.update(f, cam, scene);
    // ---- subject fill: off the focus point's shoulder, camera-side ----
    if (spec.rig !== "PAGI" && (spec.satria || spec.darto || spec.hendrik)) {
      const [fx, fy, fz] = spec.focus;
      const dx = spec.cam.pos[0] - fx, dz = spec.cam.pos[2] - fz;
      const dl = Math.max(0.001, Math.hypot(dx, dz));
      const back = Math.min(1.15, dl * 0.45);
      this.fill.position.set(fx + (dx / dl) * back, fy + 0.35, fz + (dz / dl) * back);
      this.fill.intensity = 3.2;
    } else this.fill.intensity = 0;
    return new THREE.Vector3(...this.focus);
  }
}

export { FY };

// ================= EPISODE WORLD (33 lines, story11 planner) =========
// The Ep.10 eworld10 pattern scoped to Ep.11: SchoolWorld (sworld) +
// the three REAL procedural 3D actors, staged per frame by stageAt11.
// Per frame: planner -> set states (rig/chairs/aulaDoor/epCam/cone
// aim/lantern pool) -> cast staging (ambient-gated time, so the L23
// hening freezes idle life too) -> subject fill. The flashlight cone
// origin reads Satria's CURRENT-frame hand (cast stages first — the
// Ep.10 "previous frame is close enough" lag is not needed here).
export class KepalaEpisodeWorld {
  root = new THREE.Group();
  set = new SchoolWorld();
  private satria = new SatriaActor3D();
  private darto = new DartoActor3D();
  private hendrik = new HendrikActor3D();
  /** subject fill (Ep.10 rule: a face NEVER drowns in the night grade) */
  private fill = new THREE.PointLight("#b9c8de", 0, 8, 1.7);
  focus: [number, number, number] = [0, 1.2, -19.5];
  cInf = 4.5;

  constructor() {
    this.root.add(this.set.root);
    this.root.add(this.satria.group);
    this.root.add(this.darto.group);
    this.root.add(this.hendrik.group);
    this.root.add(this.fill);
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const st = stageAt11(f);
    const c = camAt11(f);
    const t = ambT11(f);
    // ---- cast staging first (hands/lantern drive the set's cone + pool) ----
    this.satria.group.visible = false;
    this.darto.group.visible = false;
    this.hendrik.group.visible = false;
    if (st.satria) this.satria.update(st.satria, t);
    if (st.darto) this.darto.update(st.darto, t);
    if (st.hendrik) this.hendrik.update(st.hendrik, t);
    // ---- set state from the planner ----
    this.set.rig = st.rig;
    this.set.epCam = { pos: c.pos, look: c.look, fov: c.fov };
    this.set.chairsState = st.chairs;
    this.set.aulaDoorDeg = st.aulaDoor;
    this.set.focus = this.focus; this.set.cInf = this.cInf;
    this.set.conePoolY = st.conePoolY ?? FY;
    if (st.coneTo && st.satria) {
      const hv = new THREE.Vector3();
      this.satria.handWorld(hv);
      this.set.coneFrom = [hv.x, hv.y, hv.z];
      this.set.coneTo = st.coneTo;
      this.set.coneOn = true;
    } else this.set.coneOn = false;
    if (st.hendrik) {
      const lv = new THREE.Vector3();
      this.hendrik.lanternWorld(lv);
      this.set.lanternAt = { x: lv.x, z: lv.z, y: st.hendrik.y ?? 0, k: 1 };
    } else this.set.lanternAt = null;
    this.set.update(f, cam, scene);
    cam.rotateZ(c.roll);
    // ---- subject fill: off the primary subject's shoulder, camera-side;
    // off entirely on PAGI (daylight reads) ----
    const subj = st.satria ? { x: st.satria.x, z: st.satria.z, h: 1.35 }
      : st.hendrik ? { x: st.hendrik.x, z: st.hendrik.z, h: 1.3 }
      : st.darto ? { x: st.darto.x, z: st.darto.z, h: 1.3 } : null;
    if (subj && st.rig !== "PAGI") {
      const dx = c.pos[0] - subj.x, dz = c.pos[2] - subj.z;
      const dl = Math.max(0.001, Math.hypot(dx, dz));
      const back = Math.min(1.15, dl * 0.45);
      this.fill.position.set(subj.x + (dx / dl) * back, subj.h + 0.35, subj.z + (dz / dl) * back);
      this.fill.intensity = 3.2;
    } else this.fill.intensity = 0;
    return new THREE.Vector3(...this.focus);
  }
}
