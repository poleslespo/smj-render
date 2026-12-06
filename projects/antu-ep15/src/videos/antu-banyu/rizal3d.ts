// Rizal as REAL 3D geometry — built on the Ep.14 bagas3d system
// (the user's approved in-scene actor pattern): modelled volume,
// structured eyes with real blink shells, a neck that turns, arms
// aimed per pose, legs driven by two-bone IK to explicit foot
// targets — he WALKS and SITS, he does not glide, and every pose is
// grounded.
// Rizal: young SKEPTICAL FISHERMAN, ±25 — a faded TEAL T-shirt (ONE
// lathe volume, short sleeves: shirt upper arms, bare forearms),
// dark knee-length SHORTS, rope-belt, SANDALS. His HAIR is a SOLID
// MASS (standing rule): a sculpted sphere-segment hood cut at the
// hairline plus side masses — never strand lines. Props: a FISHING
// ROD in his right hand (long tapered pole + reel; the line and its
// RED THREAD marker are world props, see eworld15), a HANGING SCALE
// with a fish in his left hand ("weigh", L04/L06), a small KNIFE at
// his waist that comes to his right hand for "cut" (L26).
// Poses: stand, walk, laugh (L03/L09/L16 — laughing the legend off),
// talk (L04 — arguing at the market), weigh (L04/L06 — the bet: fish
// on the hanging scale, held high), tie (L10–L11 — kneeling at the
// jetty, tying the red thread marker, head down), sit (in the boat,
// hands on knees), holdline (the test: both hands on the rod, rod
// angled out over the water), cast (L18 — the second throw),
// lean (L23–L24 — bent far over the boat's side, face down at the
// murky water: the pose the ghost has been fishing HIM into),
// frozen (L25 startle, eyes wide), cut (L26 — one slash at the
// line), row (L27 — seated, rowing hard).
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";
import { lidAt15 } from "./cast15";

export type RizalPose =
  | "stand" | "walk" | "laugh" | "talk" | "weigh" | "tie"
  | "sit" | "holdline" | "cast" | "lean" | "frozen" | "cut" | "row";
export type RizalState = {
  x: number; z: number; y?: number; yaw: number; pose: RizalPose;
  phase?: number; tremble?: number;
  /** fishing effort 0..1 for the holdline WORK cycle (planner-set:
   *  relaxed at L13, hauling hard at the second snag). */
  work?: number;
  headYaw?: number; headPitch?: number; blink?: number;
  handR?: [number, number, number];
  handL?: [number, number, number];
};

const SKIN = "#b57a44";
const HAIR = "#17110b";
const SHIRT = "#2e6f79";        // faded teal fisherman's tee
const SHIRT_D = "#265a63";
const SHORTS = "#3a3630";       // dark knee shorts
const SHOE = "#6e5136";         // leather sandals
const INK = "#1d130c";
const IRIS = "#33200f";

const std = (color: string, rough = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };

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

/** sculpted head: young fisherman — squarer jaw than Bagas, a
 *  flatter brow, slightly wider cheekbones (a DIFFERENT face). */
const R = 0.20;
const headGeo = () => {
  const g = new THREE.SphereGeometry(R, 48, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ny = v.y / R;
    v.y *= 1.02; v.z *= 0.96;
    if (ny < 0) {
      const k = Math.pow(-ny, 1.4);
      v.x *= 1 - 0.07 * k;                    // squarer jaw: less taper
      v.z *= 1 - 0.04 * k;
      if (ny > -0.55 && ny < -0.15) v.x *= 1 + 0.035; // cheekbones
    } else if (ny > 0.3 && v.z > 0) v.z *= 1 + 0.015 * (ny - 0.3);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};
const surfZ = (x: number, y: number) => {
  const a = R, b = R * 1.02, c = R * 0.96;
  const q = 1 - (x * x) / (a * a) - (y * y) / (b * b);
  return q > 0 ? c * Math.sqrt(q) : 0;
};

type Arm = { up: THREE.Mesh | null; fore: THREE.Mesh | null; sleeve: THREE.Mesh | null; hand: THREE.Group };

export class RizalActor3D {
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
  private rodG = new THREE.Group();
  private scaleG = new THREE.Group();
  private knifeG = new THREE.Group();

  constructor() {
    const skin = std(SKIN, 0.8);
    const shirt = std(SHIRT, 0.95);
    const shirtD = std(SHIRT_D, 0.95);
    const hair = std(HAIR, 0.65);
    const shorts = std(SHORTS, 0.95);

    // ================= legs (posed per-frame by IK) ===================
    // thighs wear the SHORTS; shins are bare skin.
    this.thighL = seg(0.068, 0.054, shorts); this.thighR = seg(0.068, 0.054, shorts);
    this.shinL = seg(0.048, 0.036, skin); this.shinR = seg(0.048, 0.036, skin);
    // SANDALS: flat sole + two straps.
    const sandal = (g: THREE.Group) => {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 0.26), std(SHOE, 0.85));
      sole.position.set(0, 0.01, 0.035); sole.castShadow = true;
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.014, 0.05), std("#543e28", 0.85));
      strap.position.set(0, 0.032, 0.075); strap.castShadow = true;
      const strap2 = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.014, 0.045), std("#543e28", 0.85));
      strap2.position.set(0, 0.036, -0.01);
      g.add(sole, strap, strap2);
    };
    sandal(this.shoeL); sandal(this.shoeR);
    this.group.add(this.thighL, this.thighR, this.shinL, this.shinR, this.shoeL, this.shoeR);

    // rope belt
    this.belt = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.016, 8, 24), std("#8a6f42", 0.95));
    this.belt.rotation.x = Math.PI / 2;
    this.belt.castShadow = true;
    this.group.add(this.belt);

    // ================= torso: ONE lathe tee volume =====================
    const prof: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.05), new THREE.Vector2(0.168, -0.05), new THREE.Vector2(0.178, 0.1),
      new THREE.Vector2(0.190, 0.24), new THREE.Vector2(0.194, 0.33), new THREE.Vector2(0.172, 0.43),
      new THREE.Vector2(0.136, 0.485), new THREE.Vector2(0.080, 0.5),
    ];
    const shirtM = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), shirt);
    shirtM.castShadow = true;
    this.torso.add(shirtM);
    // a darker chest band (sweat/salt stain of a working shirt)
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.196, 0.198, 0.09, 24, 1, true), shirtD);
    band.position.set(0, 0.30, 0);
    this.torso.add(band);
    // crew collar ring
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.014, 8, 20), shirtD);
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
      ear.position.set(s * 0.194, -0.01, 0.002);
      H.add(ear);
    }
    // eyes: sclera + iris + pupil + highlight + blink shell (bimo pattern)
    for (const [lidG, s] of [[this.lidL, -1], [this.lidR, 1]] as const) {
      const ex = s * 0.071, ey = 0.0;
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
        [s * 0.108, 0.064, surfZ(s * 0.108, 0.064) + 0.004],
        [s * 0.07, 0.072, surfZ(s * 0.07, 0.072) + 0.006],
        [s * 0.036, 0.070, surfZ(s * 0.036, 0.070) + 0.006],
        [s * 0.012, 0.064, surfZ(s * 0.012, 0.064) + 0.004],
      ];
      const brow = lock(browPts, [0.0095, 0.011, 0.011, 0.008], std("#17110b", 0.85), 12, 8);
      brow.castShadow = false;
      H.add(brow);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 14, 10), skin);
    nose.scale.set(0.82, 0.95, 0.6);
    nose.position.set(0, -0.052, surfZ(0, -0.052) - 0.004);
    H.add(nose);
    const mouth = lock([
      [-0.032, -0.105, surfZ(-0.032, -0.105) + 0.001],
      [-0.010, -0.109, surfZ(-0.010, -0.109) + 0.002],
      [0.010, -0.109, surfZ(0.010, -0.109) + 0.002],
      [0.032, -0.105, surfZ(0.032, -0.105) + 0.001],
    ], [0.0034, 0.0042, 0.0042, 0.0034], std("#8a5a44", 0.8), 12, 8);
    mouth.castShadow = false;
    H.add(mouth);
    // HAIR = SOLID MASS (standing rule): a TOP CAP + a back/side
    // band + side masses + back mass — one readable block, no
    // strands. Rizal's cut is SHORT and squarish, fringe low on the
    // forehead. v4 (same defect the user flagged on Sari): the old
    // single hood's front edge hung BELOW his eyes — a black shell
    // across the face. The cap now stops at the hairline (theta
    // 0.40π, edge just above the brows) and the band is phi-gapped:
    // sides + back only, the face sector fully open.
    {
      const hood = new THREE.Mesh(
        new THREE.SphereGeometry(0.214, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.40), hair);
      hood.scale.set(1.0, 1.03, 0.98);
      hood.position.set(0, 0.016, -0.006);
      hood.rotation.x = -0.10;
      hood.castShadow = true;
      H.add(hood);
      const band = new THREE.Mesh(
        new THREE.SphereGeometry(0.216, 36, 22, Math.PI / 2 + 0.80, Math.PI * 2 - 1.6, Math.PI * 0.34, Math.PI * 0.28), hair);
      band.scale.set(1.0, 1.03, 0.98);
      band.position.set(0, 0.012, -0.008);
      band.rotation.x = -0.06;
      band.castShadow = true;
      H.add(band);
      for (const s of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.SphereGeometry(0.096, 18, 14), hair);
        side.scale.set(0.42, 0.88, 0.95);
        side.position.set(s * 0.190, 0.02, -0.016);
        side.castShadow = true;
        H.add(side);
      }
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.148, 20, 14), hair);
      back.scale.set(1.05, 0.92, 0.55);
      back.position.set(0, 0.008, -0.126);
      back.castShadow = true;
      H.add(back);
    }
    this.torso.add(this.headG);

    // ================= arms: short sleeves, bare forearms ==============
    // v4 (user review — "di lengan ada kayak cincin"): NO cuff ring.
    // The old sleeve-hem tube sat at 10–30% along the BARE forearm
    // and read as a bracelet/ring. Short sleeve = the shirt upper
    // arm only; the forearm is plain skin.
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.058, 0.046, shirt);        // short sleeve upper arm
      arm.fore = seg(0.037, 0.028, skin);       // bare forearm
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
    // the ROD in the right hand: butt at the palm, tip ~2.1 m out
    // along the hand's +Z (local facing) raised slightly; a reel box
    // under the butt. The LINE itself is a world prop (eworld15).
    // v4: the pole is a touch thicker + lighter — at 0.006–0.011 m
    // in near-black brown it vanished against the dark hull/water
    // and the fishing never read (user review, defect 8).
    {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.014, 2.1, 8), std("#5f4930", 0.6));
      pole.rotation.x = Math.PI / 2 - 0.32;          // tip up-forward
      pole.position.set(0, 0.30, 1.02);
      pole.castShadow = true;
      const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12), std("#7a7f85", 0.4));
      reel.rotation.z = Math.PI / 2;
      reel.position.set(0, -0.045, 0.14);
      this.rodG.add(pole, reel);
      this.rodG.visible = false;
      this.armR.hand.add(this.rodG);
    }
    // the hanging SCALE + a fish, in the left hand ("weigh")
    {
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.006, 8, 16), std("#7a7f85", 0.4));
      hook.position.set(0, -0.01, 0.03);
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.025, 16), std("#c9a83c", 0.5));
      dial.rotation.x = Math.PI / 2;
      dial.position.set(0, -0.09, 0.03);
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 6), std("#7a7f85", 0.4));
      chain.position.set(0, -0.19, 0.03);
      const fish = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), std("#9fb4bc", 0.35));
      fish.scale.set(0.45, 0.75, 1.6);
      fish.position.set(0, -0.33, 0.03);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 8), std("#87a0a8", 0.4));
      tail.rotation.x = Math.PI;
      tail.position.set(0, -0.475, 0.03);
      this.scaleG.add(hook, dial, chain, fish, tail);
      this.scaleG.visible = false;
      this.armL.hand.add(this.scaleG);
    }
    // the KNIFE in the right hand ("cut")
    {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.11, 8), std("#4a3826", 0.7));
      grip.rotation.x = Math.PI / 2;
      grip.position.set(0, 0, 0.05);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.035, 0.17), std("#c8ccd2", 0.25));
      blade.position.set(0, 0.008, 0.175);
      blade.castShadow = true;
      this.knifeG.add(grip, blade);
      this.knifeG.visible = false;
      this.armR.hand.add(this.knifeG);
    }

    this.group.add(this.torso);
    this.group.visible = false;
  }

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
  update(s: RizalState, t: number) {
    this.group.visible = true;
    const ph = s.phase ?? 0;
    const breath = Math.sin(t * 1.7) * 0.004;
    let waistY = 0.94, lean = 0.02, headYaw = s.headYaw ?? 0, headPitch = s.headPitch ?? 0.03, headRoll = 0, lidK = 1;
    let torsoYaw = 0;
    let rodFlex = 0;
    let hL = new THREE.Vector3(-0.245, -0.40, 0.03);
    let hR = new THREE.Vector3(0.245, -0.40, 0.03);
    let legs: "stand" | "walk" | "sit" | "kneel" = "stand";
    const cyc = ph * Math.PI * 2;

    switch (s.pose) {
      case "laugh": { // laughing the legend off — head back, shoulders up
        const bob = Math.abs(Math.sin(t * 5.2));
        waistY += bob * 0.014;
        lean = -0.07; headPitch = -0.20 + Math.sin(t * 5.2) * 0.05;
        hL.set(-0.28, -0.30, 0.06); hR.set(0.29, -0.10, 0.20);
        break;
      }
      case "walk": {
        legs = "walk";
        waistY = 0.905 - Math.abs(Math.sin(cyc)) * 0.012;
        headPitch = 0.04;
        hL.set(-0.245, -0.40, Math.sin(cyc) * 0.13);
        hR.set(0.25, -0.37, -Math.sin(cyc) * 0.09);
        break;
      }
      case "talk": { // arguing a point at the market — one hand chops the air
        hR.set(0.26, -0.05, 0.30); hL.set(-0.25, -0.38, 0.05);
        headPitch = 0.0; lean = 0.05;
        // v4: the chopping hand actually chops (the pose was frozen
        // for whole lines — user review, defect 6)
        hR.y += Math.sin(t * 2.8) * 0.055;
        hR.z += Math.cos(t * 2.8) * 0.030;
        headPitch += Math.sin(t * 2.8 + 0.4) * 0.03;
        break;
      }
      case "weigh": { // the bet: left hand HIGH with the scale + fish
        hL.set(-0.22, 0.52, 0.22); hR.set(0.25, -0.38, 0.05);
        headPitch = -0.05; headYaw = (s.headYaw ?? -0.2);
        lean = 0.03;
        // v4: the raised arm breathes/sways a little (the scale
        // itself swings — see the scaleG lines below)
        hL.y += Math.sin(t * 1.9) * 0.018;
        break;
      }
      case "tie": { // kneeling at the jetty, tying the red thread:
        // both hands low in front, head bowed to the line
        legs = "kneel"; waistY = 0.52;
        lean = 0.34; headPitch = 0.42;
        hL.set(-0.10, -0.30, 0.34); hR.set(0.10, -0.30, 0.34);
        // v4: the fingers WORK the knot — small opposed circles
        hL.x += Math.sin(t * 3.4) * 0.013; hL.z += Math.cos(t * 3.4) * 0.013;
        hR.x += Math.sin(t * 3.4 + 2.1) * 0.013; hR.z += Math.cos(t * 3.4 + 2.1) * 0.013;
        headPitch += Math.sin(t * 1.7) * 0.02;
        break;
      }
      case "sit": { // in the boat: thighs forward, hands on knees
        legs = "sit"; waistY = 0.60;
        lean = 0.04; headPitch = 0.05;
        hL.set(-0.19, -0.40, 0.28); hR.set(0.20, -0.40, 0.28);
        break;
      }
      case "holdline": { // the test: SEATED in the boat, both hands on
        // the rod — right at the reel, left up the pole — rod angled
        // out over the water (+Z local).
        // v4 REWORK (user review, defect 8 — "tarik-ulur kail diem
        // aja, ga jelas"): (a) the hands are RAISED above the
        // gunwale — the old hands sat at world y 0.53–0.65, BELOW
        // the rim (0.74), so the hull hid them and the rod read as
        // a stray line on the boat's side; (b) a WORK cycle runs
        // the whole pose: hands haul back and ease forward, the
        // body rocks with the haul, the rod tip dips under load —
        // effort scaled by s.work (planner: relaxed → straining).
        legs = "sit"; waistY = 0.60;
        lean = 0.10; headPitch = 0.10;
        const w = s.work ?? 0.3;
        const amp = 0.35 + 0.65 * w;
        const haul = Math.sin(t * (1.6 + 1.3 * w));
        hR.set(0.17, 0.02, 0.36); hL.set(-0.03, 0.16, 0.55);
        hR.z -= haul * 0.055 * amp; hR.y += haul * 0.020 * amp;
        hL.z -= haul * 0.040 * amp; hL.y += haul * 0.015 * amp;
        lean += haul * 0.035 * amp;
        headPitch += Math.sin(t * 0.7) * 0.02;
        rodFlex = haul * 0.045 * amp + Math.sin(t * 2.3) * 0.006;
        break;
      }
      case "cast": { // L18: the second throw — v4 ANIMATED across
        // the line (phase = line u from the planner): wind back →
        // sweep forward → settle into the hold, so the throw is an
        // action, not a statue (user review, defect 6)
        legs = "sit"; waistY = 0.60;
        const u = s.phase ?? 0.5;
        const k1 = smooth(u / 0.35), k2 = smooth((u - 0.35) / 0.27), k3 = smooth((u - 0.62) / 0.38);
        torsoYaw = lerp(lerp(-0.40, -0.62, k1), 0.30, k2) * (1 - k3) + 0.05 * k3;
        lean = lerp(lerp(-0.04, -0.10, k1), 0.10, k2);
        hR.set(
          lerp(lerp(0.30, 0.34, k1), 0.22, k2) * (1 - k3) + 0.17 * k3,
          lerp(lerp(0.18, 0.24, k1), 0.05, k2) * (1 - k3) + 0.02 * k3,
          lerp(lerp(-0.18, -0.34, k1), 0.45, k2) * (1 - k3) + 0.36 * k3);
        hL.set(
          lerp(-0.14, -0.20, k1) * (1 - k3) + -0.03 * k3,
          lerp(-0.10, -0.04, k1) * (1 - k3) + 0.16 * k3,
          lerp(0.30, 0.38, k2) * (1 - k3) + 0.55 * k3);
        headYaw = (s.headYaw ?? 0.3); headPitch = -0.04 + k2 * 0.10;
        break;
      }
      case "lean": { // L23–L25: bent FAR over the boat's side — waist
        // hinged, head down at the water, rod trailing in the right
        // hand. SEATED legs (he never stands in the boat).
        legs = "sit"; waistY = 0.60;
        lean = 0.52; headPitch = 0.38;
        hR.set(0.24, -0.30, 0.42); hL.set(-0.22, -0.34, 0.30);
        break;
      }
      case "frozen": { // L25 startle: flung upright, arms half-out, eyes wide
        legs = "sit"; waistY = 0.60;
        hL.set(-0.32, 0.02, 0.22); hR.set(0.32, 0.02, 0.22);
        headPitch = -0.10; lean = -0.10; lidK = 0.22;
        break;
      }
      case "cut": { // L26: the slash — right arm chops down-forward
        legs = "sit"; waistY = 0.60;
        lean = 0.22; headPitch = 0.18;
        hR.set(0.20, -0.05, 0.48); hL.set(-0.26, -0.30, 0.10);
        // v4: the slash actually swings (phase = sub-shot u)
        const ch = Math.sin(Math.min(1, (s.phase ?? 0.5) * 1.8) * Math.PI);
        hR.y -= ch * 0.10; hR.z += ch * 0.06;
        break;
      }
      case "row": { // L27: rowing hard — both hands forward-down on
        // the oar, body rocking with the stroke (phase-driven)
        legs = "sit"; waistY = 0.60;
        const rock = Math.sin(cyc) * 0.10;
        lean = 0.16 + rock; headPitch = 0.08;
        hR.set(0.14, -0.22 + rock * 0.4, 0.40); hL.set(-0.14, -0.22 + rock * 0.4, 0.40);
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
    this.torso.rotation.y = torsoYaw;
    // v4: a subtle weight-shift sway under the quiet poses too
    // (stand/sit were statue-still for whole lines — defect 6)
    this.torso.rotation.z = legs === "walk" ? Math.sin(cyc) * 0.02 : Math.sin(t * 0.85 + (s.blink ?? 1)) * 0.012;
    this.belt.position.y = waistY - 0.03;
    this.belt.position.x = 0; this.belt.position.z = 0.01;
    this.headG.rotation.y = headYaw;
    this.headG.rotation.x = headPitch;
    this.headG.rotation.z = headRoll;
    const lid = Math.max(0, Math.min(1, lidAt15(t, s.blink ?? 1) * lidK));
    const lidS = lid * lid * (3 - 2 * lid);
    const lidRot = lerp(-2.05, -0.12, lidS);
    this.lidL.rotation.x = lidRot;
    this.lidR.rotation.x = lidRot;

    if (s.handR) hR.set(...s.handR);
    if (s.handL) hL.set(...s.handL);

    // ---- arms + props ------------------------------------------------------
    const shL = new THREE.Vector3(-0.185, 0.40, 0.01);
    const shR = new THREE.Vector3(0.185, 0.40, 0.01);
    this.poseArm(this.armL, shL, hL);
    this.poseArm(this.armR, shR, hR);
    this.rodG.visible = s.pose === "holdline" || s.pose === "cast" || s.pose === "lean";
    this.rodG.rotation.x = rodFlex;
    this.scaleG.visible = s.pose === "weigh";
    // the hanging scale SWINGS on its hook while he holds it high
    this.scaleG.rotation.x = s.pose === "weigh" ? Math.sin(t * 2.3) * 0.10 : 0;
    this.scaleG.rotation.z = s.pose === "weigh" ? Math.cos(t * 1.7) * 0.07 : 0;
    this.knifeG.visible = s.pose === "cut";

    // ---- legs: two-bone IK to explicit foot targets ------------------
    const L1 = 0.44, L2 = 0.44, ANK = 0.05;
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
      shoeG.position.set(ankle.x, Math.max(0.005, ankle.y - 0.045), ankle.z - 0.02);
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
    } else if (legs === "sit") {
      // seated (boat bench / jetty edge): thighs forward, shins down,
      // feet flat on the floor under him
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.092, -0.105, ANK, 0.40, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.092, 0.105, ANK, 0.38, true);
    } else if (legs === "kneel") {
      // kneeling: shins folded back along the ground, feet behind
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.092, -0.10, 0.06, -0.30, false);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.092, 0.10, 0.06, -0.32, false);
    } else {
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.092, -0.099, ANK, 0.01, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.092, 0.099, ANK, -0.01, true);
    }
    this.group.updateMatrixWorld(true);
  }

  /** world position of the right hand (the rod hand). */
  handWorld(out: THREE.Vector3) {
    return this.armR.hand.getWorldPosition(out);
  }
  /** world position of the left hand. */
  handWorldL(out: THREE.Vector3) {
    return this.armL.hand.getWorldPosition(out);
  }
}
