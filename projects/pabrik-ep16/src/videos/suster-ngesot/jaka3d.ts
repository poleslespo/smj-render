// Jaka as REAL 3D geometry — the user's ruling (1 Dec 21:17): the Tripo
// GLB could not move fluidly enough, so Jaka is rebuilt as a procedural
// in-scene actor in the SAME system as Mirah (mirah3d.ts) and Bu Warti
// (buwarti3d.ts): modelled volume, structured eyes with real blink
// shells, a neck that turns, arms aimed per pose, and legs driven by a
// genuine alternating gait (FK thigh/shin from the walk phase) — he
// WALKS, he does not glide. Appearance: the same night guard as the GLB
// design — navy security shirt (recolor of his batik), dark trousers,
// short neat hair, warm brown skin.
//   Poses (all hand-acted, per the narration-acting rule): stand, laugh,
//   walk, push (wheelchair), crouch, scatter (flour, sack in left hand),
//   senter (flashlight in right hand), phone / phone2 (recording), frozen,
//   open (door handle), carry (sack), write (log book), pour (thermos),
//   peek (palms at the glass), press (testing the dead bell).
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";
import { lidAt10 } from "./cast10";

export type JakaPose =
  | "stand" | "laugh" | "walk" | "push" | "crouch" | "scatter"
  | "senter" | "phone" | "frozen" | "open" | "carry"
  | "write" | "pour" | "peek" | "press" | "phone2";
export type JakaState = {
  x: number; z: number; yaw: number; pose: JakaPose; expr?: string;
  phase?: number; tremble?: number; senter?: boolean;
  /** crouch only: alternate planted steps while the planner creeps the
   *  group forward (L15) — phase advances with travel distance. */
  creep?: boolean;
};

const SKIN = "#d99e6f";
const SKIN_SH = "#bd7f52";
const HAIR = "#17110c";
const HAIR_HI = "#2a2019";
const NAVY = "#26355c";
const NAVY_SH = "#1b2745";
const TROUSER = "#23252c";
const SHOE = "#17140f";
const INK = "#1d130c";
const IRIS = "#3a2312";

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

/** sculpted head: young man — cleaner jaw than Bu Warti, slight brow ridge. */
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
      v.x *= 1 - 0.13 * k;                                  // jaw taper
      v.z *= 1 - 0.05 * k;
      if (ny > -0.62 && ny < -0.2) v.x *= 1 + 0.02;         // cheek hint
    } else if (ny > 0.25 && v.z > 0) v.z *= 1 + 0.02 * (ny - 0.25); // brow ridge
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

export class JakaActor3D {
  group = new THREE.Group();
  ready: Promise<void> = Promise.resolve();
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
  private senterG = new THREE.Group();
  private phoneG = new THREE.Group();
  private termosG = new THREE.Group();
  private sackG = new THREE.Group();

  constructor() {
    const skin = std(SKIN, 0.8), skinSh = std(SKIN_SH, 0.85);
    const navy = std(NAVY, 0.95), navySh = std(NAVY_SH, 0.95);
    const hair = std(HAIR, 0.6), hairHi = std(HAIR_HI, 0.55);
    const trouser = std(TROUSER, 0.95);

    // ================= legs (posed per-frame by FK) ===================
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

    // belt at the waist (rides at waistY, set per frame)
    this.belt = new THREE.Mesh(new THREE.CylinderGeometry(0.176, 0.18, 0.055, 24), std("#101216", 0.7));
    this.belt.castShadow = true;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.032, 0.012), std("#9aa2ac", 0.4));
    buckle.position.set(0, 0, 0.178);
    this.belt.add(buckle);
    this.group.add(this.belt);

    // ================= torso: navy guard shirt lathe ==================
    const shirtProf: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.05), new THREE.Vector2(0.172, -0.05), new THREE.Vector2(0.182, 0.1),
      new THREE.Vector2(0.196, 0.24), new THREE.Vector2(0.20, 0.33), new THREE.Vector2(0.178, 0.43),
      new THREE.Vector2(0.14, 0.485), new THREE.Vector2(0.082, 0.5),
    ];
    const shirt = new THREE.Mesh(new THREE.LatheGeometry(shirtProf, 28), navy);
    shirt.castShadow = true;
    this.torso.add(shirt);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.018, 8, 24), navySh);
    collar.rotation.x = Math.PI / 2; collar.scale.set(1, 1, 0.75);
    collar.position.set(0, 0.478, 0.004);
    this.torso.add(collar);
    const shirtR = (y: number) => y < 0.1 ? 0.18 : y < 0.24 ? 0.193 : y < 0.33 ? 0.197 : 0.185;
    const placket = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.4, 0.005), navySh);
    placket.position.set(0, 0.19, shirtR(0.19) + 0.001);
    this.torso.add(placket);
    for (const by of [0.3, 0.18, 0.06]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.010, 10, 8), std("#12100c", 0.6));
      btn.scale.set(1, 1, 0.55); btn.position.set(0, by, shirtR(by) + 0.004);
      this.torso.add(btn);
    }
    // chest pocket + name tag (guard uniform details)
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.085, 0.008), navySh);
    pocket.position.set(-0.095, 0.30, shirtR(0.30) - 0.008);
    pocket.rotation.x = -0.06;
    this.torso.add(pocket);
    const tag = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.02, 0.006), std("#c8cdd4", 0.5));
    tag.position.set(0.098, 0.345, shirtR(0.345) - 0.002);
    tag.rotation.x = -0.06;
    this.torso.add(tag);
    // epaulettes
    for (const s of [-1, 1]) {
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.014, 0.05), navySh);
      ep.position.set(s * 0.155, 0.462, 0.005);
      ep.rotation.z = s * -0.18;
      this.torso.add(ep);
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
    // eyes: sclera + iris + pupil + highlight + blink shell (Bu Warti pattern)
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
      // young man's brow: straight, thick, near-level (alert, not worried)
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
    // hair: short neat crop — crown cap + front sweep + short sides
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.207, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.42), hair);
    crown.scale.set(1.0, 1.05, 0.97);
    crown.position.y = 0.012;
    crown.castShadow = true;
    H.add(crown);
    const sweep = lock([
      [-0.13, 0.148, 0.10], [-0.04, 0.168, 0.125], [0.06, 0.162, 0.12], [0.135, 0.138, 0.095],
    ], [0.030, 0.036, 0.034, 0.026], hairHi);
    H.add(sweep);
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

    // ================= arms ============================================
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.057, 0.038, navy);        // long navy sleeve
      arm.fore = seg(0.030, 0.023, navy);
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
    // flashlight in the right hand: dark body + bright lens, beam +Z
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
    // phone in the left hand: dark slab + lit screen facing forward
    {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.012), std("#14161a", 0.6));
      slab.position.set(0, 0.045, 0.035); slab.rotation.x = -0.25;
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.062, 0.13),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.65, 0.8), fog: false }));
      scr.position.set(0, 0.048, 0.042); scr.rotation.x = -0.25;
      this.phoneG.add(slab, scr);
      this.phoneG.visible = false;
      this.armL.hand.add(this.phoneG);
    }
    // thermos in the right hand (red flask, matches the set's desk thermos)
    {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.044, 0.185, 12), std("#a33327", 0.55));
      body.position.set(0, 0.05, 0.02);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.029, 0.04, 10), std("#3c4148", 0.6));
      cap.position.set(0, 0.155, 0.02);
      this.termosG.add(body, cap);
      this.termosG.visible = false;
      this.armR.hand.add(this.termosG);
    }
    // flour sack in the left hand: squashed tan sack with a tied neck
    {
      const sack = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), std("#b49b72", 0.95));
      sack.scale.set(0.85, 0.98, 0.68); sack.position.set(0, -0.10, 0.03); sack.castShadow = true;
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.010, 8, 14), std("#7d6440", 0.9));
      tie.position.set(0, -0.035, 0.03); tie.rotation.x = Math.PI / 2;
      this.sackG.add(sack, tie);
      this.sackG.visible = false;
      this.armL.hand.add(this.sackG);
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
  update(s: JakaState, t: number) {
    this.group.visible = true;
    const ph = s.phase ?? 0;
    const breath = Math.sin(t * 1.7) * 0.004;
    let waistY = 0.94, lean = 0.02, headYaw = 0, headPitch = 0.03, lidK = 1;
    let hL = new THREE.Vector3(-0.245, -0.40, 0.03);
    let hR = new THREE.Vector3(0.245, -0.40, 0.03);
    let legs: "stand" | "walk" | "crouch" = "stand";
    const cyc = ph * Math.PI * 2;

    switch (s.pose) {
      case "laugh": {
        const bob = Math.abs(Math.sin(t * 5.2));
        waistY += bob * 0.018;
        lean = -0.06; headPitch = -0.16 + Math.sin(t * 5.2) * 0.05;
        hL.set(-0.13, -0.06, 0.20); hR.set(0.13, -0.06, 0.20);
        break;
      }
      case "walk": case "push": {
        legs = "walk";
        // hips ride lower than the stand's 0.94 so the IK gait's stride
        // stays inside the legs' reach — a planted foot must TOUCH, and
        // an over-extended leg is what floated the old FK gait's feet.
        waistY = 0.905 - Math.abs(Math.sin(cyc)) * 0.012;
        if (s.pose === "push") {
          lean = 0.17; headPitch = -0.06;
          hL.set(-0.21, 0.0, 0.44); hR.set(0.21, 0.0, 0.44);
        } else {
          headPitch = 0.04;
          // contralateral arm swing: left arm forward with the right leg
          hL.set(-0.245, -0.40, Math.sin(cyc) * 0.13);
          hR.set(0.245, -0.40, -Math.sin(cyc) * 0.13);
          if (s.senter) hR.set(0.22, 0.30, 0.42); // flashlight stays up while walking
        }
        break;
      }
      case "crouch": case "scatter": case "phone": {
        // v4 GROUNDING: this family is a real JONGKOK (deep squat), not
        // the old chair-height hover — hips drop to 0.36 with the feet
        // planted UNDER the body (see the IK leg block), torso leaning
        // well forward over the knees, gaze DOWN at the work. Hand
        // targets are solved so they land at knee/floor height in group
        // space once the lean is applied.
        legs = "crouch"; waistY = 0.36; lean = 0.38; headPitch = 0.20;
        if (s.pose === "scatter") {
          lean = 0.44; headPitch = 0.30;
          hR.set(0.34 + 0.10 * Math.sin(t * 2.3), -0.02, 0.60 + 0.07 * Math.cos(t * 2.3));
          hL.set(-0.28, 0.10, 0.28); // flour sack hangs from this hand
        } else if (s.pose === "phone") {
          lean = 0.30; headPitch = 0.10;
          hL.set(-0.16, 0.30, 0.40); hR.set(0.14, 0.10, 0.34);
        } else if (s.senter) { // L15: beam low on the marks, free hand bracing
          headPitch = 0.22;
          hR.set(0.24, 0.13, 0.54); hL.set(-0.26, -0.02, 0.44);
        } else { // both hands forward onto the object (inspect / chain / print)
          hL.set(-0.20, 0.14, 0.50); hR.set(0.20, 0.14, 0.50);
        }
        break;
      }
      case "senter": {
        hR.set(0.22, 0.36, 0.46); hL.set(-0.22, -0.34, 0.06);
        headYaw = Math.sin(t * 0.55) * 0.10; headPitch = 0.0; lean = 0.03;
        break;
      }
      case "phone2": {
        hL.set(-0.16, 0.34, 0.42); hR.set(0.10, 0.16, 0.33); headPitch = -0.08;
        break;
      }
      case "frozen": {
        hL.set(-0.31, 0.02, 0.24); hR.set(0.31, 0.02, 0.24);
        headPitch = -0.04; lean = -0.03; lidK = 0.25; // eyes wide
        break;
      }
      case "open": {
        hR.set(0.24, 0.02, 0.45); hL.set(-0.24, -0.38, 0.03); headPitch = 0.06;
        break;
      }
      case "carry": {
        hL.set(-0.13, -0.30, 0.23); hR.set(0.13, -0.30, 0.23); headPitch = 0.14;
        break;
      }
      case "write": {
        lean = 0.20; headPitch = 0.32;
        hL.set(-0.15, -0.06, 0.33);
        hR.set(0.15 + 0.018 * Math.sin(t * 1.4), -0.05 + 0.012 * Math.sin(t * 2.8), 0.34);
        break;
      }
      case "pour": {
        lean = 0.10; headPitch = 0.20;
        hR.set(0.25, 0.28, 0.35); hL.set(-0.06, -0.08, 0.35);
        break;
      }
      case "peek": {
        lean = 0.12; headPitch = -0.02;
        hL.set(-0.25, 0.40, 0.30); hR.set(0.25, 0.40, 0.30);
        break;
      }
      case "press": {
        headPitch = -0.30; lean = -0.02;
        hR.set(0.16, 0.85, 0.34 + 0.012 * Math.sin(t * 3.2));
        hL.set(-0.23, -0.36, 0.04);
        break;
      }
      default: { // stand: breath + slow head drift (he is on watch)
        headYaw = Math.sin(t * 0.4) * 0.14;
      }
    }

    // ---- placement + tremble -------------------------------------------
    this.group.position.set(s.x, 0, s.z);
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
    const lid = Math.max(0, Math.min(1, lidAt10(t, 5) * lidK));
    const lidS = lid * lid * (3 - 2 * lid);
    const lidRot = lerp(-2.05, -0.12, lidS);
    this.lidL.rotation.x = lidRot;
    this.lidR.rotation.x = lidRot;

    // ---- arms + props ------------------------------------------------------
    const shL = new THREE.Vector3(-0.185, 0.40, 0.01);
    const shR = new THREE.Vector3(0.185, 0.40, 0.01);
    this.poseArm(this.armL, shL, hL);
    this.poseArm(this.armR, shR, hR);
    this.senterG.visible = s.pose === "senter" || !!s.senter;
    this.phoneG.visible = s.pose === "phone" || s.pose === "phone2";
    this.termosG.visible = s.pose === "pour";
    this.termosG.rotation.x = s.pose === "pour" ? -2.25 : 0;
    this.sackG.visible = s.pose === "scatter" || s.pose === "carry";

    // ---- legs: two-bone IK to explicit foot targets ---------------------
    // GROUNDING RULE (v4 — the user's "duduk di udara / ngambang /
    // kaki patah" verdicts on preview v3): a pose is defined by where
    // the FEET are; the hips are solved FROM them, never the reverse.
    // A planted foot sits at ankle height ANK with its sole FLAT on the
    // floor; a foot leaves the floor only inside a readable step cycle
    // (walk gait / crouch creep), and then the shoe RIDES the ankle
    // (the petugas3d pattern — a floor-clamped shoe detaches visibly).
    // The old FK crouch put the hips at chair height (0.54) with a
    // horizontal thigh and vertical shin: the exact silhouette of a man
    // sitting on a chair that was not there.
    const L1 = 0.44, L2 = 0.44, ANK = 0.06;
    const ss01 = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
    const poseLegIK = (thigh: THREE.Mesh, shin: THREE.Mesh, shoeG: THREE.Group,
      hx: number, fx: number, fy: number, fz: number, planted: boolean) => {
      let az = fz, ay = fy - waistY;
      let d = Math.hypot(az, ay);
      const maxD = L1 + L2 - 0.002;
      if (d > maxD) { const k = maxD / d; az *= k; ay *= k; d = maxD; }
      const theta = Math.atan2(az, -ay);                       // hip->ankle line, from straight down
      const cosA = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)));
      const A1 = theta + Math.acos(cosA);                      // thigh swing; knee always forward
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
      // gait from foot targets: stance = foot planted sweeping back,
      // swing = foot lifted arcing forward; the knee is the IK's answer,
      // so contact is exact at every frame of the cycle.
      const stride = s.pose === "push" ? 0.19 : 0.24;
      for (const [thigh, shin, shoeG, sx, off] of [
        [this.thighL, this.shinL, this.shoeL, -1, Math.PI],
        [this.thighR, this.shinR, this.shoeR, 1, 0],
      ] as const) {
        const c = cyc + off;
        const lift = 0.09 * Math.max(0, Math.cos(c));
        poseLegIK(thigh, shin, shoeG, sx * 0.092, sx * 0.099, ANK + lift, stride * Math.sin(c), lift <= 0.001);
      }
    } else if (legs === "crouch") {
      // deep squat: feet planted under the body (ankZ +0.10), hips at
      // 0.36 — the butt hangs just behind/above the heels, knees wide
      // forward. In creep mode the feet alternate small planted steps
      // (phase is distance-driven by the planner, ~0.31 m per cycle, so
      // a stance foot stays world-still while the group creeps).
      if (s.creep) {
        const step = (p: number) => {
          const q = ((p % 1) + 1) % 1;
          if (q < 0.42) return { dz: lerp(-0.09, 0.09, ss01(q / 0.42)), lift: Math.sin((q / 0.42) * Math.PI) * 0.055 };
          return { dz: lerp(0.09, -0.09, (q - 0.42) / 0.58), lift: 0 };
        };
        const sL = step(ph), sR = step(ph + 0.5);
        poseLegIK(this.thighL, this.shinL, this.shoeL, -0.092, -0.105, ANK + sL.lift, 0.10 + sL.dz, sL.lift <= 0.001);
        poseLegIK(this.thighR, this.shinR, this.shoeR, 0.092, 0.105, ANK + sR.lift, 0.10 + sR.dz, sR.lift <= 0.001);
      } else {
        poseLegIK(this.thighL, this.shinL, this.shoeL, -0.092, -0.105, ANK, 0.10, true);
        poseLegIK(this.thighR, this.shinR, this.shoeR, 0.092, 0.105, ANK, 0.10, true);
      }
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
