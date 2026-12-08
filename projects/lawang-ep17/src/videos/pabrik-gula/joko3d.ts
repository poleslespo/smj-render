// Joko as REAL 3D geometry — built on the Ep.15 rizal3d system
// (the user's approved in-scene actor pattern): modelled volume,
// structured eyes with real blink shells, a neck that turns, arms
// aimed per pose, legs driven by two-bone IK to explicit foot
// targets — he WALKS and RUNS, he does not glide, and every pose is
// grounded.
// Joko: the NEW NIGHT GUARD, ±28 — a steel-blue SATPAM uniform
// shirt (ONE lathe volume, long sleeves, darker shoulder boards,
// chest badge) + dark navy TROUSERS (full IK legs) + black BOOTS.
// His HAIR is a SOLID MASS (standing rule): a sculpted hood cut at
// the hairline, a shade longer on top than Rizal's, side masses —
// never strand lines. His face is rounder than Rizal's, softer jaw.
// Prop: a FLASHLIGHT in his right hand (poses "torch"/"frozen"/
// "run" — the beam itself is a light in eworld16, aimed from the
// hand). A whistle cord hangs at his chest.
// Poses: stand, walk (the night round), run (L26 — fleeing the
// hall), laugh (L04 — laughing the legend off), talk (L06 — issuing
// the challenge), point, seal (L11/L14/L19/L28 — both hands at the
// panel: fastening / checking the padlock + paper seal), torch
// (L22–L24 — flashlight raised, walking careful into the hall),
// cover (L21 — both hands clamped over his mouth, NOT answering),
// frozen (L25 startle, eyes wide), sit (at the guard post).
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";
import { lidAt16 } from "./cast16";

export type JokoPose =
  | "stand" | "walk" | "run" | "laugh" | "talk" | "point"
  | "seal" | "torch" | "cover" | "frozen" | "sit";
export type JokoState = {
  x: number; z: number; y?: number; yaw: number; pose: JokoPose;
  phase?: number; tremble?: number;
  headYaw?: number; headPitch?: number; blink?: number;
  handR?: [number, number, number];
  handL?: [number, number, number];
};

const SKIN = "#a8703e";
const HAIR = "#14100b";
const SHIRT = "#5a6b7d";        // steel-blue satpam shirt
const SHIRT_D = "#46586a";      // shoulder boards / cuffs
const TROUSER = "#232a35";      // dark navy trousers
const BOOT = "#17181c";
const INK = "#1d130c";
const IRIS = "#33200f";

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

/** sculpted head: Joko — a ROUNDER face than Rizal's, softer jaw,
 *  a slightly fuller cheek (a DIFFERENT face). */
const R = 0.20;
const headGeo = () => {
  const g = new THREE.SphereGeometry(R, 48, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ny = v.y / R;
    v.y *= 1.0; v.z *= 0.97;
    if (ny < 0) {
      const k = Math.pow(-ny, 1.4);
      v.x *= 1 - 0.13 * k;                    // softer, rounder jaw
      v.z *= 1 - 0.05 * k;
      if (ny > -0.55 && ny < -0.15) v.x *= 1 + 0.045; // fuller cheeks
    }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};
const surfZ = (x: number, y: number) => {
  const a = R, b = R * 1.0, c = R * 0.97;
  const q = 1 - (x * x) / (a * a) - (y * y) / (b * b);
  return q > 0 ? c * Math.sqrt(q) : 0;
};

type Arm = { up: THREE.Mesh | null; fore: THREE.Mesh | null; sleeve: THREE.Mesh | null; hand: THREE.Group };

export class JokoActor3D {
  group = new THREE.Group();
  private torso = new THREE.Group();
  private headG = new THREE.Group();
  private lidL = new THREE.Group();
  private lidR = new THREE.Group();
  private armL: Arm = { up: null, fore: null, sleeve: null, hand: new THREE.Group() };
  private armR: Arm = { up: null, fore: null, sleeve: null, hand: new THREE.Group() };
  private thighL: THREE.Mesh; private thighR: THREE.Mesh;
  private shinL: THREE.Mesh; private shinR: THREE.Mesh;
  private shoeL = new THREE.Group(); private shoeR = new THREE.Group();
  private belt: THREE.Mesh;
  private torchG = new THREE.Group();

  constructor() {
    const skin = std(SKIN, 0.8);
    const shirt = std(SHIRT, 0.95);
    const shirtD = std(SHIRT_D, 0.95);
    const hair = std(HAIR, 0.65);
    const trouser = std(TROUSER, 0.95);

    // ================= legs (posed per-frame by IK) ===================
    // full TROUSERS: thighs + shins in cloth; BOOTS below.
    this.thighL = seg(0.070, 0.055, trouser); this.thighR = seg(0.070, 0.055, trouser);
    this.shinL = seg(0.050, 0.037, trouser); this.shinR = seg(0.050, 0.037, trouser);
    // BOOTS: ankle shaft + foot box.
    const boot = (g: THREE.Group) => {
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.13, 0.105), std(BOOT, 0.6));
      shaft.position.set(0, 0.065, 0.0); shaft.castShadow = true;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.055, 0.27), std(BOOT, 0.6));
      foot.position.set(0, 0.028, 0.045); foot.castShadow = true;
      g.add(shaft, foot);
    };
    boot(this.shoeL); boot(this.shoeR);
    this.group.add(this.thighL, this.thighR, this.shinL, this.shinR, this.shoeL, this.shoeR);

    // black belt with a steel buckle
    this.belt = new THREE.Mesh(new THREE.CylinderGeometry(0.176, 0.180, 0.05, 24), std("#101114", 0.6));
    this.group.add(this.belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.035, 0.012), std("#9aa2ac", 0.35));
    buckle.position.set(0, 0, 0.178);
    this.group.add(buckle);
    this.buckleRef = buckle;

    // ================= torso: ONE lathe uniform volume ================
    const prof: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.05), new THREE.Vector2(0.172, -0.05), new THREE.Vector2(0.182, 0.1),
      new THREE.Vector2(0.192, 0.24), new THREE.Vector2(0.195, 0.33), new THREE.Vector2(0.174, 0.43),
      new THREE.Vector2(0.138, 0.485), new THREE.Vector2(0.080, 0.5),
    ];
    const shirtM = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), shirt);
    shirtM.castShadow = true;
    this.torso.add(shirtM);
    // shoulder boards (epaulettes)
    for (const s of [-1, 1]) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.016, 0.055), shirtD);
      board.position.set(s * 0.155, 0.472, 0.005);
      board.rotation.z = -s * 0.18;
      this.torso.add(board);
    }
    // chest badge + whistle cord
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.006, 12), std("#c9a83c", 0.4));
    badge.rotation.x = Math.PI / 2 - 0.12;
    badge.position.set(-0.085, 0.33, 0.186);
    this.torso.add(badge);
    const cord = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.005, 6, 18), std("#8a2f2a", 0.8));
    cord.position.set(0.10, 0.40, 0.155);
    cord.rotation.x = 0.35; cord.rotation.z = 0.5;
    this.torso.add(cord);
    // shirt collar ring
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.015, 8, 20), shirtD);
    collar.rotation.x = Math.PI / 2 - 0.15;
    collar.position.set(0, 0.487, 0.008);
    this.torso.add(collar);

    // ================= neck + head ====================================
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.1, 12), skin);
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
    // eyes: sclera + iris + pupil + highlight + blink shell (the pattern)
    for (const [lidG, s] of [[this.lidL, -1], [this.lidR, 1]] as const) {
      const ex = s * 0.070, ey = 0.0;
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
        [s * 0.106, 0.062, surfZ(s * 0.106, 0.062) + 0.004],
        [s * 0.07, 0.070, surfZ(s * 0.07, 0.070) + 0.006],
        [s * 0.036, 0.068, surfZ(s * 0.036, 0.068) + 0.006],
        [s * 0.012, 0.062, surfZ(s * 0.012, 0.062) + 0.004],
      ];
      const brow = lock(browPts, [0.0095, 0.011, 0.011, 0.008], std("#17110b", 0.85), 12, 8);
      brow.castShadow = false;
      H.add(brow);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 14, 10), skin);
    nose.scale.set(0.85, 0.95, 0.6);
    nose.position.set(0, -0.052, surfZ(0, -0.052) - 0.004);
    H.add(nose);
    const mouth = lock([
      [-0.031, -0.104, surfZ(-0.031, -0.104) + 0.001],
      [-0.010, -0.108, surfZ(-0.010, -0.108) + 0.002],
      [0.010, -0.108, surfZ(0.010, -0.108) + 0.002],
      [0.031, -0.104, surfZ(0.031, -0.104) + 0.001],
    ], [0.0034, 0.0042, 0.0042, 0.0034], std("#8a5a44", 0.8), 12, 8);
    mouth.castShadow = false;
    H.add(mouth);
    // HAIR = SOLID MASS (standing rule): hood + side masses + back
    // mass — Joko's cut is a shade longer and flatter on top than
    // Rizal's, with a low side sweep. One readable block, no strands.
    {
      const hood = new THREE.Mesh(
        new THREE.SphereGeometry(0.213, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.56), hair);
      hood.scale.set(1.0, 0.98, 0.99);
      hood.position.set(0, 0.022, -0.006);
      hood.rotation.x = -0.07;
      hood.castShadow = true;
      H.add(hood);
      for (const s of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 14), hair);
        side.scale.set(0.42, 0.82, 0.95);
        side.position.set(s * 0.189, 0.025, -0.014);
        side.castShadow = true;
        H.add(side);
      }
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.146, 20, 14), hair);
      back.scale.set(1.05, 0.88, 0.55);
      back.position.set(0, 0.012, -0.126);
      back.castShadow = true;
      H.add(back);
    }
    this.torso.add(this.headG);

    // ================= arms: LONG uniform sleeves =====================
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.059, 0.047, shirt);
      arm.fore = seg(0.040, 0.031, shirt);      // long sleeve to the wrist
      const cuff = seg(0.045, 0.043, shirtD);
      cuff.scale.set(1, 0.16, 1);
      arm.sleeve = cuff;
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.037, 0.018, 0.052);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.031, 0.021, 0.027);
      curl.position.set(0, -0.006, 0.034);
      arm.hand.add(palm, curl);
      this.torso.add(arm.up, arm.fore, arm.hand);
      if (arm.sleeve) this.torso.add(arm.sleeve);
    }

    // ================= prop: the FLASHLIGHT (right hand) ==============
    {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.024, 0.17, 12), std("#2c2f34", 0.4));
      body.rotation.x = Math.PI / 2;
      body.position.set(0, 0.0, 0.09);
      body.castShadow = true;
      const headM = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.05, 12), std("#43484f", 0.35));
      headM.rotation.x = Math.PI / 2;
      headM.position.set(0, 0.0, 0.185);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.028, 12),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.4, 1.1), fog: false }));
      lens.position.set(0, 0.0, 0.211);
      this.torchG.add(body, headM, lens);
      this.torchG.visible = false;
      this.armR.hand.add(this.torchG);
    }

    this.group.add(this.torso);
    this.group.visible = false;
  }
  private buckleRef!: THREE.Mesh;

  private poseArm(arm: Arm, shoulder: THREE.Vector3, handPos: THREE.Vector3) {
    const elbow = new THREE.Vector3().lerpVectors(shoulder, handPos, 0.52)
      .add(new THREE.Vector3(Math.sign(shoulder.x) * 0.05, -0.025, -0.03));
    if (arm.up) aim(arm.up, shoulder, elbow);
    if (arm.fore) aim(arm.fore, elbow, handPos);
    if (arm.sleeve) {
      const at = new THREE.Vector3().lerpVectors(elbow, handPos, 0.10);
      const to = new THREE.Vector3().lerpVectors(elbow, handPos, 0.30);
      aim(arm.sleeve, at, to);
    }
    arm.hand.position.copy(handPos);
  }

  /** place + pose for this frame. t in ambient-gated seconds. */
  update(s: JokoState, t: number) {
    this.group.visible = true;
    const ph = s.phase ?? 0;
    const breath = Math.sin(t * 1.7) * 0.004;
    let waistY = 0.94, lean = 0.02, headYaw = s.headYaw ?? 0, headPitch = s.headPitch ?? 0.03, lidK = 1;
    let hL = new THREE.Vector3(-0.245, -0.40, 0.03);
    let hR = new THREE.Vector3(0.245, -0.40, 0.03);
    let legs: "stand" | "walk" | "run" | "sit" = "stand";
    const cyc = ph * Math.PI * 2;

    switch (s.pose) {
      case "laugh": { // L04: laughing the legend off — head back
        const bob = Math.abs(Math.sin(t * 5.0));
        waistY += bob * 0.012;
        lean = -0.06; headPitch = -0.18 + Math.sin(t * 5.0) * 0.05;
        hL.set(-0.27, -0.32, 0.05); hR.set(0.27, -0.20, 0.14);
        break;
      }
      case "walk": { // the round: steady stride, torch hand swinging low
        legs = "walk";
        waistY = 0.905 - Math.abs(Math.sin(cyc)) * 0.012;
        headPitch = 0.05;
        hL.set(-0.245, -0.40, Math.sin(cyc) * 0.12);
        hR.set(0.25, -0.38, -Math.sin(cyc) * 0.10);
        break;
      }
      case "run": { // L26: fleeing — long stride, arms pumping, leaning in
        legs = "run";
        waistY = 0.90 - Math.abs(Math.sin(cyc)) * 0.02;
        lean = 0.16; headPitch = 0.02;
        hL.set(-0.26, -0.22, -Math.sin(cyc) * 0.22);
        hR.set(0.26, -0.22, Math.sin(cyc) * 0.22);
        break;
      }
      case "talk": { // L06: issuing the challenge — one hand chops
        hR.set(0.26, -0.06, 0.30); hL.set(-0.25, -0.38, 0.05);
        headPitch = 0.0; lean = 0.05;
        break;
      }
      case "point": {
        hR.set(0.20, -0.02, 0.52); hL.set(-0.25, -0.40, 0.03);
        headPitch = 0.08;
        break;
      }
      case "seal": { // at the panel: BOTH hands UP at the padlock
        // (chest height — the lock hangs at world y ≈ 1.22, the
        // hands must MEET it), close together — fastening the lock /
        // pressing the paper seal flat. Head bowed to the work.
        lean = 0.10; headPitch = 0.24;
        hL.set(-0.075, 0.26, 0.42); hR.set(0.075, 0.26, 0.42);
        break;
      }
      case "torch": { // L22–L24: flashlight raised and aimed forward,
        // the other hand low for balance; careful, slow lean-in
        lean = 0.08; headPitch = 0.06;
        hR.set(0.17, -0.10, 0.46); hL.set(-0.26, -0.36, 0.06);
        break;
      }
      case "cover": { // L21: BOTH hands clamped over his mouth —
        // he almost answered the call; he does not answer.
        lean = 0.03; headPitch = -0.04; lidK = 0.45;
        hL.set(-0.065, 0.30, 0.20); hR.set(0.065, 0.30, 0.20);
        break;
      }
      case "frozen": { // L25 startle: flung upright, torch arm jerking
        // up, the other arm half-out, eyes wide
        hL.set(-0.32, 0.0, 0.20); hR.set(0.24, 0.06, 0.42);
        headPitch = -0.10; lean = -0.08; lidK = 0.20;
        break;
      }
      case "sit": { // at the guard post / on a crate: hands on knees
        legs = "sit"; waistY = 0.60;
        lean = 0.04; headPitch = 0.05;
        hL.set(-0.19, -0.40, 0.28); hR.set(0.20, -0.40, 0.28);
        break;
      }
      default: { // stand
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
    this.belt.position.y = waistY - 0.03;
    this.buckleRef.position.y = waistY - 0.03;
    this.headG.rotation.y = headYaw;
    this.headG.rotation.x = headPitch;
    const lid = Math.max(0, Math.min(1, lidAt16(t, s.blink ?? 1) * lidK));
    const lidS = lid * lid * (3 - 2 * lid);
    const lidRot = lerp(-2.05, -0.12, lidS);
    this.lidL.rotation.x = lidRot;
    this.lidR.rotation.x = lidRot;

    if (s.handR) hR.set(...s.handR);
    if (s.handL) hL.set(...s.handL);

    // ---- arms + prop ------------------------------------------------------
    const shL = new THREE.Vector3(-0.185, 0.40, 0.01);
    const shR = new THREE.Vector3(0.185, 0.40, 0.01);
    this.poseArm(this.armL, shL, hL);
    this.poseArm(this.armR, shR, hR);
    this.torchG.visible = s.pose === "torch" || s.pose === "frozen" || s.pose === "walk" || s.pose === "run";

    // ---- legs: two-bone IK to explicit foot targets ------------------
    const L1 = 0.44, L2 = 0.44, ANK = 0.10; // ankle height inside the boot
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
      shoeG.position.set(ankle.x, Math.max(0.0, ankle.y - 0.095), ankle.z - 0.02);
      shoeG.rotation.x = planted ? 0 : -A2 * 0.6;
    };
    if (legs === "walk" || legs === "run") {
      const stride = legs === "run" ? 0.38 : 0.24;
      const liftH = legs === "run" ? 0.15 : 0.09;
      for (const [thigh, shin, shoeG, sx, off] of [
        [this.thighL, this.shinL, this.shoeL, -1, Math.PI],
        [this.thighR, this.shinR, this.shoeR, 1, 0],
      ] as const) {
        const c = cyc + off;
        const lift = liftH * Math.max(0, Math.cos(c));
        poseLegIK(thigh, shin, shoeG, sx * 0.092, sx * 0.099, ANK + lift, stride * Math.sin(c), lift <= 0.001);
      }
    } else if (legs === "sit") {
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.092, -0.105, ANK, 0.40, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.092, 0.105, ANK, 0.38, true);
    } else {
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.092, -0.099, ANK, 0.01, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.092, 0.099, ANK, -0.01, true);
    }
    this.group.updateMatrixWorld(true);
  }

  /** world position of the right hand (the torch hand). */
  handWorld(out: THREE.Vector3) {
    return this.armR.hand.getWorldPosition(out);
  }
  /** world position of the left hand. */
  handWorldL(out: THREE.Vector3) {
    return this.armL.hand.getWorldPosition(out);
  }
}
