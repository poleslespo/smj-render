// Penumpang as REAL 3D geometry — ONE parametric actor class (the
// Ep.13 actor system: sculpted head, structured eyes with blink
// shells, two-bone IK legs) instanced with per-variant builds so the
// bus cabin and the terminals never hold a clone: every figure has
// its own silhouette, headgear and cloth.
// Variants:
//  - "ibu"      (GAIB) — white kerudung + pale kebaya; a mother's
//               shroud-white drape over head and shoulders.
//  - "bapak"    (GAIB) — white kopiah cap + faded white era shirt.
//  - "perempuan"(GAIB) — a young woman: a great MASS of long black
//               hair falling past her shoulders, white dress.
//  - "petugas"  (HIDUP) — the terminal officer: light-blue uniform
//               shirt, dark trousers, a peaked officer's cap.
//  - "ibutua"   (HIDUP) — the whispering old woman at Banyuwangi:
//               brown batik kerudung + brown kebaya, a slight stoop.
// GAIB figures share the canon: corpse-pale skin, heavy unblinking
// lids (NO blink clock — a fixed near-lowered lid), no breath, no
// idle sway. HIDUP figures breathe, blink (lidAt14) and sway.
// Every figure has a FULL face (minor figures included — the rule).
// Poses: duduk (seated in the bus), stand, bisik (ibutua: leaning
// in, one hand raised beside her mouth), sapa (petugas: one hand
// raised in a stopping/greeting gesture), tunjuk (petugas: pointing
// at the ticket in Bagas's hands).
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";
import { lidAt14 } from "./cast14";

export type PenumpangVariant = "ibu" | "bapak" | "perempuan" | "petugas" | "ibutua";
export type PenumpangPose = "duduk" | "stand" | "bisik" | "sapa" | "tunjuk";
export type PenumpangState = {
  x: number; z: number; y?: number; yaw: number; pose: PenumpangPose;
  phase?: number; headYaw?: number; headPitch?: number; blink?: number;
};

const SKIN_LIVE = "#c98a4e";
const SKIN_LIVE_OLD = "#b57a42";
const SKIN_DEAD = "#b3bab0";     // pale, a touch less blue than the Sebelah (he is the extreme)
const HAIR = "#17110b";
const INK = "#1d130c";
const IRIS = "#3a2312";
const IRIS_DEAD = "#2c2e2c";

const std = (color: string, rough = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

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

/** sculpted head (bimo pattern, slightly softer jaw for the women). */
const R = 0.195;
const headGeo = (soft = false) => {
  const g = new THREE.SphereGeometry(R, 48, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ny = v.y / R;
    v.y *= 1.04; v.z *= 0.95;
    if (ny < 0) {
      const k = Math.pow(-ny, 1.4);
      v.x *= 1 - (soft ? 0.17 : 0.13) * k;
      v.z *= 1 - 0.05 * k;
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

type Arm = { up: THREE.Mesh | null; fore: THREE.Mesh | null; hand: THREE.Group };

export class PenumpangActor3D {
  group = new THREE.Group();
  private torso = new THREE.Group();
  private headG = new THREE.Group();
  private lidL = new THREE.Group();
  private lidR = new THREE.Group();
  private armL: Arm = { up: null, fore: null, hand: new THREE.Group() };
  private armR: Arm = { up: null, fore: null, hand: new THREE.Group() };
  private thighL: THREE.Mesh; private thighR: THREE.Mesh;
  private shinL: THREE.Mesh; private shinR: THREE.Mesh;
  private shoeL = new THREE.Group(); private shoeR = new THREE.Group();
  private variant: PenumpangVariant;
  private gaib: boolean;
  private dress: boolean;

  constructor(variant: PenumpangVariant) {
    this.variant = variant;
    this.gaib = variant === "ibu" || variant === "bapak" || variant === "perempuan";
    this.dress = variant === "ibu" || variant === "perempuan" || variant === "ibutua";
    const skin = std(this.gaib ? SKIN_DEAD : variant === "ibutua" ? SKIN_LIVE_OLD : SKIN_LIVE, 0.82);
    const hair = std(HAIR, 0.7);

    // cloth per variant
    const clothCol = variant === "ibu" ? "#ddd5c2" : variant === "bapak" ? "#d9d4c6"
      : variant === "perempuan" ? "#e0dacb" : variant === "petugas" ? "#7fa3c4" : "#6e5136";
    const cloth = std(clothCol, 0.95);
    const legCol = variant === "petugas" ? "#2e3a4a" : variant === "bapak" ? "#4c463c" : "#5c5546";
    const legM = std(legCol, 0.95);

    // ================= legs ============================================
    this.thighL = seg(0.064, 0.05, this.dress ? cloth : legM);
    this.thighR = seg(0.064, 0.05, this.dress ? cloth : legM);
    this.shinL = seg(0.047, 0.036, legM); this.shinR = seg(0.047, 0.036, legM);
    const shoe = (g: THREE.Group) => {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.03, 0.235), std("#241c14", 0.8));
      sole.position.set(0, 0.015, 0.032); sole.castShadow = true;
      const upper = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), std(variant === "petugas" ? "#1d1d20" : "#3a3128", 0.85));
      upper.scale.set(0.95, 0.7, 1.45); upper.position.set(0, 0.042, 0.028);
      g.add(sole, upper);
    };
    shoe(this.shoeL); shoe(this.shoeR);
    this.group.add(this.thighL, this.thighR, this.shinL, this.shinR, this.shoeL, this.shoeR);

    // ================= torso: ONE lathe volume =========================
    // dress variants run long (to below the knee when standing — the
    // lathe continues past the waist); shirt variants end at the waist.
    const prof: THREE.Vector2[] = this.dress ? [
      new THREE.Vector2(0.02, -0.52), new THREE.Vector2(0.205, -0.52), new THREE.Vector2(0.196, -0.25),
      new THREE.Vector2(0.178, -0.05), new THREE.Vector2(0.184, 0.1), new THREE.Vector2(0.196, 0.24),
      new THREE.Vector2(0.198, 0.33), new THREE.Vector2(0.174, 0.43), new THREE.Vector2(0.136, 0.485),
      new THREE.Vector2(0.080, 0.5),
    ] : [
      new THREE.Vector2(0.02, -0.05), new THREE.Vector2(0.172, -0.05), new THREE.Vector2(0.182, 0.1),
      new THREE.Vector2(0.196, 0.24), new THREE.Vector2(0.200, 0.33), new THREE.Vector2(0.178, 0.43),
      new THREE.Vector2(0.140, 0.485), new THREE.Vector2(0.082, 0.5),
    ];
    const torsoM = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), cloth);
    torsoM.castShadow = true;
    this.torso.add(torsoM);
    if (variant === "petugas") { // uniform details: chest pockets + shoulder marks
      for (const s of [-1, 1]) {
        const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 0.012), std("#6d92b4", 0.95));
        pocket.position.set(s * 0.10, 0.30, 0.182);
        this.torso.add(pocket);
        const epau = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.018, 0.05), std("#2e4a68", 0.9));
        epau.position.set(s * 0.175, 0.455, 0.01);
        this.torso.add(epau);
      }
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.176, 0.18, 0.05, 24), std("#22262b", 0.7));
      belt.position.set(0, -0.03, 0);
      this.torso.add(belt);
    }
    if (variant === "bapak") { // era shirt buttons
      for (let i = 0; i < 4; i++) {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), std("#8a8074", 0.6));
        btn.position.set(0, 0.06 + i * 0.11, 0.196 - Math.abs(i - 1.5) * 0.006);
        this.torso.add(btn);
      }
    }

    // ================= neck + head =====================================
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.1, 12), skin);
    neck.position.set(0, 0.47, 0);
    this.torso.add(neck);
    this.headG.position.set(0, 0.5, 0);
    const soft = variant === "ibu" || variant === "perempuan" || variant === "ibutua";
    const head = new THREE.Mesh(headGeo(soft), skin);
    head.position.set(0, 0.125, 0);
    head.castShadow = true;
    this.headG.add(head);
    const H = new THREE.Group();
    H.position.set(0, 0.125, 0);
    this.headG.add(H);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 10), skin);
      ear.scale.set(0.42, 0.72, 0.56);
      ear.position.set(s * 0.186, -0.01, 0.002);
      H.add(ear);
    }
    for (const [lidG, s] of [[this.lidL, -1], [this.lidR, 1]] as const) {
      const ex = s * 0.068, ey = 0.0;
      const ez = surfZ(ex, ey);
      const white = new THREE.Mesh(new THREE.SphereGeometry(0.032, 24, 18),
        new THREE.MeshStandardMaterial({ color: this.gaib ? "#c9cbc2" : "#f7f2e9", roughness: 0.4 }));
      white.scale.set(0.95, 1.0, 0.55);
      white.position.set(ex, ey, ez - 0.005);
      H.add(white);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.023, 20, 14), std(this.gaib ? IRIS_DEAD : IRIS, 0.45));
      iris.scale.set(1, 1.06, 0.38);
      iris.position.set(ex, ey + 0.001, ez + 0.011);
      H.add(iris);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.011, 14, 10),
        new THREE.MeshStandardMaterial({ color: "#0e0906", roughness: 0.35 }));
      pupil.scale.set(1, 1.06, 0.35);
      pupil.position.set(ex, ey + 0.001, ez + 0.0175);
      H.add(pupil);
      if (!this.gaib) { // the dead have no eye-shine
        const hl = new THREE.Mesh(new THREE.CircleGeometry(0.0036, 10),
          new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.2, 1.2), fog: false }));
        hl.position.set(ex - s * 0.007, ey + 0.010, ez + 0.0225);
        H.add(hl);
      }
      const shellGeo = new THREE.SphereGeometry(0.0385, 24, 14, 0, Math.PI * 0.62);
      shellGeo.rotateX(Math.PI / 2);
      const shell = new THREE.Mesh(shellGeo, skin);
      shell.scale.set(0.99, 1.05, 0.68);
      lidG.add(shell);
      lidG.position.set(ex, ey, ez - 0.004);
      H.add(lidG);
      const browPts: [number, number, number][] = [
        [s * 0.104, 0.064, surfZ(s * 0.104, 0.064) + 0.004],
        [s * 0.068, 0.071, surfZ(s * 0.068, 0.071) + 0.006],
        [s * 0.035, 0.069, surfZ(s * 0.035, 0.069) + 0.006],
        [s * 0.011, 0.063, surfZ(s * 0.011, 0.063) + 0.004],
      ];
      const brow = lock(browPts, [0.0085, 0.01, 0.01, 0.0075], std(this.gaib ? "#4a4a42" : "#17110b", 0.85), 12, 8);
      brow.castShadow = false;
      H.add(brow);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 10), skin);
    nose.scale.set(0.78, 0.95, 0.58);
    nose.position.set(0, -0.050, surfZ(0, -0.050) - 0.004);
    H.add(nose);
    const mouth = lock([
      [-0.028, -0.100, surfZ(-0.028, -0.100) + 0.001],
      [-0.009, -0.104, surfZ(-0.009, -0.104) + 0.002],
      [0.009, -0.104, surfZ(0.009, -0.104) + 0.002],
      [0.028, -0.100, surfZ(0.028, -0.100) + 0.001],
    ], [0.0032, 0.004, 0.004, 0.0032], std(this.gaib ? "#4c463e" : "#8a5a44", 0.8), 12, 8);
    mouth.castShadow = false;
    H.add(mouth);

    // ---- headgear / hair per variant (all MASS, never strands) --------
    if (variant === "ibu" || variant === "ibutua") {
      // KERUDUNG: a cloth hood over the crown + a shoulder drape —
      // the face window stays fully open.
      const kCol = variant === "ibu" ? "#e6dfcd" : "#7a5c3e";
      const ker = std(kCol, 0.95);
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.208, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.60), ker);
      hood.scale.set(1.0, 1.05, 0.97);
      hood.position.set(0, 0.016, -0.010);
      hood.rotation.x = -0.12;
      hood.castShadow = true;
      H.add(hood);
      for (const s of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.SphereGeometry(0.10, 18, 14), ker);
        side.scale.set(0.42, 1.05, 0.95);
        side.position.set(s * 0.183, -0.03, -0.018);
        side.castShadow = true;
        H.add(side);
      }
      const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.26, 0.22, 24, 1, true), ker);
      drape.position.set(0, -0.155, -0.01);
      drape.castShadow = true;
      H.add(drape);
    } else if (variant === "bapak") {
      // KOPIAH: a white prayer cap — a flat-topped cylinder + top disc
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.158, 0.105, 24, 1, true), std("#e8e2d2", 0.9));
      cap.position.set(0, 0.155, 0);
      cap.castShadow = true;
      H.add(cap);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.148, 0.014, 24), std("#e8e2d2", 0.9));
      top.position.set(0, 0.208, 0);
      H.add(top);
      // thin hair masses at the sides under the cap
      for (const s of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), std("#3a3630", 0.8));
        side.scale.set(0.40, 0.8, 0.9);
        side.position.set(s * 0.180, 0.03, -0.015);
        H.add(side);
      }
    } else if (variant === "perempuan") {
      // LONG HAIR = one great MASS: crown hood + two long falls at the
      // sides of the face reaching the chest + a back fall.
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.207, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.58), hair);
      hood.scale.set(1.0, 1.05, 0.97);
      hood.position.set(0, 0.018, -0.008);
      hood.rotation.x = -0.13;
      hood.castShadow = true;
      H.add(hood);
      for (const s of [-1, 1]) {
        const fall = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 14), hair);
        fall.scale.set(0.46, 1.9, 0.82);
        fall.position.set(s * 0.175, -0.16, 0.01);
        fall.castShadow = true;
        H.add(fall);
      }
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), hair);
      back.scale.set(1.02, 1.35, 0.55);
      back.position.set(0, -0.09, -0.125);
      back.castShadow = true;
      H.add(back);
    } else if (variant === "petugas") {
      // officer's peaked cap + short hair mass under it
      const capM = std("#2e4a68", 0.85);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.165, 0.085, 24), capM);
      crown.position.set(0, 0.148, 0);
      crown.castShadow = true;
      H.add(crown);
      const topD = new THREE.Mesh(new THREE.SphereGeometry(0.155, 20, 10), capM);
      topD.scale.set(1, 0.42, 1);
      topD.position.set(0, 0.188, 0);
      H.add(topD);
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.014, 0.085), std("#1d1d20", 0.6));
      brim.position.set(0, 0.112, 0.185);
      H.add(brim);
      for (const s of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), hair);
        side.scale.set(0.40, 0.75, 0.9);
        side.position.set(s * 0.182, 0.02, -0.015);
        H.add(side);
      }
    }
    this.torso.add(this.headG);

    // ================= arms =============================================
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.056, 0.044, cloth);
      arm.fore = seg(0.037, 0.027, cloth);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.036, 0.017, 0.05);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.030, 0.020, 0.026);
      curl.position.set(0, -0.006, 0.033);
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

  update(s: PenumpangState, t: number) {
    this.group.visible = true;
    const breath = this.gaib ? 0 : Math.sin(t * 1.6) * 0.004;
    let waistY = 0.94, lean = this.variant === "ibutua" ? 0.09 : 0.02;
    let headYaw = s.headYaw ?? 0, headPitch = s.headPitch ?? (this.gaib ? 0.08 : 0.03), headRoll = 0;
    let hL = new THREE.Vector3(-0.245, -0.40, 0.03);
    let hR = new THREE.Vector3(0.245, -0.40, 0.03);
    let legs: "stand" | "duduk" = "stand";

    switch (s.pose) {
      case "duduk": {
        legs = "duduk"; waistY = 0.565; lean = this.gaib ? 0.04 : 0.03;
        hL.set(-0.20, -0.42, 0.30); hR.set(0.21, -0.42, 0.30);
        break;
      }
      case "bisik": { // ibutua: leaning in, right hand up beside her mouth
        lean = 0.14; headYaw = s.headYaw ?? 0.3; headPitch = 0.10; headRoll = 0.08;
        hR.set(0.17, 0.28, 0.24); hL.set(-0.26, -0.36, 0.06);
        break;
      }
      case "sapa": { // petugas: right hand raised, palm out — "berhenti/ada apa?"
        hR.set(0.30, 0.22, 0.26); hL.set(-0.25, -0.38, 0.04);
        headPitch = 0.0;
        break;
      }
      case "tunjuk": { // petugas: right arm extended, pointing at the ticket
        hR.set(0.24, 0.02, 0.42); hL.set(-0.25, -0.38, 0.04);
        headPitch = 0.14; lean = 0.07;
        break;
      }
      default: { // stand
        if (!this.gaib && s.headYaw === undefined) headYaw = Math.sin(t * 0.35) * 0.10;
      }
    }

    this.group.position.set(s.x, s.y ?? 0, s.z);
    this.group.rotation.y = s.yaw;
    this.torso.position.y = waistY + breath;
    this.torso.rotation.x = lean;
    this.torso.rotation.z = 0;
    this.headG.rotation.y = headYaw;
    this.headG.rotation.x = headPitch;
    this.headG.rotation.z = headRoll;
    // lids use the shared CLOSURE convention (0 = open, 1 = shut):
    // the LIVING blink on the shared clock; the DEAD hold a fixed
    // heavy closure of 0.68, never cycling (canon: tak berkedip)
    const closure = this.gaib ? 0.68 : Math.max(0, Math.min(1, lidAt14(t, s.blink ?? 3)));
    const lidS = closure * closure * (3 - 2 * closure);
    const lidRot = lerp(-2.05, -0.12, lidS);
    this.lidL.rotation.x = lidRot;
    this.lidR.rotation.x = lidRot;

    const shL = new THREE.Vector3(-0.185, 0.40, 0.01);
    const shR = new THREE.Vector3(0.185, 0.40, 0.01);
    this.poseArm(this.armL, shL, hL);
    this.poseArm(this.armR, shR, hR);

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
    if (legs === "duduk") {
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.092, -0.105, ANK, 0.40, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.092, 0.105, ANK, 0.38, true);
    } else {
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.092, -0.099, ANK, 0.01, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.092, 0.099, ANK, -0.01, true);
    }
    this.group.updateMatrixWorld(true);
  }

  handWorld(out: THREE.Vector3) {
    return this.armR.hand.getWorldPosition(out);
  }
}
