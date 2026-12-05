// Bimo as REAL 3D geometry — built on the Ep.12 lampor/galih3d.ts
// system (the user's approved in-scene actor pattern): modelled volume,
// structured eyes with real blink shells, a neck that turns, arms aimed
// per pose, and legs driven by two-bone IK to explicit foot targets —
// he WALKS, he does not glide, and every pose is grounded.
// Bimo: young SKEPTICAL HIKER, ±25 — petrol-blue mountain jacket (one
// lathe volume, standing collar, front zipper), dark trousers, chunky
// HIKING BOOTS, a big trekking CARRIER on his back (child of the torso,
// so it leans with him) and a HEADLAMP banded on his forehead — the
// lamp's lens disc is the episode's readable light source, and
// headWorld() reports the lamp's world position. His HAIR is a SOLID
// MASS (the user's new standing rule): a sculpted sphere-segment hood
// cut at the hairline plus flattened side masses over/behind the ears
// — never thin lock() tubes (locks stay only for brows + mouth).
// Props: PHONE in his right hand (dark slab + bright screen, galih
// pattern) for record/phone/frozen (and carried while walking), and a
// small GOLD COIN in the right hand for the throw pose only.
// Poses: stand, walk, laugh (L07 — laughing the market off), record
// (phone raised at chest-face height, filming forward), phone (looking
// down at the phone at his chest), bargain (L20 — haggling: right palm
// raised open, head tilted), throw (L22 — right arm mid-throw, coin
// visible), frozen (startle, eyes wide), jatuh (L25 — knocked down
// seated, fallen back, palms braced behind him).
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";
import { lidAt13 } from "./cast13";

export type BimoPose =
  | "stand" | "walk" | "laugh" | "record" | "phone"
  | "bargain" | "throw" | "frozen" | "jatuh";
export type BimoState = {
  x: number; z: number; y?: number; yaw: number; pose: BimoPose;
  phase?: number; tremble?: number;
  headYaw?: number; headPitch?: number; blink?: number;
  /** per-shot override of the right-hand target (torso space). */
  handR?: [number, number, number];
};

const SKIN = "#c98a4e";
const HAIR = "#17110b";
const JACKET = "#2b5f7a";        // petrol blue, true colour
const JACKET_SH = "#1f465c";
const TROUSER = "#3a3f45";
const SHOE = "#2a211a";          // hiking boot brown-black
const SHOE_SOLE = "#17130f";
const INK = "#1d130c";
const IRIS = "#3a2312";
const STRAP = "#e07b2a";         // carrier compression-strap orange
const MAT = "#c9552e";           // rolled foam mat, burnt orange
const COIN = "#e3b34c";          // the gold coin

const std = (color: string, rough = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** tapered swept tube along a curve (brows + mouth ONLY — never hair). */
const lock = (pts: [number, number, number][], radii: number[], mat: THREE.Material, seg = 22, radial = 10) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const frames = curve.computeFrenetFrames(seg, false);
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    const c = curve.getPointAt(u);
    const fr = u * (radii.length - 1), i0 = Math.min(radii.length - 2, Math.floor(fr));
    const r = radii[i0] + (radii[i0 + 1] - radii[i0]) * (fr - i0);
    const N = frames.normals[i], B = frames.binormals[i];
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const nx = Math.cos(a), ny = Math.sin(a);
      pos.push(c.x + (N.x * nx + B.x * ny) * r, c.y + (N.y * nx + B.y * ny) * r, c.z + (N.z * nx + B.z * ny) * r);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = a + radial + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  return m;
};

/** a unit cylinder (spans y 0..-1) re-aimed from -> to: a limb segment. */
const seg = (r0: number, r1: number, mat: THREE.Material) => {
  const g = new THREE.CylinderGeometry(r1, r0, 1, 12);
  g.translate(0, -0.5, 0);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  return m;
};
const DOWN = new THREE.Vector3(0, -1, 0);
const aim = (m: THREE.Mesh, from: THREE.Vector3, to: THREE.Vector3) => {
  const d = new THREE.Vector3().subVectors(to, from);
  const len = Math.max(0.001, d.length());
  m.position.copy(from);
  m.quaternion.setFromUnitVectors(DOWN, d.normalize());
  m.scale.set(1, len, 1);
};

/** sculpted head: young man (galih3d pattern) — clean jaw, slight brow ridge. */
const R = 0.20;
const headGeo = () => {
  const g = new THREE.SphereGeometry(R, 48, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ny = v.y / R;
    v.y *= 1.04; v.z *= 0.95;
    if (ny < 0) {
      const k = Math.pow(-ny, 1.4);
      v.x *= 1 - 0.13 * k;
      v.z *= 1 - 0.05 * k;
      if (ny > -0.62 && ny < -0.2) v.x *= 1 + 0.02;
    } else if (ny > 0.25 && v.z > 0) v.z *= 1 + 0.02 * (ny - 0.25);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};
const surfZ = (x: number, y: number) => {
  const a = R, b = R * 1.04, c = R * 0.95;
  const q = 1 - (x * x) / (a * a) - (y * y) / (b * b);
  return q > 0 ? c * Math.sqrt(q) : 0;
};

type Arm = { up: THREE.Mesh | null; fore: THREE.Mesh | null; sleeve: THREE.Mesh | null; hand: THREE.Group };

export class BimoActor3D {
  group = new THREE.Group();
  private torso = new THREE.Group();          // origin at the waist
  private headG = new THREE.Group();          // neck pivot
  private lidL = new THREE.Group();
  private lidR = new THREE.Group();
  private armL: Arm = { up: null, fore: null, sleeve: null, hand: new THREE.Group() };
  private armR: Arm = { up: null, fore: null, sleeve: null, hand: new THREE.Group() };
  private thighL: THREE.Mesh; private thighR: THREE.Mesh;
  private shinL: THREE.Mesh; private shinR: THREE.Mesh;
  private shoeL = new THREE.Group(); private shoeR = new THREE.Group();
  private belt: THREE.Mesh;
  private phoneG = new THREE.Group();
  private coinG = new THREE.Group();
  /** the headlamp assembly on the forehead — headWorld() anchor. */
  private lampG = new THREE.Group();

  constructor() {
    const skin = std(SKIN, 0.8);
    const jacket = std(JACKET, 0.95), jacketSh = std(JACKET_SH, 0.95);
    const hair = std(HAIR, 0.65);
    const trouser = std(TROUSER, 0.95);

    // ================= legs (posed per-frame by IK) ===================
    this.thighL = seg(0.064, 0.05, trouser); this.thighR = seg(0.064, 0.05, trouser);
    this.shinL = seg(0.047, 0.036, trouser); this.shinR = seg(0.047, 0.036, trouser);
    // HIKING BOOTS: a THICKER sole and a HIGHER upper than Galih's
    // shoes, plus an ankle collar — the trekker read at the feet.
    const shoe = (g: THREE.Group) => {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.045, 0.25), std(SHOE_SOLE, 0.75));
      sole.position.set(0, 0.022, 0.035); sole.castShadow = true;
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), std(SHOE, 0.8));
      toe.scale.set(1.0, 0.6, 1.3); toe.position.set(0, 0.045, 0.135);
      const upper = new THREE.Mesh(new THREE.SphereGeometry(0.047, 12, 10), std(SHOE, 0.8));
      upper.scale.set(0.95, 0.85, 1.5); upper.position.set(0, 0.062, 0.03);
      const collarB = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.07, 0.105), std(SHOE, 0.85));
      collarB.position.set(0, 0.075, -0.005); collarB.castShadow = true;
      g.add(sole, toe, upper, collarB);
    };
    shoe(this.shoeL); shoe(this.shoeR);
    this.group.add(this.thighL, this.thighR, this.shinL, this.shinR, this.shoeL, this.shoeR);

    // belt at the waist
    this.belt = new THREE.Mesh(new THREE.CylinderGeometry(0.176, 0.18, 0.055, 24), std("#22262b", 0.7));
    this.belt.castShadow = true;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.032, 0.012), std("#9aa2ac", 0.4));
    buckle.position.set(0, 0, 0.178);
    this.belt.add(buckle);
    this.group.add(this.belt);

    // ================= torso: mountain jacket, ONE lathe volume ======
    // petrol shell, darker hem band, a STANDING collar and a dark
    // zipper line down the front; the carrier's shoulder straps ride
    // over the chest so the pack reads from the front too.
    const prof: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.05), new THREE.Vector2(0.174, -0.05), new THREE.Vector2(0.184, 0.1),
      new THREE.Vector2(0.198, 0.24), new THREE.Vector2(0.202, 0.33), new THREE.Vector2(0.180, 0.43),
      new THREE.Vector2(0.142, 0.485), new THREE.Vector2(0.084, 0.5),
    ];
    const jacketM = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), jacket);
    jacketM.castShadow = true;
    this.torso.add(jacketM);
    const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.178, 0.182, 0.055, 28, 1, true), jacketSh);
    hem.position.set(0, -0.028, 0);
    this.torso.add(hem);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.106, 0.065, 20, 1, true), jacketSh);
    collar.position.set(0, 0.482, 0.002);
    this.torso.add(collar);
    const profR = (y: number) => y < 0.1 ? 0.182 : y < 0.24 ? 0.195 : y < 0.33 ? 0.199 : 0.187;
    const zipper = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.42, 0.005), std("#22262b", 0.6));
    zipper.position.set(0, 0.20, profR(0.20) + 0.001);
    this.torso.add(zipper);
    // carrier shoulder straps over the chest
    for (const s of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.36, 0.014), jacketSh);
      strap.position.set(s * 0.105, 0.27, profR(0.27) - 0.012);
      strap.rotation.x = -0.04;
      strap.castShadow = true;
      this.torso.add(strap);
    }

    // ================= the CARRIER (child of the torso) ================
    // a big trekking pack riding on his back — it leans and breathes
    // with the torso because it hangs off it. Read at a glance: a tall
    // ROUNDED main body (box + a half-cylinder lid closing its top),
    // an outer back pocket, TWO side pockets, thin ORANGE compression
    // straps and a ROLLED MAT lashed horizontally across the top.
    {
      const pack = new THREE.Group();
      pack.position.set(0, 0.02, -0.315);
      const packM = std(JACKET_SH, 0.95);
      const packM2 = std("#2e4a5a", 0.95);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.46, 0.22), packM);
      body.position.set(0, 0.20, 0); body.castShadow = true;
      pack.add(body);
      // rounded lid: a half-buried cylinder along X closing the top
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.38, 20), packM2);
      lid.rotation.z = Math.PI / 2;
      lid.position.set(0, 0.43, 0); lid.castShadow = true;
      pack.add(lid);
      // outer pocket on the back face
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.30, 0.06), packM2);
      pocket.position.set(0, 0.18, -0.135); pocket.castShadow = true;
      pack.add(pocket);
      // two side pockets
      for (const s of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.16), packM2);
        side.position.set(s * 0.222, 0.12, 0); side.castShadow = true;
        pack.add(side);
      }
      // thin orange compression straps: two horizontal bands around
      // the body + one vertical band over the lid and back pocket
      const strapM = std(STRAP, 0.8);
      for (const sy of [0.10, 0.32]) {
        const band = new THREE.Mesh(new THREE.BoxGeometry(0.395, 0.024, 0.235), strapM);
        band.position.set(0, sy, 0);
        pack.add(band);
      }
      const vBand = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.60, 0.235), strapM);
      vBand.position.set(0, 0.24, -0.01);
      pack.add(vBand);
      // the ROLLED MAT on top: a horizontal cylinder, lashed by two
      // dark bands — the silhouette that says "carrier" from any angle
      const mat = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.46, 16), std(MAT, 0.9));
      mat.rotation.z = Math.PI / 2;
      mat.position.set(0, 0.565, 0); mat.castShadow = true;
      pack.add(mat);
      for (const s of [-1, 1]) {
        const lash = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.009, 8, 18), std("#22262b", 0.8));
        lash.rotation.y = Math.PI / 2;
        lash.position.set(s * 0.15, 0.565, 0);
        pack.add(lash);
      }
      this.torso.add(pack);
    }

    // ================= neck + head ====================================
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.058, 0.1, 12), skin);
    neck.position.set(0, 0.47, 0);
    this.torso.add(neck);
    this.headG.position.set(0, 0.5, 0);
    const head = new THREE.Mesh(headGeo(), skin);
    head.position.set(0, 0.13, 0);
    head.castShadow = true;
    this.headG.add(head);
    const H = new THREE.Group();
    H.position.set(0, 0.13, 0);
    this.headG.add(H);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 10), skin);
      ear.scale.set(0.42, 0.72, 0.56);
      ear.position.set(s * 0.192, -0.01, 0.002);
      H.add(ear);
    }
    // eyes: sclera + iris + pupil + highlight + blink shell (galih pattern)
    for (const [lidG, s] of [[this.lidL, -1], [this.lidR, 1]] as const) {
      const ex = s * 0.07, ey = 0.0;
      const ez = surfZ(ex, ey);
      const white = new THREE.Mesh(new THREE.SphereGeometry(0.033, 24, 18),
        new THREE.MeshStandardMaterial({ color: "#f7f2e9", roughness: 0.35 }));
      white.scale.set(0.95, 1.0, 0.55);
      white.position.set(ex, ey, ez - 0.005);
      H.add(white);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.024, 20, 14), std(IRIS, 0.4));
      iris.scale.set(1, 1.06, 0.38);
      iris.position.set(ex, ey + 0.001, ez + 0.0115);
      H.add(iris);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 14, 10),
        new THREE.MeshStandardMaterial({ color: "#120a06", roughness: 0.3 }));
      pupil.scale.set(1, 1.06, 0.35);
      pupil.position.set(ex, ey + 0.001, ez + 0.018);
      H.add(pupil);
      const hl = new THREE.Mesh(new THREE.CircleGeometry(0.0038, 10),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.2, 1.2), fog: false }));
      hl.position.set(ex - s * 0.007, ey + 0.010, ez + 0.0232);
      H.add(hl);
      const lash = new THREE.Mesh(new THREE.TorusGeometry(0.0355, 0.0022, 8, 24, Math.PI * 0.6), std(INK, 0.6));
      lash.scale.set(0.97, 1.03, 1);
      lash.position.set(ex, ey + 0.004, ez + 0.009);
      lash.rotation.z = Math.PI * 0.2;
      H.add(lash);
      const shellGeo = new THREE.SphereGeometry(0.0395, 24, 14, 0, Math.PI * 0.62);
      shellGeo.rotateX(Math.PI / 2);
      const shell = new THREE.Mesh(shellGeo, skin);
      shell.scale.set(0.99, 1.05, 0.68);
      lidG.add(shell);
      lidG.position.set(ex, ey, ez - 0.004);
      H.add(lidG);
      const browPts: [number, number, number][] = [
        [s * 0.108, 0.066, surfZ(s * 0.108, 0.066) + 0.004],
        [s * 0.07, 0.074, surfZ(s * 0.07, 0.074) + 0.006],
        [s * 0.036, 0.072, surfZ(s * 0.036, 0.072) + 0.006],
        [s * 0.012, 0.066, surfZ(s * 0.012, 0.066) + 0.004],
      ];
      const brow = lock(browPts, [0.0095, 0.011, 0.011, 0.008], std("#17110b", 0.85), 12, 8);
      brow.castShadow = false;
      H.add(brow);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.017, 14, 10), skin);
    nose.scale.set(0.78, 0.95, 0.58);
    nose.position.set(0, -0.052, surfZ(0, -0.052) - 0.004);
    H.add(nose);
    const mouth = lock([
      [-0.030, -0.104, surfZ(-0.030, -0.104) + 0.001],
      [-0.010, -0.108, surfZ(-0.010, -0.108) + 0.002],
      [0.010, -0.108, surfZ(0.010, -0.108) + 0.002],
      [0.030, -0.104, surfZ(0.030, -0.104) + 0.001],
    ], [0.0034, 0.0042, 0.0042, 0.0034], std("#8a5a44", 0.8), 12, 8);
    mouth.castShadow = false;
    H.add(mouth);
    // HAIR = SOLID MASS (standing rule): a sphere-segment HOOD whose
    // radius sits just above the skull, cut at the hairline (theta
    // length ends above the brow line in front, lower at the back via
    // the backward tilt), plus flattened SIDE MASSES over/behind the
    // ears and a back mass — one readable block of hair, no strands.
    {
      const hood = new THREE.Mesh(
        new THREE.SphereGeometry(0.213, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.56), hair);
      hood.scale.set(1.0, 1.05, 0.97);
      hood.position.set(0, 0.018, -0.008);
      hood.rotation.x = -0.14; // front edge rides up to the hairline, back edge drops lower
      hood.castShadow = true;
      H.add(hood);
      for (const s of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.SphereGeometry(0.098, 18, 14), hair);
        side.scale.set(0.42, 0.95, 0.95);
        side.position.set(s * 0.188, 0.015, -0.018);
        side.castShadow = true;
        H.add(side);
      }
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), hair);
      back.scale.set(1.05, 0.95, 0.55);
      back.position.set(0, 0.005, -0.125);
      back.castShadow = true;
      H.add(back);
    }
    // the HEADLAMP: a dark BAND ringing the forehead over the hair, a
    // lamp BOX centred on the front and a BRIGHT LENS DISC (basic
    // material, fog off — it must read as a lit lamp in the dark).
    // lampG is the headWorld() anchor for the episode's light cone.
    {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.216, 0.216, 0.046, 28, 1, true),
        new THREE.MeshStandardMaterial({ color: "#191c20", roughness: 0.85, side: THREE.DoubleSide }));
      band.scale.set(1.0, 1.0, 0.97);
      band.position.set(0, 0.098, -0.004);
      band.castShadow = true;
      H.add(band);
      this.lampG.position.set(0, 0.098, surfZ(0, 0.098) + 0.012);
      const lampBox = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.052, 0.032), std("#24282e", 0.55));
      lampBox.castShadow = true;
      this.lampG.add(lampBox);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.019, 16),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.05, 1.7), fog: false }));
      lens.position.set(0, 0, 0.017);
      this.lampG.add(lens);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.020, 0.0035, 8, 20), std("#3a3f45", 0.5));
      rim.position.set(0, 0, 0.016);
      this.lampG.add(rim);
      H.add(this.lampG);
    }
    this.torso.add(this.headG);

    // ================= arms: full-length jacket sleeves ================
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.058, 0.046, jacket);
      arm.fore = seg(0.038, 0.028, jacketSh);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.037, 0.018, 0.052);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.031, 0.021, 0.027);
      curl.position.set(0, -0.006, 0.034);
      arm.hand.add(palm, curl);
      this.torso.add(arm.up, arm.fore, arm.hand);
    }

    // ================= props ===========================================
    // phone in the right hand: dark slab + bright screen (galih pattern)
    {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.012), std("#14161a", 0.6));
      slab.position.set(0, 0.045, 0.035); slab.rotation.x = -0.25;
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.062, 0.13),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 0.92, 1.05), fog: false }));
      scr.position.set(0, 0.048, 0.042); scr.rotation.x = -0.25;
      this.phoneG.add(slab, scr);
      this.phoneG.visible = false;
      this.armR.hand.add(this.phoneG);
    }
    // the GOLD COIN in the right hand — visible only mid-throw (L22):
    // a small bright disc pinched at the palm, face toward facing.
    {
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.006, 20),
        new THREE.MeshStandardMaterial({ color: COIN, roughness: 0.32, metalness: 0.65 }));
      coin.rotation.x = Math.PI / 2;
      coin.position.set(0, 0.01, 0.045);
      coin.castShadow = true;
      this.coinG.add(coin);
      this.coinG.visible = false;
      this.armR.hand.add(this.coinG);
    }

    this.group.add(this.torso);
    this.group.visible = false;
  }

  private poseArm(arm: Arm, shoulder: THREE.Vector3, handPos: THREE.Vector3) {
    const elbow = new THREE.Vector3().lerpVectors(shoulder, handPos, 0.52)
      .add(new THREE.Vector3(Math.sign(shoulder.x) * 0.05, -0.025, -0.03));
    if (arm.up) aim(arm.up, shoulder, elbow);
    if (arm.fore) aim(arm.fore, elbow, handPos);
    if (arm.sleeve) { // the short sleeve covers shoulder -> 55% of the upper arm
      const mid = new THREE.Vector3().lerpVectors(shoulder, elbow, 0.55);
      aim(arm.sleeve, shoulder, mid);
    }
    arm.hand.position.copy(handPos);
  }

  /** place + pose for this frame. t in ambient-gated seconds. */
  update(s: BimoState, t: number) {
    this.group.visible = true;
    const ph = s.phase ?? 0;
    const breath = Math.sin(t * 1.7) * 0.004;
    let waistY = 0.94, lean = 0.02, headYaw = s.headYaw ?? 0, headPitch = s.headPitch ?? 0.03, headRoll = 0, lidK = 1;
    let hL = new THREE.Vector3(-0.245, -0.40, 0.03);
    let hR = new THREE.Vector3(0.245, -0.40, 0.03);
    let legs: "stand" | "walk" | "jatuh" = "stand";
    const cyc = ph * Math.PI * 2;

    switch (s.pose) {
      case "laugh": { // L07: he laughs the market off — head tipped back,
        // shoulders shaking, one hand waved dismissively
        const bob = Math.abs(Math.sin(t * 5.2));
        waistY += bob * 0.016;
        lean = -0.06; headPitch = -0.18 + Math.sin(t * 5.2) * 0.05;
        hL.set(-0.27, -0.34, 0.05); hR.set(0.30, -0.06, 0.22);
        break;
      }
      case "walk": { // carrier on his back, phone carried in the right
        // hand, left arm swinging against the stride
        legs = "walk";
        waistY = 0.905 - Math.abs(Math.sin(cyc)) * 0.012;
        headPitch = 0.04;
        hL.set(-0.245, -0.40, Math.sin(cyc) * 0.13);
        hR.set(0.25, -0.37, -Math.sin(cyc) * 0.09);
        break;
      }
      case "record": { // phone raised at chest-face height, filming forward
        hR.set(0.18, 0.42, 0.42); hL.set(-0.24, -0.38, 0.04);
        headPitch = -0.08; lean = 0.02;
        break;
      }
      case "phone": { // looking DOWN at the phone held at his chest
        hR.set(0.16, 0.10, 0.34); hL.set(-0.03, 0.03, 0.30);
        headPitch = 0.30; lean = 0.07;
        break;
      }
      case "bargain": { // L20: haggling with the unseen seller — right
        // palm raised OPEN and up, head tilted, a haggler's lean-in
        hR.set(0.33, 0.14, 0.30); hL.set(-0.26, -0.36, 0.06);
        headRoll = 0.14; headPitch = 0.06; lean = 0.05;
        break;
      }
      case "throw": { // L22: right arm caught MID-THROW — forward and
        // up, body pitched into it, the coin still at his fingers
        hR.set(0.27, 0.36, 0.46); hL.set(-0.28, -0.30, -0.06);
        headPitch = -0.04; lean = 0.11;
        break;
      }
      case "frozen": { // startle: arms half-out, eyes wide, phone still up
        hL.set(-0.31, 0.02, 0.24); hR.set(0.31, 0.02, 0.24);
        headPitch = -0.06; lean = -0.04; lidK = 0.22;
        break;
      }
      case "jatuh": { // L25: knocked down SEATED, fallen back, staring up
        legs = "jatuh"; waistY = 0.155; lean = -0.13; headPitch = -0.30; lidK = 0.22;
        hL.set(-0.31, -0.10, -0.27); hR.set(0.31, -0.10, -0.27); // palms planted behind him
        break;
      }
      default: { // stand: carrier on, breath + slow head drift (waiting)
        if (s.headYaw === undefined) headYaw = Math.sin(t * 0.4) * 0.12;
      }
    }

    // ---- placement + tremble --------------------------------------------
    this.group.position.set(s.x, s.y ?? 0, s.z);
    this.group.rotation.y = s.yaw;
    if (s.tremble) {
      this.group.position.x += Math.sin(t * 31) * 0.008 * s.tremble;
      this.group.position.z += Math.cos(t * 27) * 0.006 * s.tremble;
    }

    // ---- torso + head ----------------------------------------------------
    this.torso.position.y = waistY + breath;
    this.torso.rotation.x = lean;
    this.torso.rotation.z = legs === "walk" ? Math.sin(cyc) * 0.02 : 0;
    this.belt.position.y = waistY - 0.02;
    this.headG.rotation.y = headYaw;
    this.headG.rotation.x = headPitch;
    this.headG.rotation.z = headRoll;
    const lid = Math.max(0, Math.min(1, lidAt13(t, s.blink ?? 1) * lidK));
    const lidS = lid * lid * (3 - 2 * lid);
    const lidRot = lerp(-2.05, -0.12, lidS);
    this.lidL.rotation.x = lidRot;
    this.lidR.rotation.x = lidRot;

    if (s.handR) hR.set(...s.handR);

    // ---- arms + props ------------------------------------------------------
    const shL = new THREE.Vector3(-0.185, 0.40, 0.01);
    const shR = new THREE.Vector3(0.185, 0.40, 0.01);
    this.poseArm(this.armL, shL, hL);
    this.poseArm(this.armR, shR, hR);
    this.phoneG.visible = s.pose === "record" || s.pose === "phone" || s.pose === "frozen" || s.pose === "walk";
    this.coinG.visible = s.pose === "throw";

    // ---- legs: two-bone IK to explicit foot targets (galih v4 pattern) --
    const L1 = 0.44, L2 = 0.44, ANK = 0.06;
    const poseLegIK = (thigh: THREE.Mesh, shin: THREE.Mesh, shoeG: THREE.Group,
      hx: number, fx: number, fy: number, fz: number, planted: boolean) => {
      let az = fz, ay = fy - waistY;
      let d = Math.hypot(az, ay);
      const maxD = L1 + L2 - 0.002;
      if (d > maxD) { const k = maxD / d; az *= k; ay *= k; d = maxD; }
      const theta = Math.atan2(az, -ay);
      const cosA = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)));
      const A1 = theta + Math.acos(cosA);
      const hip = new THREE.Vector3(hx, waistY, 0);
      const knee = new THREE.Vector3(hx + (fx - hx) * 0.45, waistY - Math.cos(A1) * L1, Math.sin(A1) * L1);
      const ankle = new THREE.Vector3(fx, waistY + ay, az);
      aim(thigh, hip, knee);
      aim(shin, knee, ankle);
      const A2 = Math.atan2(ankle.z - knee.z, -(ankle.y - knee.y));
      shoeG.position.set(ankle.x, Math.max(0.005, ankle.y - 0.055), ankle.z - 0.02);
      shoeG.rotation.x = planted ? 0 : -A2 * 0.65;
    };
    if (legs === "walk") {
      const stride = 0.24;
      for (const [thigh, shin, shoeG, sx, off] of [
        [this.thighL, this.shinL, this.shoeL, -1, Math.PI],
        [this.thighR, this.shinR, this.shoeR, 1, 0],
      ] as const) {
        const c = cyc + off;
        const lift = 0.09 * Math.max(0, Math.cos(c));
        poseLegIK(thigh, shin, shoeG, sx * 0.092, sx * 0.099, ANK + lift, stride * Math.sin(c), lift <= 0.001);
      }
    } else if (legs === "jatuh") {
      // seated on the floor: legs stretched forward, soles planted ahead,
      // knees nearly straight — the IK answers from the low hip height
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.092, -0.115, ANK, 0.60, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.092, 0.115, ANK, 0.57, true);
    } else {
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.092, -0.099, ANK, 0.01, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.092, 0.099, ANK, -0.01, true);
    }
    this.group.updateMatrixWorld(true);
  }

  /** world position of the right hand. */
  handWorld(out: THREE.Vector3) {
    return this.armR.hand.getWorldPosition(out);
  }

  /** world position of the HEADLAMP (its lens) — the light anchor. */
  headWorld(out: THREE.Vector3) {
    return this.lampG.getWorldPosition(out);
  }
}
