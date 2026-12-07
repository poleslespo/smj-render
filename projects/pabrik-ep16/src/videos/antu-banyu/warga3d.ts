// The warga cast as REAL 3D geometry — one actor system, THREE
// distinct variants (the Ep.14 penumpang3d pattern), built on the
// same in-scene actor system as rizal3d (structured eyes with blink
// shells, turning neck, aimed arms, two-bone IK legs). NO clones:
// every variant has its own face proportions, hair/headgear, body
// volume and palette.
//   "leman" — Wak Leman, the OLDEST fisherman on this bank (±68):
//     slight stoop, grey-white hair MASS under a black KOPIAH,
//     grey moustache (a solid lock, never strands), faded brown
//     long shirt + a PLAID SARONG worn as ONE continuous lathe
//     volume from the waist to below the knees (standing rule),
//     sandals. The man who states the rules and never explains them.
//   "sari" — Sari, Rizal's younger sister (±19): a TEAL-GREEN DRESS
//     as ONE lathe volume neck→below-knee hem, a rust-red SELENDANG
//     sash across the torso, long hair MASS with a low bun. She
//     finds the slime on the stairs at noon (L07–L09).
//   "roni" — Pak Roni, the neighbour fisherman (±45): broad build,
//     a faded red CAP (sphere segment + brim), thin moustache,
//     off-white singlet under an open work shirt (ONE lathe), rolled
//     TROUSERS (thighs + cuffed shins). The morning verifier (L28).
// Poses: stand, walk, talk (explaining/greeting), point (at the
// slime / the river), hold (basin or basket in front), tie (L11 —
// Leman's hands at the knot, head bowed), shout (L22 — a hand cupped
// to the mouth, calling across the water), sit (jetty edge).
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";
import { lidAt15 } from "./cast15";
import { ctex } from "../layang/paint";

export type WargaVariant = "leman" | "sari" | "roni";
export type WargaPose =
  | "stand" | "walk" | "talk" | "point" | "hold" | "tie" | "shout" | "sit";
export type WargaState = {
  x: number; z: number; y?: number; yaw: number; pose: WargaPose;
  phase?: number;
  headYaw?: number; headPitch?: number; blink?: number;
  handR?: [number, number, number];
  handL?: [number, number, number];
};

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

/** sarong plaid for Leman: brown ground, dark + ochre checks. */
const sarongTex = () => ctex("abSarong", 256, 256, (g) => {
  g.fillStyle = "#5e4630"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = "rgba(28,18,10,0.55)"; g.fillRect(i * 64, 0, 20, 256); g.fillRect(0, i * 64, 256, 20);
    g.fillStyle = "rgba(201,168,60,0.4)"; g.fillRect(i * 64 + 28, 0, 4, 256); g.fillRect(0, i * 64 + 28, 256, 4);
  }
});

type Cfg = {
  skin: string; hair: string; iris: string;
  browY: number; jawTaper: number; cheek: number;
  headgear: "kopiah" | "bun" | "cap";
  moustache: number; // 0 none, else width scale
};
const CFGS: Record<WargaVariant, Cfg> = {
  leman: { skin: "#a06a38", hair: "#cfc8bc", iris: "#2c1a0c", browY: 0.058, jawTaper: 0.10, cheek: 0.0, headgear: "kopiah", moustache: 1.0 },
  sari: { skin: "#c98a4e", hair: "#14100c", iris: "#3a2312", browY: 0.070, jawTaper: 0.16, cheek: 0.02, headgear: "bun", moustache: 0 },
  roni: { skin: "#9c6a36", hair: "#1a140e", iris: "#2c1a0c", browY: 0.066, jawTaper: 0.08, cheek: 0.03, headgear: "cap", moustache: 0.7 },
};

const R = 0.20;
const headGeo = (cfg: Cfg) => {
  const g = new THREE.SphereGeometry(R, 48, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ny = v.y / R;
    v.y *= 1.03; v.z *= 0.95;
    if (ny < 0) {
      const k = Math.pow(-ny, 1.4);
      v.x *= 1 - cfg.jawTaper * k;
      v.z *= 1 - 0.05 * k;
      if (ny > -0.55 && ny < -0.15) v.x *= 1 + cfg.cheek;
    }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};
const surfZ = (x: number, y: number) => {
  const a = R, b = R * 1.03, c = R * 0.95;
  const q = 1 - (x * x) / (a * a) - (y * y) / (b * b);
  return q > 0 ? c * Math.sqrt(q) : 0;
};

type Arm = { up: THREE.Mesh | null; fore: THREE.Mesh | null; sleeve: THREE.Mesh | null; hand: THREE.Group };

export class WargaActor3D {
  group = new THREE.Group();
  private torso = new THREE.Group();
  private headG = new THREE.Group();
  private lidL = new THREE.Group();
  private lidR = new THREE.Group();
  private armL: Arm = { up: null, fore: null, sleeve: null, hand: new THREE.Group() };
  private armR: Arm = { up: null, fore: null, sleeve: null, hand: new THREE.Group() };
  private thighL: THREE.Mesh | null = null; private thighR: THREE.Mesh | null = null;
  private shinL: THREE.Mesh | null = null; private shinR: THREE.Mesh | null = null;
  private shoeL = new THREE.Group(); private shoeR = new THREE.Group();
  private skirt: THREE.Mesh | null = null; // sarong / dress lower volume
  private basinG = new THREE.Group();
  private basketG = new THREE.Group();
  private variant: WargaVariant;
  private baseLean: number;
  private waistBase: number;

  constructor(variant: WargaVariant) {
    this.variant = variant;
    const cfg = CFGS[variant];
    const skin = std(cfg.skin, 0.8);
    const hair = std(cfg.hair, 0.7);
    this.baseLean = variant === "leman" ? 0.09 : 0.02;
    this.waistBase = variant === "sari" ? 0.92 : 0.94;

    // ================= palette per variant ============================
    const topMat = variant === "leman" ? std("#6e5136", 0.95)
      : variant === "sari" ? std("#3f7a5e", 0.95)
      : std("#cfc4ae", 0.95);                       // roni work shirt
    const sleeveMat = topMat;

    // ================= legs ===========================================
    if (variant === "roni") {
      const tr = std("#4a4238", 0.95);
      this.thighL = seg(0.070, 0.056, tr); this.thighR = seg(0.070, 0.056, tr);
      this.shinL = seg(0.050, 0.038, tr); this.shinR = seg(0.050, 0.038, tr);
      this.group.add(this.thighL, this.thighR, this.shinL, this.shinR);
    } else {
      // leman + sari: lower legs are bare skin below the cloth volume
      this.shinL = seg(0.046, 0.034, skin); this.shinR = seg(0.046, 0.034, skin);
      this.group.add(this.shinL, this.shinR);
    }
    const sandal = (g: THREE.Group) => {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.02, 0.255), std("#543e28", 0.85));
      sole.position.set(0, 0.01, 0.032); sole.castShadow = true;
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.083, 0.014, 0.048), std("#3e2f1e", 0.85));
      strap.position.set(0, 0.031, 0.07);
      g.add(sole, strap);
    };
    sandal(this.shoeL); sandal(this.shoeR);
    this.group.add(this.shoeL, this.shoeR);

    // ================= torso + cloth volume ===========================
    if (variant === "sari") {
      // THE DRESS: ONE lathe volume, neck → below-knee hem.
      const prof: THREE.Vector2[] = [
        new THREE.Vector2(0.02, -0.98), new THREE.Vector2(0.185, -0.98), new THREE.Vector2(0.20, -0.80),
        new THREE.Vector2(0.185, -0.55), new THREE.Vector2(0.165, -0.18), new THREE.Vector2(0.175, 0.05),
        new THREE.Vector2(0.185, 0.26), new THREE.Vector2(0.168, 0.42),
        new THREE.Vector2(0.132, 0.485), new THREE.Vector2(0.078, 0.5),
      ];
      const dress = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), topMat);
      dress.castShadow = true;
      this.skirt = dress;
      this.torso.add(dress);
      // the selendang sash: a rust-red band across the torso
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.09, 0.30), std("#9a4a30", 0.95));
      sash.position.set(0, 0.22, 0);
      sash.rotation.z = 0.5; sash.rotation.y = 0.2;
      sash.scale.set(1, 1, 0.62);
      this.torso.add(sash);
    } else if (variant === "leman") {
      // shirt lathe (torso) + SARONG lathe: one continuous volume
      // waist → below the knees, radii matched at the waist seam so
      // the two read as a single wrapped cloth (standing rule).
      const prof: THREE.Vector2[] = [
        new THREE.Vector2(0.02, -0.02), new THREE.Vector2(0.172, -0.02), new THREE.Vector2(0.182, 0.12),
        new THREE.Vector2(0.192, 0.26), new THREE.Vector2(0.186, 0.36), new THREE.Vector2(0.166, 0.44),
        new THREE.Vector2(0.130, 0.49), new THREE.Vector2(0.078, 0.5),
      ];
      const shirtM = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), topMat);
      shirtM.castShadow = true;
      this.torso.add(shirtM);
      const sprof: THREE.Vector2[] = [
        new THREE.Vector2(0.02, -0.62), new THREE.Vector2(0.178, -0.62), new THREE.Vector2(0.186, -0.40),
        new THREE.Vector2(0.180, -0.15), new THREE.Vector2(0.174, 0.02),
      ];
      const sarong = new THREE.Mesh(new THREE.LatheGeometry(sprof, 28),
        new THREE.MeshStandardMaterial({ map: sarongTex(), roughness: 0.95 }));
      sarong.castShadow = true;
      this.skirt = sarong;
      this.torso.add(sarong);
      // the sarong's folded top band
      const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.180, 0.184, 0.07, 24), std("#4a3421", 0.95));
      fold.position.set(0, 0.0, 0);
      this.torso.add(fold);
    } else {
      // roni: open work shirt over a singlet — ONE lathe + singlet wedge
      const prof: THREE.Vector2[] = [
        new THREE.Vector2(0.02, -0.05), new THREE.Vector2(0.182, -0.05), new THREE.Vector2(0.192, 0.1),
        new THREE.Vector2(0.204, 0.24), new THREE.Vector2(0.206, 0.33), new THREE.Vector2(0.184, 0.43),
        new THREE.Vector2(0.144, 0.485), new THREE.Vector2(0.086, 0.5),
      ];
      const shirtM = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), topMat);
      shirtM.castShadow = true;
      this.torso.add(shirtM);
      const wedge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.012), std("#e3ddcf", 0.95));
      wedge.position.set(0, 0.27, 0.192); wedge.rotation.x = 0.05;
      this.torso.add(wedge);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.184, 0.188, 0.05, 24), std("#2a2019", 0.7));
      belt.position.set(0, -0.03, 0);
      this.torso.add(belt);
    }

    // ================= neck + head ====================================
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.058, 0.1, 12), skin);
    neck.position.set(0, 0.47, 0);
    this.torso.add(neck);
    this.headG.position.set(0, 0.5, 0);
    const head = new THREE.Mesh(headGeo(cfg), skin);
    head.position.set(0, 0.13, 0);
    head.castShadow = true;
    this.headG.add(head);
    const H = new THREE.Group();
    H.position.set(0, 0.13, 0);
    this.headG.add(H);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 10), skin);
      ear.scale.set(0.42, 0.72, 0.56);
      ear.position.set(s * 0.19, -0.01, 0.002);
      H.add(ear);
    }
    for (const [lidG, s] of [[this.lidL, -1], [this.lidR, 1]] as const) {
      const ex = s * 0.07, ey = 0.0;
      const ez = surfZ(ex, ey);
      const white = new THREE.Mesh(new THREE.SphereGeometry(0.033, 24, 18),
        new THREE.MeshStandardMaterial({ color: "#f7f2e9", roughness: 0.35 }));
      white.scale.set(0.95, 1.0, 0.55);
      white.position.set(ex, ey, ez - 0.005);
      H.add(white);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.024, 20, 14), std(cfg.iris, 0.4));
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
      const shellGeo = new THREE.SphereGeometry(0.0395, 24, 14, 0, Math.PI * 0.62);
      shellGeo.rotateX(Math.PI / 2);
      const shell = new THREE.Mesh(shellGeo, skin);
      shell.scale.set(0.99, 1.05, 0.68);
      lidG.add(shell);
      lidG.position.set(ex, ey, ez - 0.004);
      H.add(lidG);
      const browPts: [number, number, number][] = [
        [s * 0.106, cfg.browY, surfZ(s * 0.106, cfg.browY) + 0.004],
        [s * 0.07, cfg.browY + 0.008, surfZ(s * 0.07, cfg.browY + 0.008) + 0.006],
        [s * 0.036, cfg.browY + 0.006, surfZ(s * 0.036, cfg.browY + 0.006) + 0.006],
        [s * 0.012, cfg.browY, surfZ(s * 0.012, cfg.browY) + 0.004],
      ];
      const brow = lock(browPts, [0.0095, 0.011, 0.011, 0.008], std(cfg.hair, 0.85), 12, 8);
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
    // moustache: ONE solid lock under the nose (a mass, never strands)
    if (cfg.moustache > 0) {
      const mw = 0.052 * cfg.moustache;
      const mo = lock([
        [-mw, -0.082, surfZ(-mw, -0.082) + 0.002],
        [-mw * 0.4, -0.088, surfZ(-mw * 0.4, -0.088) + 0.004],
        [0, -0.090, surfZ(0, -0.090) + 0.004],
        [mw * 0.4, -0.088, surfZ(mw * 0.4, -0.088) + 0.004],
        [mw, -0.082, surfZ(mw, -0.082) + 0.002],
      ], [0.006, 0.009, 0.009, 0.009, 0.006], std(cfg.hair, 0.85), 14, 8);
      mo.castShadow = false;
      H.add(mo);
    }
    // HAIR / HEADGEAR = SOLID MASS (standing rule)
    {
      if (cfg.headgear === "kopiah") {
        // grey hair mass low at the sides/back + the black kopiah cap.
        // v4 (user review — "wajahnya putih"): the band MUST NOT wrap
        // the front of the face — the old full-circle band was a
        // light-grey shell ACROSS his face (brows to chin) and read
        // as a white mask. phi now leaves the whole face sector open:
        // grey hair lives at the sides and back only, under the cap.
        const low = new THREE.Mesh(
          new THREE.SphereGeometry(0.212, 32, 18, Math.PI / 2 + 0.85, Math.PI * 2 - 1.7, Math.PI * 0.38, Math.PI * 0.30), hair);
        low.scale.set(1.0, 1.03, 0.96);
        low.position.set(0, 0.014, -0.006);
        low.castShadow = true;
        H.add(low);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.168, 0.115, 24), std("#17130f", 0.8));
        cap.position.set(0, 0.155, 0);
        cap.castShadow = true;
        H.add(cap);
        const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.155, 24, 10), std("#17130f", 0.8));
        capTop.scale.set(1, 0.35, 1);
        capTop.position.set(0, 0.21, 0);
        H.add(capTop);
      } else if (cfg.headgear === "bun") {
        // long hair mass: a TOP CAP + a back/side band + side falls
        // + a long back fall + a low bun. v4 (user review —
        // "kepalanya hitam sampai mata"): the old single hood was a
        // full sphere segment whose front edge hung BELOW her eyes,
        // a black shell swallowing the face. The cap now stops at
        // the hairline (theta 0.40π, edge above the brows) and the
        // long part is a phi-gapped band: sides + back only, the
        // face sector fully open so her face reads.
        const hood = new THREE.Mesh(
          new THREE.SphereGeometry(0.213, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.40), hair);
        hood.scale.set(1.0, 1.04, 0.97);
        hood.position.set(0, 0.018, -0.008);
        hood.rotation.x = -0.12;
        hood.castShadow = true;
        H.add(hood);
        const band = new THREE.Mesh(
          new THREE.SphereGeometry(0.215, 36, 22, Math.PI / 2 + 0.80, Math.PI * 2 - 1.6, Math.PI * 0.34, Math.PI * 0.34), hair);
        band.scale.set(1.0, 1.04, 0.97);
        band.position.set(0, 0.016, -0.010);
        band.rotation.x = -0.06;
        band.castShadow = true;
        H.add(band);
        for (const s of [-1, 1]) {
          const side = new THREE.Mesh(new THREE.SphereGeometry(0.10, 18, 14), hair);
          side.scale.set(0.40, 1.25, 0.9);
          side.position.set(s * 0.188, -0.05, -0.02);
          side.castShadow = true;
          H.add(side);
        }
        const fall = new THREE.Mesh(new THREE.SphereGeometry(0.155, 20, 14), hair);
        fall.scale.set(0.95, 1.35, 0.5);
        fall.position.set(0, -0.10, -0.125);
        fall.castShadow = true;
        H.add(fall);
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 12), hair);
        bun.position.set(0, 0.10, -0.175);
        bun.castShadow = true;
        H.add(bun);
      } else {
        // roni's cap: sphere segment + brim; hair mass at the sides
        // (v4: dome raised + shortened a touch so its front edge
        // clears the brow line like a real cap)
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(0.216, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.44), std("#8a3a30", 0.85));
        dome.scale.set(1.0, 1.02, 0.98);
        dome.position.set(0, 0.040, -0.004);
        dome.castShadow = true;
        H.add(dome);
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.115, 0.016, 20), std("#74312a", 0.85));
        brim.scale.set(1, 1, 1.5);
        brim.position.set(0, 0.075, 0.155);
        brim.rotation.x = 0.10;
        brim.castShadow = true;
        H.add(brim);
        for (const s of [-1, 1]) {
          const side = new THREE.Mesh(new THREE.SphereGeometry(0.096, 18, 14), hair);
          side.scale.set(0.42, 0.8, 0.95);
          side.position.set(s * 0.190, -0.01, -0.016);
          H.add(side);
        }
      }
    }
    this.torso.add(this.headG);

    // ================= arms =============================================
    // v4 (user review — "di lengan ada kayak cincin"): there is NO
    // cuff ring any more. The old short cuff tube floated at 10–30%
    // along the BARE forearm and read as a bracelet/ring on every
    // character. Leman's long shirt now simply has LONG sleeves
    // (forearm in shirt cloth, slightly fuller); Sari and Roni get
    // plain bare forearms.
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.057, 0.045, sleeveMat);
      arm.fore = variant === "leman" ? seg(0.043, 0.034, sleeveMat) : seg(0.036, 0.027, skin);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.036, 0.018, 0.051);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.030, 0.020, 0.026);
      curl.position.set(0, -0.006, 0.033);
      arm.hand.add(palm, curl);
      this.torso.add(arm.up, arm.fore, arm.hand);
    }

    // ================= props ============================================
    { // Sari's basin (a wide shallow bowl) — "hold"
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.11, 0.09, 18, 1, true), std("#7a7f85", 0.4));
      bowl.position.set(0, -0.02, 0.06);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.008, 8, 24), std("#8f959c", 0.4));
      rim.rotation.x = Math.PI / 2;
      rim.position.set(0, 0.025, 0.06);
      this.basinG.add(bowl, rim);
      this.basinG.visible = false;
      this.armL.hand.add(this.basinG);
    }
    { // Roni's fish basket — "hold"
      const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.10, 0.22, 14, 1, true), std("#8a6f42", 0.95));
      bk.position.set(0, -0.16, 0.03);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.01, 8, 20), std("#6e5834", 0.95));
      rim.rotation.x = Math.PI / 2;
      rim.position.set(0, -0.05, 0.03);
      this.basketG.add(bk, rim);
      this.basketG.visible = false;
      this.armR.hand.add(this.basketG);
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

  update(s: WargaState, t: number) {
    this.group.visible = true;
    const ph = s.phase ?? 0;
    const breath = Math.sin(t * 1.6 + (s.blink ?? 1)) * 0.004;
    let waistY = this.waistBase, lean = this.baseLean, headYaw = s.headYaw ?? 0, headPitch = s.headPitch ?? 0.03;
    let hL = new THREE.Vector3(-0.245, -0.40, 0.03);
    let hR = new THREE.Vector3(0.245, -0.40, 0.03);
    let legs: "stand" | "walk" | "sit" | "cloth" = this.variant === "roni" ? "stand" : "cloth";
    const cyc = ph * Math.PI * 2;

    switch (s.pose) {
      case "walk": {
        legs = this.variant === "roni" ? "walk" : "cloth";
        waistY = this.waistBase - 0.035 - Math.abs(Math.sin(cyc)) * 0.010;
        headPitch = 0.04;
        hL.set(-0.245, -0.40, Math.sin(cyc) * 0.11);
        hR.set(0.245, -0.38, -Math.sin(cyc) * 0.08);
        break;
      }
      case "talk": { // explaining — one hand open, turning toward the listener
        hR.set(0.27, -0.12, 0.28); hL.set(-0.25, -0.38, 0.05);
        headPitch = 0.01;
        break;
      }
      case "point": { // arm extended, finger-line toward the slime/river
        hR.set(0.20, -0.02, 0.52); hL.set(-0.25, -0.40, 0.03);
        headPitch = 0.10;
        break;
      }
      case "hold": { // both hands forward, carrying basin/basket
        hL.set(-0.16, -0.30, 0.30); hR.set(0.16, -0.30, 0.30);
        headPitch = 0.14;
        break;
      }
      case "tie": { // Leman at the knot: bowed, both hands low at Rizal's line
        lean = this.baseLean + 0.22; headPitch = 0.36;
        hL.set(-0.09, -0.34, 0.32); hR.set(0.09, -0.34, 0.32);
        break;
      }
      case "shout": { // calling across the water: right hand cupped at the mouth
        hR.set(0.13, 0.28, 0.20); hL.set(-0.26, -0.36, 0.04);
        headPitch = -0.12; lean = this.baseLean - 0.04;
        break;
      }
      case "sit": { // jetty edge: thighs forward (roni) / cloth seated
        legs = "sit"; waistY = 0.60;
        hL.set(-0.19, -0.40, 0.28); hR.set(0.20, -0.40, 0.28);
        break;
      }
      default: {
        if (s.headYaw === undefined) headYaw = Math.sin(t * 0.35 + (s.blink ?? 1)) * 0.10;
      }
    }

    // ---- v4 secondary motion (user review: whole scenes read as
    // still images) — every warga pose carries small continuous
    // life on the ambient-gated clock t: a weight-shift sway under
    // everything, a gesturing hand + nod for talk, working fingers
    // for tie, a calling pulse for shout, a carried-load bob for
    // hold. Amplitudes stay small: life, not pantomime. ----
    const seed = (s.blink ?? 1) * 1.37;
    this.torso.rotation.z = Math.sin(t * 0.8 + seed) * 0.014;
    switch (s.pose) {
      case "talk":
        hR.y += Math.sin(t * 2.6 + seed) * 0.050;
        hR.z += Math.sin(t * 2.6 + seed + 0.8) * 0.035;
        headPitch += Math.sin(t * 2.6 + seed + 0.3) * 0.025;
        break;
      case "hold":
        hL.y += Math.sin(t * 1.9 + seed) * 0.014;
        hR.y += Math.sin(t * 1.9 + seed) * 0.014;
        break;
      case "point":
        hR.z += Math.sin(t * 1.4 + seed) * 0.012;
        headPitch += Math.sin(t * 0.9 + seed) * 0.010;
        break;
      case "tie":
        hL.x += Math.sin(t * 3.2 + seed) * 0.012; hL.z += Math.cos(t * 3.2 + seed) * 0.012;
        hR.x += Math.sin(t * 3.2 + seed + 2.1) * 0.012; hR.z += Math.cos(t * 3.2 + seed + 2.1) * 0.012;
        headPitch += Math.sin(t * 1.6 + seed) * 0.015;
        break;
      case "shout":
        headPitch += Math.sin(t * 2.8 + seed) * 0.020;
        break;
      default:
        headYaw += Math.sin(t * 0.45 + seed) * 0.035;
        break;
    }

    this.group.position.set(s.x, s.y ?? 0, s.z);
    this.group.rotation.y = s.yaw;
    this.torso.position.y = waistY + breath;
    this.torso.rotation.x = lean;
    this.headG.rotation.y = headYaw;
    this.headG.rotation.x = headPitch;
    const lid = Math.max(0, Math.min(1, lidAt15(t, s.blink ?? 1)));
    const lidS = lid * lid * (3 - 2 * lid);
    const lidRot = lerp(-2.05, -0.12, lidS);
    this.lidL.rotation.x = lidRot;
    this.lidR.rotation.x = lidRot;

    if (s.handR) hR.set(...s.handR);
    if (s.handL) hL.set(...s.handL);

    const shL = new THREE.Vector3(-0.185, 0.40, 0.01);
    const shR = new THREE.Vector3(0.185, 0.40, 0.01);
    this.poseArm(this.armL, shL, hL);
    this.poseArm(this.armR, shR, hR);
    this.basinG.visible = s.pose === "hold" && this.variant === "sari";
    this.basketG.visible = s.pose === "hold" && this.variant === "roni";
    // the carried load sways gently with the bearer's steps/breath
    this.basinG.rotation.z = Math.sin(t * 1.7 + (s.blink ?? 1) * 1.37) * 0.06;
    this.basketG.rotation.z = Math.sin(t * 1.7 + (s.blink ?? 1) * 1.37) * 0.06;

    // ---- legs ----------------------------------------------------------
    // cloth variants: the sarong/dress volume hangs from the torso to
    // y ≈ waistY−0.62 (below the knees); below it, bare shins are
    // posed by simple aim (hip hidden inside the cloth) to planted
    // feet. roni gets the full two-bone IK (trousers).
    const ANK = 0.05;
    if (this.variant === "roni" && this.thighL && this.thighR && this.shinL && this.shinR) {
      const L1 = 0.44, L2 = 0.44;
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
        const stride = 0.23;
        for (const [thigh, shin, shoeG, sx, off] of [
          [this.thighL, this.shinL, this.shoeL, -1, Math.PI],
          [this.thighR, this.shinR, this.shoeR, 1, 0],
        ] as const) {
          const c = cyc + off;
          const lift = 0.08 * Math.max(0, Math.cos(c));
          poseLegIK(thigh, shin, shoeG, sx * 0.095, sx * 0.102, ANK + lift, stride * Math.sin(c), lift <= 0.001);
        }
      } else if (legs === "sit") {
        poseLegIK(this.thighL, this.shinL, this.shoeL, -0.095, -0.108, ANK, 0.40, true);
        poseLegIK(this.thighR, this.shinR, this.shoeR, 0.095, 0.108, ANK, 0.38, true);
      } else {
        poseLegIK(this.thighL, this.shinL, this.shoeL, -0.095, -0.102, ANK, 0.01, true);
        poseLegIK(this.thighR, this.shinR, this.shoeR, 0.095, 0.102, ANK, -0.01, true);
      }
    } else if (this.shinL && this.shinR) {
      // cloth: shins from just under the cloth hem (local y =
      // waistY−0.58) to the planted feet; the hem hides the joint.
      const hipY = waistY - 0.56;
      const poseShin = (shin: THREE.Mesh, shoeG: THREE.Group, sx: number, fz: number) => {
        const hip = new THREE.Vector3(sx * 0.085, hipY, 0.01);
        const ankle = new THREE.Vector3(sx * 0.095, ANK, fz);
        aim(shin, hip, ankle);
        shoeG.position.set(ankle.x, 0.005, ankle.z - 0.02);
        shoeG.rotation.x = 0;
      };
      if (legs === "sit") {
        poseShin(this.shinL, this.shoeL, -1, 0.34);
        poseShin(this.shinR, this.shoeR, 1, 0.32);
      } else if (legs === "walk") {
        poseShin(this.shinL, this.shoeL, -1, 0.16 * Math.sin(cyc));
        poseShin(this.shinR, this.shoeR, 1, 0.16 * Math.sin(cyc + Math.PI));
      } else {
        poseShin(this.shinL, this.shoeL, -1, 0.01);
        poseShin(this.shinR, this.shoeR, 1, -0.01);
      }
    }
    this.group.updateMatrixWorld(true);
  }
}
