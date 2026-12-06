// Satria as REAL 3D geometry — built on the Ep.10 jaka3d.ts system
// (the user's approved in-scene actor pattern): modelled volume,
// structured eyes with real blink shells, a neck that turns, arms aimed
// per pose, and legs driven by two-bone IK to explicit foot targets —
// he WALKS, he does not glide, and every pose is grounded (the Ep.10 v4
// grounding rule: feet first, hips solved from them).
// Satria: TU officer, ±28 — light-blue SHORT-sleeve shirt, black
// trousers, employee lanyard + ID card, neat side-parted hair. Props:
// document folder (left hand), phone (right hand), flashlight (right
// hand). Poses: stand, laugh (L03), walk, senter, phone (L12 recording),
// crouch (L17 peeking under the aula door), open (L31), frozen (startle),
// jatuh (L25 — fallen seated, frozen), stack (L09 stacking chairs).
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";
import { lidAt11 } from "./cast11";

export type SatriaPose =
  | "stand" | "laugh" | "walk" | "senter" | "phone" | "crouch"
  | "open" | "frozen" | "jatuh" | "stack";
export type SatriaState = {
  x: number; z: number; y?: number; yaw: number; pose: SatriaPose;
  phase?: number; tremble?: number; senter?: boolean;
  headYaw?: number; headPitch?: number; blink?: number;
  /** per-shot override of the right-hand target (torso space) — e.g.
   *  the L24 jumpscare pulls the flashlight hand down/back so it never
   *  reads as touching Hendrik's chest. */
  handR?: [number, number, number];
  /** carry the folder HANGING vertically from the left hand (held by
   *  its top edge at his side) instead of flat like a tray — flat, the
   *  slab reads as a floating disc from the front (S1 verdict). */
  folderV?: boolean;
};

const SKIN = "#d99e6f";
const HAIR = "#17110c";
const HAIR_HI = "#2a2019";
const SHIRT = "#79aedd";        // light blue, true colour (v3 colour rule)
const SHIRT_SH = "#5b8cc0";
const TROUSER = "#1f2126";
const SHOE = "#17140f";
const INK = "#1d130c";
const IRIS = "#3a2312";
const FOLDER = "#b08954";       // kraft document folder (map berkas)
const FOLDER_SH = "#8f6c3e";

const std = (color: string, rough = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** tapered swept tube along a curve (hair, brows, mouth). */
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

/** sculpted head: young man (jaka3d pattern) — clean jaw, slight brow ridge. */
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

export class SatriaActor3D {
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
  private senterG = new THREE.Group();
  private phoneG = new THREE.Group();
  private folderG = new THREE.Group();

  constructor() {
    const skin = std(SKIN, 0.8);
    const shirt = std(SHIRT, 0.95), shirtSh = std(SHIRT_SH, 0.95);
    const hair = std(HAIR, 0.6), hairHi = std(HAIR_HI, 0.55);
    const trouser = std(TROUSER, 0.95);

    // ================= legs (posed per-frame by IK) ===================
    this.thighL = seg(0.064, 0.05, trouser); this.thighR = seg(0.064, 0.05, trouser);
    this.shinL = seg(0.047, 0.036, trouser); this.shinR = seg(0.047, 0.036, trouser);
    const shoe = (g: THREE.Group) => {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.03, 0.24), std(SHOE, 0.7));
      sole.position.set(0, 0.015, 0.035); sole.castShadow = true;
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), std(SHOE, 0.7));
      toe.scale.set(1.0, 0.55, 1.3); toe.position.set(0, 0.032, 0.135);
      const upper = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), std(SHOE, 0.75));
      upper.scale.set(0.95, 0.6, 1.5); upper.position.set(0, 0.045, 0.03);
      g.add(sole, toe, upper);
    };
    shoe(this.shoeL); shoe(this.shoeR);
    this.group.add(this.thighL, this.thighR, this.shinL, this.shinR, this.shoeL, this.shoeR);

    // belt at the waist
    this.belt = new THREE.Mesh(new THREE.CylinderGeometry(0.176, 0.18, 0.055, 24), std("#101216", 0.7));
    this.belt.castShadow = true;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.032, 0.012), std("#9aa2ac", 0.4));
    buckle.position.set(0, 0, 0.178);
    this.belt.add(buckle);
    this.group.add(this.belt);

    // ================= torso: light-blue shirt lathe ==================
    const shirtProf: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.05), new THREE.Vector2(0.172, -0.05), new THREE.Vector2(0.182, 0.1),
      new THREE.Vector2(0.196, 0.24), new THREE.Vector2(0.20, 0.33), new THREE.Vector2(0.178, 0.43),
      new THREE.Vector2(0.14, 0.485), new THREE.Vector2(0.082, 0.5),
    ];
    const shirtM = new THREE.Mesh(new THREE.LatheGeometry(shirtProf, 28), shirt);
    shirtM.castShadow = true;
    this.torso.add(shirtM);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.018, 8, 24), shirtSh);
    collar.rotation.x = Math.PI / 2; collar.scale.set(1, 1, 0.75);
    collar.position.set(0, 0.478, 0.004);
    this.torso.add(collar);
    const shirtR = (y: number) => y < 0.1 ? 0.18 : y < 0.24 ? 0.193 : y < 0.33 ? 0.197 : 0.185;
    const placket = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.4, 0.005), shirtSh);
    placket.position.set(0, 0.19, shirtR(0.19) + 0.001);
    this.torso.add(placket);
    for (const by of [0.3, 0.18, 0.06]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.010, 10, 8), std("#20303e", 0.6));
      btn.scale.set(1, 1, 0.55); btn.position.set(0, by, shirtR(by) + 0.004);
      this.torso.add(btn);
    }
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.085, 0.008), shirtSh);
    pocket.position.set(-0.095, 0.30, shirtR(0.30) - 0.008);
    pocket.rotation.x = -0.06;
    this.torso.add(pocket);
    // lanyard + ID card: two straps from the neck V down to the card
    const strapM = std("#28425e", 0.8);
    for (const s of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.30, 0.004), strapM);
      strap.position.set(s * 0.048, 0.315, shirtR(0.315) + 0.004);
      strap.rotation.z = s * -0.30; strap.rotation.x = -0.05;
      this.torso.add(strap);
    }
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.088, 0.006), std("#eef0ea", 0.5));
    card.position.set(0, 0.135, shirtR(0.135) + 0.006);
    card.rotation.x = -0.05;
    this.torso.add(card);
    const cardStripe = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.02, 0.007), std("#2a6db0", 0.5));
    cardStripe.position.set(0, 0.168, shirtR(0.135) + 0.006);
    cardStripe.rotation.x = -0.05;
    this.torso.add(cardStripe);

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
    // eyes: sclera + iris + pupil + highlight + blink shell (jaka3d pattern)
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
      const shellGeo = new THREE.SphereGeometry(0.0395, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.62);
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
      const brow = lock(browPts, [0.0095, 0.011, 0.011, 0.008], std("#17100b", 0.85), 12, 8);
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
    // hair: neat SIDE PART (belah samping) — crown cap + a sweep combed
    // over to HIS left, the parting reading as a clean line on his right
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.207, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.42), hair);
    crown.scale.set(1.0, 1.05, 0.97);
    crown.position.y = 0.012;
    crown.castShadow = true;
    H.add(crown);
    const sweep = lock([
      [-0.145, 0.132, 0.095], [-0.06, 0.158, 0.125], [0.05, 0.166, 0.122], [0.14, 0.146, 0.10],
    ], [0.026, 0.034, 0.036, 0.028], hairHi);
    H.add(sweep);
    const fringe = lock([
      [-0.15, 0.10, 0.115], [-0.05, 0.118, 0.135], [0.07, 0.112, 0.128], [0.145, 0.088, 0.105],
    ], [0.020, 0.024, 0.022, 0.016], hair);
    H.add(fringe);
    for (const s of [-1, 1]) {
      const side = lock([
        [s * 0.175, 0.10, 0.055], [s * 0.198, 0.035, 0.0], [s * 0.19, -0.02, -0.05],
      ], [0.034, 0.036, 0.026], hair);
      H.add(side);
      const back = lock([
        [s * 0.09, 0.16, -0.10], [s * 0.13, 0.06, -0.145], [s * 0.10, -0.04, -0.15],
      ], [0.038, 0.04, 0.028], hair);
      H.add(back);
    }
    this.torso.add(this.headG);

    // ================= arms: SHORT sleeves over bare arms ==============
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.052, 0.042, skin);          // bare upper arm
      arm.sleeve = seg(0.068, 0.060, shirt);     // short sleeve over its top half
      arm.fore = seg(0.034, 0.026, skin);        // bare forearm
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.037, 0.018, 0.052);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.031, 0.021, 0.027);
      curl.position.set(0, -0.006, 0.034);
      arm.hand.add(palm, curl);
      this.torso.add(arm.up, arm.fore, arm.sleeve, arm.hand);
    }

    // ================= props ===========================================
    // flashlight in the right hand (jaka3d pattern): body + bright lens
    {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.023, 0.15, 10), std("#20242c", 0.6));
      body.rotation.x = Math.PI / 2; body.position.set(0, 0.01, 0.06);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.025, 10), std("#3c4148", 0.6));
      rim.rotation.x = Math.PI / 2; rim.position.set(0, 0.01, 0.125);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.020, 12),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.75, 1.3), fog: false }));
      lens.position.set(0, 0.01, 0.139);
      this.senterG.add(body, rim, lens);
      this.senterG.visible = false;
      this.armR.hand.add(this.senterG);
    }
    // phone in the right hand: dark slab + lit screen facing forward
    {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.012), std("#14161a", 0.6));
      slab.position.set(0, 0.045, 0.035); slab.rotation.x = -0.25;
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.062, 0.13),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.65, 0.8), fog: false }));
      scr.position.set(0, 0.048, 0.042); scr.rotation.x = -0.25;
      this.phoneG.add(slab, scr);
      this.phoneG.visible = false;
      this.armR.hand.add(this.phoneG);
    }
    // document folder (map berkas) in the left hand: kraft slab + paper
    // edge + clip; carried flat against the forearm in most poses
    {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.018, 0.34), std(FOLDER, 0.9));
      slab.position.set(0, -0.03, 0.10); slab.castShadow = true;
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.235, 0.006, 0.325), std("#e8e2d2", 0.9));
      edge.position.set(0, -0.017, 0.10);
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.02, 0.03), std(FOLDER_SH, 0.9));
      spine.position.set(0, -0.03, -0.055);
      const clip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.008, 0.02), std("#8a8f96", 0.4));
      clip.position.set(0, -0.008, 0.24);
      this.folderG.add(slab, edge, spine, clip);
      this.armL.hand.add(this.folderG);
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
  update(s: SatriaState, t: number) {
    this.group.visible = true;
    const ph = s.phase ?? 0;
    const breath = Math.sin(t * 1.7) * 0.004;
    let waistY = 0.94, lean = 0.02, headYaw = s.headYaw ?? 0, headPitch = s.headPitch ?? 0.03, lidK = 1;
    let hL = new THREE.Vector3(-0.245, -0.40, 0.03);
    let hR = new THREE.Vector3(0.245, -0.40, 0.03);
    let legs: "stand" | "walk" | "crouch" | "jatuh" = "stand";
    const cyc = ph * Math.PI * 2;

    switch (s.pose) {
      case "laugh": { // L03: he laughs the legend off (folder under his arm)
        const bob = Math.abs(Math.sin(t * 5.2));
        waistY += bob * 0.018;
        lean = -0.06; headPitch = -0.16 + Math.sin(t * 5.2) * 0.05;
        hL.set(-0.16, -0.30, 0.10); hR.set(0.15, -0.10, 0.22);
        break;
      }
      case "walk": {
        legs = "walk";
        waistY = 0.905 - Math.abs(Math.sin(cyc)) * 0.012;
        headPitch = 0.04;
        hL.set(-0.245, -0.40, Math.sin(cyc) * 0.13);
        hR.set(0.245, -0.40, -Math.sin(cyc) * 0.13);
        if (s.senter) hR.set(0.22, 0.30, 0.42);
        break;
      }
      case "crouch": { // L17: a real deep squat at the aula door, peering under it
        legs = "crouch"; waistY = 0.36; lean = 0.42; headPitch = 0.34;
        hR.set(0.24, 0.02, 0.52); hL.set(-0.26, -0.04, 0.42);
        break;
      }
      case "senter": {
        hR.set(0.22, 0.36, 0.46); hL.set(-0.22, -0.34, 0.06);
        headYaw = Math.sin(t * 0.55) * 0.10; headPitch = 0.0; lean = 0.03;
        break;
      }
      case "phone": { // L12: standing in the corridor, recording down its length
        hR.set(0.17, 0.38, 0.40); hL.set(-0.04, 0.06, 0.31);
        headPitch = -0.06; lean = 0.02;
        break;
      }
      case "frozen": { // startle: arms half-out, eyes wide; senter stays up if lit
        hL.set(-0.31, 0.02, 0.24); hR.set(0.31, 0.02, 0.24);
        if (s.senter) hR.set(0.24, 0.27, 0.43);
        headPitch = -0.06; lean = -0.04; lidK = 0.22;
        break;
      }
      case "jatuh": { // L25: fallen SEATED on the ground, frozen, staring up
        legs = "jatuh"; waistY = 0.155; lean = -0.13; headPitch = -0.14; lidK = 0.22;
        hL.set(-0.31, -0.10, -0.27); hR.set(0.31, -0.10, -0.27); // palms planted behind him
        break;
      }
      case "open": { // L31: pulling the aula door wide
        hR.set(0.24, 0.02, 0.45); hL.set(-0.24, -0.38, 0.03); headPitch = 0.06;
        break;
      }
      case "stack": { // L09: both hands forward at chest height, setting a chair
        lean = 0.10; headPitch = 0.12;
        hL.set(-0.19, 0.05, 0.42); hR.set(0.19, 0.05, 0.42);
        break;
      }
      default: { // stand: breath + slow head drift (he is listening / waiting)
        if (s.headYaw === undefined) headYaw = Math.sin(t * 0.4) * 0.12;
      }
    }

    // ---- placement + tremble -------------------------------------------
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
    const lid = Math.max(0, Math.min(1, lidAt11(t, s.blink ?? 5) * lidK));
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
    this.senterG.visible = s.pose === "senter" || !!s.senter;
    this.phoneG.visible = s.pose === "phone";
    this.folderG.visible = s.pose !== "phone" && s.pose !== "stack" && s.pose !== "crouch";
    this.folderG.rotation.x = s.folderV ? 1.38 : 0;

    // ---- legs: two-bone IK to explicit foot targets (jaka3d v4 pattern) --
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
    } else if (legs === "crouch") {
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.092, -0.105, ANK, 0.10, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.092, 0.105, ANK, 0.10, true);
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

  /** world position of the right hand (flashlight origin for the cone). */
  handWorld(out: THREE.Vector3) {
    return this.armR.hand.getWorldPosition(out);
  }
}
