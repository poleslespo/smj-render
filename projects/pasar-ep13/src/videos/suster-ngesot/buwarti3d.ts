// Bu Warti as REAL 3D geometry — same system as the puskesmas set and
// the rebuilt Mirah (mirah3d.ts): modelled volume in the Ep.9 template
// family register, NOT a flat card. The card painter (cast10 buWartiFront)
// read as a pasted sticker next to Jaka's full mesh — user ruling: every
// built character shares the set's system.
//   - head: sculpted sphere (full cheeks, gentle jowls, soft jaw), ears
//   - face: STRUCTURED eyes — sclera + brown iris + pupil + small
//     highlight, with REAL eyelid shells that rotate shut (blink param);
//     worried brow tubes, forehead wrinkle arcs, natural-lip mouth, the
//     design's cheek mole. NO black glossy doll eyes (user-rejected).
//   - hair: centre-parted crown pulled back into a LOW BUN (volume)
//   - body: lathe blouse (faded floral cream, suggested with small colour
//     accents + placket + buttons) over a long dark-brown sarong lathe
//     with a muted-gold batik hem band; woven bag with handle
//   - ALIVE (user requirement): neck turns (headYaw/headPitch separate
//     from the body), eyelids blink (lid), arms gesture (hold the bag,
//     anxious hand at chest, hands in lap), breathing idle
//   - postures: STAND and SIT are parametric (sit drapes the sarong over
//     thighs on a seat of height seatY, shins down, sandals on the floor)
// Local space: +Z = facing, origin at the floor under the figure,
// authored at card scale 1.0 equivalence (1.8 tall; staging scale 0.88).
import * as THREE from "three";

const SKIN = "#f5c9a0";
const SKIN_SH = "#dfa878";
const HAIR = "#241a12";
const HAIR_HI = "#3a2a1a";
const BLOUSE = "#d8c6ae";
const BLOUSE_SH = "#c3ab8e";
const SKIRT = "#4a3626";
const SKIRT_SH = "#3a2a1c";
const GOLD = "#8a6f3c";
const BAG = "#a37f4e";
const BAG_SH = "#7d5f36";
const INK = "#241a12";
const IRIS = "#4a2a12";

const std = (color: string, rough = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });

/** tapered swept tube along a curve (hair locks, brows, mouth). */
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

/** sculpted head: rounder than Mirah's — full cheeks, gentle jowls. */
const R = 0.20;
const headGeo = () => {
  const g = new THREE.SphereGeometry(R, 48, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ny = v.y / R;
    v.y *= 1.03; v.z *= 0.96;
    if (ny < 0) {
      const k = Math.pow(-ny, 1.4);
      v.x *= 1 - 0.17 * k;                                  // soft jaw taper
      v.z *= 1 - 0.07 * k;
      if (ny > -0.62 && ny < -0.22) v.x *= 1 + 0.028;      // jowl fullness
      if (ny < -0.74) v.y += 0.010 * (-ny - 0.74) / 0.26;  // chin rounds up
    } else if (ny < 0.3) {
      v.x *= 1 + 0.045 * (1 - Math.abs(ny - 0.02) / 0.32); // full cheeks
    }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};
const surfZ = (x: number, y: number) => {
  const a = R, b = R * 1.03, c = R * 0.96;
  const q = 1 - (x * x) / (a * a) - (y * y) / (b * b);
  return q > 0 ? c * Math.sqrt(q) : 0;
};
const hh = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export type BuWartiState3D = {
  x: number; z: number; yaw: number;
  sit?: boolean;
  lid?: number;                 // 0 open .. 1 shut (blink)
  headYaw?: number;             // neck turn, relative to body facing
  headPitch?: number;
  gesture?: "chest" | "side" | "lap" | "point";
  t?: number;                   // ambient-gated seconds (idle life)
  scale?: number;
  seatY?: number;               // world seat height when sitting (m)
};

type Arm = { up: THREE.Mesh | null; fore: THREE.Mesh | null; hand: THREE.Group };

export class BuWartiActor3D {
  group = new THREE.Group();
  private torso = new THREE.Group();          // origin at the waist
  private headG = new THREE.Group();          // neck pivot
  private lowerStand = new THREE.Group();
  private lowerSit = new THREE.Group();
  private sitDrape: THREE.Mesh;
  private sitPanel: THREE.Mesh;
  private thighL: THREE.Mesh; private thighR: THREE.Mesh;
  private shinL: THREE.Mesh; private shinR: THREE.Mesh;
  private footSitL: THREE.Group; private footSitR: THREE.Group;
  private armL: Arm = { up: null, fore: null, hand: new THREE.Group() };
  private armR: Arm = { up: null, fore: null, hand: new THREE.Group() };
  private lidL = new THREE.Group();
  private lidR = new THREE.Group();
  private bagG = new THREE.Group();

  constructor() {
    const skin = std(SKIN, 0.8), skinSh = std(SKIN_SH, 0.85);
    const hair = std(HAIR, 0.6), hairHi = std(HAIR_HI, 0.55);
    const blouse = std(BLOUSE, 0.95), blouseSh = std(BLOUSE_SH, 0.95);
    const skirt = std(SKIRT, 0.95), skirtSh = std(SKIRT_SH, 0.95);

    // ================= standing lower: sarong + sandals ================
    const skirtProf: THREE.Vector2[] = [
      new THREE.Vector2(0.02, 0.045), new THREE.Vector2(0.205, 0.05), new THREE.Vector2(0.215, 0.12),
      new THREE.Vector2(0.206, 0.35), new THREE.Vector2(0.19, 0.65), new THREE.Vector2(0.174, 0.9),
      new THREE.Vector2(0.168, 1.0),
    ];
    const skirtMesh = new THREE.Mesh(new THREE.LatheGeometry(skirtProf, 28), skirt);
    skirtMesh.castShadow = true;
    this.lowerStand.add(skirtMesh);
    for (const [ry, rr, tube] of [[0.135, 0.214, 0.011], [0.185, 0.211, 0.0055]] as const) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(rr, tube, 8, 36), std(GOLD, 0.7));
      band.rotation.x = Math.PI / 2; band.position.y = ry;
      this.lowerStand.add(band);
    }
    const sandal = (sx: number) => {
      const g = new THREE.Group();
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.016, 0.215), std("#5a4632", 0.9));
      sole.position.set(0, 0.012, 0.032); sole.castShadow = true;
      const toes = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), skin);
      toes.scale.set(1.1, 0.5, 1.35); toes.position.set(0, 0.02, 0.112);
      const heel = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), skin);
      heel.scale.set(1, 0.6, 1); heel.position.set(0, 0.022, -0.032);
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.009, 0.02), std("#5a4632", 0.9));
      strap.position.set(0, 0.04, 0.072); strap.rotation.x = -0.4;
      const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.03, 0.07, 10), skin);
      ankle.position.set(0, 0.055, 0.0);
      g.add(sole, toes, heel, strap, ankle);
      g.position.set(sx, 0, 0.01);
      return g;
    };
    this.lowerStand.add(sandal(-0.085), sandal(0.085));

    // ================= sitting lower (posed per-frame) =================
    this.sitDrape = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), skirt);
    this.sitDrape.castShadow = true;
    this.sitPanel = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), skirt);
    this.thighL = seg(0.078, 0.066, skirt); this.thighR = seg(0.078, 0.066, skirt);
    this.shinL = seg(0.056, 0.044, skirt); this.shinR = seg(0.056, 0.044, skirt);
    this.footSitL = sandal(-0.098); this.footSitR = sandal(0.098);
    this.lowerSit.add(this.sitDrape, this.sitPanel, this.thighL, this.thighR, this.shinL, this.shinR, this.footSitL, this.footSitR);
    this.lowerSit.visible = false;

    // ================= torso: blouse lathe =============================
    const blouseProf: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.045), new THREE.Vector2(0.168, -0.045), new THREE.Vector2(0.18, 0.1),
      new THREE.Vector2(0.198, 0.24), new THREE.Vector2(0.205, 0.32), new THREE.Vector2(0.186, 0.42),
      new THREE.Vector2(0.15, 0.475), new THREE.Vector2(0.088, 0.5),
    ];
    const blouseMesh = new THREE.Mesh(new THREE.LatheGeometry(blouseProf, 28), blouse);
    blouseMesh.castShadow = true;
    this.torso.add(blouseMesh);
    // collar ring
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.017, 8, 24), blouseSh);
    collar.rotation.x = Math.PI / 2; collar.scale.set(1, 1, 0.75);
    collar.position.set(0, 0.478, 0.004);
    this.torso.add(collar);
    // placket + buttons down the front
    const blouseR = (y: number) => y < 0.1 ? 0.176 : y < 0.24 ? 0.194 : y < 0.32 ? 0.203 : 0.19;
    const placket = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.4, 0.005), blouseSh);
    placket.position.set(0, 0.19, blouseR(0.19) + 0.001);
    this.torso.add(placket);
    for (const by of [0.3, 0.18, 0.06]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 10, 8), std("#6a4a2e", 0.7));
      btn.scale.set(1, 1, 0.55); btn.position.set(0, by, blouseR(by) + 0.004);
      this.torso.add(btn);
    }
    // faded floral suggestion: small, MUTED colour accents on the blouse
    // front (first pass read as confetti — these sit close to the cloth)
    const dotCols = ["#bd9184", "#93a184", "#b08a7a"];
    for (let i = 0; i < 10; i++) {
      const y = -0.01 + hh(i * 3 + 1) * 0.42;
      const th = (hh(i * 7 + 2) - 0.5) * 1.7;
      const r = blouseR(y) + 0.003;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.006 + hh(i * 13) * 0.0025, 8, 6), std(dotCols[i % 3], 0.9));
      dot.scale.set(1, 1.15, 0.4);
      dot.position.set(Math.sin(th) * r, y, Math.cos(th) * r);
      dot.rotation.y = th;
      this.torso.add(dot);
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
    const H = new THREE.Group();               // head-local (centre = head centre)
    H.position.set(0, 0.13, 0);
    this.headG.add(H);

    // ears (the design's are prominent)
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.047, 14, 10), skin);
      ear.scale.set(0.42, 0.74, 0.58);
      ear.position.set(s * 0.196, -0.012, 0.004);
      H.add(ear);
    }
    // eyes: sclera + iris + pupil + flat highlight + moving lid shell
    for (const [lidG, s] of [[this.lidL, -1], [this.lidR, 1]] as const) {
      const ex = s * 0.07, ey = -0.002;
      const ez = surfZ(ex, ey);
      const white = new THREE.Mesh(new THREE.SphereGeometry(0.034, 24, 18),
        new THREE.MeshStandardMaterial({ color: "#f7f2e9", roughness: 0.35 }));
      white.scale.set(0.95, 1.02, 0.55);
      white.position.set(ex, ey, ez - 0.005);
      H.add(white);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0245, 20, 14), std(IRIS, 0.4));
      iris.scale.set(1, 1.08, 0.38);
      iris.position.set(ex, ey + 0.001, ez + 0.0115);
      H.add(iris);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.012, 14, 10),
        new THREE.MeshStandardMaterial({ color: "#120a06", roughness: 0.3 }));
      pupil.scale.set(1, 1.08, 0.35);
      pupil.position.set(ex, ey + 0.001, ez + 0.018);
      H.add(pupil);
      const hl = new THREE.Mesh(new THREE.CircleGeometry(0.004, 10),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.2, 1.2), fog: false }));
      hl.position.set(ex - s * 0.007, ey + 0.010, ez + 0.0232);
      H.add(hl);
      // static upper lash line (reads when the eye is open) — thin and
      // partial; a full dark ring is what made the first pass read "doll"
      const lash = new THREE.Mesh(new THREE.TorusGeometry(0.0365, 0.0023, 8, 24, Math.PI * 0.6), std(INK, 0.6));
      lash.scale.set(0.97, 1.05, 1);
      lash.position.set(ex, ey + 0.004, ez + 0.009);
      lash.rotation.z = Math.PI * 0.2;
      H.add(lash);
      // lower lid hint
      const low = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0015, 8, 24, Math.PI * 0.55), skinSh);
      low.scale.set(0.95, 1.02, 1);
      low.position.set(ex, ey - 0.004, ez + 0.009);
      low.rotation.z = Math.PI * 1.22;
      H.add(low);
      // THE BLINK: a skin shell on a pivot at the eye centre. Rotated up
      // it tucks inside the head (invisible); rotated down it covers the
      // eyeball — a real closing eyelid, driven by the lid parameter.
      const shellGeo = new THREE.SphereGeometry(0.0405, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.62);
      shellGeo.rotateX(Math.PI / 2);           // dome pole -> +Z
      const shell = new THREE.Mesh(shellGeo, skin);
      shell.scale.set(0.99, 1.07, 0.68);
      lidG.add(shell);
      lidG.position.set(ex, ey, ez - 0.004);
      H.add(lidG);
      // worried brow: thick dark tube slanting UP toward the centre —
      // the design's anxiety lives here, so it must READ, not whisper
      const browPts: [number, number, number][] = [
        [s * 0.108, 0.062, surfZ(s * 0.108, 0.062) + 0.004],
        [s * 0.072, 0.082, surfZ(s * 0.072, 0.082) + 0.006],
        [s * 0.038, 0.093, surfZ(s * 0.038, 0.093) + 0.006],
        [s * 0.012, 0.085, surfZ(s * 0.012, 0.085) + 0.004],
      ];
      const brow = lock(browPts, [0.010, 0.0115, 0.0115, 0.0085], std("#241610", 0.85), 12, 8);
      brow.castShadow = false;
      H.add(brow);
    }
    // forehead wrinkle arcs (her anxiety is written there in the design)
    for (const wy of [0.118, 0.138]) {
      const pts: [number, number, number][] = [];
      for (let i = 0; i <= 4; i++) {
        const x = -0.062 + (i / 4) * 0.124;
        pts.push([x, wy + Math.sin((i / 4) * Math.PI) * 0.006, surfZ(x, wy) + 0.0012]);
      }
      const wr = lock(pts, [0.0016, 0.0018, 0.0018, 0.0018, 0.0016], skinSh, 12, 6);
      wr.castShadow = false;
      H.add(wr);
    }
    // nose + mouth (natural lip colour) + cheek mole
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 10), skin);
    nose.scale.set(0.75, 0.92, 0.55);
    nose.position.set(0, -0.054, surfZ(0, -0.054) - 0.005);
    H.add(nose);
    const mouth = lock([
      [-0.032, -0.107, surfZ(-0.032, -0.107) + 0.001],
      [-0.010, -0.1125, surfZ(-0.010, -0.1125) + 0.002],
      [0.010, -0.1125, surfZ(0.010, -0.1125) + 0.002],
      [0.032, -0.107, surfZ(0.032, -0.107) + 0.001],
    ], [0.0036, 0.0044, 0.0044, 0.0036], std("#8a5a4a", 0.8), 12, 8);
    mouth.castShadow = false;
    H.add(mouth);
    const lipLow = new THREE.Mesh(new THREE.SphereGeometry(0.010, 10, 8), std("#a5715c", 0.8));
    lipLow.scale.set(1.1, 0.38, 0.4);
    lipLow.position.set(0, -0.1195, surfZ(0, -0.1195) - 0.006);
    H.add(lipLow);
    const mole = new THREE.Mesh(new THREE.SphereGeometry(0.0058, 8, 6), std("#3a2415", 0.8));
    mole.scale.set(1, 1, 0.4);
    mole.position.set(0.104, -0.088, surfZ(0.104, -0.088) + 0.001);
    H.add(mole);

    // hair: centre-parted crown pulled back + low bun
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.208, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.38), hair);
    crown.scale.set(1.0, 1.04, 0.97);
    crown.castShadow = true;
    {
      const p = crown.geometry.attributes.position as THREE.BufferAttribute;
      const v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        if (v.z > 0.05 && v.y < 0.03) {
          const part = Math.exp(-Math.pow(v.x / 0.04, 2));
          v.y += 0.024 * part;                 // centre-part lift
          v.z -= 0.008 * (1 - part);
        }
        p.setXYZ(i, v.x, v.y, v.z);
      }
      crown.geometry.computeVertexNormals();
    }
    H.add(crown);
    for (const s of [-1, 1]) {
      const lk = lock([ // temple sweep, pulled back-down into the bun
        [s * 0.155, 0.105, 0.075], [s * 0.198, 0.03, -0.03], [s * 0.175, -0.045, -0.115],
        [s * 0.105, -0.075, -0.165],
      ], [0.042, 0.046, 0.04, 0.026], s < 0 ? hair : hairHi);
      H.add(lk);
      const lk2 = lock([ // crown-back sweep
        [s * 0.07, 0.185, -0.045], [s * 0.115, 0.1, -0.13], [s * 0.085, -0.01, -0.185],
        [s * 0.045, -0.07, -0.185],
      ], [0.045, 0.048, 0.04, 0.024], hair);
      H.add(lk2);
    }
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.078, 20, 14), hair);
    bun.scale.set(1.05, 0.82, 0.9);
    bun.position.set(0, -0.082, -0.168);
    bun.castShadow = true;
    H.add(bun);
    const bunWrap = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.017, 8, 20), hairHi);
    bunWrap.position.set(0, -0.07, -0.148);
    bunWrap.rotation.x = 1.15;
    H.add(bunWrap);
    this.torso.add(this.headG);

    // ================= arms ============================================
    for (const [arm, s] of [[this.armL, -1], [this.armR, 1]] as const) {
      arm.up = seg(0.054, 0.036, blouse);      // short blouse sleeve + upper arm
      arm.fore = seg(0.028, 0.022, skin);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.036, 0.017, 0.05);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.03, 0.02, 0.026);
      curl.position.set(0, -0.006, 0.032);
      arm.hand.add(palm, curl);
      this.torso.add(arm.up, arm.fore, arm.hand);
      void s;
    }

    // ================= woven bag (origin at its base) ==================
    const bagProf: THREE.Vector2[] = [
      new THREE.Vector2(0.02, 0), new THREE.Vector2(0.076, 0.004), new THREE.Vector2(0.088, 0.05),
      new THREE.Vector2(0.09, 0.12), new THREE.Vector2(0.084, 0.165),
    ];
    const bagBody = new THREE.Mesh(new THREE.LatheGeometry(bagProf, 20), std(BAG, 0.95));
    bagBody.castShadow = true;
    this.bagG.add(bagBody);
    for (const sy of [0.035, 0.08, 0.125]) {
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.0875 - Math.abs(sy - 0.08) * 0.03, 0.004, 6, 24), std(BAG_SH, 0.95));
      stripe.rotation.x = Math.PI / 2; stripe.position.y = sy;
      this.bagG.add(stripe);
    }
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.0105, 8, 20, Math.PI), std(BAG_SH, 0.9));
    handle.position.y = 0.165;
    this.bagG.add(handle);
    this.torso.add(this.bagG);

    this.group.add(this.lowerStand, this.lowerSit, this.torso);
    this.group.visible = false;
  }

  private poseArm(arm: Arm, shoulder: THREE.Vector3, handPos: THREE.Vector3, elbowHint?: THREE.Vector3) {
    const elbow = elbowHint ?? new THREE.Vector3().lerpVectors(shoulder, handPos, 0.52)
      .add(new THREE.Vector3(Math.sign(shoulder.x) * 0.05, -0.025, -0.03));
    if (arm.up) aim(arm.up, shoulder, elbow);
    if (arm.fore) aim(arm.fore, elbow, handPos);
    arm.hand.position.copy(handPos);
  }

  /** place + pose for this frame. */
  update(s: BuWartiState3D) {
    this.group.visible = true;
    this.group.position.set(s.x, 0, s.z);
    this.group.rotation.y = s.yaw;
    const sc = s.scale ?? 0.88;
    this.group.scale.setScalar(sc);
    const t = s.t ?? 0;
    const sit = !!s.sit;
    const hipY = (s.seatY ?? 0.49) / sc;      // seat height in local units

    // ---- posture: torso rides at waist height (stand) or seat (sit) --
    this.torso.position.y = (sit ? hipY + 0.03 : 0.94) + Math.sin(t * 1.7) * 0.0035;
    this.torso.rotation.x = sit ? 0.05 : 0.0;
    this.lowerStand.visible = !sit;
    this.lowerSit.visible = sit;
    if (sit) {
      // a FLATTENED lap, not a barrel: wide, low, front edge at the knees
      this.sitDrape.scale.set(0.235, 0.088, 0.27);
      this.sitDrape.position.set(0, hipY - 0.005, 0.125);
      this.sitPanel.scale.set(0.205, Math.max(0.05, (hipY - 0.02) / 2), 0.05);
      this.sitPanel.position.set(0, (hipY - 0.02) / 2 + 0.02, 0.36);
      this.sitPanel.rotation.x = -0.06;
      for (const [th, sh, ft, sx] of [[this.thighL, this.shinL, this.footSitL, -1], [this.thighR, this.shinR, this.footSitR, 1]] as const) {
        const hip = new THREE.Vector3(sx * 0.085, hipY + 0.01, 0.02);
        const knee = new THREE.Vector3(sx * 0.098, hipY - 0.04, 0.35);
        aim(th, hip, knee);
        aim(sh, knee, new THREE.Vector3(sx * 0.098, 0.07, 0.40));
        ft.position.set(sx * 0.098, 0, 0.415);
      }
    }

    // ---- head: neck turn + pitch + blink (the alive requirements) ----
    this.headG.rotation.y = s.headYaw ?? 0;
    this.headG.rotation.x = s.headPitch ?? 0.05;
    this.headG.rotation.z = Math.sin(t * 0.9) * 0.012;
    const lid = Math.max(0, Math.min(1, s.lid ?? 0));
    const lidK = lid * lid * (3 - 2 * lid);
    const lidRot = lerp(-2.05, -0.12, lidK);   // up-tucked (open) -> covering (shut)
    this.lidL.rotation.x = lidRot;
    this.lidR.rotation.x = lidRot;

    // ---- arms + bag: gestures -----------------------------------------
    const gesture = s.gesture ?? (sit ? "lap" : "chest");
    const shL = new THREE.Vector3(-0.185, 0.40, 0.01);
    const shR = new THREE.Vector3(0.185, 0.40, 0.01);
    let handL: THREE.Vector3, handR: THREE.Vector3;
    if (sit) {
      handL = new THREE.Vector3(-0.05, 0.27, 0.20);   // on the bag handle, in her lap
      handR = new THREE.Vector3(0.105, 0.03, 0.27);   // resting on her thigh
      this.bagG.position.set(-0.03, 0.055, 0.155);
      this.bagG.rotation.set(-0.06, 0, 0);
      if (gesture === "point") // seated but pointing as she speaks (L04)
        handR = new THREE.Vector3(0.52, 0.42 + Math.sin(t * 2.3) * 0.02, 0.30);
    } else if (gesture === "point") {
      // right arm extended out-forward at shoulder height, pointing down
      // the corridor, with a small emphatic bob while she speaks; left
      // hand keeps the bag low. Diagonal, not straight at the viewer —
      // a point aimed at the camera foreshortens into a fist by her face.
      handL = new THREE.Vector3(-0.175, -0.10, 0.14);
      handR = new THREE.Vector3(0.52, 0.42 + Math.sin(t * 2.3) * 0.02, 0.30);
      this.bagG.position.set(handL.x, handL.y - 0.245, handL.z);
      this.bagG.rotation.set(0, 0, Math.sin(t * 1.3) * 0.03);
    } else if (gesture === "side") {
      handL = new THREE.Vector3(-0.175, -0.10, 0.14);
      handR = new THREE.Vector3(0.235, -0.16, 0.02);
      this.bagG.position.set(handL.x, handL.y - 0.245, handL.z);
      this.bagG.rotation.set(0, 0, Math.sin(t * 1.3) * 0.03);
    } else { // "chest": left hand holds the bag, right hand anxious at her chest
      handL = new THREE.Vector3(-0.175, -0.10, 0.14);
      handR = new THREE.Vector3(0.055, 0.30, 0.225);
      this.bagG.position.set(handL.x, handL.y - 0.245, handL.z);
      this.bagG.rotation.set(0, 0, Math.sin(t * 1.3) * 0.03);
    }
    this.poseArm(this.armL, shL, handL);
    // chest clutch: elbow mid-low at her side, forearm rising inward at
    // a natural angle (low elbow = a long diagonal stick; high elbow = a
    // horizontal peg — both read wrong, the mid elbow is the clutch)
    this.poseArm(this.armR, shR, handR,
      !sit && gesture === "chest" ? new THREE.Vector3(0.235, 0.20, 0.07) : undefined);
    this.group.updateMatrixWorld(true);
  }
}
