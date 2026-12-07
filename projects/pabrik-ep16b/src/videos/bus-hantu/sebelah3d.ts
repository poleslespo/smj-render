// Penumpang Sebelah as REAL 3D geometry — built on the Ep.13 actor
// system (sculpted head + structured eyes + two-bone IK legs). He is
// the episode's JUMPSCARE payload: the silent neighbour in the window
// seat, wrapped HEAD TO FOOT IN A KAIN KAFAN — an off-white shroud
// (ONE lathe volume, subtle woven texture, cloth tie bands at the
// neck and waist, the knotted cloth ball on top of the head) with an
// open face window. Inside the window: a CORPSE face — pale
// blue-grey skin, sunken shadowed eyes that DO NOT BLINK (canon:
// "tak satu pun berkedip"), a dark slack mouth. No gore: the cloth
// is clean, the horror is the stillness and the stare.
// Read at a glance = "orang berbalut kain kafan": white shroud +
// top knot + tie bands carry the kafan read; the dead face carries
// the scare.
// Poses: duduk (seated stiff, head bowed a little, lids heavy —
// the neighbour as Bagas finds him), menatap (L24 JUMPSCARE — head
// turned to Bagas, eyes OPEN and locked on him, mouth slack).
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";
import { ctex } from "../layang/paint";

export type SebelahPose = "duduk" | "menatap";
export type SebelahState = {
  x: number; z: number; y?: number; yaw: number; pose: SebelahPose;
  tremble?: number; headYaw?: number; headPitch?: number; blink?: number;
};

const SKIN = "#aeb6ab";          // corpse pale — blue-grey, far paler than the living cast
const SKIN_SH = "#8b9484";
const EYE_SHADOW = "#565e54";    // the sunken-eye shadow wash
const KAFAN = "#e3dac4";         // off-white shroud cloth
const KAFAN_SH = "#c9bda0";      // shroud shading / tie bands
const INK = "#2a2620";
const IRIS = "#262826";          // dull dead iris

/** shroud weave: off-white cloth with a faint woven grain and very
 *  soft age blotches — clean, never dirty-gore. */
const kafanTex = () => ctex("bhKafan", 256, 256, (g, r) => {
  g.fillStyle = KAFAN; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(120,105,75,0.05)" : "rgba(255,255,250,0.06)";
    g.fillRect(r() * 256, r() * 256, 3, 1.4);
  }
  for (let i = 0; i < 10; i++) {
    g.fillStyle = `rgba(150,135,100,${0.04 + r() * 0.05})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 20 + r() * 40, 14 + r() * 26, r() * 3, 0, Math.PI * 2); g.fill();
  }
});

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

/** corpse head: longer, narrower, cheeks sunken (a deeper taper and
 *  an inward pinch at cheek height than any living cast member). */
const R = 0.195;
const headGeo = () => {
  const g = new THREE.SphereGeometry(R, 48, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ny = v.y / R;
    v.y *= 1.10; v.z *= 0.94; v.x *= 0.94;
    if (ny < 0) {
      const k = Math.pow(-ny, 1.4);
      v.x *= 1 - 0.20 * k;                    // a gaunt jaw
      v.z *= 1 - 0.05 * k;
    }
    if (ny > -0.35 && ny < 0.05) v.x *= 0.93; // sunken cheeks
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};
const surfZ = (x: number, y: number) => {
  const a = R * 0.94, b = R * 1.10, c = R * 0.94;
  const q = 1 - (x * x) / (a * a) - (y * y) / (b * b);
  return q > 0 ? c * Math.sqrt(q) : 0;
};

type Arm = { up: THREE.Mesh | null; fore: THREE.Mesh | null; hand: THREE.Group };

export class SebelahActor3D {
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
    const kafan = new THREE.MeshStandardMaterial({ map: kafanTex(), roughness: 0.98 });
    const kafanSh = std(KAFAN_SH, 0.98);

    // ================= legs: shroud-wrapped (posed by IK) ============
    this.thighL = seg(0.068, 0.054, kafan); this.thighR = seg(0.068, 0.054, kafan);
    this.shinL = seg(0.050, 0.038, kafan); this.shinR = seg(0.050, 0.038, kafan);
    // feet: pale bare feet under the shroud hem (simple, clean)
    const foot = (g: THREE.Group) => {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), skin);
      f.scale.set(0.9, 0.55, 1.6); f.position.set(0, 0.028, 0.045);
      f.castShadow = true;
      g.add(f);
    };
    foot(this.shoeL); foot(this.shoeR);
    this.group.add(this.thighL, this.thighR, this.shinL, this.shinR, this.shoeL, this.shoeR);

    // ================= torso: the SHROUD, ONE lathe volume ============
    // a wrapped column of cloth — slightly stooped profile, cloth tie
    // bands at the chest and waist (the tali of the kafan), a soft
    // hem ring at the bottom. Nothing about it is clothing-shaped.
    const prof: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.06), new THREE.Vector2(0.178, -0.06), new THREE.Vector2(0.186, 0.10),
      new THREE.Vector2(0.198, 0.24), new THREE.Vector2(0.196, 0.33), new THREE.Vector2(0.172, 0.43),
      new THREE.Vector2(0.130, 0.485), new THREE.Vector2(0.078, 0.5),
    ];
    const shroud = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), kafan);
    shroud.castShadow = true;
    this.torso.add(shroud);
    for (const by of [0.06, 0.30]) { // cloth tie bands
      const band = new THREE.Mesh(new THREE.TorusGeometry(by === 0.06 ? 0.184 : 0.199, 0.011, 8, 28), kafanSh);
      band.rotation.x = Math.PI / 2;
      band.position.set(0, by, 0);
      band.castShadow = true;
      this.torso.add(band);
    }

    // ================= neck + head =====================================
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.1, 12), skin);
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
    // sunken-eye shadow washes (behind the eyes, on the face)
    for (const s of [-1, 1]) {
      const wash = new THREE.Mesh(new THREE.CircleGeometry(0.046, 18), std(EYE_SHADOW, 0.9));
      wash.position.set(s * 0.066, 0.005, surfZ(s * 0.066, 0.005) + 0.0015);
      H.add(wash);
    }
    // eyes: dull sclera + dark iris, NO highlight (dead eyes), blink
    // shells in corpse skin — driven near-still in update() (canon:
    // he does not blink; the shells sit heavy, half-lowered).
    for (const [lidG, s] of [[this.lidL, -1], [this.lidR, 1]] as const) {
      const ex = s * 0.066, ey = 0.0;
      const ez = surfZ(ex, ey);
      const white = new THREE.Mesh(new THREE.SphereGeometry(0.031, 24, 18),
        new THREE.MeshStandardMaterial({ color: "#c9cbc2", roughness: 0.5 }));
      white.scale.set(0.95, 1.0, 0.55);
      white.position.set(ex, ey, ez - 0.004);
      H.add(white);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.023, 20, 14), std(IRIS, 0.5));
      iris.scale.set(1, 1.06, 0.38);
      iris.position.set(ex, ey, ez + 0.011);
      H.add(iris);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.011, 14, 10),
        new THREE.MeshStandardMaterial({ color: "#0c0d0c", roughness: 0.4 }));
      pupil.scale.set(1, 1.06, 0.35);
      pupil.position.set(ex, ey, ez + 0.017);
      H.add(pupil);
      const shellGeo = new THREE.SphereGeometry(0.0375, 24, 14, 0, Math.PI * 0.62);
      shellGeo.rotateX(Math.PI / 2);
      const shell = new THREE.Mesh(shellGeo, skin);
      shell.scale.set(0.99, 1.05, 0.68);
      lidG.add(shell);
      lidG.position.set(ex, ey, ez - 0.003);
      H.add(lidG);
      const browPts: [number, number, number][] = [
        [s * 0.10, 0.062, surfZ(s * 0.10, 0.062) + 0.003],
        [s * 0.066, 0.068, surfZ(s * 0.066, 0.068) + 0.005],
        [s * 0.034, 0.066, surfZ(s * 0.034, 0.066) + 0.005],
        [s * 0.011, 0.060, surfZ(s * 0.011, 0.060) + 0.003],
      ];
      const brow = lock(browPts, [0.008, 0.009, 0.009, 0.007], std("#4a4a42", 0.9), 12, 8);
      brow.castShadow = false;
      H.add(brow);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 10), skin);
    nose.scale.set(0.74, 0.95, 0.55);
    nose.position.set(0, -0.052, surfZ(0, -0.052) - 0.003);
    H.add(nose);
    // the slack mouth: a dark thin line + a small open oval below it
    const mouth = lock([
      [-0.028, -0.102, surfZ(-0.028, -0.102) + 0.001],
      [-0.009, -0.106, surfZ(-0.009, -0.106) + 0.002],
      [0.009, -0.106, surfZ(0.009, -0.106) + 0.002],
      [0.028, -0.102, surfZ(0.028, -0.102) + 0.001],
    ], [0.0032, 0.004, 0.004, 0.0032], std("#4c463e", 0.85), 12, 8);
    mouth.castShadow = false;
    H.add(mouth);
    const open = new THREE.Mesh(new THREE.CircleGeometry(0.011, 12),
      new THREE.MeshStandardMaterial({ color: "#241f1a", roughness: 0.9 }));
    open.scale.set(1.25, 0.8, 1);
    open.position.set(0, -0.122, surfZ(0, -0.122) + 0.001);
    open.name = "mouthOpen";
    H.add(open);
    // the KAFAN HOOD: cloth sphere-segment wrapping top/back/sides of
    // the head with the face window open at the front, a chin cloth
    // under the jaw, and the KNOT on top — a cloth ball with two
    // short stiff tails (the ikatan of the shroud, read at a glance).
    {
      const hood = new THREE.Mesh(
        new THREE.SphereGeometry(0.212, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.62), kafan);
      hood.scale.set(1.0, 1.06, 0.98);
      hood.position.set(0, 0.012, -0.014);
      hood.rotation.x = -0.10;
      hood.castShadow = true;
      H.add(hood);
      for (const s of [-1, 1]) { // cloth masses at the sides of the face
        const side = new THREE.Mesh(new THREE.SphereGeometry(0.10, 18, 14), kafan);
        side.scale.set(0.40, 1.0, 0.95);
        side.position.set(s * 0.180, -0.01, -0.02);
        side.castShadow = true;
        H.add(side);
      }
      const chin = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.026, 10, 24, Math.PI * 0.9), kafan);
      chin.rotation.set(0.5, 0, Math.PI * 1.05);
      chin.position.set(0, -0.115, 0.045);
      chin.castShadow = true;
      H.add(chin);
      // the top knot: ball + two stiff cloth tails
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), kafanSh);
      knot.scale.set(1, 0.82, 1);
      knot.position.set(0, 0.235, -0.01);
      knot.castShadow = true;
      H.add(knot);
      for (const s of [-1, 1]) {
        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.11, 0.012), kafan);
        tail.position.set(s * 0.035, 0.20, -0.055);
        tail.rotation.set(0.5, 0, s * 0.5);
        tail.castShadow = true;
        H.add(tail);
      }
    }
    this.torso.add(this.headG);

    // ================= arms: shroud sleeves, hands pale on the lap ====
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.058, 0.046, kafan);
      arm.fore = seg(0.040, 0.030, kafan);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.036, 0.016, 0.052);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.030, 0.019, 0.026);
      curl.position.set(0, -0.005, 0.033);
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

  /** place + pose for this frame. NO breath, NO idle sway — the
   *  stillness IS the character (canon: he does not breathe). */
  update(s: SebelahState, _t: number) {
    this.group.visible = true;
    let waistY = 0.565, lean = 0.05, headYaw = s.headYaw ?? 0, headPitch = s.headPitch ?? 0.10;
    let lidOpen = 0.30; // heavy lids, near-closed — but never a blink cycle
    const hL = new THREE.Vector3(-0.20, -0.42, 0.30);
    const hR = new THREE.Vector3(0.21, -0.42, 0.30);

    if (s.pose === "menatap") {
      // the jumpscare: head LEVEL and turned to Bagas, eyes OPEN —
      // the shells rotate fully up and stay there, locked.
      lean = 0.02; headPitch = s.headPitch ?? -0.02;
      lidOpen = 1.0;
    }

    this.group.position.set(s.x, s.y ?? 0, s.z);
    this.group.rotation.y = s.yaw;
    if (s.tremble) { // a corpse does not tremble; tremble is ignored by design
      this.group.position.x += 0;
    }
    this.torso.position.y = waistY;
    this.torso.rotation.x = lean;
    this.headG.rotation.y = headYaw;
    this.headG.rotation.x = headPitch;
    // lid shells: the shared convention is a CLOSURE amount (0 = wide
    // open at rot -2.05, 1 = shut at -0.12) — convert lidOpen to it.
    // No clock: the value is fixed per pose (he never blinks).
    const closure = 1 - lidOpen;
    const lidS = closure * closure * (3 - 2 * closure);
    const lidRot = lerp(-2.05, -0.12, lidS);
    this.lidL.rotation.x = lidRot;
    this.lidR.rotation.x = lidRot;

    const shL = new THREE.Vector3(-0.185, 0.40, 0.01);
    const shR = new THREE.Vector3(0.185, 0.40, 0.01);
    this.poseArm(this.armL, shL, hL);
    this.poseArm(this.armR, shR, hR);

    // legs: seated, feet flat and still on the cabin floor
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
      shoeG.position.set(ankle.x, Math.max(0.005, ankle.y - 0.03), ankle.z - 0.01);
      shoeG.rotation.x = 0;
    };
    poseLegIK(this.thighL, this.shinL, this.shoeL, -0.092, -0.105, ANK, 0.40);
    poseLegIK(this.thighR, this.shinR, this.shoeR, 0.092, 0.105, ANK, 0.38);
    this.group.updateMatrixWorld(true);
  }

  handWorld(out: THREE.Vector3) {
    return this.armR.hand.getWorldPosition(out);
  }
}
