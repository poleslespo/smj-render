// Ep.17 EPISODE WORLD — LawangWorld (lworld17: facade, hall, the
// counting corridor, basement, kos) + the Track B GLB cast staged
// per frame by story17's planner. Carries the Ep.16B lessons: the
// subject fill that keeps faces readable in the dark, the ghost rim
// + cold shaft (the Noni reads only with both), Bima's torch
// SpotLight at his right hand, and hand props fitted to the posed
// hands: Bima's FLASHLIGHT (torch/frozen/walk at night), the CHALK
// stick (chalk/give poses), Rina's KEY RING (her give pose), and
// the broken chalk pieces on the corridor floor from B29 on.
import * as THREE from "three";
import { LawangWorld, endPt } from "./lworld17";
import { GlbActor, type GlbState } from "./glbactor17";
import type { Rig } from "../../track-b-test/Character";
import { stageAt17, camAt17, ambT17, rigAt17, chalkAt17, insertedAt17, doorAngleAt17, lineAt17 } from "./story17";
import { NOINK } from "../layang/ink";

const std = (color: string, rough = 0.9, metal = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });

const makeFlashlight = () => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.024, 0.17, 12), std("#2c2f34", 0.4, 0.3));
  body.rotation.x = Math.PI / 2; body.position.set(0, 0, 0.09); body.castShadow = true;
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.05, 12), std("#43484f", 0.35, 0.5));
  head.rotation.x = Math.PI / 2; head.position.set(0, 0, 0.185);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.028, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.4, 1.1), fog: false }));
  lens.position.set(0, 0, 0.211);
  g.add(body, head, lens);
  g.visible = false;
  return g;
};
const makeChalk = () => {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.085, 8), std("#f2eee0", 0.95));
  stick.rotation.x = Math.PI / 2; stick.position.set(0, 0, 0.05);
  g.add(stick);
  g.visible = false;
  return g;
};
const makeKeys = () => {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.006, 8, 18), std("#9aa0a3", 0.35, 0.6));
  ring.position.set(0, -0.02, 0.03);
  const k1 = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.075, 0.004), std("#b9a44f", 0.35, 0.6));
  k1.position.set(-0.014, -0.075, 0.03); k1.rotation.z = 0.15;
  const k2 = k1.clone(); k2.position.x = 0.016; k2.rotation.z = -0.12;
  g.add(ring, k1, k2);
  g.visible = false;
  return g;
};
const makeChalkBits = () => {
  const g = new THREE.Group();
  const [ax, az] = endPt(-1.89, 0.42);
  const [bx, bz] = endPt(-1.69, 0.55);
  const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.045, 8), std("#f2eee0", 0.95));
  b1.rotation.z = Math.PI / 2; b1.rotation.y = 0.4; b1.position.set(ax, 0.015, az);
  const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.03, 8), std("#f2eee0", 0.95));
  b2.rotation.z = Math.PI / 2; b2.rotation.y = -0.7; b2.position.set(bx, 0.015, bz);
  g.add(b1, b2);
  g.visible = false;
  return g;
};

const _hw = new THREE.Vector3();
const _e = new THREE.Euler();

export type Ep17Rigs = { bima: Rig; wiryo: Rig; rina: Rig; noni: Rig; turisa: Rig; turisb: Rig };

export class LawangEpisodeWorld {
  root = new THREE.Group();
  set = new LawangWorld();
  private bima: GlbActor;
  private wiryo: GlbActor;
  private rina: GlbActor;
  private noni: GlbActor;
  private turisa: GlbActor;
  private turisb: GlbActor;
  private fill = new THREE.PointLight("#cfd8e6", 0, 9, 1.7);
  private rim = new THREE.PointLight("#a9c2ff", 0, 13, 1.5);
  private torch = new THREE.SpotLight("#ffd9a0", 0, 16, 0.52, 0.65, 1.4);
  private gSpot = new THREE.SpotLight("#b9ccff", 0, 26, 0.38, 0.7, 1.2);
  private flashlight = makeFlashlight();
  private chalkProp = makeChalk();
  private keysProp = makeKeys();
  private chalkBits = makeChalkBits();
  focus: [number, number, number] = [0, 1.3, 10];
  cInf = 4;

  constructor(rigs: Ep17Rigs) {
    this.root.add(this.set.root);
    this.bima = new GlbActor(rigs.bima, "bima");
    this.wiryo = new GlbActor(rigs.wiryo, "wiryo");
    this.rina = new GlbActor(rigs.rina, "rina");
    this.noni = new GlbActor(rigs.noni, "noni");
    this.turisa = new GlbActor(rigs.turisa, "turisa");
    this.turisb = new GlbActor(rigs.turisb, "turisb");
    // the Noni stands TALLER than the living cast (the ghost rule)
    this.noni.group.scale.setScalar(1.04);
    for (const a of [this.bima, this.wiryo, this.rina, this.noni, this.turisa, this.turisb]) {
      this.root.add(a.group);
    }
    this.root.add(this.fill, this.rim, this.torch, this.torch.target, this.gSpot, this.gSpot.target);
    this.root.add(this.flashlight, this.chalkProp, this.keysProp, this.chalkBits);
    for (const p of [this.flashlight, this.chalkProp, this.keysProp, this.chalkBits]) {
      p.traverse((o) => o.layers.set(NOINK));
    }
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    if (this.root.parent !== scene) scene.add(this.root);
    const st = stageAt17(f);
    const c = camAt17(f);
    const t = ambT17(f);
    // ---- cast staging first ----
    const actors: [GlbActor, GlbState | undefined][] = [
      [this.bima, st.bima], [this.wiryo, st.wiryo], [this.rina, st.rina],
      [this.noni, st.noni], [this.turisa, st.turisa], [this.turisb, st.turisb],
    ];
    for (const [a] of actors) a.group.visible = false;
    for (const [a, s] of actors) if (s) a.update(s, a === this.noni ? 0 : t, f / 30);
    // ---- hand props ----
    const torchOn = !!st.bima && (st.bima.pose === "torch" || st.bima.pose === "frozen" || st.bima.pose === "walk" || st.bima.pose === "run")
      && rigAt17(f) === "MALAM";
    this.flashlight.visible = torchOn;
    if (torchOn && st.bima) {
      this.bima.handWorld(_hw);
      this.flashlight.position.copy(_hw);
      _e.set(-0.10, st.bima.yaw, 0, "YXZ");
      this.flashlight.quaternion.setFromEuler(_e);
    }
    const chalkOn = !!st.bima && (st.bima.pose === "chalk" || st.bima.pose === "give");
    this.chalkProp.visible = chalkOn;
    if (chalkOn && st.bima) {
      this.bima.handWorld(_hw);
      this.chalkProp.position.copy(_hw);
      _e.set(-0.10, st.bima.yaw, 0, "YXZ");
      this.chalkProp.quaternion.setFromEuler(_e);
    }
    const keysOn = !!st.rina && st.rina.pose === "give";
    this.keysProp.visible = keysOn;
    if (keysOn && st.rina) {
      this.rina.handWorld(_hw);
      this.keysProp.position.copy(_hw);
      _e.set(0, st.rina.yaw, 0, "YXZ");
      this.keysProp.quaternion.setFromEuler(_e);
    }
    this.chalkBits.visible = lineAt17(f) >= 28;
    // ---- set state from the planner ----
    this.set.rig = rigAt17(f);
    this.set.doorAngle = doorAngleAt17(f);
    this.set.insertedDoor = insertedAt17(f);
    this.set.chalkShow = chalkAt17(f);
    this.set.epCam = { pos: c.pos, look: c.look, fov: c.fov };
    this.set.focus = this.focus; this.set.cInf = this.cInf;
    this.set.update(f, cam, scene);
    cam.rotateZ(c.roll);
    // ---- subject fill ----
    const subj = st.bima ? { x: st.bima.x, z: st.bima.z, h: 1.35 }
      : st.rina ? { x: st.rina.x, z: st.rina.z, h: 1.35 }
      : st.wiryo ? { x: st.wiryo.x, z: st.wiryo.z, h: 1.35 }
      : st.noni ? { x: st.noni.x, z: st.noni.z, h: 1.3 }
      : st.turisa ? { x: st.turisa.x, z: st.turisa.z, h: 1.35 }
      : st.turisb ? { x: st.turisb.x, z: st.turisb.z, h: 1.35 } : null;
    if (subj) {
      const dx = c.pos[0] - subj.x, dz = c.pos[2] - subj.z;
      const dl = Math.max(0.001, Math.hypot(dx, dz));
      const back = Math.min(1.15, dl * 0.45);
      this.fill.position.set(subj.x + (dx / dl) * back, subj.h + 0.35, subj.z + (dz / dl) * back);
      this.fill.intensity = st.fillI ?? 2.6;
    } else {
      const fp = new THREE.Vector3(...this.focus);
      const dir = fp.clone().sub(cam.position).normalize();
      this.fill.position.copy(fp).addScaledVector(dir, -1.7).add(new THREE.Vector3(0, 0.35, 0));
      this.fill.intensity = 2.2;
    }
    // ---- ghost rim + shaft on the Noni ----
    if (st.noni) {
      const bp = new THREE.Vector3(st.noni.x, 0, st.noni.z);
      const away = bp.sub(new THREE.Vector3(cam.position.x, 0, cam.position.z)).normalize();
      this.rim.position.set(st.noni.x + away.x * 2.3, (st.noni.y ?? 0) + 3.4, st.noni.z + away.z * 2.3);
      this.rim.intensity = 13;
      this.gSpot.position.set(st.noni.x + 2.2, (st.noni.y ?? 0) + 5.4, st.noni.z + 4.6);
      this.gSpot.target.position.set(st.noni.x, (st.noni.y ?? 0) + 1.35, st.noni.z);
      this.gSpot.intensity = 60;
    } else {
      this.rim.intensity = 0;
      this.gSpot.intensity = 0;
    }
    // ---- Bima's torch beam ----
    if (torchOn && st.bima) {
      this.bima.handWorld(_hw);
      this.torch.position.copy(_hw);
      const dir = new THREE.Vector3(Math.sin(st.bima.yaw), 0, Math.cos(st.bima.yaw));
      this.torch.target.position.copy(_hw).addScaledVector(dir, 4.5).add(new THREE.Vector3(0, -0.5, 0));
      this.torch.intensity = 30;
    } else {
      this.torch.intensity = 0;
    }
    return new THREE.Vector3(...this.focus);
  }
}
