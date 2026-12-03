// Petugas Lama as REAL 3D geometry — the user's ruling on preview v2
// (2 Dec 00:11): the old attendant was still a template CARD (bodyBack
// painter) and read as a plain ball head with NO face next to the 3D
// cast ("Ini kenapa jd g ada mukanya"). He is rebuilt in the SAME system
// as Jaka (jaka3d.ts) / Bu Warti (buwarti3d.ts): modelled volume,
// STRUCTURED eyes (sclera + iris + pupil + highlight) with REAL blink
// shells, brows, nose, mouth — plus his design's grey hair, peci cap and
// grey moustache. Poses: stand (idle), talk (telling the story, one hand
// gesturing), coax (both hands half-raised, offering the wheelchair),
// walk (genuine alternating gait from phase — the L25 hurry-in).
// Local space: +Z = facing, origin at the floor under the figure,
// authored at the cast's 1.8 m register (staging scale ~0.92).
import * as THREE from "three";
import { lidAt10 } from "./cast10";

export type PetugasPose = "stand" | "talk" | "coax" | "walk";
export type PetugasState3D = {
  x: number; z: number; yaw: number; pose: PetugasPose;
  phase?: number;               // walk gait phase 0..1 (distance-driven)
  headYaw?: number;             // neck turn relative to body facing
  headPitch?: number;
  scale?: number;
  blink?: number;               // blink-clock index (differ per instance)
};

const SKIN = "#dfa26e";
const SKIN_SH = "#c1844f";
const HAIR = "#989ea3";
const HAIR_HI = "#bcc1c6";
const PECI = "#201d1a";
const SHIRT = "#5a6672";
const SHIRT_SH = "#47525d";
const TROUSER = "#33383f";
const SHOE = "#241d18";
const INK = "#241a12";
const IRIS = "#3a2312";
const MOUST = "#a9aeb3";

const std = (color: string, rough = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** tapered swept tube along a curve (brows, mouth, moustache, hair). */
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

/** sculpted head: older man — longer face, firmer jaw, mild cheek sag. */
const R = 0.20;
const headGeo = () => {
  const g = new THREE.SphereGeometry(R, 48, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ny = v.y / R;
    v.y *= 1.06; v.z *= 0.95;
    if (ny < 0) {
      const k = Math.pow(-ny, 1.4);
      v.x *= 1 - 0.15 * k;                                  // jaw taper
      v.z *= 1 - 0.05 * k;
      if (ny > -0.6 && ny < -0.18) v.x *= 1 + 0.018;        // cheek sag hint
      if (ny < -0.74) v.y += 0.008 * (-ny - 0.74) / 0.26;   // chin rounds up
    } else if (ny > 0.25 && v.z > 0) v.z *= 1 + 0.015 * (ny - 0.25); // brow ridge
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};
const surfZ = (x: number, y: number) => {
  const a = R, b = R * 1.06, c = R * 0.95;
  const q = 1 - (x * x) / (a * a) - (y * y) / (b * b);
  return q > 0 ? c * Math.sqrt(q) : 0;
};

type Arm = { up: THREE.Mesh | null; fore: THREE.Mesh | null; hand: THREE.Group };

export class PetugasActor3D {
  group = new THREE.Group();
  private torso = new THREE.Group();          // origin at the waist
  private headG = new THREE.Group();          // neck pivot
  private lidL = new THREE.Group();
  private lidR = new THREE.Group();
  private armL: Arm = { up: null, fore: null, hand: new THREE.Group() };
  private armR: Arm = { up: null, fore: null, hand: new THREE.Group() };
  private thighL: THREE.Mesh; private thighR: THREE.Mesh;
  private shinL: THREE.Mesh; private shinR: THREE.Mesh;
  private shoeL = new THREE.Group(); private shoeR = new THREE.Group();
  private belt: THREE.Mesh;

  constructor() {
    const skin = std(SKIN, 0.8), skinSh = std(SKIN_SH, 0.85);
    const shirtM = std(SHIRT, 0.95), shirtSh = std(SHIRT_SH, 0.95);
    const hair = std(HAIR, 0.65), hairHi = std(HAIR_HI, 0.6);
    const trouser = std(TROUSER, 0.95);

    // ================= legs (posed per-frame by FK) ===================
    this.thighL = seg(0.066, 0.052, trouser); this.thighR = seg(0.066, 0.052, trouser);
    this.shinL = seg(0.049, 0.038, trouser); this.shinR = seg(0.049, 0.038, trouser);
    const shoe = (g: THREE.Group) => {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.032, 0.24), std(SHOE, 0.7));
      sole.position.set(0, 0.016, 0.035); sole.castShadow = true;
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.043, 12, 10), std(SHOE, 0.7));
      toe.scale.set(1.0, 0.55, 1.3); toe.position.set(0, 0.033, 0.135);
      const upper = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), std(SHOE, 0.75));
      upper.scale.set(0.95, 0.62, 1.5); upper.position.set(0, 0.047, 0.03);
      g.add(sole, toe, upper);
    };
    shoe(this.shoeL); shoe(this.shoeR);
    this.group.add(this.thighL, this.thighR, this.shinL, this.shinR, this.shoeL, this.shoeR);

    // belt at the waist
    this.belt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.184, 0.055, 24), std("#14161a", 0.7));
    this.belt.castShadow = true;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.03, 0.012), std("#8a8f96", 0.4));
    buckle.position.set(0, 0, 0.182);
    this.belt.add(buckle);
    this.group.add(this.belt);

    // ================= torso: grey work shirt lathe ===================
    const shirtProf: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.05), new THREE.Vector2(0.176, -0.05), new THREE.Vector2(0.186, 0.1),
      new THREE.Vector2(0.20, 0.24), new THREE.Vector2(0.204, 0.33), new THREE.Vector2(0.182, 0.43),
      new THREE.Vector2(0.144, 0.485), new THREE.Vector2(0.084, 0.5),
    ];
    const shirt = new THREE.Mesh(new THREE.LatheGeometry(shirtProf, 28), shirtM);
    shirt.castShadow = true;
    this.torso.add(shirt);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 8, 24), shirtSh);
    collar.rotation.x = Math.PI / 2; collar.scale.set(1, 1, 0.75);
    collar.position.set(0, 0.478, 0.004);
    this.torso.add(collar);
    const shirtR = (y: number) => y < 0.1 ? 0.184 : y < 0.24 ? 0.197 : y < 0.33 ? 0.201 : 0.189;
    const placket = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.4, 0.005), shirtSh);
    placket.position.set(0, 0.19, shirtR(0.19) + 0.001);
    this.torso.add(placket);
    for (const by of [0.3, 0.18, 0.06]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.010, 10, 8), std("#1c1e22", 0.6));
      btn.scale.set(1, 1, 0.55); btn.position.set(0, by, shirtR(by) + 0.004);
      this.torso.add(btn);
    }
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.088, 0.008), shirtSh);
    pocket.position.set(-0.098, 0.30, shirtR(0.30) - 0.008);
    pocket.rotation.x = -0.06;
    this.torso.add(pocket);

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
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), skin);
      ear.scale.set(0.42, 0.72, 0.56);
      ear.position.set(s * 0.19, -0.012, 0.002);
      H.add(ear);
    }
    // eyes: sclera + iris + pupil + highlight + lash + REAL blink shell
    for (const [lidG, s] of [[this.lidL, -1], [this.lidR, 1]] as const) {
      const ex = s * 0.07, ey = -0.002;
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
      // older man's brow: thick, greying, outer ends drooping (weary)
      const browPts: [number, number, number][] = [
        [s * 0.11, 0.058, surfZ(s * 0.11, 0.058) + 0.004],
        [s * 0.072, 0.07, surfZ(s * 0.072, 0.07) + 0.006],
        [s * 0.036, 0.07, surfZ(s * 0.036, 0.07) + 0.006],
        [s * 0.012, 0.062, surfZ(s * 0.012, 0.062) + 0.004],
      ];
      const brow = lock(browPts, [0.010, 0.012, 0.012, 0.009], std("#5c5148", 0.85), 12, 8);
      brow.castShadow = false;
      H.add(brow);
    }
    // forehead wrinkle arc (age)
    {
      const pts: [number, number, number][] = [];
      for (let i = 0; i <= 4; i++) {
        const x = -0.06 + (i / 4) * 0.12;
        pts.push([x, 0.122 + Math.sin((i / 4) * Math.PI) * 0.005, surfZ(x, 0.122) + 0.0012]);
      }
      const wr = lock(pts, [0.0016, 0.0018, 0.0018, 0.0018, 0.0016], skinSh, 12, 6);
      wr.castShadow = false;
      H.add(wr);
    }
    // nose + mouth + the grey moustache over the mouth
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.0175, 14, 10), skin);
    nose.scale.set(0.78, 0.95, 0.58);
    nose.position.set(0, -0.054, surfZ(0, -0.054) - 0.004);
    H.add(nose);
    const mouth = lock([
      [-0.029, -0.108, surfZ(-0.029, -0.108) + 0.001],
      [-0.010, -0.112, surfZ(-0.010, -0.112) + 0.002],
      [0.010, -0.112, surfZ(0.010, -0.112) + 0.002],
      [0.029, -0.108, surfZ(0.029, -0.108) + 0.001],
    ], [0.0032, 0.004, 0.004, 0.0032], std("#7d4f3a", 0.8), 12, 8);
    mouth.castShadow = false;
    H.add(mouth);
    const moust = lock([
      [-0.036, -0.088, surfZ(-0.036, -0.088) + 0.002],
      [-0.014, -0.082, surfZ(-0.014, -0.082) + 0.003],
      [0, -0.084, surfZ(0, -0.084) + 0.003],
      [0.014, -0.082, surfZ(0.014, -0.082) + 0.003],
      [0.036, -0.088, surfZ(0.036, -0.088) + 0.002],
    ], [0.006, 0.0085, 0.0075, 0.0085, 0.006], std(MOUST, 0.85), 14, 8);
    moust.castShadow = false;
    H.add(moust);

    // hair: grey, short at the sides/back under the peci + the peci itself
    for (const s of [-1, 1]) {
      const side = lock([
        [s * 0.172, 0.10, 0.05], [s * 0.196, 0.035, -0.005], [s * 0.188, -0.025, -0.055],
      ], [0.032, 0.034, 0.024], hair);
      H.add(side);
      const back = lock([
        [s * 0.09, 0.155, -0.105], [s * 0.125, 0.055, -0.148], [s * 0.098, -0.045, -0.152],
      ], [0.036, 0.038, 0.026], s < 0 ? hair : hairHi);
      H.add(back);
    }
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.203, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.30), hair);
    crown.scale.set(1.0, 1.06, 0.96);
    crown.position.y = 0.014;
    H.add(crown);
    // peci: black songkok — tapered cylinder + slight dome, worn straight
    const peci = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.172, 0.115, 28), std(PECI, 0.85));
    peci.position.set(0, 0.185, -0.004);
    peci.rotation.x = 0.045;
    peci.castShadow = true;
    H.add(peci);
    const peciTop = new THREE.Mesh(new THREE.SphereGeometry(0.148, 24, 10), std(PECI, 0.85));
    peciTop.scale.set(1, 0.28, 0.94);
    peciTop.position.set(0, 0.24, -0.009);
    H.add(peciTop);
    this.torso.add(this.headG);

    // ================= arms ============================================
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.058, 0.039, shirtM);       // long work-shirt sleeve
      arm.fore = seg(0.030, 0.023, shirtM);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.037, 0.018, 0.052);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.031, 0.021, 0.027);
      curl.position.set(0, -0.006, 0.034);
      arm.hand.add(palm, curl);
      this.torso.add(arm.up, arm.fore, arm.hand);
    }

    this.group.add(this.torso);
    this.group.visible = false;
  }

  private poseArm(arm: Arm, shoulder: THREE.Vector3, handPos: THREE.Vector3) {
    const elbow = new THREE.Vector3().lerpVectors(shoulder, handPos, 0.52)
      .add(new THREE.Vector3(Math.sign(shoulder.x) * 0.05, -0.025, -0.03));
    if (arm.up) aim(arm.up, shoulder, elbow);
    if (arm.fore) aim(arm.fore, elbow, handPos);
    arm.hand.position.copy(handPos);
  }

  /** place + pose for this frame. t in ambient-gated seconds. */
  update(s: PetugasState3D, t: number) {
    this.group.visible = true;
    const ph = s.phase ?? 0;
    const breath = Math.sin(t * 1.6 + 0.7) * 0.004;
    let waistY = 0.94, lean = 0.02, headPitch = s.headPitch ?? 0.045, lidK = 1;
    let hL = new THREE.Vector3(-0.25, -0.40, 0.03);
    let hR = new THREE.Vector3(0.25, -0.40, 0.03);
    let legs: "stand" | "walk" = "stand";
    let walkAmp = 0.5;
    const cyc = ph * Math.PI * 2;

    switch (s.pose) {
      case "talk": {
        // telling the story: right hand up at chest height, turning in
        // small emphatic circles; left hand rests at his side; slight
        // forward lean and a slow nod as he speaks
        lean = 0.06;
        headPitch += Math.sin(t * 1.25) * 0.035;
        hR.set(0.30 + 0.035 * Math.sin(t * 1.9), 0.02 + 0.03 * Math.sin(t * 2.6), 0.30 + 0.035 * Math.cos(t * 1.9));
        hL.set(-0.25, -0.40, 0.03);
        break;
      }
      case "coax": {
        // both hands half-raised forward, palms up — offering the
        // wheelchair, pleading gently; small coaxing bob
        lean = 0.09;
        headPitch += 0.05;
        const bob = Math.sin(t * 1.8) * 0.018;
        hL.set(-0.20, -0.10 + bob, 0.36);
        hR.set(0.20, -0.10 - bob, 0.36);
        break;
      }
      case "walk": {
        legs = "walk";
        headPitch = 0.05;
        hL.set(-0.25, -0.40, -Math.sin(cyc) * 0.14);
        hR.set(0.25, -0.40, Math.sin(cyc) * 0.14);
        waistY -= Math.abs(Math.sin(cyc)) * 0.02;
        break;
      }
      default: { // stand: breath + slow wary head drift
        break;
      }
    }

    // ---- placement ------------------------------------------------------
    this.group.position.set(s.x, 0, s.z);
    this.group.rotation.y = s.yaw;
    this.group.scale.setScalar(s.scale ?? 0.92);

    // ---- torso + head -----------------------------------------------------
    this.torso.position.y = waistY + breath;
    this.torso.rotation.x = lean;
    this.torso.rotation.z = legs === "walk" ? Math.sin(cyc) * 0.02 : Math.sin(t * 0.8) * 0.006;
    this.belt.position.y = waistY - 0.02;
    this.headG.rotation.y = s.headYaw ?? 0;
    this.headG.rotation.x = headPitch;
    const lid = Math.max(0, Math.min(1, lidAt10(t, s.blink ?? 9) * lidK));
    const lidS = lid * lid * (3 - 2 * lid);
    const lidRot = lerp(-2.05, -0.12, lidS);
    this.lidL.rotation.x = lidRot;
    this.lidR.rotation.x = lidRot;

    // ---- arms ---------------------------------------------------------------
    const shL = new THREE.Vector3(-0.19, 0.40, 0.01);
    const shR = new THREE.Vector3(0.19, 0.40, 0.01);
    this.poseArm(this.armL, shL, hL);
    this.poseArm(this.armR, shR, hR);

    // ---- legs: FK in group space -------------------------------------------
    const L1 = 0.44, L2 = 0.44;
    const poseLeg = (thigh: THREE.Mesh, shin: THREE.Mesh, shoeG: THREE.Group,
      sx: number, A1: number, A2: number) => {
      const hip = new THREE.Vector3(sx, waistY, 0);
      const knee = new THREE.Vector3(sx * 1.05, waistY - Math.cos(A1) * L1, Math.sin(A1) * L1);
      const ankle = new THREE.Vector3(sx * 1.08, knee.y - Math.cos(A2) * L2, knee.z + Math.sin(A2) * L2);
      aim(thigh, hip, knee);
      aim(shin, knee, ankle);
      // the shoe RIDES the ankle when the foot swings (a floor-clamped
      // shoe detaches visibly under a lifted leg — v3 stills catch)
      shoeG.position.set(ankle.x, Math.max(0.005, ankle.y - 0.055), ankle.z - 0.02);
      shoeG.rotation.x = -A2 * 0.65;
    };
    if (legs === "walk") {
      for (const [thigh, shin, shoeG, sx, off] of [
        [this.thighL, this.shinL, this.shoeL, -1, Math.PI],
        [this.thighR, this.shinR, this.shoeR, 1, 0],
      ] as const) {
        const c = cyc + off;
        const A1 = walkAmp * Math.sin(c);
        const bend = Math.max(0, -Math.sin(c - 0.7)) * 0.85;
        poseLeg(thigh, shin, shoeG, sx * 0.094, A1, A1 - bend);
      }
    } else {
      poseLeg(this.thighL, this.shinL, this.shoeL, -0.094, 0.02, 0.03);
      poseLeg(this.thighR, this.shinR, this.shoeR, 0.094, -0.015, 0.03);
    }
    this.group.updateMatrixWorld(true);
  }
}
