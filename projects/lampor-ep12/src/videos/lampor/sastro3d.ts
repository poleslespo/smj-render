// Kakek Sastro as REAL 3D geometry — built on the Ep.10 petugas3d.ts
// system (the approved older-man actor: structured eyes with real blink
// shells, grey hair, peci, moustache) with the jaka3d v4 IK legs, so his
// shorter, slower steps stay planted.
// Kakek Sastro: pos-ronda elder, ±70 — thin, deep permanent STOOP,
// faded BROWN BATIK shirt worn untucked, a green plaid SARUNG over his
// legs, SANDALS, black peci, grey moustache AND a short grey chin beard,
// round SPECTACLES. No hand props — his hands warn, pull and whisper.
// Poses: stand, talk (telling the lore), sit (on the pos-ronda bench),
// walk, shout (L22 — the warning cry), pull (L25 — dragging Galih down
// prone), whisper (L27 — the twist, close and low).
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";
import { lidAt12 } from "./cast12";
import { ctex } from "../layang/paint";

export type SastroPose = "stand" | "talk" | "walk" | "sit" | "shout" | "pull" | "whisper";
export type SastroState = {
  x: number; z: number; y?: number; yaw: number; pose: SastroPose;
  phase?: number; headYaw?: number; headPitch?: number;
  scale?: number; blink?: number;
  /** seat height (group-space waist height) for the sit pose — set so
   *  his hips land exactly on the pos-ronda bench top. */
  sitY?: number;
};

const SKIN = "#d69a63";
const HAIR = "#b9bcbe";          // white-grey hair at the sides
const PECI = "#201d1a";
const SHOE = "#4a3826";          // sandal leather brown
const INK = "#241a12";
const IRIS = "#3a2312";
const MOUST = "#eceae4";         // white-grey moustache + beard

/** faded batik: brown ground, cream kawung-ish dots + darker blotches */
const batikTex = () => ctex("lpBatik", 256, 256, (g, r) => {
  g.fillStyle = "#6b4e33"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(52,36,22,0.5)";
  for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(r() * 256, r() * 256, 14 + r() * 26, 10 + r() * 18, r() * 3, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "rgba(232,214,175,0.75)";
  for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 4; xx++) {
    const cx = xx * 64 + (yy % 2 ? 32 : 0) + 16, cy = yy * 64 + 32;
    for (const [dx, dy] of [[0, -9], [9, 0], [0, 9], [-9, 0]] as const) {
      g.beginPath(); g.ellipse(cx + dx, cy + dy, 5.5, 5.5, 0, 0, Math.PI * 2); g.fill();
    }
    g.beginPath(); g.ellipse(cx, cy, 3.4, 3.4, 0, 0, Math.PI * 2); g.fill();
  }
});
/** sarung plaid: deep green checks with pale lines */
const sarungTex = () => ctex("lpSarung", 256, 256, (g) => {
  g.fillStyle = "#274435"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(20,32,26,0.55)";
  for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 26, 256); g.fillRect(0, i * 64, 256, 26); }
  g.strokeStyle = "rgba(216,206,170,0.65)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo(i * 64 + 32, 0); g.lineTo(i * 64 + 32, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i * 64 + 32); g.lineTo(256, i * 64 + 32); g.stroke();
  }
});

const std = (color: string, rough = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** tapered swept tube along a curve (brows, mouth, moustache, hair). */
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

/** sculpted head: older man (petugas3d pattern) — longer face, cheek sag. */
const R = 0.20;
const headGeo = () => {
  const g = new THREE.SphereGeometry(R, 48, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ny = v.y / R;
    v.y *= 1.06; v.z *= 0.95;
    if (ny < 0) {
      const k = Math.pow(-ny, 1.4);
      v.x *= 1 - 0.15 * k;
      v.z *= 1 - 0.05 * k;
      if (ny > -0.6 && ny < -0.18) v.x *= 1 + 0.018;
      if (ny < -0.74) v.y += 0.008 * (-ny - 0.74) / 0.26;
    } else if (ny > 0.25 && v.z > 0) v.z *= 1 + 0.015 * (ny - 0.25);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};
const surfZ = (x: number, y: number) => {
  const a = R, b = R * 1.06, c = R * 0.95;
  const q = 1 - (x * x) / (a * a) - (y * y) / (b * b);
  return q > 0 ? c * Math.sqrt(q) : 0;
};

type Arm = { up: THREE.Mesh | null; fore: THREE.Mesh | null; hand: THREE.Group };

export class SastroActor3D {
  group = new THREE.Group();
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
  private sarung: THREE.Mesh;
  private lapDrape: THREE.Mesh;

  constructor() {
    const skin = std(SKIN, 0.8), skinSh = std("#b57e4c", 0.85);
    const batik = new THREE.MeshStandardMaterial({ map: batikTex(), roughness: 0.95 });
    // DoubleSide: the open sarung cone must never show a culled
    // see-through wall (part of the v2 "torn sarong" read).
    const sarungM = new THREE.MeshStandardMaterial({ map: sarungTex(), roughness: 0.95, side: THREE.DoubleSide });
    const hair = std(HAIR, 0.65);

    // ================= legs (posed per-frame by IK) ===================
    // thighs wear the SARUNG's plaid (they move inside its skirt);
    // shins are bare old-man skin; feet wear SANDALS, not shoes.
    this.thighL = seg(0.068, 0.054, sarungM); this.thighR = seg(0.068, 0.054, sarungM);
    this.shinL = seg(0.046, 0.034, skin); this.shinR = seg(0.046, 0.034, skin);
    const shoe = (g: THREE.Group) => {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.018, 0.25), std(SHOE, 0.8));
      sole.position.set(0, 0.009, 0.04); sole.castShadow = true;
      const toes = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 8), skin);
      toes.scale.set(0.95, 0.42, 1.25); toes.position.set(0, 0.02, 0.10);
      const strapA = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.008, 0.016), std("#2e2015", 0.8));
      strapA.position.set(0, 0.032, 0.115); strapA.rotation.y = 0.5;
      const strapB = strapA.clone(); strapB.rotation.y = -0.5;
      g.add(sole, toes, strapA, strapB);
    };
    shoe(this.shoeL); shoe(this.shoeR);
    this.group.add(this.thighL, this.thighR, this.shinL, this.shinR, this.shoeL, this.shoeR);

    // the SARUNG skirt: an open plaid cone hanging from the waist over
    // the thighs (child of the torso, so it follows his stoop; in the
    // sit pose update() bunches it around his hips and the separate
    // LAP DRAPE covers the lap — see below).
    this.sarung = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.245, 0.54, 20, 1, true), sarungM);
    this.sarung.castShadow = true;
    this.sarung.position.set(0, -0.30, 0.01);
    this.torso.add(this.sarung);
    // waist band where the sarung is folded over (also hides the join)
    this.belt = new THREE.Mesh(new THREE.CylinderGeometry(0.186, 0.192, 0.07, 24), std("#1d2f26", 0.85));
    this.belt.castShadow = true;
    this.group.add(this.belt);

    // ============ SIT LAP DRAPE (v3 fix — user verdict on preview v2:
    // seated, the stretched cone + the two plaid thighs read as a TORN
    // sarong: a cloth panel hanging between the legs with bare shins
    // poking out on both sides. The drape is ONE continuous cloth sheet
    // over the whole lap: tucked at the waist front, over both thighs
    // and knees, hem hanging in front of the shin tops — the sarong
    // reads as a single wrap at a glance. Built in "sit space" (origin
    // at the hip point, +Z forward); update() parks it at waistY and
    // shows it only in the sit pose. Bare shins below the hem are
    // normal sarong wear and stay visible.
    {
      // profile down the lap: [z forward, y up] rel. the hip point,
      // riding ~0.02-0.03 above the IK thigh surface (hip (0,0) ->
      // knee (+0.10, 0.43), thigh radius ~0.06)
      const prof: [number, number][] = [
        [0.04, 0.09], [0.20, 0.125], [0.38, 0.18],
        [0.48, 0.12], [0.53, -0.02], [0.51, -0.18],
      ];
      const curve = new THREE.CatmullRomCurve3(prof.map(([z, y]) => new THREE.Vector3(0, y, z)));
      const WSEG = 12, PSEG = 22, HW = 0.27; // half width: spans both legs + margin
      const pos: number[] = [], uv: number[] = [], idx: number[] = [];
      for (let j = 0; j <= PSEG; j++) {
        const t = j / PSEG, p = curve.getPoint(t);
        for (let i = 0; i <= WSEG; i++) {
          const x = -HW + (i / WSEG) * HW * 2;
          const k = Math.pow(Math.abs(x) / HW, 2);
          // edges curl back around the legs and droop slightly, so the
          // sheet wraps instead of reading as a flat board
          pos.push(x, p.y - k * 0.05, p.z - k * 0.10);
          uv.push((x + HW) / 1.4, t * 0.6);
        }
      }
      for (let j = 0; j < PSEG; j++) for (let i = 0; i < WSEG; i++) {
        const a = j * (WSEG + 1) + i, b = a + WSEG + 1;
        idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      this.lapDrape = new THREE.Mesh(g, sarungM);
      this.lapDrape.castShadow = true;
      this.lapDrape.visible = false;
      this.group.add(this.lapDrape);
    }

    // ================= torso: batik shirt, untucked ==================
    // a thinner old man's lathe than the young men's, the shirt tail
    // hanging to −0.14 over the sarung's fold; small dark buttons.
    const prof: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.14), new THREE.Vector2(0.176, -0.14), new THREE.Vector2(0.184, 0.02),
      new THREE.Vector2(0.196, 0.2), new THREE.Vector2(0.194, 0.32), new THREE.Vector2(0.176, 0.43),
      new THREE.Vector2(0.14, 0.485), new THREE.Vector2(0.082, 0.5),
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), batik);
    body.castShadow = true;
    this.torso.add(body);
    const profR = (y: number) => y < 0.02 ? 0.182 : y < 0.2 ? 0.194 : y < 0.32 ? 0.192 : 0.182;
    const placket = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.52, 0.005), std("#4a3421", 0.9));
    placket.position.set(0, 0.13, profR(0.13) + 0.001);
    this.torso.add(placket);
    for (const by of [0.28, 0.16, 0.04, -0.08]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), std("#2a1d12", 0.6));
      btn.scale.set(1, 1, 0.55); btn.position.set(0, by, profR(by) + 0.004);
      this.torso.add(btn);
    }
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.017, 8, 24), std("#543e27", 0.95));
    collar.rotation.x = Math.PI / 2; collar.scale.set(1, 1, 0.75);
    collar.position.set(0, 0.478, 0.004);
    this.torso.add(collar);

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
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), skin);
      ear.scale.set(0.42, 0.72, 0.56);
      ear.position.set(s * 0.19, -0.012, 0.002);
      H.add(ear);
    }
    // eyes: sclera + iris + pupil + highlight + lash + REAL blink shell
    for (const [lidG, s] of [[this.lidL, -1], [this.lidR, 1]] as const) {
      const ex = s * 0.07, ey = -0.002;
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
      // older man's brow: thick, greying, outer ends drooping (weary)
      const browPts: [number, number, number][] = [
        [s * 0.11, 0.058, surfZ(s * 0.11, 0.058) + 0.004],
        [s * 0.072, 0.07, surfZ(s * 0.072, 0.07) + 0.006],
        [s * 0.036, 0.07, surfZ(s * 0.036, 0.07) + 0.006],
        [s * 0.012, 0.062, surfZ(s * 0.012, 0.062) + 0.004],
      ];
      const brow = lock(browPts, [0.010, 0.012, 0.012, 0.009], std("#6a6058", 0.85), 12, 8);
      brow.castShadow = false;
      H.add(brow);
    }
    // forehead wrinkle arc (age)
    {
      const pts: [number, number, number][] = [];
      for (let i = 0; i <= 4; i++) {
        const x = -0.06 + (i / 4) * 0.12;
        pts.push([x, 0.122 + Math.sin((i / 4) * Math.PI) * 0.005, surfZ(x, 0.122) + 0.0012]);
      }
      const wr = lock(pts, [0.0016, 0.0018, 0.0018, 0.0018, 0.0016], skinSh, 12, 6);
      wr.castShadow = false;
      H.add(wr);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.0175, 14, 10), skin);
    nose.scale.set(0.78, 0.95, 0.58);
    nose.position.set(0, -0.054, surfZ(0, -0.054) - 0.004);
    H.add(nose);
    const mouth = lock([
      [-0.029, -0.108, surfZ(-0.029, -0.108) + 0.001],
      [-0.010, -0.112, surfZ(-0.010, -0.112) + 0.002],
      [0.010, -0.112, surfZ(0.010, -0.112) + 0.002],
      [0.029, -0.108, surfZ(0.029, -0.108) + 0.001],
    ], [0.0032, 0.004, 0.004, 0.0032], std("#7d4f3a", 0.8), 12, 8);
    mouth.castShadow = false;
    H.add(mouth);
    // the WHITE moustache over the mouth
    const moust = lock([
      [-0.037, -0.088, surfZ(-0.037, -0.088) + 0.002],
      [-0.014, -0.081, surfZ(-0.014, -0.081) + 0.003],
      [0, -0.083, surfZ(0, -0.083) + 0.003],
      [0.014, -0.081, surfZ(0.014, -0.081) + 0.003],
      [0.037, -0.088, surfZ(0.037, -0.088) + 0.002],
    ], [0.0065, 0.009, 0.008, 0.009, 0.0065], std(MOUST, 0.85), 14, 8);
    moust.castShadow = false;
    H.add(moust);
    // the short grey CHIN BEARD under the mouth (Sastro's second read)
    const beard = lock([
      [-0.052, -0.148, surfZ(-0.052, -0.148) + 0.001],
      [-0.026, -0.168, surfZ(-0.026, -0.168) + 0.002],
      [0, -0.174, surfZ(0, -0.174) + 0.002],
      [0.026, -0.168, surfZ(0.026, -0.168) + 0.002],
      [0.052, -0.148, surfZ(0.052, -0.148) + 0.001],
    ], [0.010, 0.014, 0.015, 0.014, 0.010], std(MOUST, 0.9), 14, 8);
    beard.castShadow = false;
    H.add(beard);
    // round SPECTACLES: two thin dark rings + bridge + temple arms
    {
      const gm = std("#2c2c30", 0.4);
      for (const s of [-1, 1]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.0035, 8, 24), gm);
        ring.position.set(s * 0.07, -0.002, surfZ(s * 0.07, -0.002) + 0.016);
        H.add(ring);
        const temple = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.004, 0.17), gm);
        temple.position.set(s * 0.117, 0.012, surfZ(s * 0.07, -0.002) - 0.055);
        H.add(temple);
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.004, 0.004), gm);
      bridge.position.set(0, 0.004, surfZ(0, 0.0) + 0.014);
      H.add(bridge);
    }
    // hair: white-grey, short at the sides/back under the peci
    for (const s of [-1, 1]) {
      const side = lock([
        [s * 0.172, 0.10, 0.05], [s * 0.196, 0.035, -0.005], [s * 0.188, -0.025, -0.055],
      ], [0.032, 0.034, 0.024], hair);
      H.add(side);
      const back = lock([
        [s * 0.09, 0.155, -0.105], [s * 0.125, 0.055, -0.148], [s * 0.098, -0.045, -0.152],
      ], [0.036, 0.038, 0.026], hair);
      H.add(back);
    }
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.203, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.30), hair);
    crown.scale.set(1.0, 1.06, 0.96);
    crown.position.y = 0.014;
    H.add(crown);
    // peci: black songkok (petugas3d pattern)
    const peci = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.172, 0.115, 28), std(PECI, 0.85));
    peci.position.set(0, 0.185, -0.004);
    peci.rotation.x = 0.045;
    peci.castShadow = true;
    H.add(peci);
    const peciTop = new THREE.Mesh(new THREE.SphereGeometry(0.148, 24, 10), std(PECI, 0.85));
    peciTop.scale.set(1, 0.28, 0.94);
    peciTop.position.set(0, 0.24, -0.009);
    H.add(peciTop);
    this.torso.add(this.headG);

    // ================= arms: batik sleeves to the elbow, bare forearms ==
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.056, 0.040, batik);
      arm.fore = seg(0.031, 0.023, skin);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.037, 0.018, 0.052);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.031, 0.021, 0.027);
      curl.position.set(0, -0.006, 0.034);
      arm.hand.add(palm, curl);
      this.torso.add(arm.up, arm.fore, arm.hand);
    }

    // (no hand props — Sastro's hands stay free to warn, pull, whisper)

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
  update(s: SastroState, t: number) {
    this.group.visible = true;
    const ph = s.phase ?? 0;
    const breath = Math.sin(t * 1.6 + 0.7) * 0.004;
    // the STOOP is permanent and deeper than Darto's: base lean + head
    // pitch ride under every pose
    let waistY = 0.90, lean = 0.15, headPitch = (s.headPitch ?? 0.0) + 0.10, lidK = 1;
    let hL = new THREE.Vector3(-0.25, -0.40, 0.03);
    let hR = new THREE.Vector3(0.25, -0.40, 0.03);
    let legs: "stand" | "walk" | "sit" = "stand";
    const cyc = ph * Math.PI * 2;

    switch (s.pose) {
      case "talk": { // telling the lore: right hand up, small emphatic circles
        lean = 0.19;
        headPitch += Math.sin(t * 1.25) * 0.035;
        hR.set(0.30 + 0.035 * Math.sin(t * 1.9), 0.02 + 0.03 * Math.sin(t * 2.6), 0.30 + 0.035 * Math.cos(t * 1.9));
        hL.set(-0.25, -0.38, 0.05);
        break;
      }
      case "sit": { // on the pos-ronda bench: hands resting on his knees
        legs = "sit";
        waistY = s.sitY ?? 0.55;
        lean = 0.13;
        hL.set(-0.17, -0.30, 0.36); hR.set(0.17, -0.30, 0.36);
        break;
      }
      case "shout": { // L22: the warning — right arm flung up toward Galih,
        // head thrown back, the stoop forgotten for one beat
        lean = 0.02; headPitch = -0.14;
        hR.set(0.26, 0.44, 0.38); hL.set(-0.28, -0.30, 0.10);
        break;
      }
      case "pull": { // L25: both hands forward and DOWN, hauling Galih prone
        lean = 0.32; headPitch += 0.10;
        hL.set(-0.19, -0.30, 0.44); hR.set(0.19, -0.30, 0.44);
        break;
      }
      case "whisper": { // L27: leaned in close, right hand cupped at his mouth
        lean = 0.30; headPitch += 0.16;
        hR.set(0.09, 0.28, 0.28); hL.set(-0.24, -0.38, 0.05);
        break;
      }
      case "walk": { // slower, shorter steps than the young men's
        legs = "walk";
        waistY = 0.87 - Math.abs(Math.sin(cyc)) * 0.010;
        headPitch = 0.12;
        hL.set(-0.25, -0.40, Math.sin(cyc) * 0.08);
        hR.set(0.25, -0.40, -Math.sin(cyc) * 0.08);
        break;
      }
      default: { // stand: breath + slow wary head drift
        break;
      }
    }

    // ---- placement ------------------------------------------------------
    this.group.position.set(s.x, s.y ?? 0, s.z);
    this.group.rotation.y = s.yaw;
    this.group.scale.setScalar(s.scale ?? 0.95);
    // sarung seated behaviour (v3): the cone no longer stretches
    // forward (that z-stretch was half of the torn read) — it bunches
    // a little wider and shorter around his hips on the bench, and the
    // LAP DRAPE (above) does the lap covering as one whole cloth.
    if (legs === "sit") {
      this.sarung.scale.set(1.12, 0.78, 1.12);
      this.sarung.position.set(0, -0.26, 0.01);
      this.lapDrape.visible = true;
      this.lapDrape.position.set(0, waistY, 0);
    } else {
      this.sarung.scale.set(1, 1, 1);
      this.sarung.position.set(0, -0.30, 0.01);
      this.lapDrape.visible = false;
    }

    // ---- torso + head -----------------------------------------------------
    this.torso.position.y = waistY + breath;
    this.torso.rotation.x = lean;
    this.torso.rotation.z = legs === "walk" ? Math.sin(cyc) * 0.018 : Math.sin(t * 0.8) * 0.006;
    this.belt.position.y = waistY - 0.02;
    this.headG.rotation.y = s.headYaw ?? Math.sin(t * 0.45 + 1.7) * 0.10;
    this.headG.rotation.x = headPitch;
    const lid = Math.max(0, Math.min(1, lidAt12(t, s.blink ?? 3) * lidK));
    const lidS = lid * lid * (3 - 2 * lid);
    const lidRot = lerp(-2.05, -0.12, lidS);
    this.lidL.rotation.x = lidRot;
    this.lidR.rotation.x = lidRot;

    // ---- arms -------------------------------------------------------------
    const shL = new THREE.Vector3(-0.185, 0.40, 0.01);
    const shR = new THREE.Vector3(0.185, 0.40, 0.01);
    this.poseArm(this.armL, shL, hL);
    this.poseArm(this.armR, shR, hR);

    // ---- legs: two-bone IK to explicit foot targets (jaka3d v4 pattern) --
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
      const stride = 0.17; // an old man's shorter stride
      for (const [thigh, shin, shoeG, sx, off] of [
        [this.thighL, this.shinL, this.shoeL, -1, Math.PI],
        [this.thighR, this.shinR, this.shoeR, 1, 0],
      ] as const) {
        const c = cyc + off;
        const lift = 0.06 * Math.max(0, Math.cos(c));
        poseLegIK(thigh, shin, shoeG, sx * 0.094, sx * 0.10, ANK + lift, stride * Math.sin(c), lift <= 0.001);
      }
    } else if (legs === "sit") {
      // seated: feet flat on the floor ahead of the bench, knees bent —
      // the IK answers from the low hip height (waistY = sitY)
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.094, -0.105, ANK, 0.40, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.094, 0.105, ANK, 0.40, true);
    } else {
      poseLegIK(this.thighL, this.shinL, this.shoeL, -0.094, -0.10, ANK, 0.01, true);
      poseLegIK(this.thighR, this.shinR, this.shoeR, 0.094, 0.10, ANK, -0.01, true);
    }
    this.group.updateMatrixWorld(true);
  }

  /** world position of the right hand. */
  handWorld(out: THREE.Vector3) {
    return this.armR.hand.getWorldPosition(out);
  }
}
