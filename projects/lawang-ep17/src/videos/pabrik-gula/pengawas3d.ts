// The PENGAWAS — the Dutch-colonial overseer — as REAL 3D
// geometry, on the same in-scene actor system as the living cast
// (modelled volume, structured eyes, aimed arms, IK legs) but set
// apart by design: he is TALLER (the eworld scales his group
// 1.08), his skin is a bloodless pale, his eyes NEVER blink
// (canon — a fixed lid), and he wears the period uniform whole:
// a khaki colonial TUNIC (ONE lathe volume, high standing collar,
// brass buttons, shoulder boards, a Sam Browne belt with its
// diagonal strap), khaki TROUSERS, black boots, and the PITH
// HELMET whose wide brim gives him a silhouette no living
// character shares. His hair — a blond-brown MASS — shows only at
// the sides under the helmet. His moustache is thin; his brows sit
// low and angled: a stern, watching face. Clean, no gore: the
// horror is that he is simply THERE, on the supervisor platform,
// already looking down, doing the job he died doing.
// Poses: stand (arms straight at his sides, chin down — the
// default haunt), rail (right hand forward-down on the platform
// railing, the L25 jumpscare pose), watch (both hands clasped
// behind his back, the morning-after absence is never shown — he
// is never staged outside L25–L27 beats).
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";

export type PengawasPose = "stand" | "rail" | "watch";
export type PengawasState = {
  x: number; z: number; y?: number; yaw: number; pose: PengawasPose;
  headYaw?: number; headPitch?: number;
  handR?: [number, number, number];
  handL?: [number, number, number];
};

const SKIN = "#d9b48f";         // bloodless pale
const HAIR = "#7a5c33";         // blond-brown
const TUNIC = "#c9b183";        // colonial khaki
const TUNIC_D = "#b39a68";
const TROUSER = "#a68d5e";
const BELT = "#5a4030";         // Sam Browne leather
const BOOT = "#1c1a17";
const BRASS = "#c9a83c";
const IRIS = "#4a3a26";

const std = (color: string, rough = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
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

/** a longer, narrower head than any living character's: high
 *  forehead, a straight nose line, a firm narrow jaw. */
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
      v.x *= 1 - 0.10 * k;
      v.z *= 1 - 0.03 * k;
    }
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

export class PengawasActor3D {
  group = new THREE.Group();
  private torso = new THREE.Group();
  private headG = new THREE.Group();
  private armL: Arm = { up: null, fore: null, hand: new THREE.Group() };
  private armR: Arm = { up: null, fore: null, hand: new THREE.Group() };
  private thighL: THREE.Mesh; private thighR: THREE.Mesh;
  private shinL: THREE.Mesh; private shinR: THREE.Mesh;
  private shoeL = new THREE.Group(); private shoeR = new THREE.Group();
  private beltM: THREE.Mesh;

  constructor() {
    const skin = std(SKIN, 0.75);
    const tunic = std(TUNIC, 0.95);
    const tunicD = std(TUNIC_D, 0.95);
    const trouser = std(TROUSER, 0.95);
    const hair = std(HAIR, 0.7);

    // ================= legs: khaki trousers + boots ===================
    this.thighL = seg(0.068, 0.054, trouser); this.thighR = seg(0.068, 0.054, trouser);
    this.shinL = seg(0.049, 0.036, trouser); this.shinR = seg(0.049, 0.036, trouser);
    const boot = (g: THREE.Group) => {
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.15, 0.102), std(BOOT, 0.55));
      shaft.position.set(0, 0.075, 0.0); shaft.castShadow = true;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.055, 0.27), std(BOOT, 0.55));
      foot.position.set(0, 0.028, 0.045); foot.castShadow = true;
      g.add(shaft, foot);
    };
    boot(this.shoeL); boot(this.shoeR);
    this.group.add(this.thighL, this.thighR, this.shinL, this.shinR, this.shoeL, this.shoeR);

    // Sam Browne belt (waist band; the diagonal strap is on the torso)
    this.beltM = new THREE.Mesh(new THREE.CylinderGeometry(0.180, 0.184, 0.055, 24), std(BELT, 0.6));
    this.group.add(this.beltM);

    // ================= torso: ONE lathe tunic volume ==================
    const prof: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.05), new THREE.Vector2(0.174, -0.05), new THREE.Vector2(0.184, 0.1),
      new THREE.Vector2(0.192, 0.24), new THREE.Vector2(0.194, 0.33), new THREE.Vector2(0.176, 0.43),
      new THREE.Vector2(0.142, 0.485), new THREE.Vector2(0.082, 0.5),
    ];
    const tunicM = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), tunic);
    tunicM.castShadow = true;
    this.torso.add(tunicM);
    // the high standing collar
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.098, 0.075, 20, 1, true), tunicD);
    collar.position.set(0, 0.50, 0);
    this.torso.add(collar);
    // brass buttons down the front
    for (let i = 0; i < 5; i++) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), std(BRASS, 0.35));
      const y = 0.40 - i * 0.085;
      btn.position.set(0, y, 0.180 - Math.abs(y - 0.2) * 0.06);
      btn.scale.set(1, 1, 0.5);
      this.torso.add(btn);
    }
    // shoulder boards with a brass pip
    for (const s of [-1, 1]) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.014, 0.052), tunicD);
      board.position.set(s * 0.152, 0.472, 0.005);
      board.rotation.z = -s * 0.18;
      this.torso.add(board);
      const pip = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), std(BRASS, 0.35));
      pip.position.set(s * 0.185, 0.478, 0.005);
      this.torso.add(pip);
    }
    // the Sam Browne diagonal strap
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.52, 0.012), std(BELT, 0.6));
    strap.position.set(0.01, 0.22, 0.178);
    strap.rotation.z = 0.62; strap.rotation.x = 0.10;
    this.torso.add(strap);

    // ================= neck + head ====================================
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.11, 12), skin);
    neck.position.set(0, 0.48, 0);
    this.torso.add(neck);
    this.headG.position.set(0, 0.51, 0);
    const head = new THREE.Mesh(headGeo(), skin);
    head.position.set(0, 0.135, 0);
    head.castShadow = true;
    this.headG.add(head);
    const H = new THREE.Group();
    H.position.set(0, 0.135, 0);
    this.headG.add(H);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 10), skin);
      ear.scale.set(0.42, 0.72, 0.56);
      ear.position.set(s * 0.180, -0.01, 0.002);
      H.add(ear);
    }
    // eyes: structured like the living cast's — but the lids are
    // FIXED OPEN (no blink shells at all: canon, he does not blink).
    // Slightly deep-set: the iris sits a shade further back, the
    // brow ridge heavier.
    for (const s of [-1, 1]) {
      const ex = s * 0.066, ey = 0.005;
      const ez = surfZ(ex, ey);
      const white = new THREE.Mesh(new THREE.SphereGeometry(0.031, 24, 18),
        new THREE.MeshStandardMaterial({ color: "#efe9dc", roughness: 0.4 }));
      white.scale.set(0.95, 0.96, 0.55);
      white.position.set(ex, ey, ez - 0.007);
      H.add(white);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.022, 20, 14), std(IRIS, 0.4));
      iris.scale.set(1, 1.06, 0.38);
      iris.position.set(ex, ey + 0.001, ez + 0.008);
      H.add(iris);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 14, 10),
        new THREE.MeshStandardMaterial({ color: "#0e0803", roughness: 0.3 }));
      pupil.scale.set(1, 1.06, 0.35);
      pupil.position.set(ex, ey + 0.001, ez + 0.0145);
      H.add(pupil);
      const hl = new THREE.Mesh(new THREE.CircleGeometry(0.0032, 10),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.9, 0.9), fog: false }));
      hl.position.set(ex - s * 0.006, ey + 0.009, ez + 0.019);
      H.add(hl);
      // STERN brows: angled down toward the nose (rotation.z ∓)
      const browPts: [number, number, number][] = [
        [s * 0.102, 0.070, surfZ(s * 0.102, 0.070) + 0.005],
        [s * 0.068, 0.070, surfZ(s * 0.068, 0.070) + 0.007],
        [s * 0.034, 0.064, surfZ(s * 0.034, 0.064) + 0.007],
        [s * 0.010, 0.058, surfZ(s * 0.010, 0.058) + 0.005],
      ];
      const brow = lock(browPts, [0.010, 0.012, 0.012, 0.009], std(HAIR, 0.85), 12, 8);
      brow.castShadow = false;
      H.add(brow);
    }
    // a long straight nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.017, 14, 10), skin);
    nose.scale.set(0.72, 1.1, 0.62);
    nose.position.set(0, -0.055, surfZ(0, -0.055) - 0.002);
    H.add(nose);
    // a thin, flat mouth
    const mouth = lock([
      [-0.028, -0.112, surfZ(-0.028, -0.112) + 0.001],
      [-0.009, -0.114, surfZ(-0.009, -0.114) + 0.002],
      [0.009, -0.114, surfZ(0.009, -0.114) + 0.002],
      [0.028, -0.112, surfZ(0.028, -0.112) + 0.001],
    ], [0.003, 0.0036, 0.0036, 0.003], std("#7a5240", 0.8), 12, 8);
    mouth.castShadow = false;
    H.add(mouth);
    // the thin moustache — one solid lock
    {
      const mw = 0.040;
      const mo = lock([
        [-mw, -0.088, surfZ(-mw, -0.088) + 0.002],
        [-mw * 0.4, -0.093, surfZ(-mw * 0.4, -0.093) + 0.004],
        [0, -0.094, surfZ(0, -0.094) + 0.004],
        [mw * 0.4, -0.093, surfZ(mw * 0.4, -0.093) + 0.004],
        [mw, -0.088, surfZ(mw, -0.088) + 0.002],
      ], [0.005, 0.0075, 0.0075, 0.0075, 0.005], std(HAIR, 0.85), 14, 8);
      mo.castShadow = false;
      H.add(mo);
    }
    // HAIR MASS at the sides only (the helmet covers the crown) +
    // THE PITH HELMET: flattened dome + wide brim — the silhouette.
    {
      for (const s of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.SphereGeometry(0.092, 18, 14), hair);
        side.scale.set(0.42, 0.72, 0.92);
        side.position.set(s * 0.178, 0.01, -0.014);
        side.castShadow = true;
        H.add(side);
      }
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.205, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), std(TUNIC, 0.85));
      dome.scale.set(1.0, 0.82, 1.0);
      dome.position.set(0, 0.055, -0.002);
      dome.castShadow = true;
      H.add(dome);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.315, 0.018, 28), std(TUNIC_D, 0.85));
      brim.position.set(0, 0.062, 0);
      brim.rotation.x = 0.03;
      brim.castShadow = true;
      H.add(brim);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.207, 0.212, 0.035, 24, 1, true), std(BELT, 0.7));
      band.position.set(0, 0.085, -0.002);
      H.add(band);
    }
    this.torso.add(this.headG);

    // ================= arms: long tunic sleeves =======================
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.057, 0.045, tunic);
      arm.fore = seg(0.039, 0.030, tunic);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.036, 0.018, 0.052);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.030, 0.021, 0.027);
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

  update(s: PengawasState) {
    this.group.visible = true;
    // NO breath, NO sway: the stillness is the point. Only the head
    // pitch (down at his shift) is set by the staging.
    const waistY = 0.96;
    let headYaw = s.headYaw ?? 0, headPitch = s.headPitch ?? 0.16;
    let hL = new THREE.Vector3(-0.235, -0.44, 0.01);
    let hR = new THREE.Vector3(0.235, -0.44, 0.01);
    switch (s.pose) {
      case "rail": { // right hand forward-down ON the platform rail
        hR.set(0.22, -0.18, 0.42);
        hL.set(-0.235, -0.44, 0.01);
        break;
      }
      case "watch": { // hands clasped behind his back
        hL.set(-0.10, -0.30, -0.20); hR.set(0.10, -0.30, -0.20);
        headPitch = s.headPitch ?? 0.20;
        break;
      }
      default: break; // stand: arms straight at his sides
    }
    this.group.position.set(s.x, s.y ?? 0, s.z);
    this.group.rotation.y = s.yaw;
    this.torso.position.y = waistY;
    this.torso.rotation.x = 0.02;
    this.beltM.position.y = waistY - 0.03;
    this.headG.rotation.y = headYaw;
    this.headG.rotation.x = headPitch;
    if (s.handR) hR.set(...s.handR);
    if (s.handL) hL.set(...s.handL);
    const shL = new THREE.Vector3(-0.182, 0.40, 0.01);
    const shR = new THREE.Vector3(0.182, 0.40, 0.01);
    this.poseArm(this.armL, shL, hL);
    this.poseArm(this.armR, shR, hR);
    // legs: planted, parade-straight (two-bone IK, feet together-ish)
    const L1 = 0.45, L2 = 0.45, ANK = 0.10;
    const poseLegIK = (thigh: THREE.Mesh, shin: THREE.Mesh, shoeG: THREE.Group,
      hx: number, fx: number, fz: number) => {
      let az = fz, ay = ANK - waistY;
      let d = Math.hypot(az, ay);
      const maxD = L1 + L2 - 0.002;
      if (d > maxD) { const k = maxD / d; az *= k; ay *= k; d = maxD; }
      const theta = Math.atan2(az, -ay);
      const cosA = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)));
      const A1 = theta + Math.acos(cosA);
      const hip = new THREE.Vector3(hx, waistY, 0);
      const knee = new THREE.Vector3(hx, waistY - Math.cos(A1) * L1, Math.sin(A1) * L1);
      const ankle = new THREE.Vector3(fx, waistY + ay, az);
      aim(thigh, hip, knee);
      aim(shin, knee, ankle);
      shoeG.position.set(ankle.x, Math.max(0.0, ankle.y - 0.095), ankle.z - 0.02);
      shoeG.rotation.x = 0;
    };
    poseLegIK(this.thighL, this.shinL, this.shoeL, -0.090, -0.096, 0.01);
    poseLegIK(this.thighR, this.shinR, this.shoeR, 0.090, 0.096, -0.01);
    this.group.updateMatrixWorld(true);
  }
}
