// Ep.12 stills world — the Ep.11 eworld pattern: VillageWorld (vworld)
// + the REAL procedural 3D cast (galih3d / sastro3d / lampor3d) staged
// per still by story12. Per frame: cast staging first (Galih's hand
// drives the set's phone-torch cone), then set states, then the subject
// fill (the standing rule: a face NEVER drowns in the night grade).
import * as THREE from "three";
import { VillageWorld } from "./vworld";
import { stillAt12, stageAt12, camAt12, ambT12, lineAt12 } from "./story12";
import { GalihActor3D } from "./galih3d";
import { SastroActor3D } from "./sastro3d";
import { LamporGroup, BearerSolo } from "./lampor3d";

/** fixed ambient time for the stills: chosen so the blink clocks sit
 *  open for both headed actors at every still. */
const T_STILL = 0.9;

export class LamporStillsWorld {
  root = new THREE.Group();
  set = new VillageWorld();
  private galih = new GalihActor3D();
  private sastro = new SastroActor3D();
  private lampor = new LamporGroup();
  private bearer = new BearerSolo();
  /** subject fill — a soft cool fill parked camera-side of the subject. */
  private fill = new THREE.PointLight("#b9c8de", 0, 8, 1.7);
  /** bearer rim — a cold moonlight edge parked BEHIND the solo bearer
   *  (opposite the camera, high): it traces the hood and shoulders so
   *  the near-black figure separates from the night as a clear hooded
   *  silhouette instead of a grey mass (user verdict on the S2 still). */
  private rim = new THREE.PointLight("#a9c2ff", 0, 11, 1.5);
  focus: [number, number, number] = [0, 1.2, -16];
  cInf = 5;

  constructor() {
    this.root.add(this.set.root);
    this.root.add(this.galih.group);
    this.root.add(this.sastro.group);
    this.root.add(this.lampor.group);
    this.root.add(this.bearer.group);
    this.root.add(this.fill);
    this.root.add(this.rim);
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const spec = stillAt12(f);
    const t = T_STILL;
    this.focus = spec.focus; this.cInf = spec.cInf;
    // ---- cast staging (before the set: the hand drives its cone) ----
    this.galih.group.visible = false;
    this.sastro.group.visible = false;
    this.lampor.group.visible = false;
    this.bearer.group.visible = false;
    if (spec.galih) this.galih.update(spec.galih, t);
    if (spec.sastro) this.sastro.update(spec.sastro, t);
    if (spec.lampor) this.lampor.update(spec.lampor, t);
    if (spec.bearer) this.bearer.update(spec.bearer, t);
    // ---- set state from the spec ----
    this.set.rig = spec.rig;
    this.set.epCam = { pos: spec.cam.pos, look: spec.cam.look, fov: spec.cam.fov };
    this.set.winLit = spec.winLit;
    this.set.focus = spec.focus; this.set.cInf = spec.cInf;
    this.set.conePoolY = 0;
    if (spec.coneTo && spec.galih) {
      const hv = new THREE.Vector3();
      this.galih.handWorld(hv);
      this.set.coneFrom = [hv.x, hv.y, hv.z];
      this.set.coneTo = spec.coneTo;
      this.set.coneOn = true;
    } else {
      this.set.coneOn = false;
    }
    this.set.update(f, cam, scene);
    // ---- subject fill: parked between camera and subject (never on
    // PAGI — daylight does the work) ----
    if (spec.rig !== "PAGI") {
      const fp = new THREE.Vector3(...spec.focus);
      const dir = fp.clone().sub(cam.position).normalize();
      // parked FARTHER and dimmer than a first pass: it must lift faces
      // out of the grade without bleaching dark cloth (the bearers'
      // robes are dark BY DESIGN — a close fill turns them grey).
      this.fill.position.copy(fp).addScaledVector(dir, -1.7).add(new THREE.Vector3(0, 0.35, 0));
      // per-still override: the jumpscare still runs a DIM fill — at
      // the default 2.6 the close fill bleached the bearer's near-black
      // robe to flat grey and the figure lost its silhouette.
      this.fill.intensity = spec.fillI ?? 2.6;
    } else {
      this.fill.intensity = 0;
    }
    // ---- bearer rim: behind the solo bearer, opposite the camera ----
    if (spec.bearer && spec.rig !== "PAGI") {
      const bp = new THREE.Vector3(spec.bearer.x, 0, spec.bearer.z);
      const away = bp.sub(new THREE.Vector3(cam.position.x, 0, cam.position.z)).normalize();
      this.rim.position.set(
        spec.bearer.x + away.x * 2.1, 2.8, spec.bearer.z + away.z * 2.1);
      this.rim.intensity = 11;
    } else {
      this.rim.intensity = 0;
    }
    return new THREE.Vector3(...spec.focus);
  }
}

// ================= EPISODE WORLD (33 lines, story12 planner) =========
// The Ep.11 eworld11 pattern scoped to Ep.12: VillageWorld (vworld) +
// the three REAL procedural 3D actors, staged per frame by stageAt12.
// Per frame: planner -> set states (rig/epCam/winLit/cone aim) -> cast
// staging (ambient-gated time, so the L23 hening freezes idle life
// too) -> subject fill + bearer rim. The phone-torch cone origin reads
// Galih's CURRENT-frame hand (cast stages first). Two planner-driven
// set props live here (not in vworld, which the approved stills also
// use): the DROPPED package box — it appears on the ground exactly
// when Galih's hand-box is hidden (phone/record/jatuh/tiarap poses),
// so the box never vanishes without a trace — and the POLE GOUGES,
// two dark grooves in the dirt at the fall spot, visible only on the
// L33 reveal (vworld has wheel ruts in its dirt texture, no gouges).
export class LamporEpisodeWorld {
  root = new THREE.Group();
  set = new VillageWorld();
  private galih = new GalihActor3D();
  private sastro = new SastroActor3D();
  private lampor = new LamporGroup();
  private bearer = new BearerSolo();
  /** subject fill (Ep.10 rule: a face NEVER drowns in the night grade) */
  private fill = new THREE.PointLight("#b9c8de", 0, 8, 1.7);
  /** bearer rim — a cold moonlight edge parked BEHIND the solo bearer
   *  (opposite the camera, high), same as the stills world. */
  private rim = new THREE.PointLight("#a9c2ff", 0, 11, 1.5);
  /** the dropped package box on the ground (cardboard + tape + label). */
  private boxG = new THREE.Group();
  /** the two pole-gouge grooves at the fall spot (L33 reveal). */
  private gougeG = new THREE.Group();
  focus: [number, number, number] = [0, 1.2, -16];
  cInf = 4.5;

  constructor() {
    this.root.add(this.set.root);
    this.root.add(this.galih.group);
    this.root.add(this.sastro.group);
    this.root.add(this.lampor.group);
    this.root.add(this.bearer.group);
    this.root.add(this.fill);
    this.root.add(this.rim);
    // dropped box: same cardboard + tape cross + white label as the
    // hand-carried one, resting on the dirt, slightly askew.
    {
      const boxM = new THREE.MeshStandardMaterial({ color: "#b0824f", roughness: 0.95 });
      const tapeM = new THREE.MeshStandardMaterial({ color: "#8a6238", roughness: 0.9 });
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.24, 0.30), boxM);
      cube.position.y = 0.12; cube.castShadow = true;
      const tapeA = new THREE.Mesh(new THREE.BoxGeometry(0.302, 0.245, 0.05), tapeM);
      tapeA.position.y = 0.12;
      const tapeB = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.245, 0.302), tapeM);
      tapeB.position.y = 0.12;
      const label = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.004),
        new THREE.MeshStandardMaterial({ color: "#eef0ea", roughness: 0.6 }));
      label.position.set(0, 0.13, 0.152);
      this.boxG.add(cube, tapeA, tapeB, label);
      this.boxG.rotation.y = 0.4;
      this.boxG.visible = false;
      this.root.add(this.boxG);
    }
    // gouges: two dark grooves where the poles stopped in front of
    // Galih's face — thin dark slabs sunk a hair into the road dirt.
    {
      const gougeM = new THREE.MeshStandardMaterial({ color: "#1c130a", roughness: 1 });
      for (const gx of [0.05, 0.95]) {
        const g = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.012, 1.3), gougeM);
        g.position.set(gx, 0.028, -4.95);
        this.gougeG.add(g);
      }
      this.gougeG.visible = false;
      this.root.add(this.gougeG);
    }
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const st = stageAt12(f);
    const c = camAt12(f);
    const t = ambT12(f);
    // ---- cast staging first (the hand drives the set's cone) ----
    this.galih.group.visible = false;
    this.sastro.group.visible = false;
    this.lampor.group.visible = false;
    this.bearer.group.visible = false;
    if (st.galih) this.galih.update(st.galih, t);
    if (st.sastro) this.sastro.update(st.sastro, t);
    if (st.lampor) this.lampor.update(st.lampor, t);
    if (st.bearer) this.bearer.update(st.bearer, t);
    // ---- set state from the planner ----
    this.set.rig = st.rig;
    this.set.epCam = { pos: c.pos, look: c.look, fov: c.fov };
    this.set.winLit = st.winLit;
    this.set.focus = this.focus; this.set.cInf = this.cInf;
    this.set.conePoolY = st.conePoolY ?? 0;
    if (st.coneTo && st.galih) {
      const hv = new THREE.Vector3();
      this.galih.handWorld(hv);
      this.set.coneFrom = [hv.x, hv.y, hv.z];
      this.set.coneTo = st.coneTo;
      this.set.coneOn = true;
    } else {
      this.set.coneOn = false;
    }
    this.set.update(f, cam, scene);
    cam.rotateZ(c.roll);
    // ---- dropped box + gouges from the planner ----
    if (st.boxAt) {
      this.boxG.position.set(st.boxAt[0], 0, st.boxAt[1]);
      this.boxG.visible = true;
    } else this.boxG.visible = false;
    this.gougeG.visible = !!st.gouges;
    // ---- subject fill: off the primary subject's shoulder, camera-side;
    // DIM on the jumpscare line (the S2 still's fillI 0.9 — the default
    // would bleach the bearer's near-black robe to grey); off on PAGI ----
    const subj = st.galih ? { x: st.galih.x, z: st.galih.z, h: 1.35 }
      : st.sastro ? { x: st.sastro.x, z: st.sastro.z, h: 1.3 }
      : st.bearer ? { x: st.bearer.x, z: st.bearer.z, h: 1.6 }
      : st.lampor ? { x: st.lampor.x, z: st.lampor.z, h: 1.5 } : null;
    if (subj && st.rig !== "PAGI") {
      const dx = c.pos[0] - subj.x, dz = c.pos[2] - subj.z;
      const dl = Math.max(0.001, Math.hypot(dx, dz));
      const back = Math.min(1.15, dl * 0.45);
      this.fill.position.set(subj.x + (dx / dl) * back, subj.h + 0.35, subj.z + (dz / dl) * back);
      this.fill.intensity = lineAt12(f) === 23 ? 0.9 : 2.6;
    } else this.fill.intensity = 0;
    // ---- bearer rim: behind the solo bearer, opposite the camera ----
    if (st.bearer && st.rig !== "PAGI") {
      const bp = new THREE.Vector3(st.bearer.x, 0, st.bearer.z);
      const away = bp.sub(new THREE.Vector3(cam.position.x, 0, cam.position.z)).normalize();
      this.rim.position.set(
        st.bearer.x + away.x * 2.1, 2.8, st.bearer.z + away.z * 2.1);
      this.rim.intensity = 11;
    } else {
      this.rim.intensity = 0;
    }
    return new THREE.Vector3(...this.focus);
  }
}
