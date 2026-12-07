// Bagas as REAL 3D geometry — built on the Ep.13 bimo3d.ts system
// (the user's approved in-scene actor pattern): modelled volume,
// structured eyes with real blink shells, a neck that turns, arms
// aimed per pose, and legs driven by two-bone IK to explicit foot
// targets — he WALKS and SITS, he does not glide, and every pose is
// grounded.
// Bagas: young SKEPTICAL PASSENGER, ±26 — a maroon PLAID FLANNEL
// shirt (canvas plaid texture on ONE lathe volume) over a black tee,
// blue jeans, sneakers, a small DAYPACK on his back. His HAIR is a
// SOLID MASS (standing rule): a sculpted sphere-segment hood cut at
// the hairline plus side masses — never strand lines. Props: PHONE
// in his right hand (its screen shows a STOPWATCH — he times every
// trip) and the PAPER TICKET pinched in his left hand, its printed
// face drawn on canvas: "BANYUWANGI — SURABAYA" and a big "1965".
// Poses: stand, walk, laugh (L09 — laughing the ghost bus off as a
// mere unlicensed bus), duduk (seated in the bus: thighs forward,
// feet on the cabin floor), phone (L11/L28 — stopwatch raised,
// looking at it), bicara (L13 — leaning toward the neighbour,
// talking to him), ticket (L14 — the ticket up in his left hand, a
// laughing glance down at it), berdiri (L19 — half-risen from his
// seat, turning toward the conductor), frozen (startle, eyes wide),
// periksa (L33/S4 — both hands bring the ticket up close, studying
// the year printed on it).
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";
import { lidAt14 } from "./cast14";
import { ctex } from "../layang/paint";

export type BagasPose =
  | "stand" | "walk" | "run" | "laugh" | "duduk" | "phone" | "phonestand"
  | "bicara" | "ticket" | "berdiri" | "frozen" | "periksa";
export type BagasState = {
  x: number; z: number; y?: number; yaw: number; pose: BagasPose;
  phase?: number; tremble?: number;
  headYaw?: number; headPitch?: number; blink?: number;
  handR?: [number, number, number];
  handL?: [number, number, number];
};

const SKIN = "#c98a4e";
const HAIR = "#14100c";
const FLANNEL = "#7a2e2e";       // maroon plaid base
const TEE = "#1c1c20";
const JEANS = "#33507a";
const SHOE = "#d8d4cc";          // light sneakers
const SHOE_SOLE = "#8a857c";
const INK = "#1d130c";
const IRIS = "#3a2312";

/** maroon plaid: dark red ground, darker + cream crossing bands —
 *  canvas x runs around the lathe, so the check reads as flannel. */
const flannelTex = () => ctex("bhFlannel", 256, 256, (g) => {
  g.fillStyle = FLANNEL; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = "rgba(30,10,10,0.55)"; g.fillRect(i * 64, 0, 22, 256); g.fillRect(0, i * 64, 256, 22);
    g.fillStyle = "rgba(232,214,178,0.35)"; g.fillRect(i * 64 + 30, 0, 4, 256); g.fillRect(0, i * 64 + 30, 256, 4);
    g.fillStyle = "rgba(30,10,10,0.3)"; g.fillRect(i * 64 + 44, 0, 8, 256); g.fillRect(0, i * 64 + 44, 256, 8);
  }
});
/** the ticket's printed face: route line, a big year, small print —
 *  drawn bold so "1965" reads at still distance. */
export const ticketTex = () => ctex("bhTicket", 256, 160, (g) => {
  g.fillStyle = "#efe6cf"; g.fillRect(0, 0, 256, 160);
  g.strokeStyle = "#8a2e2e"; g.lineWidth = 5; g.strokeRect(6, 6, 244, 148);
  g.fillStyle = "#33302a"; g.textAlign = "center";
  g.font = "bold 25px sans-serif";
  g.fillText("BANYUWANGI — SURABAYA", 128, 40);
  g.fillStyle = "#8a2e2e";
  g.font = "bold 62px sans-serif";
  g.fillText("1965", 128, 108);
  g.fillStyle = "#6a6455";
  g.font = "16px sans-serif";
  g.fillText("KARCIS PENUMPANG", 128, 140);
});
/** the phone screen: a stopwatch face — ring + digits. */
const watchTex = () => ctex("bhWatch", 128, 200, (g) => {
  g.fillStyle = "#101418"; g.fillRect(0, 0, 128, 200);
  g.strokeStyle = "#57c98a"; g.lineWidth = 5;
  g.beginPath(); g.arc(64, 72, 42, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#d8f2e2"; g.textAlign = "center";
  g.font = "bold 34px monospace";
  g.fillText("05:00", 64, 84);
  g.fillStyle = "#8aa896"; g.font = "15px monospace";
  g.fillText("STOPWATCH", 64, 150);
});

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

/** sculpted head: young man (bimo pattern) — clean jaw, slight brow ridge. */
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

export class BagasActor3D {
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
  private phoneG = new THREE.Group();
  private ticketG = new THREE.Group();

  constructor() {
    const skin = std(SKIN, 0.8);
    const flannel = new THREE.MeshStandardMaterial({ map: flannelTex(), roughness: 0.95 });
    const tee = std(TEE, 0.95);
    const hair = std(HAIR, 0.65);
    const jeans = std(JEANS, 0.95);

    // ================= legs (posed per-frame by IK) ===================
    this.thighL = seg(0.066, 0.052, jeans); this.thighR = seg(0.066, 0.052, jeans);
    this.shinL = seg(0.049, 0.038, jeans); this.shinR = seg(0.049, 0.038, jeans);
    // SNEAKERS: light canvas, white toe cap, flat sole.
    const shoe = (g: THREE.Group) => {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.032, 0.25), std(SHOE_SOLE, 0.8));
      sole.position.set(0, 0.016, 0.035); sole.castShadow = true;
      const upper = new THREE.Mesh(new THREE.SphereGeometry(0.047, 12, 10), std(SHOE, 0.85));
      upper.scale.set(0.95, 0.72, 1.5); upper.position.set(0, 0.045, 0.03);
      const heel = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.062, 0.10), std(SHOE, 0.85));
      heel.position.set(0, 0.055, -0.01); heel.castShadow = true;
      g.add(sole, upper, heel);
    };
    shoe(this.shoeL); shoe(this.shoeR);
    this.group.add(this.thighL, this.thighR, this.shinL, this.shinR, this.shoeL, this.shoeR);

    // belt
    this.belt = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.176, 0.05, 24), std("#2a2019", 0.7));
    this.belt.castShadow = true;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.03, 0.012), std("#9aa2ac", 0.4));
    buckle.position.set(0, 0, 0.174);
    this.belt.add(buckle);
    this.group.add(this.belt);

    // ================= torso: open flannel over a tee, ONE lathe ======
    // the flannel shell carries the plaid; a black tee wedge fills the
    // open front V; two chest pockets read as shirt, not jacket.
    const prof: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.05), new THREE.Vector2(0.170, -0.05), new THREE.Vector2(0.180, 0.1),
      new THREE.Vector2(0.194, 0.24), new THREE.Vector2(0.198, 0.33), new THREE.Vector2(0.176, 0.43),
      new THREE.Vector2(0.138, 0.485), new THREE.Vector2(0.082, 0.5),
    ];
    const shirtM = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), flannel);
    shirtM.castShadow = true;
    this.torso.add(shirtM);
    // the tee V at the chest: a dark wedge just proud of the shell
    const wedge = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.34, 0.012), tee);
    wedge.position.set(0, 0.27, 0.183); wedge.rotation.x = 0.05;
    this.torso.add(wedge);
    // collar: an open shirt collar — two angled flaps
    for (const s of [-1, 1]) {
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.05, 0.012), flannel);
      flap.position.set(s * 0.062, 0.475, 0.115);
      flap.rotation.set(0.35, s * 0.5, s * 0.25);
      flap.castShadow = true;
      this.torso.add(flap);
    }
    // chest pockets
    for (const s of [-1, 1]) {
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.085, 0.012), flannel);
      pocket.position.set(s * 0.105, 0.315, 0.178);
      pocket.rotation.x = 0.03;
      this.torso.add(pocket);
    }

    // ================= the DAYPACK (child of the torso) ===============
    {
      const pack = new THREE.Group();
      pack.position.set(0, 0.06, -0.27);
      const packM = std("#3a5a78", 0.95);
      const packM2 = std("#2c4358", 0.95);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.17), packM);
      body.position.set(0, 0.16, 0); body.castShadow = true;
      pack.add(body);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.32, 18), packM2);
      lid.rotation.z = Math.PI / 2;
      lid.position.set(0, 0.35, 0); lid.castShadow = true;
      pack.add(lid);
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.22, 0.05), packM2);
      pocket.position.set(0, 0.13, -0.105); pocket.castShadow = true;
      pack.add(pocket);
      this.torso.add(pack);
      // shoulder straps over the flannel
      for (const s of [-1, 1]) {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.34, 0.012), packM2);
        strap.position.set(s * 0.10, 0.27, 0.186);
        strap.rotation.x = -0.03;
        this.torso.add(strap);
      }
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
    // eyes: sclera + iris + pupil + highlight + blink shell (bimo pattern)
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
      const shellGeo = new THREE.SphereGeometry(0.0395, 24, 14, 0, Math.PI * 0.62);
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
      const brow = lock(browPts, [0.0095, 0.011, 0.011, 0.008], std("#14100c", 0.85), 12, 8);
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
    // HAIR = SOLID MASS (standing rule): sphere-segment hood + side
    // masses + back mass — one readable block, no strands.
    {
      const hood = new THREE.Mesh(
        new THREE.SphereGeometry(0.213, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.56), hair);
      hood.scale.set(1.0, 1.05, 0.97);
      hood.position.set(0, 0.018, -0.008);
      hood.rotation.x = -0.14;
      hood.castShadow = true;
      H.add(hood);
      for (const s of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.SphereGeometry(0.098, 18, 14), hair);
        side.scale.set(0.42, 0.95, 0.95);
        side.position.set(s * 0.188, 0.015, -0.018);
        side.castShadow = true;
        H.add(side);
      }
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), hair);
      back.scale.set(1.05, 0.95, 0.55);
      back.position.set(0, 0.005, -0.125);
      back.castShadow = true;
      H.add(back);
    }
    this.torso.add(this.headG);

    // ================= arms: flannel sleeves (rolled at the forearm) ==
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.057, 0.045, flannel);
      arm.fore = seg(0.037, 0.028, skin);       // rolled sleeves: bare forearms
      const cuff = seg(0.044, 0.042, flannel);  // the rolled cuff ring rides the forearm base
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

    // ================= props ===========================================
    // phone in the right hand: dark slab + STOPWATCH screen
    {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.012), std("#14161a", 0.6));
      slab.position.set(0, 0.045, 0.035); slab.rotation.x = -0.25;
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.062, 0.13),
        new THREE.MeshBasicMaterial({ map: watchTex(), fog: false }));
      scr.position.set(0, 0.048, 0.0425); scr.rotation.x = -0.25;
      this.phoneG.add(slab, scr);
      this.phoneG.visible = false;
      this.armR.hand.add(this.phoneG);
    }
    // the TICKET in the left hand: a small cream card, printed face out
    {
      const card = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.065, 0.004), std("#e8dfc8", 0.85));
      card.position.set(0, 0.03, 0.045); card.rotation.x = -0.35;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.10, 0.06),
        new THREE.MeshBasicMaterial({ map: ticketTex(), fog: false }));
      face.position.set(0, 0.0305, 0.0475); face.rotation.x = -0.35;
      this.ticketG.add(card, face);
      this.ticketG.visible = false;
      this.armL.hand.add(this.ticketG);
    }

    this.group.add(this.torso);
    this.group.visible = false;
  }

  private poseArm(arm: Arm, shoulder: THREE.Vector3, handPos: THREE.Vector3) {
    const elbow = new THREE.Vector3().lerpVectors(shoulder, handPos, 0.52)
      .add(new THREE.Vector3(Math.sign(shoulder.x) * 0.05, -0.025, -0.03));
    if (arm.up) aim(arm.up, shoulder, elbow);
    if (arm.fore) aim(arm.fore, elbow, handPos);
    if (arm.sleeve) { // the rolled cuff: a short ring at the forearm's base
      const at = new THREE.Vector3().lerpVectors(elbow, handPos, 0.10);
      const to = new THREE.Vector3().lerpVectors(elbow, handPos, 0.30);
      aim(arm.sleeve, at, to);
    }
    arm.hand.position.copy(handPos);
  }

  /** place + pose for this frame. t in ambient-gated seconds. */
  update(s: BagasState, t: number) {
    this.group.visible = true;
    const ph = s.phase ?? 0;
    const breath = Math.sin(t * 1.7) * 0.004;
    let waistY = 0.94, lean = 0.02, headYaw = s.headYaw ?? 0, headPitch = s.headPitch ?? 0.03, headRoll = 0, lidK = 1;
    let torsoYaw = 0;
    let hL = new THREE.Vector3(-0.245, -0.40, 0.03);
    let hR = new THREE.Vector3(0.245, -0.40, 0.03);
    let legs: "stand" | "walk" | "duduk" = "stand";
    let gaitK = 1; // run pose scales the walk gait (stride + lift)
    const cyc = ph * Math.PI * 2;

    switch (s.pose) {
      case "laugh": { // L09: laughing the bus off — head back, shoulders shaking
        // SEATED laugh (the only laugh in this episode is in the seat):
        // seated legs + waist, so the shins never clip the cushion.
        legs = "duduk"; waistY = 0.565;
        const bob = Math.abs(Math.sin(t * 5.2));
        waistY += bob * 0.016;
        lean = -0.06; headPitch = -0.18 + Math.sin(t * 5.2) * 0.05;
        hL.set(-0.27, -0.34, 0.05); hR.set(0.30, -0.06, 0.22);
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
      case "run": { // L25b/L26a (v3 repair): the flight from the ghost bus —
        // same walk gait at 1.55x amplitude/cadence feel, hard forward
        // lean, arms pumping: reads as running, not walking.
        legs = "walk"; gaitK = 1.55;
        waistY = 0.90 - Math.abs(Math.sin(cyc)) * 0.022;
        lean = 0.17; headPitch = 0.10;
        hL.set(-0.25, -0.34, Math.sin(cyc) * 0.24);
        hR.set(0.25, -0.33, -Math.sin(cyc) * 0.24);
        break;
      }
      case "duduk": { // seated in the bus: upright, hands on his thighs,
        // phone in the right hand resting on his leg
        legs = "duduk"; waistY = 0.565;
        lean = 0.03; headPitch = 0.05;
        hL.set(-0.20, -0.42, 0.30); hR.set(0.21, -0.42, 0.30);
        break;
      }
      case "phone": { // L11: the stopwatch raised, eyes on it — SEATED
        // (cabin). The standing twin is "phonestand" (L28, terminal).
        // RAISED 5 Des QC v2: the phone at lap level hid behind the row-2
        // seat back (only a sliver of screen showed) — now held up at
        // chest height, clear of every seat back, screen toward the camera.
        legs = "duduk"; waistY = 0.565;
        hR.set(0.15, 0.42, 0.30); hL.set(-0.20, -0.42, 0.30);
        headPitch = 0.12; lean = 0.06;
        break;
      }
      case "phonestand": { // L28: the stopwatch raised, eyes on it — STANDING
        // (terminal, morning). Same arm/head targets as "phone", standing legs.
        hR.set(0.15, 0.42, 0.30); hL.set(-0.20, -0.42, 0.30);
        headPitch = 0.12; lean = 0.06;
        break;
      }
      case "bicara": { // L13: leaning toward the neighbour (+X local),
        // talking to him — torso twisted, head turned hard right
        legs = "duduk"; waistY = 0.565;
        torsoYaw = 0.38; headYaw = (s.headYaw ?? 0.55);
        lean = 0.05; headPitch = 0.02; headRoll = 0.06;
        hL.set(-0.20, -0.42, 0.30); hR.set(0.24, -0.30, 0.33);
        break;
      }
      case "ticket": { // L14: the ticket up in his LEFT hand, a
        // laughing glance down at the printed year
        legs = "duduk"; waistY = 0.565;
        hL.set(-0.13, 0.13, 0.35); hR.set(0.21, -0.42, 0.30);
        headPitch = 0.26; headYaw = (s.headYaw ?? -0.15); lean = 0.05;
        break;
      }
      case "berdiri": { // L19: half-risen from the seat, turning aft
        // toward the conductor — knees bent, one hand on the seat back.
        // SEATED legs (thighs forward, feet planted forward on the
        // cabin floor) + raised waist: standing legs here would drive
        // the shins straight through the seat cushion.
        legs = "duduk";
        waistY = 0.74; lean = 0.10;
        torsoYaw = -0.5; headYaw = (s.headYaw ?? -0.4);
        hL.set(-0.26, -0.30, 0.10); hR.set(0.28, -0.18, -0.22);
        break;
      }
      case "frozen": { // startle: arms half-out, eyes wide — SEATED
        // (L23–24, in the seat): seated legs + waist, so the figure
        // stays in the seat instead of standing through the cushion.
        legs = "duduk"; waistY = 0.565;
        hL.set(-0.31, 0.02, 0.24); hR.set(0.31, 0.02, 0.24);
        headPitch = -0.06; lean = -0.04; lidK = 0.22;
        break;
      }
      case "periksa": { // S4/L32: both hands bring the ticket up close
        // before his face, the year studied in the morning light
        hL.set(-0.10, 0.22, 0.33); hR.set(0.13, 0.20, 0.33);
        headPitch = 0.20; lean = 0.06;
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
    this.torso.rotation.z = legs === "walk" ? Math.sin(cyc) * 0.02 : 0;
    this.belt.position.y = waistY - 0.02;
    this.headG.rotation.y = headYaw;
    this.headG.rotation.x = headPitch;
    this.headG.rotation.z = headRoll;
    const lid = Math.max(0, Math.min(1, lidAt14(t, s.blink ?? 1) * lidK));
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
    this.phoneG.visible = s.pose === "phone" || s.pose === "phonestand" || s.pose === "duduk" || s.pose === "walk" || s.pose === "run";
    this.ticketG.visible = s.pose === "ticket" || s.pose === "periksa";

    // ---- legs: two-bone IK to explicit foot targets (bimo pattern) --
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
      const stride = 0.24 * gaitK;
      for (const [thigh, shin, shoeG, sx, off] of [
        [this.thighL, this.shinL, this.shoeL, -1, Math.PI],
        [this.thighR, this.shinR, this.shoeR, 1, 0],
      ] as const) {
        const c = cyc + off;
        const lift = 0.09 * gaitK * Math.max(0, Math.cos(c));
        poseLegIK(thigh, shin, shoeG, sx * 0.092, sx * 0.099, ANK + lift, stride * Math.sin(c), lift <= 0.001);
      }
    } else if (legs === "duduk") {
      // seated: thighs forward, shins down, feet flat on the cabin floor
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.092, -0.105, ANK, 0.40, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.092, 0.105, ANK, 0.38, true);
    } else {
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.092, -0.099, ANK, 0.01, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.092, 0.099, ANK, -0.01, true);
    }
    this.group.updateMatrixWorld(true);
  }

  /** world position of the right hand. */
  handWorld(out: THREE.Vector3) {
    return this.armR.hand.getWorldPosition(out);
  }

  /** world position of the left hand (the ticket hand). */
  handWorldL(out: THREE.Vector3) {
    return this.armL.hand.getWorldPosition(out);
  }
}
