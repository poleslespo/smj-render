// Kenek (kondektur) as REAL 3D geometry — built on the Ep.13 actor
// system (sculpted head, structured eyes, two-bone IK legs). The
// ghost bus's conductor: an era-1960s safari uniform in faded khaki
// (ONE lathe volume, chest pockets, cloth belt), a black PECI, a
// ticket roll and a fare pouch at his waist. Canon: he pulls fares
// WITHOUT EVER LOOKING AT A FACE — his head stays bowed, his lids
// heavy and fixed (no blink clock), his skin corpse-pale. His hand,
// when it takes your money, is cold.
// Poses: panggil (at the bus door, right arm beckoning passengers
// in — "Surabaya, Surabaya, naik, Dik."), tarik (right hand extended
// palm-up collecting the fare, head bowed), berdiri (standing in
// the aisle, one hand up holding the rail, head bowed).
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";

export type KenekPose = "panggil" | "tarik" | "berdiri";
export type KenekState = {
  x: number; z: number; y?: number; yaw: number; pose: KenekPose;
  headYaw?: number; headPitch?: number; blink?: number;
};

const SKIN = "#b3bab0";          // corpse pale (the crew is as dead as the passengers)
const HAIR = "#242019";
const UNIFORM = "#8a7f63";       // faded khaki safari
const UNIFORM_SH = "#6e6450";
const TROUSER = "#4c463c";
const PECI = "#1d1a16";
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
      v.x *= 1 - 0.16 * k;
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

export class KenekActor3D {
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
    const uniform = std(UNIFORM, 0.95), uniformSh = std(UNIFORM_SH, 0.95);
    const trouser = std(TROUSER, 0.95);

    // ================= legs ============================================
    this.thighL = seg(0.064, 0.05, trouser); this.thighR = seg(0.064, 0.05, trouser);
    this.shinL = seg(0.047, 0.036, trouser); this.shinR = seg(0.047, 0.036, trouser);
    const shoe = (g: THREE.Group) => {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.032, 0.24), std("#1f1a14", 0.8));
      sole.position.set(0, 0.016, 0.033); sole.castShadow = true;
      const upper = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), std("#2e2822", 0.85));
      upper.scale.set(0.95, 0.72, 1.45); upper.position.set(0, 0.045, 0.028);
      g.add(sole, upper);
    };
    shoe(this.shoeL); shoe(this.shoeR);
    this.group.add(this.thighL, this.thighR, this.shinL, this.shinR, this.shoeL, this.shoeR);

    // ================= torso: safari uniform, ONE lathe ================
    const prof: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.05), new THREE.Vector2(0.174, -0.05), new THREE.Vector2(0.184, 0.1),
      new THREE.Vector2(0.198, 0.24), new THREE.Vector2(0.202, 0.33), new THREE.Vector2(0.180, 0.43),
      new THREE.Vector2(0.142, 0.485), new THREE.Vector2(0.084, 0.5),
    ];
    const uniM = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), uniform);
    uniM.castShadow = true;
    this.torso.add(uniM);
    // cloth belt + fare pouch at his left waist + the ticket roll
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.180, 0.184, 0.055, 24), uniformSh);
    belt.position.set(0, -0.01, 0);
    belt.castShadow = true;
    this.torso.add(belt);
    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.05), std("#5c5142", 0.9));
    pouch.position.set(-0.155, -0.06, 0.10);
    pouch.rotation.y = 0.5;
    pouch.castShadow = true;
    this.torso.add(pouch);
    // chest pockets + buttons
    for (const s of [-1, 1]) {
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.082, 0.012), uniformSh);
      pocket.position.set(s * 0.102, 0.30, 0.182);
      this.torso.add(pocket);
    }
    for (let i = 0; i < 4; i++) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 8, 8), std("#3f382c", 0.6));
      btn.position.set(0, 0.05 + i * 0.115, 0.198 - Math.abs(i - 1.5) * 0.007);
      this.torso.add(btn);
    }
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.108, 0.06, 20, 1, true), uniformSh);
    collar.position.set(0, 0.482, 0.002);
    this.torso.add(collar);

    // ================= neck + head =====================================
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
    // hair masses at the sides under the peci (MASS rule) — flattened
    // against the head and tucked back, so in profile they read as hair,
    // not a black disc on the cheek (5 Des QC v1: L09a/L17a profile)
    for (const s of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), std(HAIR, 0.8));
      side.scale.set(0.30, 0.72, 0.55);
      side.position.set(s * 0.178, 0.02, -0.035);
      H.add(side);
    }
    // the PECI: a black flat-topped cap — cylinder wall + top disc
    {
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.150, 0.160, 0.115, 24, 1, true), std(PECI, 0.9));
      wall.position.set(0, 0.152, 0);
      wall.castShadow = true;
      H.add(wall);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.150, 0.150, 0.014, 24), std(PECI, 0.9));
      top.position.set(0, 0.212, 0);
      H.add(top);
    }
    this.torso.add(this.headG);

    // ================= arms: uniform sleeves =============================
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.057, 0.045, uniform);
      arm.fore = seg(0.038, 0.028, uniformSh);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.037, 0.018, 0.052);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.031, 0.021, 0.027);
      curl.position.set(0, -0.006, 0.034);
      arm.hand.add(palm, curl);
      this.torso.add(arm.up, arm.fore, arm.hand);
    }
    // the TICKET ROLL in his left hand: a small cylinder of tickets
    // with one ticket peeling up — the conductor read at a glance.
    {
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.045, 14), std("#e8dfc8", 0.85));
      roll.rotation.z = Math.PI / 2;
      roll.position.set(0, 0.01, 0.045);
      roll.castShadow = true;
      const peel = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.075, 0.003), std("#efe6cf", 0.85));
      peel.position.set(0.01, 0.055, 0.05);
      peel.rotation.x = -0.3;
      this.armL.hand.add(roll, peel);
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

  /** NO breath, NO sway, NO blink — the crew is dead too. His head
   *  stays BOWED in every pose (canon: he never looks at a face). */
  update(s: KenekState, t: number) {
    this.group.visible = true;
    let waistY = 0.94, lean = 0.06;
    let headYaw = s.headYaw ?? 0, headPitch = s.headPitch ?? 0.30; // bowed, always
    let hL = new THREE.Vector3(-0.245, -0.40, 0.03);
    let hR = new THREE.Vector3(0.245, -0.40, 0.03);
    void t;

    switch (s.pose) {
      case "panggil": { // at the door: right arm beckoning, in and in
        const wave = Math.sin(t * 2.4) * 0.05;
        hR.set(0.34, 0.10 + wave, 0.30);
        hL.set(-0.25, -0.38, 0.05);
        headPitch = s.headPitch ?? 0.22;
        break;
      }
      case "tarik": { // the fare: right hand extended palm-up, waiting
        hR.set(0.22, -0.05, 0.40);
        hL.set(-0.20, -0.30, 0.18);
        break;
      }
      case "berdiri": { // in the aisle: right hand up on the rail
        hR.set(0.26, 0.62, 0.10);
        hL.set(-0.25, -0.38, 0.04);
        break;
      }
    }

    this.group.position.set(s.x, s.y ?? 0, s.z);
    this.group.rotation.y = s.yaw;
    this.torso.position.y = waistY;
    this.torso.rotation.x = lean;
    this.headG.rotation.y = headYaw;
    this.headG.rotation.x = headPitch;
    // fixed heavy lids (closure 0.55) — he never blinks, never looks up
    const closure = 0.55;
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
    poseLegIK(this.thighL, this.shinL, this.shoeL, -0.092, -0.099, ANK, 0.01);
    poseLegIK(this.thighR, this.shinR, this.shoeR, 0.092, 0.099, ANK, -0.01);
    this.group.updateMatrixWorld(true);
  }

  handWorld(out: THREE.Vector3) {
    return this.armR.hand.getWorldPosition(out);
  }
}
