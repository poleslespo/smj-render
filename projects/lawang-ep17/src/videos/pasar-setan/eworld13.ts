// Ep.13 stills world — the Ep.12 eworld pattern: MountainWorld
// (mworld) + the REAL procedural 3D cast (bimo3d / laras3d / dimas3d /
// wiryo3d / penjual3d) staged per still by story13. Per frame: cast
// staging first (Bimo's headlamp and Dimas's phone drive the set's
// torch cone), then set states, then the subject fill (the standing
// rule: a face NEVER drowns in the night grade), the seller's cold
// rim, and the photo flash where the still calls for it.
import * as THREE from "three";
import { MountainWorld } from "./mworld";
import { stillAt13 } from "./story13";
import { BimoActor3D } from "./bimo3d";
import { LarasActor3D } from "./laras3d";
import { DimasActor3D } from "./dimas3d";
import { WiryoActor3D } from "./wiryo3d";
import { PenjualActor3D } from "./penjual3d";

/** fixed ambient time for the stills: chosen so the blink clocks sit
 *  open for the headed actors at every still (the Ep.12 pattern). */
const T_STILL = 0.9;

export class PasarStillsWorld {
  root = new THREE.Group();
  set = new MountainWorld();
  private bimo = new BimoActor3D();
  private laras = new LarasActor3D();
  private dimas = new DimasActor3D();
  private wiryo = new WiryoActor3D();
  private penjual = new PenjualActor3D();
  /** subject fill — a soft cool fill parked camera-side of the subject. */
  private fill = new THREE.PointLight("#b9c8de", 0, 8, 1.7);
  /** seller rim — a cold moonlight edge parked BEHIND the penjual
   *  (opposite the camera, high): it traces the ikat and shoulders so
   *  the pale figure separates from the night as a clear silhouette
   *  (the Ep.12 S2 lesson). */
  private rim = new THREE.PointLight("#a9c2ff", 0, 11, 1.5);
  /** photo flash — a hard white burst at the phone (L13/L33 stills). */
  private flash = new THREE.PointLight("#eef2ff", 0, 10, 1.6);
  focus: [number, number, number] = [0, 1.3, 10];
  cInf = 4;

  constructor() {
    this.root.add(this.set.root);
    this.root.add(this.bimo.group);
    this.root.add(this.laras.group);
    this.root.add(this.dimas.group);
    this.root.add(this.wiryo.group);
    this.root.add(this.penjual.group);
    this.root.add(this.fill);
    this.root.add(this.rim);
    this.root.add(this.flash);
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const spec = stillAt13(f);
    const t = T_STILL;
    this.focus = spec.focus; this.cInf = spec.cInf;
    // ---- cast staging (before the set: the lamp/phone drives its cone) ----
    this.bimo.group.visible = false;
    this.laras.group.visible = false;
    this.dimas.group.visible = false;
    this.wiryo.group.visible = false;
    this.penjual.group.visible = false;
    if (spec.bimo) this.bimo.update(spec.bimo, t);
    if (spec.laras) this.laras.update(spec.laras, t);
    if (spec.dimas) this.dimas.update(spec.dimas, t);
    if (spec.wiryo) this.wiryo.update(spec.wiryo, t);
    if (spec.penjual) this.penjual.update(spec.penjual, t);
    // ---- set state from the spec ----
    this.set.epCam = { pos: spec.cam.pos, look: spec.cam.look, fov: spec.cam.fov };
    this.set.focus = spec.focus; this.set.cInf = spec.cInf;
    this.set.conePoolY = 0;
    if (spec.coneTo && spec.coneFrom === "bimo-head" && spec.bimo) {
      const hv = new THREE.Vector3();
      this.bimo.headWorld(hv);
      this.set.coneFrom = [hv.x, hv.y, hv.z];
      this.set.coneTo = spec.coneTo;
      this.set.coneOn = true;
    } else if (spec.coneTo && spec.coneFrom === "dimas-hand" && spec.dimas) {
      const hv = new THREE.Vector3();
      this.dimas.handWorld(hv);
      this.set.coneFrom = [hv.x, hv.y, hv.z];
      this.set.coneTo = spec.coneTo;
      this.set.coneOn = true;
    } else {
      this.set.coneOn = false;
    }
    this.set.update(f, cam, scene);
    // ---- subject fill: parked between camera and subject ----
    {
      const fp = new THREE.Vector3(...spec.focus);
      const dir = fp.clone().sub(cam.position).normalize();
      // parked FARTHER and dimmer than a first pass: it must lift faces
      // out of the grade without bleaching pale skin or dark cloth.
      this.fill.position.copy(fp).addScaledVector(dir, -1.7).add(new THREE.Vector3(0, 0.35, 0));
      this.fill.intensity = spec.fillI ?? 2.6;
    }
    // ---- seller rim: behind the penjual, opposite the camera ----
    if (spec.penjual) {
      const bp = new THREE.Vector3(spec.penjual.x, 0, spec.penjual.z);
      const away = bp.sub(new THREE.Vector3(cam.position.x, 0, cam.position.z)).normalize();
      this.rim.position.set(
        spec.penjual.x + away.x * 2.1, 2.8, spec.penjual.z + away.z * 2.1);
      this.rim.intensity = 11;
    } else {
      this.rim.intensity = 0;
    }
    // ---- photo flash ----
    if (spec.flashAt) {
      this.flash.position.set(...spec.flashAt);
      this.flash.intensity = spec.flashI ?? 12;
    } else {
      this.flash.intensity = 0;
    }
    return new THREE.Vector3(...spec.focus);
  }
}

// ================= EPISODE WORLD (33 lines, story13 planner) =========
// The Ep.12 LamporEpisodeWorld pattern scoped to Ep.13: MountainWorld
// (mworld) + the five REAL procedural 3D actors, staged per frame by
// stageAt13. Per frame: planner -> set states (epCam/cone aim/flash) ->
// cast staging (ambient-gated time, so the L23 hening freezes idle life
// too) -> subject fill + seller rim + photo flash. The headlamp cone
// origin reads Bimo's CURRENT-frame head (cast stages first); the
// phone-flash light fires only on the first 8 frames of L13a / L33a.
import { stageAt13, camAt13, ambT13 } from "./story13";

export class PasarEpisodeWorld {
  root = new THREE.Group();
  set = new MountainWorld();
  private bimo = new BimoActor3D();
  private laras = new LarasActor3D();
  private dimas = new DimasActor3D();
  private wiryo = new WiryoActor3D();
  private penjual = new PenjualActor3D();
  /** subject fill (Ep.10 rule: a face NEVER drowns in the night grade) */
  private fill = new THREE.PointLight("#b9c8de", 0, 8, 1.7);
  /** seller rim — a cold moonlight edge parked BEHIND the penjual
   *  (opposite the camera, high), same as the stills world. */
  private rim = new THREE.PointLight("#a9c2ff", 0, 11, 1.5);
  /** photo flash — a hard white burst at the phone (L13a/L33a, 8 frames). */
  private flash = new THREE.PointLight("#eef2ff", 0, 10, 1.6);
  focus: [number, number, number] = [0, 1.3, 10];
  cInf = 4;

  constructor() {
    this.root.add(this.set.root);
    this.root.add(this.bimo.group);
    this.root.add(this.laras.group);
    this.root.add(this.dimas.group);
    this.root.add(this.wiryo.group);
    this.root.add(this.penjual.group);
    this.root.add(this.fill);
    this.root.add(this.rim);
    this.root.add(this.flash);
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const st = stageAt13(f);
    const c = camAt13(f);
    const t = ambT13(f);
    // ---- cast staging first (the head drives the set's cone) ----
    this.bimo.group.visible = false;
    this.laras.group.visible = false;
    this.dimas.group.visible = false;
    this.wiryo.group.visible = false;
    this.penjual.group.visible = false;
    if (st.bimo) this.bimo.update(st.bimo, t);
    if (st.laras) this.laras.update(st.laras, t);
    if (st.dimas) this.dimas.update(st.dimas, t);
    if (st.wiryo) this.wiryo.update(st.wiryo, t);
    if (st.penjual) this.penjual.update(st.penjual, t);
    // ---- set state from the planner ----
    this.set.epCam = { pos: c.pos, look: c.look, fov: c.fov };
    this.set.focus = this.focus; this.set.cInf = this.cInf;
    this.set.conePoolY = 0;
    if (st.coneTo && st.bimo) {
      const hv = new THREE.Vector3();
      this.bimo.headWorld(hv);
      this.set.coneFrom = [hv.x, hv.y, hv.z];
      this.set.coneTo = st.coneTo;
      this.set.coneOn = true;
    } else {
      this.set.coneOn = false;
    }
    this.set.update(f, cam, scene);
    cam.rotateZ(c.roll);
    // ---- subject fill: off the primary subject's shoulder, camera-side;
    // DIM on the jumpscare line (the S4 still's fillI 2.1 — the default
    // would bleach the seller's pale face and lurik to flat white) ----
    const subj = st.bimo ? { x: st.bimo.x, z: st.bimo.z, h: 1.35 }
      : st.laras ? { x: st.laras.x, z: st.laras.z, h: 1.3 }
      : st.dimas ? { x: st.dimas.x, z: st.dimas.z, h: 1.35 }
      : st.wiryo ? { x: st.wiryo.x, z: st.wiryo.z, h: 1.3 }
      : st.penjual ? { x: st.penjual.x, z: st.penjual.z, h: 1.4 } : null;
    if (subj) {
      const dx = c.pos[0] - subj.x, dz = c.pos[2] - subj.z;
      const dl = Math.max(0.001, Math.hypot(dx, dz));
      const back = Math.min(1.15, dl * 0.45);
      this.fill.position.set(subj.x + (dx / dl) * back, subj.h + 0.35, subj.z + (dz / dl) * back);
      this.fill.intensity = st.fillI ?? 2.6;
    } else this.fill.intensity = 0;
    // ---- seller rim: behind the penjual, opposite the camera ----
    if (st.penjual) {
      const bp = new THREE.Vector3(st.penjual.x, 0, st.penjual.z);
      const away = bp.sub(new THREE.Vector3(cam.position.x, 0, cam.position.z)).normalize();
      this.rim.position.set(
        st.penjual.x + away.x * 2.1, 2.8, st.penjual.z + away.z * 2.1);
      this.rim.intensity = 11;
    } else {
      this.rim.intensity = 0;
    }
    // ---- photo flash (first 8 frames of L13a / L33a only) ----
    if (st.flashAt) {
      this.flash.position.set(...st.flashAt);
      this.flash.intensity = st.flashI ?? 12;
    } else {
      this.flash.intensity = 0;
    }
    return new THREE.Vector3(...this.focus);
  }
}
