// Penjual gaib as REAL 3D geometry — built on the Ep.12 actor system
// (galih3d.ts sculpted head + structured eyes with real blink shells +
// two-bone IK legs; sastro3d.ts canvas cloth textures via ctex).
// The Penjual is the EPISODE'S GHOST made visible: the market itself is
// never seen — only HE is. An old-time Javanese market trader: IKAT
// KEPALA head-wrap, a LURIK striped shirt, a woven BAKUL basket hanging
// at his left side — and a corpse-PALE, thin, real human face under
// heavy sleepy lids. He must read at a glance as "pedagang pasar gaib":
// wrap + lurik + bakul carry the trader read, the pale sunken-eyed face
// carries the gaib read. Unlike the Ep.12 lampor bearer (a blank disc
// face) he has a FULL face — that face is the L24 jumpscare payload.
// Poses: stand (waiting, head bowed, bakul at his side), tawarkan
// (L24 JUMPSCARE — right arm thrust straight out at face height
// offering the LEAF, head snapped level, eyes wide), foto (L33 photo
// residue — upright, right hand raised palm-up offering his wares).
// Local space: +Z = facing, origin at the floor under the figure.
import * as THREE from "three";
import { lidAt13 } from "./cast13";
import { ctex } from "../layang/paint";

export type PenjualPose = "stand" | "tawarkan" | "foto";
export type PenjualState = {
  x: number; z: number; y?: number; yaw: number; pose: PenjualPose;
  tremble?: number; headYaw?: number; headPitch?: number; blink?: number;
};

const SKIN = "#d6cbb8";          // corpse-pale — far paler than any other cast member
const SKIN_SH = "#b3a58d";       // pale shading tone (wrinkle line)
const EYE_SHADOW = "#8a7c68";    // the sunken-eye shadow wash
const HAIR = "#1f1b17";          // grey-black hair MASS under the wrap
const IKAT = "#6e5136";          // head-wrap cloth brown
const TROUSER = "#2e2a24";
const SANDAL = "#241c14";
const INK = "#241a12";
const IRIS = "#33241a";          // dark, dull iris on the pale face
const LEAF = "#4a7a3a";

/** ikat cloth: dark simple batik — brown ground, darker diamond-dot
 *  motif, faint cream specks (read as old woven cloth, not print). */
const ikatTex = () => ctex("psIkat", 256, 256, (g, r) => {
  g.fillStyle = IKAT; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(43,29,17,0.55)";
  for (let i = 0; i < 22; i++) { g.beginPath(); g.ellipse(r() * 256, r() * 256, 12 + r() * 22, 8 + r() * 14, r() * 3, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "rgba(38,24,14,0.8)";
  for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 4; xx++) {
    const cx = xx * 64 + (yy % 2 ? 32 : 0) + 32, cy = yy * 64 + 32;
    g.save(); g.translate(cx, cy); g.rotate(Math.PI / 4);
    g.fillRect(-7, -7, 14, 14); g.restore();
    g.fillStyle = "rgba(226,208,170,0.7)";
    g.beginPath(); g.arc(cx, cy, 2.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(38,24,14,0.8)";
  }
  g.fillStyle = "rgba(226,208,170,0.28)";
  for (let i = 0; i < 130; i++) g.fillRect(r() * 256, r() * 256, 2, 2);
});
/** lurik Jawa: dense thin VERTICAL stripes — cream and dark lines over
 *  a brown ground (canvas x runs around the lathe, so canvas-vertical
 *  lines become garment-vertical stripes). */
const lurikTex = () => ctex("psLurik", 256, 256, (g, r) => {
  g.fillStyle = "#7a6248"; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) {
    g.fillStyle = "rgba(43,32,20,0.85)"; g.fillRect(x, 0, 3, 256);
    g.fillStyle = "rgba(233,220,188,0.6)"; g.fillRect(x + 6, 0, 2, 256);
    g.fillStyle = "rgba(43,32,20,0.4)"; g.fillRect(x + 11, 0, 1.5, 256);
  }
  for (let i = 0; i < 300; i++) { // woven grain noise
    g.fillStyle = r() > 0.5 ? "rgba(255,240,210,0.05)" : "rgba(20,12,6,0.06)";
    g.fillRect(r() * 256, r() * 256, 3, 1.5);
  }
});
/** bakul weave: checker-woven bamboo — alternating light/dark woven
 *  squares over #a8895a with two dark binding bands. */
const bakulTex = () => ctex("psBakul", 256, 256, (g, r) => {
  g.fillStyle = "#a8895a"; g.fillRect(0, 0, 256, 256);
  const S = 32;
  for (let yy = 0; yy < 256 / S; yy++) for (let xx = 0; xx < 256 / S; xx++) {
    const over = (xx + yy) % 2 === 0;
    g.fillStyle = over ? "rgba(70,50,26,0.34)" : "rgba(255,238,200,0.20)";
    if (over) g.fillRect(xx * S, yy * S + 3, S, S - 6);
    else g.fillRect(xx * S + 3, yy * S, S - 6, S);
    g.fillStyle = "rgba(52,36,18,0.5)"; g.fillRect(xx * S, yy * S, S, 1.5);
  }
  g.fillStyle = "rgba(46,32,18,0.88)";
  g.fillRect(0, 18, 256, 14); g.fillRect(0, 224, 256, 14);
  for (let i = 0; i < 120; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(255,240,205,0.06)" : "rgba(30,20,10,0.07)";
    g.fillRect(r() * 256, r() * 256, 4, 2);
  }
});

const std = (color: string, rough = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** tapered swept tube along a curve (brows, mouth). */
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

/** sculpted head: THIN gaunt face — narrow skull, STRONG cheek taper,
 *  slight cheekbone flare above the hollow, weak chin. Longer and
 *  narrower than the young men's heads so the pallor reads cadaverous,
 *  never round-cheeked-alive. */
const R = 0.20;
const headGeo = () => {
  const g = new THREE.SphereGeometry(R, 48, 32);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ny = v.y / R;
    v.x *= 0.95; v.y *= 1.07; v.z *= 0.94;
    if (ny < 0) {
      const k = Math.pow(-ny, 1.4);
      v.x *= 1 - 0.21 * k;                    // strong cheek/jaw taper
      v.z *= 1 - 0.05 * k;
      if (ny > -0.48 && ny < -0.08) v.x *= 1 + 0.035; // cheekbone flare over the hollow
      if (ny < -0.78) v.y += 0.006 * (-ny - 0.78) / 0.22;
    } else if (ny > 0.25 && v.z > 0) v.z *= 1 + 0.015 * (ny - 0.25);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};
const surfZ = (x: number, y: number) => {
  const a = R * 0.95, b = R * 1.07, c = R * 0.94;
  const q = 1 - (x * x) / (a * a) - (y * y) / (b * b);
  return q > 0 ? c * Math.sqrt(q) : 0;
};

type Arm = { up: THREE.Mesh | null; fore: THREE.Mesh | null; hand: THREE.Group };

export class PenjualActor3D {
  group = new THREE.Group();
  private torso = new THREE.Group();          // origin at the waist
  private headG = new THREE.Group();          // neck pivot
  private faceAnchor = new THREE.Object3D();  // camera-focus point on the face
  private lidL = new THREE.Group();
  private lidR = new THREE.Group();
  private armL: Arm = { up: null, fore: null, hand: new THREE.Group() };
  private armR: Arm = { up: null, fore: null, hand: new THREE.Group() };
  private thighL: THREE.Mesh; private thighR: THREE.Mesh;
  private shinL: THREE.Mesh; private shinR: THREE.Mesh;
  private shoeL = new THREE.Group(); private shoeR = new THREE.Group();
  private belt: THREE.Mesh;
  private bakulG = new THREE.Group();
  private leafG = new THREE.Group();

  constructor() {
    const skin = std(SKIN, 0.85);
    const lurik = new THREE.MeshStandardMaterial({ map: lurikTex(), roughness: 0.95 });
    const lurikSh = new THREE.MeshStandardMaterial({ map: lurikTex(), roughness: 0.95, color: "#cbb99e" });
    const ikatM = new THREE.MeshStandardMaterial({ map: ikatTex(), roughness: 0.95 });
    const hair = std(HAIR, 0.7);
    const trouser = std(TROUSER, 0.95);

    // ================= legs (posed per-frame by IK) ===================
    this.thighL = seg(0.060, 0.047, trouser); this.thighR = seg(0.060, 0.047, trouser);
    this.shinL = seg(0.043, 0.032, trouser); this.shinR = seg(0.043, 0.032, trouser);
    const shoe = (g: THREE.Group) => { // simple dark sandals, bare toes
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.018, 0.25), std(SANDAL, 0.85));
      sole.position.set(0, 0.009, 0.04); sole.castShadow = true;
      const toes = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 8), skin);
      toes.scale.set(0.95, 0.42, 1.25); toes.position.set(0, 0.02, 0.10);
      const strapA = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.008, 0.016), std("#171008", 0.85));
      strapA.position.set(0, 0.032, 0.115); strapA.rotation.y = 0.5;
      const strapB = strapA.clone(); strapB.rotation.y = -0.5;
      g.add(sole, toes, strapA, strapB);
    };
    shoe(this.shoeL); shoe(this.shoeR);
    this.group.add(this.thighL, this.thighR, this.shinL, this.shinR, this.shoeL, this.shoeR);

    // waist sash band over the shirt tail
    this.belt = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.178, 0.06, 24), std("#453723", 0.9));
    this.belt.castShadow = true;
    this.group.add(this.belt);

    // ================= torso: ONE lurik lathe volume ==================
    // a slight frame — narrower than the young men's — shirt worn to
    // −0.10 over the trousers, small dark collar, placket + buttons.
    const prof: THREE.Vector2[] = [
      new THREE.Vector2(0.02, -0.10), new THREE.Vector2(0.166, -0.10), new THREE.Vector2(0.174, 0.05),
      new THREE.Vector2(0.186, 0.22), new THREE.Vector2(0.184, 0.33), new THREE.Vector2(0.166, 0.43),
      new THREE.Vector2(0.132, 0.485), new THREE.Vector2(0.080, 0.5),
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), lurik);
    body.castShadow = true;
    this.torso.add(body);
    const profR = (y: number) => y < 0.05 ? 0.172 : y < 0.22 ? 0.184 : y < 0.33 ? 0.182 : 0.174;
    const placket = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.46, 0.005), std("#54432c", 0.9));
    placket.position.set(0, 0.15, profR(0.15) + 0.001);
    this.torso.add(placket);
    for (const by of [0.30, 0.18, 0.06, -0.04]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 8), std("#241a10", 0.6));
      btn.scale.set(1, 1, 0.55); btn.position.set(0, by, profR(by) + 0.004);
      this.torso.add(btn);
    }
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.016, 8, 24), std("#54432c", 0.95));
    collar.rotation.x = Math.PI / 2; collar.scale.set(1, 1, 0.75);
    collar.position.set(0, 0.478, 0.004);
    this.torso.add(collar);

    // ================= neck + head ====================================
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.055, 0.1, 12), skin);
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
    this.faceAnchor.position.set(0, 0.13, 0.06);
    this.headG.add(this.faceAnchor);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.043, 14, 10), skin);
      ear.scale.set(0.42, 0.72, 0.56);
      ear.position.set(s * 0.183, -0.012, 0.002);
      H.add(ear);
    }
    // eyes: FULL structured eyes (sclera/iris/pupil/highlight/lash +
    // real blink shell) but SUNKEN — set deeper into the skull, with a
    // thin flat shadow disc (#8a7c68) behind each eye so the sockets
    // read hollow on the pale face. He HAS eyes; they are just deep.
    for (const [lidG, s] of [[this.lidL, -1], [this.lidR, 1]] as const) {
      const ex = s * 0.068, ey = -0.002;
      const ez = surfZ(ex, ey);
      const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.047, 20), std(EYE_SHADOW, 1));
      shadow.position.set(ex, ey - 0.002, ez - 0.019);
      H.add(shadow);
      const white = new THREE.Mesh(new THREE.SphereGeometry(0.032, 24, 18),
        new THREE.MeshStandardMaterial({ color: "#efe9dc", roughness: 0.4 }));
      white.scale.set(0.95, 1.0, 0.55);
      white.position.set(ex, ey, ez - 0.011);   // deeper than the living cast (−0.005)
      H.add(white);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.023, 20, 14), std(IRIS, 0.45));
      iris.scale.set(1, 1.06, 0.38);
      iris.position.set(ex, ey + 0.001, ez + 0.0045);
      H.add(iris);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.011, 14, 10),
        new THREE.MeshStandardMaterial({ color: "#0d0806", roughness: 0.3 }));
      pupil.scale.set(1, 1.06, 0.35);
      pupil.position.set(ex, ey + 0.001, ez + 0.011);
      H.add(pupil);
      const hl = new THREE.Mesh(new THREE.CircleGeometry(0.0032, 10),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 1.1, 1.1), fog: false }));
      hl.position.set(ex - s * 0.006, ey + 0.009, ez + 0.0155);
      H.add(hl);
      const lash = new THREE.Mesh(new THREE.TorusGeometry(0.0345, 0.002, 8, 24, Math.PI * 0.6), std(INK, 0.6));
      lash.scale.set(0.97, 1.03, 1);
      lash.position.set(ex, ey + 0.004, ez + 0.002);
      lash.rotation.z = Math.PI * 0.2;
      H.add(lash);
      const shellGeo = new THREE.SphereGeometry(0.0385, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.62);
      shellGeo.rotateX(Math.PI / 2);
      const shell = new THREE.Mesh(shellGeo, skin);
      shell.scale.set(0.99, 1.05, 0.68);
      lidG.add(shell);
      lidG.position.set(ex, ey, ez - 0.010);
      H.add(lidG);
      // brows: THIN and dark, nearly straight — no expression in them
      const browPts: [number, number, number][] = [
        [s * 0.104, 0.062, surfZ(s * 0.104, 0.062) + 0.004],
        [s * 0.068, 0.068, surfZ(s * 0.068, 0.068) + 0.006],
        [s * 0.034, 0.067, surfZ(s * 0.034, 0.067) + 0.006],
        [s * 0.012, 0.062, surfZ(s * 0.012, 0.062) + 0.004],
      ];
      const brow = lock(browPts, [0.005, 0.006, 0.006, 0.0045], std("#241a12", 0.85), 12, 8);
      brow.castShadow = false;
      H.add(brow);
    }
    // faint forehead line (ageless, but not young-smooth)
    {
      const pts: [number, number, number][] = [];
      for (let i = 0; i <= 4; i++) {
        const x = -0.055 + (i / 4) * 0.11;
        pts.push([x, 0.118 + Math.sin((i / 4) * Math.PI) * 0.004, surfZ(x, 0.118) + 0.0012]);
      }
      const wr = lock(pts, [0.0014, 0.0016, 0.0016, 0.0016, 0.0014], std(SKIN_SH, 0.9), 12, 6);
      wr.castShadow = false;
      H.add(wr);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.017, 14, 10), skin);
    nose.scale.set(0.72, 1.0, 0.55);
    nose.position.set(0, -0.054, surfZ(0, -0.054) - 0.004);
    H.add(nose);
    // mouth: a thin FLAT line — no smile, no frown, nothing offered
    const mouth = lock([
      [-0.028, -0.106, surfZ(-0.028, -0.106) + 0.001],
      [-0.010, -0.107, surfZ(-0.010, -0.107) + 0.002],
      [0.010, -0.107, surfZ(0.010, -0.107) + 0.002],
      [0.028, -0.106, surfZ(0.028, -0.106) + 0.001],
    ], [0.0026, 0.003, 0.003, 0.0026], std("#6e5a4c", 0.85), 12, 8);
    mouth.castShadow = false;
    H.add(mouth);
    // hair under the wrap: a thin SOLID MASS shell at the sides and
    // back of the head (the new standard — a readable mass of hair,
    // never strand locks), grey-black, mostly hidden by the ikat.
    for (const s of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 14), hair);
      side.scale.set(0.10, 0.35, 0.30);
      side.position.set(s * 0.14, -0.10, -0.06);
      side.castShadow = true;
      H.add(side);
    }
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 14), hair);
    backHair.scale.set(0.6, 0.45, 0.16);
    backHair.position.set(0, -0.03, -0.15);
    H.add(backHair);
    // ================= IKAT KEPALA (the trader's head-wrap) ============
    // flat torus wound at forehead height + a very flat top disc + a
    // KNOT sphere on the RIGHT side + a short stiff cloth TAIL hanging
    // at the back — the silhouette that says "pedagang zaman dulu"
    // before the face is even seen.
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.188, 0.031, 10, 32), ikatM);
    wrap.rotation.x = Math.PI / 2 + 0.05;
    wrap.scale.set(0.99, 0.97, 0.82);
    wrap.position.set(0, 0.148, 0.002);
    wrap.castShadow = true;
    H.add(wrap);
    const wrapTop = new THREE.Mesh(new THREE.SphereGeometry(0.183, 28, 14), ikatM);
    wrapTop.scale.set(1.0, 0.24, 0.95);
    wrapTop.position.set(0, 0.178, -0.002);
    wrapTop.castShadow = true;
    H.add(wrapTop);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.037, 12, 10), ikatM);
    knot.scale.set(1.1, 0.85, 0.9);
    knot.position.set(0.196, 0.142, 0.03);
    knot.castShadow = true;
    H.add(knot);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.15, 0.011), ikatM);
    tail.position.set(0.03, 0.055, -0.188);
    tail.rotation.x = 0.16; tail.rotation.z = 0.07;
    tail.castShadow = true;
    H.add(tail);
    this.torso.add(this.headG);

    // ================= arms: long lurik sleeves, slightly long arms ===
    for (const arm of [this.armL, this.armR]) {
      arm.up = seg(0.052, 0.041, lurik);
      arm.fore = seg(0.035, 0.026, lurikSh);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin);
      palm.scale.set(0.036, 0.017, 0.052);
      palm.castShadow = true;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skin);
      curl.scale.set(0.030, 0.020, 0.027);
      curl.position.set(0, -0.006, 0.034);
      arm.hand.add(palm, curl);
      this.torso.add(arm.up, arm.fore, arm.hand);
    }

    // ================= props ===========================================
    // the BAKUL: woven basket hanging from the LEFT hand at his side —
    // a rigid prop, always on him, the "pedagang" read at any distance.
    {
      const weave = new THREE.MeshStandardMaterial({ map: bakulTex(), roughness: 0.95, side: THREE.DoubleSide });
      const dark = std("#4c3822", 0.9);
      const bodyB = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.102, 0.21, 18, 1, true), weave);
      bodyB.position.set(0, -0.205, 0.02);
      bodyB.castShadow = true;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.096, 0.018, 18), dark);
      base.position.set(0, -0.315, 0.02);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.013, 8, 24), dark);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(0, -0.10, 0.02);
      rim.castShadow = true;
      for (const sx of [-1, 1]) { // two stiff straps up to the hand
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.105, 0.006), dark);
        strap.position.set(sx * 0.105, -0.052, 0.02);
        strap.rotation.z = sx * -0.10;
        this.bakulG.add(strap);
      }
      // dark contents shadow just inside the rim (never an empty tube)
      const fill = new THREE.Mesh(new THREE.CircleGeometry(0.118, 18), std("#2c2114", 1));
      fill.rotation.x = -Math.PI / 2;
      fill.position.set(0, -0.125, 0.02);
      this.bakulG.add(bodyB, base, rim, fill);
      this.armL.hand.add(this.bakulG);
    }
    // the LEAF in the RIGHT hand (tawarkan only): a bent green leaf on
    // a short stem — the thing he offers, and the thing bought with.
    {
      const lg = new THREE.SphereGeometry(0.085, 18, 12);
      const lp = lg.attributes.position as THREE.BufferAttribute;
      const lv = new THREE.Vector3();
      for (let i = 0; i < lp.count; i++) { // bend the blade upward along its length
        lv.fromBufferAttribute(lp, i);
        lv.y += Math.pow(Math.max(0, lv.z), 2) * 1.1;
        lp.setXYZ(i, lv.x, lv.y, lv.z);
      }
      lg.computeVertexNormals();
      const leaf = new THREE.Mesh(lg, std(LEAF, 0.8));
      leaf.scale.set(0.55, 0.16, 1.3);
      leaf.position.set(0, 0.035, 0.14);
      leaf.rotation.x = -0.18;
      leaf.castShadow = true;
      const vein = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.004, 0.15), std("#3a5f2c", 0.85));
      vein.position.set(0, 0.052, 0.14); vein.rotation.x = -0.18;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.075, 8), std("#3f6030", 0.85));
      stem.rotation.x = 1.15;
      stem.position.set(0, 0.012, 0.045);
      this.leafG.add(leaf, vein, stem);
      this.leafG.visible = false;
      this.armR.hand.add(this.leafG);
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
  update(s: PenjualState, t: number) {
    this.group.visible = true;
    const breath = Math.sin(t * 1.45 + 2.1) * 0.0035; // slower, shallower breath than the living
    // the light permanent STOOP rides under every pose except foto
    let waistY = 0.92, lean = 0.10, headYaw = s.headYaw ?? 0, headPitch = s.headPitch ?? 0.10;
    // lidK = RESTING lid closure: the heavy-lidded default. A blink
    // wave still closes the eye fully on top of it.
    let lidK = 0.45;
    let hL = new THREE.Vector3(-0.25, -0.44, 0.03);
    let hR = new THREE.Vector3(0.25, -0.44, 0.03);
    this.armR.hand.rotation.set(0, 0, 0);

    switch (s.pose) {
      case "tawarkan": { // L24 JUMPSCARE: the offer — right arm thrust
        // STRAIGHT forward at face height, leaf first; head snapped UP
        // level, staring straight; the stoop forgotten; eyes WIDE
        // (lidK 0.10) — the pale face seen fully for the first time.
        lean = 0.02; headPitch = s.headPitch ?? 0.0; lidK = 0.10;
        hR.set(0.10, 0.52, 0.52);
        hL.set(-0.25, -0.44, 0.05);
        if (s.headYaw === undefined) headYaw = 0;
        break;
      }
      case "foto": { // L33 residue: standing straight and still, right
        // hand raised HIGH and FORWARD, palm UP, offering his wares
        // to nobody — the pose the photo catches. The hand must read
        // at a glance (Fase-A note: the first pass read as both arms
        // hanging — the hand now clears the shoulder line AND sits high
        // enough (1.54 m) to peek over Laras's shoulder from the
        // south-east camera, well forward of the torso, out of the
        // lurik's silhouette).
        lean = 0.0; headPitch = s.headPitch ?? 0.0; lidK = 0.35;
        hR.set(0.42, 0.62, 0.52);
        hL.set(-0.25, -0.44, 0.03);
        this.armR.hand.rotation.set(-1.25, 0, 0); // palm turned up
        break;
      }
      default: { // stand: waiting — hands hanging (bakul at the left),
        // head bowed under the heavy lids, a slow unfocused drift
        if (s.headYaw === undefined) headYaw = Math.sin(t * 0.35 + 0.9) * 0.09;
      }
    }

    // ---- placement + tremble -------------------------------------------
    this.group.position.set(s.x, s.y ?? 0, s.z);
    this.group.rotation.y = s.yaw;
    if (s.tremble) {
      this.group.position.x += Math.sin(t * 31) * 0.008 * s.tremble;
      this.group.position.z += Math.cos(t * 27) * 0.006 * s.tremble;
    }

    // ---- torso + head ----------------------------------------------------
    this.torso.position.y = waistY + breath;
    this.torso.rotation.x = lean;
    this.belt.position.y = waistY - 0.02;
    this.headG.rotation.y = headYaw;
    this.headG.rotation.x = headPitch;
    const lid = Math.max(0, Math.min(1, lidK + lidAt13(t, s.blink ?? 7) * (1 - lidK)));
    const lidS = lid * lid * (3 - 2 * lid);
    const lidRot = lerp(-2.05, -0.12, lidS);
    this.lidL.rotation.x = lidRot;
    this.lidR.rotation.x = lidRot;

    // ---- arms + props ------------------------------------------------------
    const shL = new THREE.Vector3(-0.18, 0.40, 0.01);
    const shR = new THREE.Vector3(0.18, 0.40, 0.01);
    this.poseArm(this.armL, shL, hL);
    this.poseArm(this.armR, shR, hR);
    this.leafG.visible = s.pose === "tawarkan";
    this.bakulG.visible = true;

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
    poseLegIK(this.thighL, this.shinL, this.shoeL, -0.090, -0.097, ANK, 0.01, true);
    poseLegIK(this.thighR, this.shinR, this.shoeR, 0.090, 0.097, ANK, -0.01, true);
    this.group.updateMatrixWorld(true);
  }

  /** world position of the right hand (the offering hand). */
  handWorld(out: THREE.Vector3) {
    return this.armR.hand.getWorldPosition(out);
  }

  /** world position of the face — the camera-focus reference: when he
   *  appears, the frame is built around THIS point. */
  faceWorld(out: THREE.Vector3) {
    return this.faceAnchor.getWorldPosition(out);
  }
}
