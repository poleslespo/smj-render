// Sopir as REAL 3D geometry — built on the Ep.13 actor system
// (sculpted head, structured eyes, two-bone IK legs). The ghost
// bus's driver: a faded off-white era shirt, dark trousers, a
// driver's peaked cap. He is built SEATED AT HIS WHEEL — the wheel
// and its column are part of the actor, so wherever he is staged
// the driving read is complete. Canon: he NEVER turns around; his
// back and his cap are what the cabin sees, and his eyes reach the
// passengers only through the mirror (a Fase-C staging beat). His
// skin is corpse-pale, his lids fixed and heavy, his hands locked
// at ten-and-two on the wheel, unmoving for hours.
// Pose: "drive" only (headYaw/headPitch from state for the rare
// three-quarter views; the head never turns past ±0.3).
// Local space: +Z = facing (the road), origin at the floor under
// the driver's seat.
import * as THREE from "three";

export type SopirPose = "drive";
export type SopirState = {
  x: number; z: number; y?: number; yaw: number; pose: SopirPose;
  headYaw?: number; headPitch?: number; blink?: number;
};

const SKIN = "#b3bab0";
const HAIR = "#242019";
const SHIRT = "#cfc9b8";          // faded off-white era shirt
const SHIRT_SH = "#b0a892";
const TROUSER = "#38342c";
const CAP = "#3a3f45";
const INK = "#241a12";
const IRIS = "#2c2e2c";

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

const R = 0.198;
const headGeo = () => {
  const g = new THREE.SphereGeometry(R, 48, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ny = v.y / R;
    v.y *= 1.05; v.z *= 0.95;
    if (ny < 0) {
      const k = Math.pow(-ny, 1.4);
      v.x *= 1 - 0.15 * k;
      v.z *= 1 - 0.05 * k;
    } else if (ny > 0.25 && v.z > 0) v.z *= 1 + 0.02 * (ny - 0.25);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};
const surfZ = (x: number, y: number) => {
  const a = R, b = R * 1.05, c = R * 0.95;
  const q = 1 - (x * x) / (a * a) - (y * y) / (b * b);
  return q > 0 ? c * Math.sqrt(q) : 0;
};

type Arm = { up: THREE.Mesh | null; fore: THREE.Mesh | null; hand: THREE.Group };

export class SopirActor3D {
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

  constructor() {
    const skin = std(SKIN, 0.85);
    const shirt = std(SHIRT, 0.95), shirtSh = std(SHIRT_SH, 0.95);
    const trouser = std(TROUSER, 0.95);

    // ================= legs (seated, feet at the pedals) ===============
    this.thighL = seg(0.065, 0.051, trouser); this.thighR = seg(0.065, 0.051, trouser);
    this.shinL = seg(0.048, 0.037, trouser); this.shinR = seg(0.048, 0.037, trouser);
    const shoe = (g: THREE.Group) => {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.032, 0.24), std("#1f1a14", 0.8));
      sole.position.set(0, 0.016, 0.033); sole.castShadow = true;
      const upper = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), std("#2e2822", 0.85));
      upper.scale.set(0.95, 0.72, 1.45); upper.position.set(0, 0.045, 0.028);
      g.add(sole, upper);
    };
    shoe(this.shoeL); shoe(this.shoeR);
    this.group.add(this.thighL, this.thighR, this.shinL, this.shinR, this.shoeL, this.shoeR);

    // ================= torso: era shirt, ONE lathe ======================
    const prof: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.05), new THREE.Vector2(0.176, -0.05), new THREE.Vector2(0.186, 0.1),
      new THREE.Vector2(0.200, 0.24), new THREE.Vector2(0.204, 0.33), new THREE.Vector2(0.182, 0.43),
      new THREE.Vector2(0.144, 0.485), new THREE.Vector2(0.084, 0.5),
    ];
    const shirtM = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), shirt);
    shirtM.castShadow = true;
    this.torso.add(shirtM);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.110, 0.06, 20, 1, true), shirtSh);
    collar.position.set(0, 0.482, 0.002);
    this.torso.add(collar);
    for (let i = 0; i < 4; i++) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 8, 8), std("#8a8074", 0.6));
      btn.position.set(0, 0.05 + i * 0.115, 0.200 - Math.abs(i - 1.5) * 0.007);
      this.torso.add(btn);
    }

    // ================= neck + head ======================================
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.058, 0.1, 12), skin);
    neck.position.set(0, 0.47, 0);
    this.torso.add(neck);
    this.headG.position.set(0, 0.5, 0);
    const head = new THREE.Mesh(headGeo(), skin);
    head.position.set(0, 0.128, 0);
    head.castShadow = true;
    this.headG.add(head);
    const H = new THREE.Group();
    H.position.set(0, 0.128, 0);
    this.headG.add(H);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.043, 14, 10), skin);
      ear.scale.set(0.42, 0.72, 0.56);
      ear.position.set(s * 0.188, -0.01, 0.002);
      H.add(ear);
    }
    for (const [lidG, s] of [[this.lidL, -1], [this.lidR, 1]] as const) {
      const ex = s * 0.069, ey = 0.0;
      const ez = surfZ(ex, ey);
      const white = new THREE.Mesh(new THREE.SphereGeometry(0.032, 24, 18),
        new THREE.MeshStandardMaterial({ color: "#c9cbc2", roughness: 0.45 }));
      white.scale.set(0.95, 1.0, 0.55);
      white.position.set(ex, ey, ez - 0.005);
      H.add(white);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.023, 20, 14), std(IRIS, 0.45));
      iris.scale.set(1, 1.06, 0.38);
      iris.position.set(ex, ey + 0.001, ez + 0.011);
      H.add(iris);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.011, 14, 10),
        new THREE.MeshStandardMaterial({ color: "#0c0a08", roughness: 0.35 }));
      pupil.scale.set(1, 1.06, 0.35);
      pupil.position.set(ex, ey + 0.001, ez + 0.0175);
      H.add(pupil);
      const shellGeo = new THREE.SphereGeometry(0.0385, 24, 14, 0, Math.PI * 0.62);
      shellGeo.rotateX(Math.PI / 2);
      const shell = new THREE.Mesh(shellGeo, skin);
      shell.scale.set(0.99, 1.05, 0.68);
      lidG.add(shell);
      lidG.position.set(ex, ey, ez - 0.004);
      H.add(lidG);
      const browPts: [number, number, number][] = [
        [s * 0.105, 0.064, surfZ(s * 0.105, 0.064) + 0.004],
        [s * 0.069, 0.071, surfZ(s * 0.069, 0.071) + 0.006],
        [s * 0.035, 0.069, surfZ(s * 0.035, 0.069) + 0.006],
        [s * 0.011, 0.063, surfZ(s * 0.011, 0.063) + 0.004],
      ];
      const brow = lock(browPts, [0.0085, 0.01, 0.01, 0.0075], std("#33302a", 0.85), 12, 8);
      brow.castShadow = false;
      H.add(brow);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.0165, 14, 10), skin);
    nose.scale.set(0.78, 0.95, 0.58);
    nose.position.set(0, -0.051, surfZ(0, -0.051) - 0.004);
    H.add(nose);
    const mouth = lock([
      [-0.029, -0.102, surfZ(-0.029, -0.102) + 0.001],
      [-0.010, -0.106, surfZ(-0.010, -0.106) + 0.002],
      [0.010, -0.106, surfZ(0.010, -0.106) + 0.002],
      [0.029, -0.102, surfZ(0.029, -0.102) + 0.001],
    ], [0.0033, 0.0041, 0.0041, 0.0033], std("#4c463e", 0.8), 12, 8);
    mouth.castShadow = false;
    H.add(mouth);
    for (const s of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), std(HAIR, 0.8));
      side.scale.set(0.40, 0.78, 0.9);
      side.position.set(s * 0.182, 0.025, -0.015);
      H.add(side);
    }
    // the driver's CAP: crown + flat top + a stiff front brim
    {
      const capM = std(CAP, 0.85);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.162, 0.085, 24), capM);
      crown.position.set(0, 0.148, 0);
      crown.castShadow = true;
      H.add(crown);
      const topD = new THREE.Mesh(new THREE.SphereGeometry(0.152, 20, 10), capM);
      topD.scale.set(1, 0.42, 1);
      topD.position.set(0, 0.188, 0);
      H.add(topD);
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.148, 0.013, 0.082), std("#22252a", 0.6));
      brim.position.set(0, 0.112, 0.182);
      H.add(brim);
    }
    this.torso.add(this.headG);

    // ================= arms: shirt sleeves ================================
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.058, 0.046, shirt);
      arm.fore = seg(0.039, 0.029, shirtSh);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.037, 0.018, 0.052);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.031, 0.021, 0.027);
      curl.position.set(0, -0.006, 0.034);
      arm.hand.add(palm, curl);
      this.torso.add(arm.up, arm.fore, arm.hand);
    }

    // ================= the WHEEL (part of the actor) ======================
    // a big thin-rimmed era wheel on a tilted column, centred at
    // torso-space (0, 0.02, 0.46) — his hands land on it at 10-and-2.
    {
      const wheel = new THREE.Group();
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.016, 10, 32), std("#26221c", 0.55));
      rim.castShadow = true;
      wheel.add(rim);
      for (let i = 0; i < 3; i++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.20, 0.012), std("#3a352c", 0.6));
        const a = (i / 3) * Math.PI * 2 + 0.5;
        spoke.position.set(Math.sin(a) * 0.10, Math.cos(a) * 0.10, 0);
        spoke.rotation.z = -a;
        wheel.add(spoke);
      }
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.035, 14), std("#3a352c", 0.55));
      hub.rotation.x = Math.PI / 2;
      wheel.add(hub);
      wheel.position.set(0, 0.06, 0.47);
      wheel.rotation.x = -0.42; // tilted toward the driver
      this.torso.add(wheel);
      const column = seg(0.026, 0.030, std("#2c2822", 0.6));
      aim(column, new THREE.Vector3(0, -0.28, 0.30), new THREE.Vector3(0, 0.03, 0.455));
      this.torso.add(column);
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

  /** seated at the wheel, forever. No breath, no blink. */
  update(s: SopirState, _t: number) {
    this.group.visible = true;
    const waistY = 0.565, lean = 0.05;
    const headYaw = s.headYaw ?? 0, headPitch = s.headPitch ?? 0.06;
    // hands locked on the wheel at ten-and-two (torso space)
    const hL = new THREE.Vector3(-0.155, 0.20, 0.44);
    const hR = new THREE.Vector3(0.155, 0.20, 0.44);

    this.group.position.set(s.x, s.y ?? 0, s.z);
    this.group.rotation.y = s.yaw;
    this.torso.position.y = waistY;
    this.torso.rotation.x = lean;
    this.headG.rotation.y = headYaw;
    this.headG.rotation.x = headPitch;
    const closure = 0.5;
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
      hx: number, fx: number, fy: number, fz: number) => {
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
      shoeG.position.set(ankle.x, Math.max(0.005, ankle.y - 0.055), ankle.z - 0.02);
      shoeG.rotation.x = 0;
    };
    // feet forward to the pedals, a touch wider than the passengers'
    poseLegIK(this.thighL, this.shinL, this.shoeL, -0.095, -0.11, ANK, 0.46);
    poseLegIK(this.thighR, this.shinR, this.shoeR, 0.095, 0.13, ANK, 0.42);
    this.group.updateMatrixWorld(true);
  }

  handWorld(out: THREE.Vector3) {
    return this.armR.hand.getWorldPosition(out);
  }
}
