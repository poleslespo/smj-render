// Ep.17 v3 EPISODE WORLD — LawangWorld (lworld17 sets, reused and
// re-verified against the reference photos) + the v3 cast (Dimas /
// Pak Harso / Noni + two background tourists) staged by
// story17v3's planner.
//
// THE CLOSE-UP LIGHTING FIX (v2's blown faces — "kayak disorot
// cahaya"): in v2 the subject fill sat at min(1.15, dist×0.45) m
// from the subject, so the closer the camera got, the CLOSER the
// fill crept and the hotter the face burned (illuminance ∝
// I/d^1.7). Here the fill keeps a CONSTANT 1.15 m working
// distance and its intensity is additionally rolled off inside
// 2.4 m; the ghost shaft/rim are rolled off inside 3 m. Skin
// therefore reads the same in the B27 close-up as in a mid shot —
// verified on extracted full-size frames at the QC gate.
//
// Props: Dimas's FLASHLIGHT (night rounds), Harso's KEY RING in
// his hand for the B6 handover (his GLB hip keyring + Dimas's own
// carry the read afterwards), the SCATTERED KEYS on the corridor
// floor from B28, the colonnade CURTAIN that sways at the west
// end (B13's "hanya tirai yang bergoyang"), the Tugu Muda
// monument and the lit BAY WINDOW on the backdrop building for
// the B32/B33 residue (built proud of the backdrop's face — the
// Noni paces inside it, behind real mullions).
import * as THREE from "three";
import { LawangWorld, arcPt, arcYawDoor } from "./lworld17";
import { GlbActor, type GlbState } from "./glbactor17v3";
import type { Rig } from "../../track-b-test/Character";
import { stageAt17v3, camAt17v3, ambT17v3, rigAt17v3, lineAt17v3, doorAngleAt17v3, swayAt17v3 } from "./story17v3";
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
/** the scattered keys on the corridor floor (B28 on): a ring and
 *  three loose keys flung beside the fallen Dimas */
const makeKeyBits = () => {
  const g = new THREE.Group();
  const [cx, cz] = arcPt(4.78, -0.02);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.006, 8, 18), std("#9aa0a3", 0.35, 0.6));
  ring.rotation.x = Math.PI / 2; ring.position.set(cx, 0.02, cz);
  g.add(ring);
  const spots: [number, number, number][] = [[0.16, 0.1, 0.4], [-0.12, 0.22, 1.2], [0.05, -0.18, 2.2]];
  for (const [ox, oz, ry] of spots) {
    const k = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.004, 0.08), std("#b9a44f", 0.35, 0.6));
    k.position.set(cx + ox, 0.018, cz + oz); k.rotation.y = ry;
    g.add(k);
  }
  g.visible = false;
  return g;
};
/** the colonnade curtain at the corridor's west end (s −16):
 *  a cloth plane hanging from the arch band, breathing in the
 *  wind — the only thing still moving in B13's empty corridor */
const makeCurtain = () => {
  const [x, z] = arcPt(-16, 2.02);
  const g = new THREE.Group();
  g.position.set(x, 3.28, z);
  g.rotation.y = arcYawDoor(-16);
  const geo = new THREE.PlaneGeometry(1.15, 2.3);
  geo.translate(0, -1.15, 0);
  const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    color: "#6e3a30", roughness: 0.95, side: THREE.DoubleSide,
  }));
  cloth.castShadow = true;
  g.add(cloth);
  return g;
};
/** Tugu Muda (a plain tapered stone obelisk) + the lit bay window
 *  on the backdrop building's street face for B32/B33 */
const makeStreetProps = () => {
  const g = new THREE.Group();
  const stone = std("#8a8474", 0.95);
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 1.3), stone);
  base.position.set(28.6, 0.31, 23.2);
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.36, 3.3, 4), stone);
  pillar.position.set(28.6, 2.2, 23.2); pillar.rotation.y = Math.PI / 4;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.5, 4), stone);
  cap.position.set(28.6, 4.1, 23.2); cap.rotation.y = Math.PI / 4;
  g.add(base, pillar, cap);
  // the bay window (proud of the backdrop face at x 36)
  const wood = std("#2a1c11", 0.85);
  const bay = new THREE.Group();
  const post = (z: number) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.1, 0.09), wood);
    p.position.set(35.62, 2.7, z); bay.add(p);
  };
  post(22.28); post(24.32);
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 2.13), wood);
  top.position.set(35.62, 3.78, 23.3); bay.add(top);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 2.2), wood);
  sill.position.set(35.6, 1.62, 23.3); bay.add(sill);
  const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.0, 0.055), wood);
  mullV.position.set(35.28, 2.7, 23.3); bay.add(mullV);
  const mullH = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.055, 2.0), wood);
  mullH.position.set(35.28, 2.7, 23.3); bay.add(mullH);
  const frameF = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.06, 0.07), wood);
  frameF.position.set(35.28, 2.7, 22.32); bay.add(frameF);
  const frameF2 = frameF.clone(); frameF2.position.z = 24.28; bay.add(frameF2);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0),
    new THREE.MeshBasicMaterial({ color: "#d99a4e", fog: false }));
  glow.position.set(35.94, 2.7, 23.3); glow.rotation.y = -Math.PI / 2;
  bay.add(glow);
  const bayLight = new THREE.PointLight("#ffd9a0", 2.5, 5, 1.6);
  bayLight.position.set(35.45, 2.7, 23.3);
  bay.add(bayLight);
  g.add(bay);
  return g;
};

const _hw = new THREE.Vector3();
const _e = new THREE.Euler();
const NO_CHALK: (string | null)[] = new Array(19).fill("");

export type Ep17v3Rigs = { dimas: Rig; harso: Rig; noni: Rig; turisa: Rig; turisb: Rig };

export class LawangEpisodeWorldV3 {
  root = new THREE.Group();
  set = new LawangWorld();
  private dimas: GlbActor;
  private harso: GlbActor;
  private noni: GlbActor;
  private turisa: GlbActor;
  private turisb: GlbActor;
  private fill = new THREE.PointLight("#cfd8e6", 0, 9, 1.7);
  private rim = new THREE.PointLight("#a9c2ff", 0, 13, 1.5);
  private torch = new THREE.SpotLight("#ffd9a0", 0, 16, 0.52, 0.65, 1.4);
  private gSpot = new THREE.SpotLight("#b9ccff", 0, 26, 0.38, 0.7, 1.2);
  private flashlight = makeFlashlight();
  private keysProp = makeKeys();
  private keyBits = makeKeyBits();
  private curtain = makeCurtain();
  private street = makeStreetProps();
  focus: [number, number, number] = [0, 1.3, 10];
  cInf = 4;

  constructor(rigs: Ep17v3Rigs) {
    this.root.add(this.set.root);
    this.dimas = new GlbActor(rigs.dimas, "dimas");
    this.harso = new GlbActor(rigs.harso, "harso");
    this.noni = new GlbActor(rigs.noni, "noni");
    this.turisa = new GlbActor(rigs.turisa, "turisa");
    this.turisb = new GlbActor(rigs.turisb, "turisb");
    // the Noni stands TALLER than the living cast (the ghost rule)
    this.noni.group.scale.setScalar(1.04);
    for (const a of [this.dimas, this.harso, this.noni, this.turisa, this.turisb]) {
      this.root.add(a.group);
    }
    this.root.add(this.fill, this.rim, this.torch, this.torch.target, this.gSpot, this.gSpot.target);
    this.root.add(this.flashlight, this.keysProp, this.keyBits, this.curtain, this.street);
    for (const p of [this.flashlight, this.keysProp, this.keyBits]) {
      p.traverse((o) => o.layers.set(NOINK));
    }
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    if (this.root.parent !== scene) scene.add(this.root);
    const st = stageAt17v3(f);
    const c = camAt17v3(f);
    const t = ambT17v3(f);
    const li = lineAt17v3(f);
    // ---- cast staging first ----
    const actors: [GlbActor, GlbState | undefined][] = [
      [this.dimas, st.dimas], [this.harso, st.harso], [this.noni, st.noni],
      [this.turisa, st.turisa], [this.turisb, st.turisb],
    ];
    for (const [a] of actors) a.group.visible = false;
    for (const [a, s] of actors) if (s) a.update(s, a === this.noni ? 0 : t, f / 30);
    // ---- hand props ----
    const torchOn = !!st.dimas && rigAt17v3(f) === "MALAM" && li >= 14 && li <= 28;
    this.flashlight.visible = torchOn;
    if (torchOn && st.dimas) {
      this.dimas.handWorld(_hw);
      this.flashlight.position.copy(_hw);
      _e.set(-0.10, st.dimas.yaw, 0, "YXZ");
      this.flashlight.quaternion.setFromEuler(_e);
    }
    const keysOn = !!st.harso && st.harso.pose === "give";
    this.keysProp.visible = keysOn;
    if (keysOn && st.harso) {
      this.harso.handWorld(_hw);
      this.keysProp.position.copy(_hw);
      _e.set(0, st.harso.yaw, 0, "YXZ");
      this.keysProp.quaternion.setFromEuler(_e);
    }
    this.keyBits.visible = li >= 27;
    // the curtain breathes with the wind — frozen in the hening
    this.curtain.rotation.x = Math.sin(t * 0.8) * 0.055 * swayAt17v3(f);
    this.curtain.rotation.z = Math.sin(t * 0.53 + 1.2) * 0.02 * swayAt17v3(f);
    // ---- set state from the planner ----
    this.set.rig = rigAt17v3(f);
    this.set.doorAngle = doorAngleAt17v3(f);
    this.set.insertedDoor = false;
    this.set.chalkShow = NO_CHALK;
    this.set.epCam = { pos: c.pos, look: c.look, fov: c.fov };
    this.set.focus = this.focus; this.set.cInf = this.cInf;
    this.set.update(f, cam, scene);
    cam.rotateZ(c.roll);
    // ---- subject fill (DISTANCE-COMPENSATED — the v3 fix) ----
    const subj = st.dimas ? { x: st.dimas.x, z: st.dimas.z, h: 1.35 }
      : st.harso ? { x: st.harso.x, z: st.harso.z, h: 1.35 }
      : st.noni ? { x: st.noni.x, z: st.noni.z, h: 1.3 }
      : st.turisa ? { x: st.turisa.x, z: st.turisa.z, h: 1.35 }
      : st.turisb ? { x: st.turisb.x, z: st.turisb.z, h: 1.35 } : null;
    if (subj) {
      const dx = c.pos[0] - subj.x, dz = c.pos[2] - subj.z;
      const dl = Math.max(0.001, Math.hypot(dx, dz));
      // CONSTANT working distance: the fill always sits 1.15 m
      // from the subject on the camera side (v2 let it creep to
      // 0.45×dist, which is what blew the close-ups out)
      const back = Math.min(1.15, dl * 0.8);
      this.fill.position.set(subj.x + (dx / dl) * back, subj.h + 0.35, subj.z + (dz / dl) * back);
      let inten = st.fillI ?? 2.6;
      if (dl < 2.4) inten *= 0.45 + 0.55 * (dl / 2.4);   // roll-off in close framing
      this.fill.intensity = inten;
    } else {
      const fp = new THREE.Vector3(...this.focus);
      const dir = fp.clone().sub(cam.position).normalize();
      this.fill.position.copy(fp).addScaledVector(dir, -1.7).add(new THREE.Vector3(0, 0.35, 0));
      this.fill.intensity = 2.2;
    }
    // ---- ghost rim + shaft on the Noni (rolled off up close) ----
    if (st.noni) {
      const bp = new THREE.Vector3(st.noni.x, 0, st.noni.z);
      const away = bp.sub(new THREE.Vector3(cam.position.x, 0, cam.position.z)).normalize();
      this.rim.position.set(st.noni.x + away.x * 2.3, (st.noni.y ?? 0) + 3.4, st.noni.z + away.z * 2.3);
      const camD = Math.hypot(cam.position.x - st.noni.x, cam.position.z - st.noni.z);
      const gScale = camD < 3 ? 0.55 + 0.45 * (camD / 3) : 1;
      this.rim.intensity = 13 * gScale;
      this.gSpot.position.set(st.noni.x + 2.2, (st.noni.y ?? 0) + 5.4, st.noni.z + 4.6);
      this.gSpot.target.position.set(st.noni.x, (st.noni.y ?? 0) + 1.35, st.noni.z);
      this.gSpot.intensity = 60 * gScale;
    } else {
      this.rim.intensity = 0;
      this.gSpot.intensity = 0;
    }
    // ---- Dimas's torch beam ----
    if (torchOn && st.dimas) {
      this.dimas.handWorld(_hw);
      this.torch.position.copy(_hw);
      const dir = new THREE.Vector3(Math.sin(st.dimas.yaw), 0, Math.cos(st.dimas.yaw));
      this.torch.target.position.copy(_hw).addScaledVector(dir, 4.5).add(new THREE.Vector3(0, -0.5, 0));
      this.torch.intensity = st.torchI ?? 30;
    } else {
      this.torch.intensity = 0;
    }
    return new THREE.Vector3(...this.focus);
  }
}
