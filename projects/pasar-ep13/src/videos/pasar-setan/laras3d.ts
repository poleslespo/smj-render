// Laras as REAL 3D geometry — built on the Ep.12 galih3d.ts system
// (the user's approved in-scene actor pattern): modelled volume,
// structured eyes with real blink shells, a neck that turns, arms aimed
// per pose, and legs driven by two-bone IK to explicit foot targets —
// she WALKS, she does not glide, and every pose is grounded.
// Laras: female hiker, ±24 — SLIMMER sculpt than Galih (narrower jaw
// taper, smaller nose, thinner brows, slightly fuller lips) and a
// slightly SMALLER figure overall (narrower shoulders, slimmer torso
// lathe, shorter legs). Mustard-yellow hiking jacket as ONE lathe
// volume with a standing collar, dark trousers, hiking boots, a
// smaller green CARRIER on her back, and a knitted maroon BEANIE
// (band + dome + pompom, canvas knit texture) — her silhouette is the
// beanie + bob, NOT loose long hair: the hair is a SOLID MASS (the
// user's new standard — a bob back-mass + side masses in front of the
// ears down to the jaw line; NO lock()/strand hair anywhere).
// Props: a LEAF in her right hand and a small COIN — in the lempar
// pose (L18, answering the market's call CORRECTLY: bowing politely,
// coin thrown forward from the right hand) the leaf moves to her LEFT
// hand at her chest and the coin shows in the right.
// Poses: stand (breathing, wary), walk (IK gait), dengar (head cocked
// to listen, body leaned in, tense and still), lempar (L18 — polite
// bow + coin toss), tarik (L25 — both arms forward-down gripping,
// body leaning BACK against the pull), foto (standing close for a
// photo: relaxed shoulders, head up, thin smile — the smile is a
// second mouth lock toggled only for this pose).
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";
import { lidAt13 } from "./cast13";

export type LarasPose = "stand" | "walk" | "dengar" | "lempar" | "tarik" | "foto";
export type LarasState = {
  x: number; z: number; y?: number; yaw: number; pose: LarasPose;
  phase?: number; headYaw?: number; headPitch?: number; blink?: number;
  /** per-shot override of the right-hand target (torso space). */
  handR?: [number, number, number];
};

const SKIN = "#d9a066";
const HAIR = "#241610";          // dark brown hair MASS
const JACKET = "#d9a03c";        // mustard yellow, true colour
const JACKET_SH = "#b57f27";
const BEANIE = "#7a2e35";        // maroon knit
const BEANIE_SH = "#5e2129";
const TROUSER = "#33302a";
const SHOE = "#6b4a2f";          // brown hiking leather
const SHOE_SOLE = "#33291f";
const INK = "#1d130c";
const IRIS = "#3a2312";
const LIP = "#a05a48";
const CARRIER = "#4a6741";       // hiker green
const CARRIER_SH = "#38512f";
const LEAF = "#4a7a3a";
const COIN = "#d8b34a";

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

/** knitted-rib texture painted on a canvas: dense vertical ribs with a
 *  darker groove + a faint highlight, plus soft horizontal row shading.
 *  One canvas, cloned with its own repeat per beanie part. */
const knitTex = (rx: number, ry: number) => {
  const cv = document.createElement("canvas");
  cv.width = 256; cv.height = 128;
  const g = cv.getContext("2d")!;
  g.fillStyle = BEANIE; g.fillRect(0, 0, 256, 128);
  for (let x = 0; x < 256; x += 8) {
    g.fillStyle = "rgba(0,0,0,0.28)"; g.fillRect(x, 0, 2, 128);
    g.fillStyle = "rgba(255,235,220,0.10)"; g.fillRect(x + 4, 0, 2, 128);
    g.fillStyle = "rgba(0,0,0,0.10)"; g.fillRect(x + 6, 0, 1, 128);
  }
  for (let y = 0; y < 128; y += 16) {
    g.fillStyle = "rgba(0,0,0,0.07)"; g.fillRect(0, y, 256, 2);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  return t;
};

/** sculpted head: young woman — NARROWER overall than Galih, with a
 *  much stronger lower-x taper (slim jaw), soft cheek, subtle brow. */
const R = 0.195;
const headGeo = () => {
  const g = new THREE.SphereGeometry(R, 48, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ny = v.y / R;
    v.x *= 0.94; v.y *= 1.05; v.z *= 0.95;
    if (ny < 0) {
      const k = Math.pow(-ny, 1.35);
      v.x *= 1 - 0.24 * k;                    // slim jaw (Galih: only 0.13)
      v.z *= 1 - 0.06 * k;
      if (ny > -0.55 && ny < -0.15) v.x *= 1 + 0.015;   // soft cheek
    } else if (ny > 0.25 && v.z > 0) v.z *= 1 + 0.012 * (ny - 0.25);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};
const surfZ = (x: number, y: number) => {
  const a = R * 0.94, b = R * 1.05, c = R * 0.95;
  const q = 1 - (x * x) / (a * a) - (y * y) / (b * b);
  return q > 0 ? c * Math.sqrt(q) : 0;
};

type Arm = { up: THREE.Mesh | null; fore: THREE.Mesh | null; sleeve: THREE.Mesh | null; hand: THREE.Group };

export class LarasActor3D {
  group = new THREE.Group();
  private torso = new THREE.Group();          // origin at the waist
  private headG = new THREE.Group();          // neck pivot
  private lidL = new THREE.Group();
  private lidR = new THREE.Group();
  private armL: Arm = { up: null, fore: null, sleeve: null, hand: new THREE.Group() };
  private armR: Arm = { up: null, fore: null, sleeve: null, hand: new THREE.Group() };
  private thighL: THREE.Mesh; private thighR: THREE.Mesh;
  private shinL: THREE.Mesh; private shinR: THREE.Mesh;
  private shoeL = new THREE.Group(); private shoeR = new THREE.Group();
  private belt: THREE.Mesh;
  private mouthPlain: THREE.Mesh;
  private mouthSmile: THREE.Mesh;
  private leafR = new THREE.Group();          // leaf in the right hand
  private leafL = new THREE.Group();          // leaf in the left hand (lempar only)
  private coinG = new THREE.Group();          // coin in the right hand (lempar only)

  constructor() {
    const skin = std(SKIN, 0.8);
    const jacket = std(JACKET, 0.95), jacketSh = std(JACKET_SH, 0.95);
    const hairM = std(HAIR, 0.75);
    const trouser = std(TROUSER, 0.95);
    // beanie parts share the canvas knit, each with its own repeat
    const knitBand = new THREE.MeshStandardMaterial({ map: knitTex(4, 1), roughness: 0.95 });
    const knitDome = new THREE.MeshStandardMaterial({ map: knitTex(4, 2), roughness: 0.95 });

    // ================= legs (posed per-frame by IK) ===================
    this.thighL = seg(0.056, 0.044, trouser); this.thighR = seg(0.056, 0.044, trouser);
    this.shinL = seg(0.041, 0.031, trouser); this.shinR = seg(0.041, 0.031, trouser);
    const shoe = (g: THREE.Group) => {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.03, 0.225), std(SHOE_SOLE, 0.8));
      sole.position.set(0, 0.015, 0.032); sole.castShadow = true;
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.039, 12, 10), std(SHOE, 0.8));
      toe.scale.set(1.0, 0.55, 1.3); toe.position.set(0, 0.032, 0.125);
      const upper = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), std(SHOE, 0.8));
      upper.scale.set(0.95, 0.6, 1.5); upper.position.set(0, 0.045, 0.025);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.05, 0.055, 12), std(SHOE, 0.85));
      cuff.position.set(0, 0.062, -0.01); cuff.castShadow = true;
      g.add(sole, toe, upper, cuff);
    };
    shoe(this.shoeL); shoe(this.shoeR);
    this.group.add(this.thighL, this.thighR, this.shinL, this.shinR, this.shoeL, this.shoeR);

    // belt at the waist
    this.belt = new THREE.Mesh(new THREE.CylinderGeometry(0.154, 0.158, 0.05, 24), std("#24211c", 0.7));
    this.belt.castShadow = true;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.028, 0.012), std("#9aa2ac", 0.4));
    buckle.position.set(0, 0, 0.156);
    this.belt.add(buckle);
    this.group.add(this.belt);

    // ================= torso: mustard jacket, ONE lathe volume ========
    // slimmer + narrower-shouldered than the men's lathe; darker hem
    // band, a STANDING collar, a dark zipper line down the front.
    const prof: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.05), new THREE.Vector2(0.152, -0.05), new THREE.Vector2(0.162, 0.1),
      new THREE.Vector2(0.172, 0.24), new THREE.Vector2(0.176, 0.33), new THREE.Vector2(0.158, 0.43),
      new THREE.Vector2(0.126, 0.485), new THREE.Vector2(0.076, 0.5),
    ];
    const jacketM = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), jacket);
    jacketM.castShadow = true;
    this.torso.add(jacketM);
    const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.156, 0.16, 0.05, 28, 1, true), jacketSh);
    hem.position.set(0, -0.028, 0);
    this.torso.add(hem);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.094, 0.055, 20, 1, true), jacketSh);
    collar.position.set(0, 0.478, 0.002);
    this.torso.add(collar);
    const profR = (y: number) => y < 0.1 ? 0.160 : y < 0.24 ? 0.170 : y < 0.33 ? 0.174 : 0.166;
    const zipper = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.42, 0.005), std("#4a3a1a", 0.6));
    zipper.position.set(0, 0.20, profR(0.20) + 0.001);
    this.torso.add(zipper);

    // ================= the CARRIER (child of the torso, on her back) ==
    // smaller than a male hiker's pack: main sack, a top roll, a front
    // pocket, two side pockets, and the shoulder straps over the front.
    {
      const pack = new THREE.Group();
      const sack = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.40, 0.17), std(CARRIER, 0.95));
      sack.castShadow = true;
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.29, 14), std(CARRIER_SH, 0.95));
      roll.rotation.z = Math.PI / 2; roll.position.set(0, 0.235, 0); roll.castShadow = true;
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.17, 0.045), std(CARRIER_SH, 0.95));
      pocket.position.set(0, -0.06, -0.105); pocket.castShadow = true;
      pack.add(sack, roll, pocket);
      for (const s of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.15, 0.12), std(CARRIER_SH, 0.95));
        side.position.set(s * 0.168, -0.10, 0);
        pack.add(side);
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.30, 0.012), std(CARRIER_SH, 0.9));
        strap.position.set(s * 0.095, 0.28, 0.245);
        strap.rotation.x = 0.10;
        this.torso.add(strap);
      }
      pack.position.set(0, 0.20, -0.245);
      this.torso.add(pack);
    }

    // ================= neck + head ====================================
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.052, 0.1, 12), skin);
    neck.position.set(0, 0.47, 0);
    this.torso.add(neck);
    this.headG.position.set(0, 0.5, 0);
    const head = new THREE.Mesh(headGeo(), skin);
    head.position.set(0, 0.125, 0);
    head.castShadow = true;
    this.headG.add(head);
    const H = new THREE.Group();
    H.position.set(0, 0.125, 0);
    this.headG.add(H);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.040, 14, 10), skin);
      ear.scale.set(0.42, 0.72, 0.56);
      ear.position.set(s * 0.176, -0.01, 0.002);
      H.add(ear);
    }
    // eyes: sclera + iris + pupil + highlight + blink shell (galih3d pattern)
    for (const [lidG, s] of [[this.lidL, -1], [this.lidR, 1]] as const) {
      const ex = s * 0.064, ey = 0.0;
      const ez = surfZ(ex, ey);
      const white = new THREE.Mesh(new THREE.SphereGeometry(0.032, 24, 18),
        new THREE.MeshStandardMaterial({ color: "#f7f2e9", roughness: 0.35 }));
      white.scale.set(0.95, 1.0, 0.55);
      white.position.set(ex, ey, ez - 0.005);
      H.add(white);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.023, 20, 14), std(IRIS, 0.4));
      iris.scale.set(1, 1.06, 0.38);
      iris.position.set(ex, ey + 0.001, ez + 0.011);
      H.add(iris);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.011, 14, 10),
        new THREE.MeshStandardMaterial({ color: "#120a06", roughness: 0.3 }));
      pupil.scale.set(1, 1.06, 0.35);
      pupil.position.set(ex, ey + 0.001, ez + 0.0175);
      H.add(pupil);
      const hl = new THREE.Mesh(new THREE.CircleGeometry(0.0036, 10),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.2, 1.2), fog: false }));
      hl.position.set(ex - s * 0.006, ey + 0.010, ez + 0.0225);
      H.add(hl);
      const lash = new THREE.Mesh(new THREE.TorusGeometry(0.0345, 0.002, 8, 24, Math.PI * 0.6), std(INK, 0.6));
      lash.scale.set(0.97, 1.03, 1);
      lash.position.set(ex, ey + 0.004, ez + 0.0085);
      lash.rotation.z = Math.PI * 0.2;
      H.add(lash);
      const shellGeo = new THREE.SphereGeometry(0.0385, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.62);
      shellGeo.rotateX(Math.PI / 2);
      const shell = new THREE.Mesh(shellGeo, skin);
      shell.scale.set(0.99, 1.05, 0.68);
      lidG.add(shell);
      lidG.position.set(ex, ey, ez - 0.004);
      H.add(lidG);
      // brows: THINNER than Galih's, gently arched (lock allowed here)
      const browPts: [number, number, number][] = [
        [s * 0.100, 0.064, surfZ(s * 0.100, 0.064) + 0.004],
        [s * 0.064, 0.073, surfZ(s * 0.064, 0.073) + 0.006],
        [s * 0.032, 0.070, surfZ(s * 0.032, 0.070) + 0.006],
        [s * 0.010, 0.063, surfZ(s * 0.010, 0.063) + 0.004],
      ];
      const brow = lock(browPts, [0.0052, 0.0062, 0.0062, 0.0046], std("#1c110a", 0.85), 12, 8);
      brow.castShadow = false;
      H.add(brow);
    }
    // nose: SMALLER than Galih's
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.0145, 14, 10), skin);
    nose.scale.set(0.70, 0.85, 0.50);
    nose.position.set(0, -0.048, surfZ(0, -0.048) - 0.004);
    H.add(nose);
    // mouth: slightly FULLER lips (a thicker lock), lip colour; the
    // foto pose swaps in the upturned smile lock and hides this one.
    this.mouthPlain = lock([
      [-0.032, -0.100, surfZ(-0.032, -0.100) + 0.001],
      [-0.011, -0.104, surfZ(-0.011, -0.104) + 0.002],
      [0.011, -0.104, surfZ(0.011, -0.104) + 0.002],
      [0.032, -0.100, surfZ(0.032, -0.100) + 0.001],
    ], [0.0058, 0.0072, 0.0072, 0.0058], std(LIP, 0.8), 12, 8);
    this.mouthPlain.castShadow = false;
    H.add(this.mouthPlain);
    this.mouthSmile = lock([
      [-0.032, -0.094, surfZ(-0.032, -0.094) + 0.001],
      [-0.011, -0.103, surfZ(-0.011, -0.103) + 0.002],
      [0.011, -0.103, surfZ(0.011, -0.103) + 0.002],
      [0.032, -0.094, surfZ(0.032, -0.094) + 0.001],
    ], [0.0052, 0.0064, 0.0064, 0.0052], std(LIP, 0.8), 12, 8);
    this.mouthSmile.castShadow = false;
    this.mouthSmile.visible = false;
    H.add(this.mouthSmile);

    // ================= HAIR = SOLID MASS (user's new standard) ========
    // NO strands, NO lock() tubes: a bob built from solid volumes
    // UNDER the beanie — a back mass reaching the shoulders (a sphere
    // with the front wedge cut away so it never swallows the face),
    // side masses in front of the ears down to the jaw line, and a
    // flat fringe mass under the beanie band.
    {
      const back = new THREE.Mesh(
        new THREE.SphereGeometry(0.202, 28, 20, Math.PI / 2 + 0.85, Math.PI * 2 - 1.7), hairM);
      back.scale.set(1.0, 1.05, 1.0);
      back.position.set(0, -0.03, -0.02);
      back.castShadow = true;
      H.add(back);
      for (const s of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), hairM);
        side.scale.set(0.55, 1.5, 0.9);
        side.position.set(s * 0.163, -0.10, 0.055);
        side.castShadow = true;
        H.add(side);
      }
      const fringe = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), hairM);
      fringe.scale.set(1.45, 0.30, 0.60);
      fringe.position.set(0, 0.105, 0.125);
      H.add(fringe);
    }

    // ================= the BEANIE (kupluk rajut) ======================
    // maroon knit: a ribbed BAND cylinder + a DOME over the crown + a
    // small POMPOM on top — a silhouette no long-haired character has.
    {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.197, 0.204, 0.085, 28), knitBand);
      band.position.set(0, 0.148, 0);
      band.castShadow = true;
      H.add(band);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.198, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), knitDome);
      dome.scale.set(1.0, 0.82, 0.98);
      dome.position.set(0, 0.178, 0);
      dome.castShadow = true;
      H.add(dome);
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.047, 14, 10), std(BEANIE_SH, 1.0));
      pom.scale.set(1, 0.88, 1);
      pom.position.set(0, 0.345, 0);
      pom.castShadow = true;
      H.add(pom);
    }
    this.torso.add(this.headG);

    // ================= arms: full-length jacket sleeves ================
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.052, 0.041, jacket);
      arm.fore = seg(0.034, 0.025, jacketSh);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.034, 0.017, 0.048);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.028, 0.019, 0.025);
      curl.position.set(0, -0.006, 0.031);
      arm.hand.add(palm, curl);
      this.torso.add(arm.up, arm.fore, arm.hand);
    }

    // ================= props: LEAF + COIN ==============================
    // the leaf: a flattened sphere BENT along its length (vertices
    // curled) + a short stem; built twice — right hand (default) and
    // left hand (shown only while she throws the coin with the right).
    const makeLeaf = () => {
      const g = new THREE.Group();
      const geo = new THREE.SphereGeometry(0.055, 14, 10);
      const p = geo.attributes.position as THREE.BufferAttribute;
      const v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        v.y += Math.pow(Math.abs(v.z) / 0.055, 2) * 0.016;   // the bend
        p.setXYZ(i, v.x, v.y, v.z);
      }
      geo.computeVertexNormals();
      const blade = new THREE.Mesh(geo, std(LEAF, 0.85));
      blade.scale.set(0.75, 0.20, 1.3);
      blade.position.set(0, 0.012, 0.055);
      blade.rotation.x = -0.35;
      blade.castShadow = true;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.045, 8), std("#3c612c", 0.9));
      stem.position.set(0, 0.0, 0.005);
      stem.rotation.x = 0.9;
      g.add(blade, stem);
      return g;
    };
    this.leafR = makeLeaf();
    this.armR.hand.add(this.leafR);
    this.leafL = makeLeaf();
    this.leafL.visible = false;
    this.armL.hand.add(this.leafL);
    // the coin: a small gold disc pinched in the right hand — shown
    // only in the lempar pose, the moment she pays the market.
    {
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.005, 16),
        new THREE.MeshStandardMaterial({ color: COIN, roughness: 0.35, metalness: 0.6 }));
      coin.rotation.x = Math.PI / 2 - 0.3;
      coin.position.set(0, 0.012, 0.048);
      this.coinG.add(coin);
      this.coinG.visible = false;
      this.armR.hand.add(this.coinG);
    }

    this.group.add(this.torso);
    this.group.visible = false;
  }

  private poseArm(arm: Arm, shoulder: THREE.Vector3, handPos: THREE.Vector3) {
    const elbow = new THREE.Vector3().lerpVectors(shoulder, handPos, 0.52)
      .add(new THREE.Vector3(Math.sign(shoulder.x) * 0.045, -0.022, -0.028));
    if (arm.up) aim(arm.up, shoulder, elbow);
    if (arm.fore) aim(arm.fore, elbow, handPos);
    if (arm.sleeve) { // the short sleeve covers shoulder -> 55% of the upper arm
      const mid = new THREE.Vector3().lerpVectors(shoulder, elbow, 0.55);
      aim(arm.sleeve, shoulder, mid);
    }
    arm.hand.position.copy(handPos);
  }

  /** place + pose for this frame. t in ambient-gated seconds. */
  update(s: LarasState, t: number) {
    this.group.visible = true;
    const ph = s.phase ?? 0;
    const breath = Math.sin(t * 1.7) * 0.0035;
    let waistY = 0.87, lean = 0.02, headYaw = s.headYaw ?? 0, headPitch = s.headPitch ?? 0.03, lidK = 1;
    let headRoll = 0;
    let hL = new THREE.Vector3(-0.222, -0.38, 0.035);
    let hR = new THREE.Vector3(0.222, -0.38, 0.035);
    let legs: "stand" | "walk" | "tarik" | "foto" = "stand";
    const cyc = ph * Math.PI * 2;

    switch (s.pose) {
      case "walk": { // leaf kept steady in the right hand, left arm swings
        legs = "walk";
        waistY = 0.838 - Math.abs(Math.sin(cyc)) * 0.011;
        headPitch = 0.04;
        hL.set(-0.222, -0.38, -Math.sin(cyc) * 0.12);
        hR.set(0.222, -0.36, 0.09);
        break;
      }
      case "dengar": { // listening: head COCKED toward the sound, body
        // leaned in, arms still and tense — the held, sharpening beat
        headRoll = 0.17; headYaw += 0.32; headPitch = 0.06;
        lean = 0.08; lidK = 0.45;
        hL.set(-0.235, -0.40, 0.02);
        hR.set(0.255, -0.17, 0.10);   // right hand half-raised, frozen
        break;
      }
      case "lempar": { // L18: she answers CORRECTLY — a polite little
        // bow, the RIGHT arm extended throwing the COIN forward, the
        // LEFT hand holding the LEAF at her chest
        lean = 0.22; headPitch = 0.18; waistY = 0.852;
        hR.set(0.14, -0.04, 0.44);
        hL.set(-0.10, 0.09, 0.26);
        break;
      }
      case "tarik": { // L25: both arms forward-DOWN gripping, her whole
        // body leaning BACK against whatever is pulling the other way;
        // feet braced in a stagger so the lean reads as resistance
        legs = "tarik";
        lean = -0.20; headPitch = -0.04; waistY = 0.845;
        hL.set(-0.125, -0.20, 0.40);
        hR.set(0.125, -0.20, 0.40);
        break;
      }
      case "foto": { // standing CLOSE for a photo: shoulders relaxed,
        // head up and turned by state headYaw toward the phone, thin
        // smile (the smile mouth lock swaps in below)
        headPitch = s.headPitch ?? 0.0; lean = 0.0;
        legs = "foto";
        hL.set(-0.232, -0.40, 0.02);
        hR.set(0.232, -0.40, 0.02);
        break;
      }
      default: { // stand: breath + slow wary head drift, leaf in hand
        if (s.headYaw === undefined) headYaw = Math.sin(t * 0.4) * 0.11;
      }
    }

    // ---- placement -------------------------------------------------------
    this.group.position.set(s.x, s.y ?? 0, s.z);
    this.group.rotation.y = s.yaw;

    // ---- torso + head ----------------------------------------------------
    this.torso.position.y = waistY + breath;
    this.torso.rotation.x = lean;
    this.torso.rotation.z = legs === "walk" ? Math.sin(cyc) * 0.018 : 0;
    this.belt.position.y = waistY - 0.02;
    this.headG.rotation.y = headYaw;
    this.headG.rotation.x = headPitch;
    this.headG.rotation.z = headRoll;
    const lid = Math.max(0, Math.min(1, lidAt13(t, s.blink ?? 7) * lidK));
    const lidS = lid * lid * (3 - 2 * lid);
    const lidRot = lerp(-2.05, -0.12, lidS);
    this.lidL.rotation.x = lidRot;
    this.lidR.rotation.x = lidRot;
    this.mouthSmile.visible = s.pose === "foto";
    this.mouthPlain.visible = s.pose !== "foto";

    if (s.handR) hR.set(...s.handR);

    // ---- arms + props ------------------------------------------------------
    const shL = new THREE.Vector3(-0.163, 0.40, 0.01);
    const shR = new THREE.Vector3(0.163, 0.40, 0.01);
    this.poseArm(this.armL, shL, hL);
    this.poseArm(this.armR, shR, hR);
    const throwing = s.pose === "lempar";
    this.coinG.visible = throwing;
    this.leafL.visible = throwing;
    this.leafR.visible = !throwing;

    // ---- legs: two-bone IK to explicit foot targets (galih3d v4 pattern) --
    const L1 = 0.405, L2 = 0.405, ANK = 0.055;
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
      shoeG.position.set(ankle.x, Math.max(0.005, ankle.y - 0.05), ankle.z - 0.02);
      shoeG.rotation.x = planted ? 0 : -A2 * 0.65;
    };
    if (legs === "walk") {
      const stride = 0.22;
      for (const [thigh, shin, shoeG, sx, off] of [
        [this.thighL, this.shinL, this.shoeL, -1, Math.PI],
        [this.thighR, this.shinR, this.shoeR, 1, 0],
      ] as const) {
        const c = cyc + off;
        const lift = 0.08 * Math.max(0, Math.cos(c));
        poseLegIK(thigh, shin, shoeG, sx * 0.082, sx * 0.088, ANK + lift, stride * Math.sin(c), lift <= 0.001);
      }
    } else if (legs === "tarik") {
      // braced stagger: front foot planted ahead, back foot dug in behind
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.082, -0.09, ANK, 0.15, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.082, 0.095, ANK, -0.17, true);
    } else if (legs === "foto") {
      // feet close together for the group photo
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.082, -0.068, ANK, 0.005, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.082, 0.068, ANK, -0.005, true);
    } else {
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.082, -0.088, ANK, 0.01, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.082, 0.088, ANK, -0.01, true);
    }
    this.group.updateMatrixWorld(true);
  }

  /** world position of the right hand (prop / light anchor for staging). */
  handWorld(out: THREE.Vector3) {
    return this.armR.hand.getWorldPosition(out);
  }
}
