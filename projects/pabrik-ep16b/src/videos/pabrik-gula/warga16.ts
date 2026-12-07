// The Ep.16 supporting cast as REAL 3D geometry — one actor
// system, THREE distinct variants (the Ep.15 warga3d pattern),
// built on the same in-scene actor system as joko3d (structured
// eyes with blink shells, turning neck, aimed arms, IK legs).
// NO clones: every variant has its own face proportions, hair,
// body volume and palette.
//   "karso" — Pak Karso, the senior foreman (±58): grey-streaked
//     hair MASS swept back (NO kopiah — that was Wak Leman's), a
//     grey moustache (one solid lock), a faded OLIVE mandor shirt +
//     a deep-green plaid SARONG as ONE continuous lathe volume
//     waist→below the knees, a heavier stoop than Leman's, sandals.
//     The man who states the rules and never explains them.
//   "dewi" — Mbak Dewi, the admin officer (±31): a cream BLOUSE +
//     a batik LONG SKIRT as ONE lathe volume neck→below-knee hem,
//     dark hair MASS with a side part and a SMALL low bun, no sash.
//     She carries the milling LOGBOOK (her prop, in "hold") and
//     signs the panel seal (L11) / verifies at dawn (L28–L30).
//   "sopir" — the cane-truck driver (±42): a broad belly volume in
//     a faded MUSTARD tee + knee SHORTS, messy hair mass, bare
//     forearms, sandals. One scene (L07) — he LAUGHS at Joko's
//     courage. Colour of the milling-season yard.
// Poses: stand, walk, talk (explaining/greeting), laugh (sopir's
// big laugh / karso's dry chuckle), point, hold (Dewi's logbook in
// both hands), sign (Dewi at the seal: one hand low, pen hand at
// the paper), sit.
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";
import { lidAt16 } from "./cast16";
import { ctex } from "../layang/paint";

export type Warga16Variant = "karso" | "dewi" | "sopir";
export type Warga16Pose =
  | "stand" | "walk" | "talk" | "laugh" | "point" | "hold" | "sign" | "sit";
export type Warga16State = {
  x: number; z: number; y?: number; yaw: number; pose: Warga16Pose;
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

/** Karso's sarong plaid: deep green ground, dark + pale checks. */
const sarongTex = () => ctex("pgSarong", 256, 256, (g) => {
  g.fillStyle = "#2e4636"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = "rgba(12,20,14,0.55)"; g.fillRect(i * 64, 0, 20, 256); g.fillRect(0, i * 64, 256, 20);
    g.fillStyle = "rgba(214,203,164,0.38)"; g.fillRect(i * 64 + 28, 0, 4, 256); g.fillRect(0, i * 64 + 28, 256, 4);
  }
});
/** Dewi's batik skirt: indigo-brown ground, cream parang-ish
 *  diagonal dashes (abstract — a pattern mass, not a print copy). */
const batikTex = () => ctex("pgBatik", 256, 256, (g, r) => {
  g.fillStyle = "#3c2f4a"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(226,208,168,0.5)"; g.lineWidth = 3;
  for (let i = -4; i < 10; i++) {
    g.beginPath(); g.moveTo(i * 36, 256); g.lineTo(i * 36 + 90, 0); g.stroke();
  }
  g.fillStyle = "rgba(160,74,52,0.35)";
  for (let i = 0; i < 60; i++) g.fillRect(r() * 256, r() * 256, 5, 2.5);
});

type Cfg = {
  skin: string; hair: string; iris: string;
  browY: number; jawTaper: number; cheek: number;
  moustache: number;
};
const CFGS: Record<Warga16Variant, Cfg> = {
  karso: { skin: "#96683a", hair: "#8f887c", iris: "#2c1a0c", browY: 0.056, jawTaper: 0.07, cheek: 0.05, moustache: 1.0 },
  dewi: { skin: "#c08248", hair: "#191008", iris: "#3a2312", browY: 0.072, jawTaper: 0.17, cheek: 0.02, moustache: 0 },
  sopir: { skin: "#8a5c30", hair: "#100c08", iris: "#2c1a0c", browY: 0.064, jawTaper: 0.11, cheek: 0.04, moustache: 0 },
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

export class Warga16Actor3D {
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
  private skirt: THREE.Mesh | null = null;
  private bookG = new THREE.Group();
  private variant: Warga16Variant;
  private baseLean: number;
  private waistBase: number;

  constructor(variant: Warga16Variant) {
    this.variant = variant;
    const cfg = CFGS[variant];
    const skin = std(cfg.skin, 0.8);
    const hair = std(cfg.hair, 0.7);
    this.baseLean = variant === "karso" ? 0.11 : 0.02;
    this.waistBase = variant === "dewi" ? 0.92 : 0.94;

    const topMat = variant === "karso" ? std("#5c6644", 0.95)   // faded olive mandor shirt
      : variant === "dewi" ? std("#ddd2ba", 0.95)               // cream blouse
      : std("#b98a34", 0.95);                                   // sopir's mustard tee
    const sleeveMat = topMat;

    // ================= legs ===========================================
    if (variant === "sopir") {
      // knee SHORTS on the thighs, bare shins
      const sh = std("#4c4438", 0.95);
      this.thighL = seg(0.074, 0.058, sh); this.thighR = seg(0.074, 0.058, sh);
      this.shinL = seg(0.050, 0.036, skin); this.shinR = seg(0.050, 0.036, skin);
      this.group.add(this.thighL, this.thighR, this.shinL, this.shinR);
    } else {
      // karso + dewi: bare shins below the cloth volume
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
    if (variant === "dewi") {
      // blouse + BATIK SKIRT: ONE lathe volume, neck → below-knee hem
      const prof: THREE.Vector2[] = [
        new THREE.Vector2(0.02, -0.98), new THREE.Vector2(0.182, -0.98), new THREE.Vector2(0.196, -0.80),
        new THREE.Vector2(0.180, -0.55), new THREE.Vector2(0.160, -0.18), new THREE.Vector2(0.170, 0.05),
        new THREE.Vector2(0.180, 0.26), new THREE.Vector2(0.163, 0.42),
        new THREE.Vector2(0.128, 0.485), new THREE.Vector2(0.076, 0.5),
      ];
      const dress = new THREE.Mesh(new THREE.LatheGeometry(prof, 28),
        new THREE.MeshStandardMaterial({ map: batikTex(), roughness: 0.95 }));
      dress.castShadow = true;
      this.skirt = dress;
      this.torso.add(dress);
      // the cream blouse band across the upper torso
      const blouse = new THREE.Mesh(new THREE.CylinderGeometry(0.183, 0.176, 0.30, 24, 1, true), topMat);
      blouse.position.set(0, 0.32, 0);
      this.torso.add(blouse);
      // a thin belt line at the blouse/skirt seam
      const seam = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.174, 0.035, 24), std("#7a2e2e", 0.9));
      seam.position.set(0, 0.155, 0);
      this.torso.add(seam);
    } else if (variant === "karso") {
      // mandor shirt lathe + SARONG lathe: one continuous volume
      // waist → below the knees, radii matched at the waist seam
      const prof: THREE.Vector2[] = [
        new THREE.Vector2(0.02, -0.02), new THREE.Vector2(0.176, -0.02), new THREE.Vector2(0.186, 0.12),
        new THREE.Vector2(0.196, 0.26), new THREE.Vector2(0.190, 0.36), new THREE.Vector2(0.170, 0.44),
        new THREE.Vector2(0.134, 0.49), new THREE.Vector2(0.080, 0.5),
      ];
      const shirtM = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), topMat);
      shirtM.castShadow = true;
      this.torso.add(shirtM);
      const sprof: THREE.Vector2[] = [
        new THREE.Vector2(0.02, -0.62), new THREE.Vector2(0.182, -0.62), new THREE.Vector2(0.190, -0.40),
        new THREE.Vector2(0.184, -0.15), new THREE.Vector2(0.178, 0.02),
      ];
      const sarong = new THREE.Mesh(new THREE.LatheGeometry(sprof, 28),
        new THREE.MeshStandardMaterial({ map: sarongTex(), roughness: 0.95 }));
      sarong.castShadow = true;
      this.skirt = sarong;
      this.torso.add(sarong);
      const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.184, 0.188, 0.07, 24), std("#22392a", 0.95));
      fold.position.set(0, 0.0, 0);
      this.torso.add(fold);
      // a breast pocket + a pencil stub (the foreman's marks)
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.012), std("#4c5638", 0.95));
      pocket.position.set(-0.088, 0.28, 0.182); pocket.rotation.x = 0.06;
      this.torso.add(pocket);
    } else {
      // sopir: a broad BELLY tee — one wide lathe, no skirt
      const prof: THREE.Vector2[] = [
        new THREE.Vector2(0.02, -0.05), new THREE.Vector2(0.196, -0.05), new THREE.Vector2(0.216, 0.08),
        new THREE.Vector2(0.228, 0.22), new THREE.Vector2(0.214, 0.34), new THREE.Vector2(0.188, 0.44),
        new THREE.Vector2(0.148, 0.49), new THREE.Vector2(0.086, 0.5),
      ];
      const tee = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), topMat);
      tee.castShadow = true;
      this.torso.add(tee);
      // a sweat-darkened chest band
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.222, 0.226, 0.10, 24, 1, true), std("#a1762a", 0.95));
      band.position.set(0, 0.20, 0);
      this.torso.add(band);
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
    // HAIR = SOLID MASS (standing rule), per variant
    {
      if (variant === "karso") {
        // grey hair swept BACK: a low hood pushed rearward + side
        // masses — an old man's uncovered head (no kopiah).
        const hood = new THREE.Mesh(
          new THREE.SphereGeometry(0.212, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.52), hair);
        hood.scale.set(1.0, 1.02, 0.97);
        hood.position.set(0, 0.026, -0.022);
        hood.rotation.x = -0.22;
        hood.castShadow = true;
        H.add(hood);
        for (const s of [-1, 1]) {
          const side = new THREE.Mesh(new THREE.SphereGeometry(0.096, 18, 14), hair);
          side.scale.set(0.42, 0.78, 0.95);
          side.position.set(s * 0.190, 0.0, -0.02);
          side.castShadow = true;
          H.add(side);
        }
        const back = new THREE.Mesh(new THREE.SphereGeometry(0.148, 20, 14), hair);
        back.scale.set(1.05, 0.9, 0.55);
        back.position.set(0, 0.0, -0.128);
        back.castShadow = true;
        H.add(back);
      } else if (variant === "dewi") {
        // side-parted mass + a SMALL low bun (Sari's was large,
        // with a long fall — Dewi's is neat and office-short)
        const hood = new THREE.Mesh(
          new THREE.SphereGeometry(0.213, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.58), hair);
        hood.scale.set(1.0, 1.03, 0.97);
        hood.position.set(0.008, 0.018, -0.008);
        hood.rotation.x = -0.10; hood.rotation.z = 0.06; // the side part
        hood.castShadow = true;
        H.add(hood);
        for (const s of [-1, 1]) {
          const side = new THREE.Mesh(new THREE.SphereGeometry(0.098, 18, 14), hair);
          side.scale.set(0.40, 0.95, 0.9);
          side.position.set(s * 0.189, -0.02, -0.018);
          side.castShadow = true;
          H.add(side);
        }
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 12), hair);
        bun.position.set(0, 0.02, -0.185);
        bun.castShadow = true;
        H.add(bun);
      } else {
        // sopir: a messy, wider mass — flattened top, uneven sides
        const hood = new THREE.Mesh(
          new THREE.SphereGeometry(0.216, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.55), hair);
        hood.scale.set(1.03, 0.94, 1.0);
        hood.position.set(0, 0.026, -0.004);
        hood.rotation.x = -0.05; hood.rotation.z = -0.04;
        hood.castShadow = true;
        H.add(hood);
        for (const s of [-1, 1]) {
          const side = new THREE.Mesh(new THREE.SphereGeometry(0.098, 18, 14), hair);
          side.scale.set(0.44, 0.85, 0.95);
          side.position.set(s * 0.192, 0.01, -0.014);
          side.castShadow = true;
          H.add(side);
        }
      }
    }
    this.torso.add(this.headG);

    // ================= arms =============================================
    for (const arm of [this.armL, this.armR]) {
      // sopir: short tee sleeves + bare forearms; karso/dewi: long sleeves
      arm.up = seg(0.058, 0.046, sleeveMat);
      arm.fore = variant === "sopir" ? seg(0.038, 0.029, skin) : seg(0.037, 0.028, sleeveMat);
      const cuff = seg(0.044, 0.042, sleeveMat);
      cuff.scale.set(1, 0.16, 1);
      arm.sleeve = cuff;
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.036, 0.018, 0.051);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.030, 0.020, 0.026);
      curl.position.set(0, -0.006, 0.033);
      arm.hand.add(palm, curl);
      this.torso.add(arm.up, arm.fore, arm.hand);
      if (arm.sleeve) this.torso.add(arm.sleeve);
    }

    // ================= prop: Dewi's LOGBOOK ============================
    { // a thick cloth-bound ledger, held in both hands ("hold")
      const cover = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.32), std("#6e2430", 0.7));
      cover.castShadow = true;
      const pages = new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.036, 0.305), std("#e8dfc8", 0.9));
      pages.position.set(0.004, 0.002, 0);
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.048, 0.32), std("#571c26", 0.7));
      spine.position.set(-0.115, 0, 0);
      this.bookG.add(cover, pages, spine);
      this.bookG.position.set(0, -0.05, 0.10);
      this.bookG.rotation.x = -0.5;
      this.bookG.visible = false;
      this.armL.hand.add(this.bookG);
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

  update(s: Warga16State, t: number) {
    this.group.visible = true;
    const ph = s.phase ?? 0;
    const breath = Math.sin(t * 1.6 + (s.blink ?? 1)) * 0.004;
    let waistY = this.waistBase, lean = this.baseLean, headYaw = s.headYaw ?? 0, headPitch = s.headPitch ?? 0.03;
    let hL = new THREE.Vector3(-0.245, -0.40, 0.03);
    let hR = new THREE.Vector3(0.245, -0.40, 0.03);
    let legs: "stand" | "walk" | "sit" | "cloth" | "ik" =
      this.variant === "sopir" ? "ik" : "cloth";
    const cyc = ph * Math.PI * 2;

    switch (s.pose) {
      case "walk": {
        legs = this.variant === "sopir" ? "ik" : "cloth";
        waistY = this.waistBase - 0.035 - Math.abs(Math.sin(cyc)) * 0.010;
        headPitch = 0.04;
        hL.set(-0.245, -0.40, Math.sin(cyc) * 0.11);
        hR.set(0.245, -0.38, -Math.sin(cyc) * 0.08);
        break;
      }
      case "talk": {
        hR.set(0.27, -0.12, 0.28); hL.set(-0.25, -0.38, 0.05);
        headPitch = 0.01;
        break;
      }
      case "laugh": { // sopir's big laugh: head back, one hand on the
        // belly; karso uses it as a dry, short chuckle (smaller bob)
        const big = this.variant === "sopir";
        const bob = Math.abs(Math.sin(t * (big ? 5.4 : 3.4)));
        waistY += bob * (big ? 0.016 : 0.006);
        lean = this.baseLean - (big ? 0.09 : 0.03);
        headPitch = (big ? -0.24 : -0.10) + Math.sin(t * 5.4) * 0.04;
        hL.set(-0.24, -0.30, 0.10);
        hR.set(0.10, -0.34, 0.20); // hand toward the belly
        break;
      }
      case "point": {
        hR.set(0.20, -0.02, 0.52); hL.set(-0.25, -0.40, 0.03);
        headPitch = 0.10;
        break;
      }
      case "hold": { // Dewi: the logbook in both hands, chest height
        hL.set(-0.14, -0.26, 0.30); hR.set(0.14, -0.26, 0.30);
        headPitch = 0.16;
        break;
      }
      case "sign": { // Dewi signing the seal: right (pen) hand UP
        // at the paper (the seal hangs at world y ≈ 1.18 — the hand
        // must MEET it), left hand steadying the paper beside it
        lean = this.baseLean + 0.10; headPitch = 0.30;
        hR.set(0.09, 0.24, 0.40); hL.set(-0.10, 0.18, 0.38);
        break;
      }
      case "sit": {
        legs = "sit"; waistY = 0.60;
        hL.set(-0.19, -0.40, 0.28); hR.set(0.20, -0.40, 0.28);
        break;
      }
      default: {
        if (s.headYaw === undefined) headYaw = Math.sin(t * 0.35 + (s.blink ?? 1)) * 0.10;
      }
    }

    this.group.position.set(s.x, s.y ?? 0, s.z);
    this.group.rotation.y = s.yaw;
    this.torso.position.y = waistY + breath;
    this.torso.rotation.x = lean;
    this.headG.rotation.y = headYaw;
    this.headG.rotation.x = headPitch;
    const lid = Math.max(0, Math.min(1, lidAt16(t, s.blink ?? 1)));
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
    this.bookG.visible = s.pose === "hold" && this.variant === "dewi";

    // ---- legs ----------------------------------------------------------
    const ANK = 0.05;
    if (legs === "ik" && this.thighL && this.thighR && this.shinL && this.shinR) {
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
      if (legs === "ik") {
        poseLegIK(this.thighL, this.shinL, this.shoeL, -0.098, -0.105, ANK, 0.01, true);
        poseLegIK(this.thighR, this.shinR, this.shoeR, 0.098, 0.105, ANK, -0.01, true);
      }
    } else if (this.shinL && this.shinR) {
      // cloth variants: shins from under the cloth hem to planted feet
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
