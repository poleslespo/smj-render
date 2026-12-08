// Lawang Sewu v2 — REFERENCE-BASED set (user steer 8 Dec 2026:
// "Visualnya buat sesuai aslinya"). Built from real photos saved
// in hidden_files/ep-17-lawang-sewu/referensi/ (see the note
// referensi-lawang-sewu.md). Matched to the real building:
// - Gedung A facade: TWIN towers with RED DOMES flanking a central
//   arched bay (3 tall arched windows + balcony balustrade),
//   stepped gable + red pyramid roof behind, grey stone base,
//   arched ground-floor openings rhythm, red tile wing roofs.
// - The famous corridor: GENTLY CURVED (koridor lengkung, arc
//   R 52 m), dark LOUVRED doors 2.6 m in arched recesses on the
//   south wall, orange-brick WAINSCOT band, open COLONNADE north
//   side (round columns + low balustrade, garden beyond), the
//   distinctive patterned TILE floor (white field, checker bands,
//   orange-red stripes), dark ceiling beams both ways.
// - West end = STAIR HALL: wide stone stair + landing + the giant
//   stained-glass window (canvas texture: coloured pane grid, two
//   robed figures, central sheaf motif) + 2 side stained windows
//   + dark radial ceiling ribs.
// - East end = the last door + flooded old basement (plain room,
//   texture only — NO prison stalls, per sensitivity rules).
// - Bima's kos across the street (backdrop now twin-domed too).
// Door indices: 0..13 corridor (s = -19.5+3i, COUNT_NO = 14-i),
// 14 inserted (s +18), 15 last door (east end group), 16/17
// entrance leaves, 18 kos door.
import * as THREE from "three";
import { Batch, boxGeo, lam, V } from "../layang/build";

export type Rig17 = "SIANG" | "SORE" | "MALAM" | "PAGI";
export type LawangRig = Rig17;
export const COUNT_NO = (i: number) => 14 - i;
export const DOOR_S = (i: number) => -19.5 + 3 * i;

// ---- arc helpers (single source of truth for staging) ----
export const ARC_O = 54, ARC_R = 52;
export const arcTh = (s: number) => s / ARC_R;
export const arcPt = (s: number, rOff = 0): [number, number] => {
  const th = arcTh(s), r = ARC_R + rOff;
  return [r * Math.sin(th), ARC_O - r * Math.cos(th)];
};
// yaw facing the doors (south, toward the arc centre)
export const arcYawDoor = (s: number) => {
  const th = arcTh(s);
  return Math.atan2(-Math.sin(th), Math.cos(th));
};
// yaw facing the colonnade (north, outward)
export const arcYawWin = (s: number) => {
  const th = arcTh(s);
  return Math.atan2(Math.sin(th), -Math.cos(th));
};
// yaw facing along +s (east)
export const arcYawTan = (s: number) => {
  const th = arcTh(s);
  return Math.atan2(Math.cos(th), Math.sin(th));
};
// end-group (east, last door + basement) transform: origin s +21.8
const E0 = arcPt(21.8, 0), EA = -arcTh(21.8);
export const endPt = (x: number, z: number): [number, number] => [
  E0[0] + x * Math.cos(EA) + z * Math.sin(EA),
  E0[1] - x * Math.sin(EA) + z * Math.cos(EA),
];
export const END_YAW = EA;
// stair-hall group (west) transform: origin s -21.8
const H0 = arcPt(-21.8, 0), HA = -arcTh(-21.8);
export const hallPt = (x: number, z: number): [number, number] => [
  H0[0] + x * Math.cos(HA) + z * Math.sin(HA),
  H0[1] - x * Math.sin(HA) + z * Math.cos(HA),
];
export const HALL_YAW = HA;

// ---- canvas textures ----
const cnv = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d")!] as const;
};
const texOf = (c: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
// corridor floor: white field, checker bands, orange-red stripes
// (u = along corridor, v = across)
export function tileTexture(): THREE.Texture {
  const [c, g] = cnv(512, 256);
  g.fillStyle = "#ddd8cc"; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "rgba(120,115,100,0.55)"; g.lineWidth = 1;
  for (let x = 0; x <= 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  for (let y = 0; y <= 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  const band = (y0: number) => {
    for (let x = 0; x < 512; x += 32)
      for (let k = 0; k < 2; k++) {
        g.fillStyle = (x / 32 + k) % 2 ? "#8b93a0" : "#e8e4da";
        g.fillRect(x, y0 + k * 16, 32, 16);
      }
    g.fillStyle = "#b3552e"; g.fillRect(0, y0 + 32, 512, 26);
    g.fillStyle = "#4c4438";
    for (let x = 8; x < 512; x += 64) g.fillRect(x, y0 + 40, 20, 10);
  };
  band(6); band(192);
  const t = texOf(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// exposed brick (wainscot)
export function brickTexture(): THREE.Texture {
  const [c, g] = cnv(256, 128);
  g.fillStyle = "#a8643c"; g.fillRect(0, 0, 256, 128);
  g.fillStyle = "rgba(0,0,0,0.16)";
  for (let y = 0; y < 128; y += 16) g.fillRect(0, y, 256, 2);
  for (let r = 0; r < 8; r++)
    for (let x = (r % 2) * 32; x < 256; x += 64) g.fillRect(x, r * 16, 2, 16);
  g.fillStyle = "rgba(255,230,200,0.10)";
  for (let i = 0; i < 300; i++) g.fillRect(Math.random() * 256, Math.random() * 128, 3, 2);
  const t = texOf(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 1);
  return t;
}
// dark louvred door leaf (upper slats, lower panel)
export function louvreTexture(): THREE.Texture {
  const [c, g] = cnv(128, 320);
  g.fillStyle = "#241a12"; g.fillRect(0, 0, 128, 320);
  g.fillStyle = "#171008"; g.fillRect(8, 8, 112, 190);
  g.fillStyle = "#3a2a1a";
  for (let y = 16; y < 190; y += 11) g.fillRect(14, y, 100, 5);
  g.strokeStyle = "#0d0805"; g.lineWidth = 3; g.strokeRect(8, 8, 112, 190);
  g.fillStyle = "#1d130b"; g.fillRect(10, 212, 108, 96);
  g.strokeStyle = "#0d0805"; g.strokeRect(10, 212, 108, 96);
  g.fillStyle = "rgba(255,220,170,0.06)"; g.fillRect(0, 0, 10, 320);
  return texOf(c);
}
// the giant stained-glass window: coloured pane grid, heraldic
// top, two robed figures + central sheaf at the bottom
export function stainedTexture(big: boolean): THREE.Texture {
  const [c, g] = cnv(384, 512);
  const cols = ["#274b8f", "#a52a21", "#d9a41c", "#2e7d4f", "#6d3b8a", "#c96a1e", "#2a7f8f", "#e3ddc8"];
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 12; x++) {
      g.fillStyle = cols[(x * 7 + y * 5 + ((x + y) % 3)) % cols.length];
      g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30);
    }
  g.strokeStyle = "#14100c"; g.lineWidth = 3;
  for (let x = 0; x <= 12; x++) { g.beginPath(); g.moveTo(x * 32, 0); g.lineTo(x * 32, 512); g.stroke(); }
  for (let y = 0; y <= 16; y++) { g.beginPath(); g.moveTo(0, y * 32); g.lineTo(384, y * 32); g.stroke(); }
  g.strokeStyle = "rgba(20,16,12,0.5)"; g.lineWidth = 1;
  for (let i = -16; i < 28; i++) {
    g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 512, 512); g.stroke();
    g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 - 512, 512); g.stroke();
  }
  if (big) {
    g.fillStyle = "#d9a41c"; g.fillRect(160, 26, 64, 74);
    g.fillStyle = "#a52a21"; g.fillRect(168, 34, 48, 40);
    g.fillStyle = "#e3ddc8"; g.fillRect(184, 40, 16, 28);
    g.strokeStyle = "#14100c"; g.lineWidth = 4; g.strokeRect(160, 26, 64, 74);
    const fig = (cx: number, robe: string, robe2: string) => {
      g.fillStyle = "#e8c39a"; g.beginPath(); g.arc(cx, 356, 17, 0, 7); g.fill();
      g.fillStyle = robe; g.beginPath();
      g.moveTo(cx - 26, 512); g.lineTo(cx - 13, 380); g.lineTo(cx + 13, 380); g.lineTo(cx + 26, 512); g.fill();
      g.fillStyle = robe2; g.fillRect(cx - 15, 420, 30, 92);
      g.strokeStyle = "#14100c"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(cx - 26, 512); g.lineTo(cx - 13, 380); g.lineTo(cx + 13, 380); g.lineTo(cx + 26, 512); g.stroke();
    };
    fig(84, "#a52a21", "#5b2a72");
    fig(300, "#274b8f", "#2a7f8f");
    g.fillStyle = "#d9a41c";
    g.beginPath(); g.moveTo(192, 512); g.lineTo(168, 420); g.lineTo(216, 420); g.fill();
    for (let k = -2; k <= 2; k++) {
      g.beginPath(); g.moveTo(192 + k * 8, 428); g.lineTo(192 + k * 17, 372); g.lineWidth = 5;
      g.strokeStyle = "#d9a41c"; g.stroke();
    }
    g.fillStyle = "#e3ddc8"; g.beginPath(); g.arc(192, 356, 15, 0, 7); g.fill();
  }
  return texOf(c);
}
// chalk number texture (on the leaves; swings with the door)
function chalkTexture(txt: string): THREE.Texture {
  const [c, g] = cnv(128, 160);
  g.clearRect(0, 0, 128, 160);
  g.font = "bold 104px Georgia, serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = "rgba(255,255,255,0.8)"; g.shadowBlur = 5;
  g.fillStyle = "rgba(248,246,238,0.96)";
  g.fillText(txt, 64, 84);
  g.shadowBlur = 0;
  g.fillStyle = "rgba(248,246,238,0.35)";
  g.fillText(txt, 66, 87);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const TONE: Record<Rig17, {
  sky: string; fog: number; amb: number; sun: number; sunCol: string;
  sunPos: [number, number, number]; lamp: number; glow: string;
  stained: number;
}> = {
  SIANG: { sky: "#79a6c8", fog: 0.0035, amb: 0.62, sun: 2.5, sunCol: "#fff2dd", sunPos: [-38, 52, 30], lamp: 4, glow: "#cfe4f2", stained: 1.0 },
  SORE: { sky: "#c98a4e", fog: 0.005, amb: 0.5, sun: 2.1, sunCol: "#ffb066", sunPos: [-52, 17, 26], lamp: 7, glow: "#f2c184", stained: 0.85 },
  MALAM: { sky: "#0d1524", fog: 0.0075, amb: 0.34, sun: 0.5, sunCol: "#93b4e0", sunPos: [30, 44, -20], lamp: 6, glow: "#33507e", stained: 0.22 },
  PAGI: { sky: "#9db8c4", fog: 0.005, amb: 0.55, sun: 2.2, sunCol: "#ffe9c4", sunPos: [46, 30, 24], lamp: 4, glow: "#dfe9ec", stained: 0.9 },
};

// ---- materials (lam-cached) ----
const M = {
  plaster: lam("lw-plaster", () => ({ color: 0xe9e1cd })),
  plasterDim: lam("lw-plaster-dim", () => ({ color: 0xcfc3a9 })),
  trim: lam("lw-trim", () => ({ color: 0x8a8474 })),
  stone: lam("lw-stone", () => ({ color: 0x6f6a5e })),
  roof: lam("lw-roof", () => ({ color: 0x9c4a30 })),
  dome: lam("lw-dome", () => ({ color: 0x93432c })),
  wood: lam("lw-wood", () => ({ color: 0x2a1c11 })),
  woodMid: lam("lw-wood-mid", () => ({ color: 0x4a3421 })),
  brass: lam("lw-brass", () => ({ color: 0xa87f2f })),
  glass: lam("lw-glass", () => ({ color: 0x1c2733 })),
  dark: lam("lw-dark", () => ({ color: 0x141210 })),
  green: lam("lw-green", () => ({ color: 0x4a7038 })),
  greenDk: lam("lw-green-dk", () => ({ color: 0x33512a })),
  road: lam("lw-road", () => ({ color: 0x4c4c50 })),
  ground: lam("lw-ground", () => ({ color: 0x77775f })),
};
const louvreMat = lam("lw-louvre", () => ({ map: louvreTexture() }));
const brickMat = lam("lw-brick", () => ({ map: brickTexture() }));
const tileMat = lam("lw-tile", () => ({ map: tileTexture() }));

type DoorRec = {
  grp: THREE.Group; base: number; dir: number;
  chalk?: THREE.Mesh; chalkKey?: string;
};

export class LawangWorld {
  root = new THREE.Group();
  rig: LawangRig = "SIANG";
  doorAngle: number[] = new Array(19).fill(0);
  insertedDoor = false;
  chalkShow: (string | null)[] = new Array(19).fill(null);
  epCam: { pos: [number, number, number]; look: [number, number, number]; fov: number } | null = null;
  focus: [number, number, number] = [0, 1.3, 10];
  cInf = 4;

  private scene: THREE.Object3D;
  private amb!: THREE.AmbientLight;
  private sun!: THREE.DirectionalLight;
  private lamps: THREE.PointLight[] = [];
  private doors = new Map<number, DoorRec>();
  private insPatch!: THREE.Group;
  private insFrame!: THREE.Group;
  private winGlowMats: THREE.MeshBasicMaterial[] = [];
  private stainedMats: THREE.MeshBasicMaterial[] = [];
  private stars!: THREE.Points;
  private water!: THREE.Mesh;
  private built = false;

  constructor() {
    this.scene = this.root;
    this.build();
  }

  private glowMat(): THREE.MeshBasicMaterial {
    const m = new THREE.MeshBasicMaterial({ color: 0xcfe4f2 });
    this.winGlowMats.push(m);
    return m;
  }
  private stainedMat(big: boolean): THREE.MeshBasicMaterial {
    const m = new THREE.MeshBasicMaterial({ map: stainedTexture(big) });
    this.stainedMats.push(m);
    return m;
  }

  // rotated box into a Batch: local box centred at origin
  private seg(b: Batch, cx: number, cy: number, cz: number,
    len: number, y0: number, y1: number, thick: number,
    yaw: number, mat: THREE.Material) {
    const g = boxGeo(V(-len / 2, y0, -thick / 2), V(len / 2, y1, thick / 2), 0, true);
    const m = new THREE.Matrix4().makeRotationY(yaw)
      .setPosition(cx, cy, cz);
    b.add(g, mat, m);
  }
  // plain mesh box (for groups)
  private mbox(parent: THREE.Object3D, w: number, h: number, d: number,
    x: number, y: number, z: number, mat: THREE.Material,
    ry = 0, rz = 0) {
    const ms = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    ms.position.set(x, y, z);
    ms.rotation.y = ry; ms.rotation.z = rz;
    parent.add(ms);
    return ms;
  }

  private makeDoor(parent: THREE.Object3D, idx: number, w: number, h: number,
    hx: number, hz: number, base: number, dir: number,
    withChalk: boolean): DoorRec {
    const grp = new THREE.Group();
    grp.position.set(hx, 0, hz);
    grp.rotation.y = base;
    parent.add(grp);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.07), louvreMat);
    leaf.position.set(w / 2, h / 2, 0);
    grp.add(leaf);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), M.brass);
    knob.position.set(w - 0.11, 1.05, 0.075);
    grp.add(knob);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.015), M.brass);
    plate.position.set(w - 0.11, 1.05, 0.045);
    grp.add(plate);
    const rec: DoorRec = { grp, base, dir };
    if (withChalk) {
      const cm = new THREE.MeshBasicMaterial({
        transparent: true, opacity: 0.98, depthWrite: false,
      });
      const chalk = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.75), cm);
      chalk.position.set(w / 2, h * 0.62, 0.048);
      chalk.visible = false;
      grp.add(chalk);
      rec.chalk = chalk;
      rec.chalkKey = "";
    }
    this.doors.set(idx, rec);
    return rec;
  }
  // static frame + arch disc around a door opening, in the
  // door-local frame (centre of opening at local x -w/2 rel. hinge;
  // here built around origin = opening centre, front = +Z)
  private doorFrame(parent: THREE.Object3D, w: number, h: number,
    x: number, z: number, yaw: number): THREE.Group {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = yaw;
    parent.add(g);
    this.mbox(g, 0.12, h + 0.1, 0.16, -w / 2 - 0.05, (h + 0.1) / 2, 0, M.trim);
    this.mbox(g, 0.12, h + 0.1, 0.16, w / 2 + 0.05, (h + 0.1) / 2, 0, M.trim);
    this.mbox(g, w + 0.22, 0.14, 0.16, 0, h + 0.12, 0, M.trim);
    const arch = new THREE.Mesh(
      new THREE.CircleGeometry(w / 2 + 0.11, 20, 0, Math.PI), M.plasterDim);
    arch.position.set(0, h + 0.19, 0.085);
    g.add(arch);
    return g;
  }

  private build() {
    if (this.built) return;
    this.built = true;
    const scene = this.scene;
    this.amb = new THREE.AmbientLight(0xffffff, 0.62);
    scene.add(this.amb);
    this.sun = new THREE.DirectionalLight(0xfff2dd, 2.5);
    this.sun.position.set(-38, 52, 30);
    scene.add(this.sun);
    // stars (night)
    {
      const n = 420, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 320;
        pos[i * 3 + 1] = 26 + Math.random() * 60;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 320;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const m = new THREE.PointsMaterial({
        color: 0xcfe0ff, size: 0.55, transparent: true, opacity: 0,
        sizeAttenuation: true, depthWrite: false,
      });
      this.stars = new THREE.Points(g, m);
      scene.add(this.stars);
    }
    const b = new Batch();
    // ---------- ground / plaza / street ----------
    // (ground slab is added after the batch build: a Shape with a hole
    //  over the basement pit, so the stairwell is not capped shut)
    b.add(boxGeo(V(-22, 0, 17.6), V(24, 0.07, 38)), M.plasterDim); // plaza
    b.add(boxGeo(V(28.4, 0, -14), V(35.4, 0.06, 48)), M.road); // street to kos
    b.add(boxGeo(V(-22, 0.01, 36), V(28.4, 0.09, 38)), M.plasterDim); // sidewalk
    // ---------- FACADE (z wall 16.4..17.6) ----------
    const FZ = 17.6; // front face
    // wings + central block (entrance opening x -1.35..1.35, h 3.05)
    b.add(boxGeo(V(-16, 0, 16.4), V(-1.35, 8.2, FZ)), M.plaster);
    b.add(boxGeo(V(1.35, 0, 16.4), V(16, 8.2, FZ)), M.plaster);
    b.add(boxGeo(V(-1.35, 3.05, 16.4), V(1.35, 10.8, FZ)), M.plaster);
    b.add(boxGeo(V(-4.6, 8.2, 16.4), V(4.6, 10.8, FZ)), M.plaster);
    // stepped gable
    b.add(boxGeo(V(-3.4, 10.8, 16.6), V(3.4, 11.7, FZ)), M.plaster);
    b.add(boxGeo(V(-2.2, 11.7, 16.8), V(2.2, 12.5, FZ)), M.plasterDim);
    b.add(boxGeo(V(-1.0, 12.5, 17.0), V(1.0, 13.2, FZ)), M.plaster);
    // grey stone base + trim bands
    b.add(boxGeo(V(-16, 0, 17.55), V(16, 0.9, 17.78)), M.stone);
    b.add(boxGeo(V(-16, 5.55, 17.55), V(16, 5.8, 17.7)), M.trim);
    // central arch + 3 tall windows + balcony
    b.add(boxGeo(V(-2.05, 5.2, 17.6), V(-1.8, 9.5, 17.78)), M.trim);
    b.add(boxGeo(V(1.8, 5.2, 17.6), V(2.05, 9.5, 17.78)), M.trim);
    for (const wx of [-1.25, 0, 1.25]) {
      b.add(boxGeo(V(wx - 0.36, 5.45, 17.62), V(wx + 0.36, 9.25, 17.72)), M.glass);
    }
    b.add(boxGeo(V(-3.4, 4.95, 17.6), V(3.4, 5.2, 18.35), 0, true), M.plasterDim); // balcony slab
    b.add(boxGeo(V(-3.4, 5.95, 18.22), V(3.4, 6.12, 18.35)), M.trim); // balcony rail
    for (let i = 0; i <= 10; i++)
      b.add(boxGeo(V(-3.3 + i * 0.66, 5.2, 18.24), V(-3.14 + i * 0.66, 5.95, 18.33)), M.plasterDim);
    // red pyramid roof behind the gable
    {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(3.4, 2.6, 4), M.roof);
      cone.position.set(0, 13.5, 15.4);
      cone.rotation.y = Math.PI / 4;
      scene.add(cone);
    }
    // wing roofs (sloped slabs) + dormers
    for (const sgn of [-1, 1]) {
      const roof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.18, 3.4), M.roof);
      roof.position.set(sgn * 11.9, 8.8, 16.9);
      roof.rotation.x = 0.5;
      scene.add(roof);
      for (let i = 0; i < 3; i++)
        b.add(boxGeo(V(sgn * (5.6 + i * 3.6) - 0.55, 8.6, 17.2), V(sgn * (5.6 + i * 3.6) + 0.55, 9.5, 17.75)), M.plasterDim);
    }
    // ground-floor arched openings rhythm (dark insets + arch caps)
    for (const ox of [-14.5, -11.5, -5.5, 5.5, 11.5, 14.5]) {
      b.add(boxGeo(V(ox - 0.65, 0.9, 17.66), V(ox + 0.65, 3.6, 17.74)), M.glass);
      const cap = new THREE.Mesh(new THREE.CircleGeometry(0.68, 18, 0, Math.PI), M.glass);
      cap.position.set(ox, 3.6, 17.7);
      scene.add(cap);
      const rim = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.82, 18, 1, 0, Math.PI), M.trim);
      rim.position.set(ox, 3.6, 17.69);
      scene.add(rim);
    }
    // entrance arch cap
    {
      const rim = new THREE.Mesh(new THREE.RingGeometry(1.35, 1.55, 22, 1, 0, Math.PI), M.trim);
      rim.position.set(0, 3.05, 17.62);
      scene.add(rim);
    }
    // TWIN TOWERS with red domes (x ±7.6)
    for (const sgn of [-1, 1]) {
      const tx = sgn * 7.6;
      b.add(boxGeo(V(tx - 1.7, 0, 16.2), V(tx + 1.7, 13.2, 19.0)), M.plaster);
      for (const by of [4.5, 8.5, 11.6])
        b.add(boxGeo(V(tx - 1.82, by, 16.1), V(tx + 1.82, by + 0.35, 19.1)), M.trim);
      b.add(boxGeo(V(tx - 0.28, 9.2, 19.0), V(tx + 0.28, 12.2, 19.12)), M.glass);
      b.add(boxGeo(V(tx - 0.9, 5.0, 19.0), V(tx - 0.55, 7.4, 19.12)), M.glass);
      b.add(boxGeo(V(tx + 0.55, 5.0, 19.0), V(tx + 0.9, 7.4, 19.12)), M.glass);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 2.05, 0.9, 18), M.plasterDim);
      drum.position.set(tx, 13.65, 17.6);
      scene.add(drum);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(2.0, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.dome);
      dome.scale.set(1, 1.05, 1);
      dome.position.set(tx, 14.1, 17.6);
      scene.add(dome);
      const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.1, 8), M.trim);
      fin.position.set(tx, 16.6, 17.6);
      scene.add(fin);
    }
    // flag pole + red-white flag
    {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 10.5, 8), M.trim);
      pole.position.set(0, 5.25, 21.5);
      scene.add(pole);
      b.add(boxGeo(V(0.03, 9.3, 21.44), V(1.7, 9.85, 21.5)), lam("lw-flag-r", () => ({ color: 0xb03024 })));
      b.add(boxGeo(V(0.03, 8.78, 21.44), V(1.7, 9.3, 21.5)), lam("lw-flag-w", () => ({ color: 0xf0ead8 })));
    }
    // ---------- TICKET HALL (z 4.6..16.4) ----------
    b.add(boxGeo(V(-11, -0.06, 4.6), V(11, 0.02, 16.4)), M.plasterDim); // floor
    b.add(boxGeo(V(-11, 5.2, 4.6), V(11, 5.5, 16.4), 0, true), M.plaster); // ceiling
    b.add(boxGeo(V(-11, 0, 4.35), V(-2, 5.2, 4.65)), M.plaster); // north wall L
    b.add(boxGeo(V(2, 0, 4.35), V(11, 5.2, 4.65)), M.plaster); // north wall R
    b.add(boxGeo(V(-2, 3.4, 4.35), V(2, 5.2, 4.65)), M.plaster); // arch header
    b.add(boxGeo(V(-11, 0, 7.0), V(-10.7, 5.2, 14.0)), M.plaster); // west wall hint
    b.add(boxGeo(V(10.7, 0, 7.0), V(11, 5.2, 14.0)), M.plaster); // east wall hint
    // hall windows (glow) on the facade wall, interior side
    for (const wx of [-8, -5, 5, 8]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.2), this.glowMat());
      p.position.set(wx, 3.3, 16.36);
      p.rotation.y = Math.PI;
      scene.add(p);
      b.add(boxGeo(V(wx - 0.85, 2.1, 16.36), V(wx + 0.85, 2.24, 16.42)), M.trim);
      b.add(boxGeo(V(wx - 0.85, 4.36, 16.36), V(wx + 0.85, 4.5, 16.42)), M.trim);
    }
    // ticket counter (z ~11.3) + LOKET sign + bench
    b.add(boxGeo(V(-7, 0, 10.9), V(-2, 1.05, 11.7)), M.woodMid);
    b.add(boxGeo(V(-7.2, 1.05, 10.8), V(-1.8, 1.15, 11.8)), M.wood);
    for (const px of [-6.8, -4.5, -2.2])
      b.add(boxGeo(V(px, 1.15, 11.55), V(px + 0.12, 2.6, 11.67)), M.wood);
    b.add(boxGeo(V(-7.2, 2.6, 11.5), V(-1.8, 2.78, 11.72)), M.wood);
    {
      const [c, g] = cnv(256, 64);
      g.fillStyle = "#2a1c11"; g.fillRect(0, 0, 256, 64);
      g.font = "bold 40px Georgia, serif"; g.textAlign = "center";
      g.fillStyle = "#e8d9a8"; g.fillText("L O K E T", 128, 45);
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.42),
        new THREE.MeshBasicMaterial({ map: texOf(c) }));
      sign.position.set(-4.5, 2.42, 11.48);
      sign.rotation.y = Math.PI;
      scene.add(sign);
    }
    b.add(boxGeo(V(3.5, 0.42, 13.2), V(6.5, 0.52, 13.8)), M.woodMid); // bench seat
    for (const bx of [3.7, 6.3]) b.add(boxGeo(V(bx, 0, 13.3), V(bx + 0.12, 0.42, 13.7)), M.wood);
    b.add(boxGeo(V(3.5, 0.85, 13.68), V(6.5, 1.15, 13.8)), M.woodMid); // bench back
    b.build(scene);
    // ground plane with a hole over the basement pit (shape x, -z -> world x, z)
    {
      const shape = new THREE.Shape();
      shape.moveTo(-70, 40); shape.lineTo(100, 40); shape.lineTo(100, -70); shape.lineTo(-70, -70); shape.closePath();
      const pit = [[0.7, -3.35], [11.0, -3.35], [11.0, 3.35], [0.7, 3.35]]
        .map(([lx, lz]) => endPt(lx, lz));
      const hole = new THREE.Path();
      pit.forEach(([wx, wz], i) => { if (i === 0) hole.moveTo(wx, -wz); else hole.lineTo(wx, -wz); });
      hole.closePath();
      shape.holes.push(hole);
      const gg = new THREE.ShapeGeometry(shape);
      gg.rotateX(-Math.PI / 2);
      const gm = new THREE.Mesh(gg, M.ground);
      gm.position.y = -0.01;
      scene.add(gm);
    }
    // entrance steps
    const sb = new Batch();
    sb.add(boxGeo(V(-1.8, 0, 17.6), V(1.8, 0.28, 18.3)), M.stone);
    sb.add(boxGeo(V(-1.8, 0, 18.3), V(1.8, 0.14, 19.0)), M.stone);
    sb.build(scene);
    // entrance leaves 16 (west) / 17 (east)
    this.makeDoor(scene, 16, 1.3, 3.05, -1.32, 17.0, 0, +1, false);
    this.makeDoor(scene, 17, 1.3, 3.05, 1.32, 17.0, Math.PI, -1, false);
    this.doorFrame(scene, 2.7, 3.05, 0, 17.0, 0);
    this.buildCorridor();
    this.buildEnds();
    this.buildKos();
  }

  // ---------- the CURVED corridor (koridor lengkung) ----------
  private buildCorridor() {
    const scene = this.scene;
    const b = new Batch();
    const wallAt = (sMid: number, len: number, y0: number, y1: number,
      rOff: number, thick: number, mat: THREE.Material) => {
      const [x, z] = arcPt(sMid, rOff);
      this.seg(b, x, 0, z, len, y0, y1, thick, -arcTh(sMid), mat);
    };
    // segment boundaries: door bays every 3 m + end partials
    const bounds: number[] = [-21.3];
    for (let i = 0; i <= 14; i++) bounds.push(-21 + 3 * i);
    bounds.push(22.4);
    // floors (tile texture, one mesh per segment)
    for (let k = 0; k < bounds.length - 1; k++) {
      const s0 = bounds[k], s1 = bounds[k + 1], sm = (s0 + s1) / 2;
      const geo = new THREE.PlaneGeometry(s1 - s0 + 0.06, 5.3);
      geo.rotateX(-Math.PI / 2);
      const fl = new THREE.Mesh(geo, tileMat);
      const [fx, fz] = arcPt(sm, 0);
      fl.position.set(fx, 0.012, fz);
      fl.rotation.y = -arcTh(sm);
      scene.add(fl);
      // ceiling slab + beams
      wallAt(sm, s1 - s0 + 0.34, 4.3, 4.56, 0, 5.7, M.plaster);
      wallAt(sm, s1 - s0 + 0.1, 4.2, 4.3, -1.4, 0.2, M.wood);
      wallAt(sm, s1 - s0 + 0.1, 4.2, 4.3, 1.4, 0.2, M.wood);
      // north colonnade: arch band + balustrade
      wallAt(sm, s1 - s0 + 0.1, 3.3, 4.3, 2.2, 0.3, M.plaster);
      wallAt(sm, s1 - s0 + 0.1, 0, 0.5, 2.2, 0.18, M.plasterDim);
      wallAt(sm, s1 - s0 + 0.1, 0.5, 0.64, 2.2, 0.3, M.trim);
      // garden strip + sky glow beyond
      wallAt(sm, s1 - s0 + 0.1, -0.04, 0.16, 4.9, 3.4, M.green);
      const sky = new THREE.Mesh(new THREE.PlaneGeometry(s1 - s0 + 0.1, 8),
        this.glowMat());
      const [kx, kz] = arcPt(sm, 6.4);
      sky.position.set(kx, 3.6, kz);
      sky.rotation.y = arcYawDoor(sm);
      scene.add(sky);
      // south wall header (continuous over doors and piers)
      wallAt(sm, s1 - s0 + 0.1, 2.78, 4.3, -2.2, 0.3, M.plaster);
    }
    // transverse ceiling beams + columns at boundaries
    for (const sb of bounds) {
      wallAt(sb, 0.26, 4.0, 4.3, 0, 5.5, M.wood);
      const [cx, cz] = arcPt(sb, 2.2);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.55, 0.52), M.stone);
      base.position.set(cx, 0.28, cz);
      base.rotation.y = -arcTh(sb);
      scene.add(base);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 2.75, 12), M.plaster);
      col.position.set(cx, 0.55 + 1.38, cz);
      scene.add(col);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.5), M.trim);
      cap.position.set(cx, 3.36, cz);
      cap.rotation.y = -arcTh(sb);
      scene.add(cap);
    }
    // trees outside the colonnade
    for (let k = 2; k < bounds.length - 2; k += 3) {
      const [tx, tz] = arcPt(bounds[k], 5.8);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 1.6, 8), M.wood);
      trunk.position.set(tx, 0.8, tz);
      scene.add(trunk);
      const blob = new THREE.Mesh(new THREE.SphereGeometry(1.25, 10, 8), M.greenDk);
      blob.position.set(tx, 2.6, tz);
      blob.scale.y = 1.25;
      scene.add(blob);
    }
    // south wall piers between doors (brick wainscot overlay)
    const pierAt = (sMid: number, len: number) => {
      wallAt(sMid, len, 0, 2.78, -2.2, 0.3, M.plaster);
      wallAt(sMid, len + 0.02, 0, 1.1, -2.03, 0.09, brickMat);
      wallAt(sMid, len + 0.02, 1.1, 1.22, -2.03, 0.09, M.plasterDim);
    };
    for (let i = 0; i < 14; i++) {
      const sb = -21 + 3 * i + 3; // boundary east of door bay i
      if (Math.abs(sb - 18) < 0.01) continue; // inserted-door pier: patch below
      if (sb <= 21) pierAt(sb, 2.02);
    }
    pierAt(-21.15, 1.72); // west partial wall (to stair hall)
    // dark room hint behind every door
    for (let i = 0; i < 14; i++) wallAt(DOOR_S(i), 1.3, 0, 2.78, -3.15, 0.2, M.dark);
    wallAt(18, 1.3, 0, 2.78, -3.15, 0.2, M.dark);
    b.build(scene);
    // corridor doors 0..13 + frames
    for (let i = 0; i < 14; i++) {
      const s = DOOR_S(i), th = arcTh(s);
      const [cx, cz] = arcPt(s, -2.2);
      const hx = cx + 0.49 * Math.cos(th), hz = cz + 0.49 * Math.sin(th);
      this.makeDoor(scene, i, 0.98, 2.6, hx, hz, Math.PI - th, 1, true);
      this.doorFrame(scene, 0.98, 2.6, cx, cz, Math.PI - th);
    }
    // INSERTED door 14 at s +18 (inside the pier between doors 12/13)
    {
      const s = 18, th = arcTh(s);
      const [cx, cz] = arcPt(s, -2.2);
      const hx = cx + 0.49 * Math.cos(th), hz = cz + 0.49 * Math.sin(th);
      const rec = this.makeDoor(scene, 14, 0.98, 2.6, hx, hz, Math.PI - th, 1, true);
      rec.grp.visible = false;
      this.insFrame = this.doorFrame(scene, 0.98, 2.6, cx, cz, Math.PI - th);
      this.insFrame.visible = false;
      // the patch that hides it: brick below, plaster above
      const grp = new THREE.Group();
      const [px, pz] = arcPt(s, -2.2);
      grp.position.set(px, 0, pz);
      grp.rotation.y = -th;
      this.mbox(grp, 2.02, 1.1, 0.34, 0, 0.55, 0, brickMat);
      this.mbox(grp, 2.02, 0.12, 0.34, 0, 1.16, 0, M.plasterDim);
      this.mbox(grp, 2.02, 1.68, 0.34, 0, 1.94, 0, M.plaster);
      scene.add(grp);
      this.insPatch = grp;
    }
    // corridor lamps
    for (const s of [-16, -8, 0, 8, 16]) {
      const [lx, lz] = arcPt(s, 0);
      const lamp = new THREE.PointLight(0xffd9a0, 4, 13, 1.6);
      lamp.position.set(lx, 3.4, lz);
      scene.add(lamp);
      this.lamps.push(lamp);
      const fix = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.09, 0.3), M.wood);
      fix.position.set(lx, 3.62, lz);
      scene.add(fix);
    }
    // hall lamp
    const hl = new THREE.PointLight(0xffe2b0, 5, 16, 1.6);
    hl.position.set(-4.5, 3.6, 10.5);
    scene.add(hl);
    this.lamps.push(hl);
  }

  // ---------- east end group: last door + flooded basement ----------
  // ---------- west end group: the STAIR HALL + stained glass ----------
  private buildEnds() {
    const scene = this.scene;
    // EAST
    const eg = new THREE.Group();
    eg.position.set(E0[0], 0, E0[1]);
    eg.rotation.y = EA;
    scene.add(eg);
    this.mbox(eg, 2.6, 4.3, 0.45, -0.35, 2.15, 2.28, M.plaster);
    this.mbox(eg, 2.6, 4.3, 0.45, -0.35, 2.15, -2.28, M.plaster);
    this.mbox(eg, 0.3, 4.3, 2.05, 0.6, 2.15, 1.58, M.plaster);
    this.mbox(eg, 0.3, 4.3, 2.05, 0.6, 2.15, -1.58, M.plaster);
    this.mbox(eg, 0.3, 1.86, 1.1, 0.6, 3.37, 0, M.plaster);
    this.mbox(eg, 2.6, 0.26, 5.05, -0.35, 4.43, 0, M.plaster);
    this.mbox(eg, 2.6, 0.1, 5.05, -0.35, -0.02, 0, M.plasterDim);
    this.makeDoor(eg, 15, 1.1, 2.44, 0.6, -0.49, -Math.PI / 2, 1, true);
    this.doorFrame(eg, 1.1, 2.44, 0.6, 0, -Math.PI / 2);
    // basement stair (10 steps down to y -2.4), ENCLOSED to y 4.3
    // (the basement sits under the building — no open sky above it)
    this.mbox(eg, 3.9, 6.7, 0.25, 2.65, 0.95, 1.22, M.plasterDim);
    this.mbox(eg, 3.9, 6.7, 0.25, 2.65, 0.95, -1.22, M.plasterDim);
    for (let k = 0; k < 10; k++)
      this.mbox(eg, 0.38, 2.16 - 0.24 * k, 2.2, 0.95 + 0.38 * k, -1.32 - 0.12 * k, 0, M.stone);
    // flooded room (plain old room — texture only, no stalls)
    this.mbox(eg, 6.1, 0.15, 6.2, 7.61, -2.47, 0, M.stone);
    this.mbox(eg, 0.3, 6.7, 6.2, 10.7, 0.95, 0, M.plasterDim);
    this.mbox(eg, 6.1, 6.7, 0.3, 7.61, 0.95, 3.05, M.plasterDim);
    this.mbox(eg, 6.1, 6.7, 0.3, 7.61, 0.95, -3.05, M.plasterDim);
    this.mbox(eg, 6.4, 0.25, 6.2, 7.55, 1.28, 0, M.plasterDim);
    this.mbox(eg, 0.3, 6.7, 2.0, 4.5, 0.95, 2.1, M.plasterDim);
    this.mbox(eg, 0.3, 6.7, 2.0, 4.5, 0.95, -2.1, M.plasterDim);
    this.mbox(eg, 0.3, 3.15, 2.2, 4.5, 2.72, 0, M.plasterDim);
    this.mbox(eg, 10.6, 0.25, 6.4, 5.35, 4.42, 0, M.plasterDim); // cap over stair + room
    this.mbox(eg, 1.8, 1.1, 0.06, 10.53, -0.9, 1.4, M.dark);
    this.mbox(eg, 1.2, 0.8, 0.06, 10.53, -1.7, -1.2, M.dark);
    {
      const wg = new THREE.PlaneGeometry(6.0, 5.9);
      wg.rotateX(-Math.PI / 2);
      this.water = new THREE.Mesh(wg, new THREE.MeshPhongMaterial({
        color: 0x1d2b26, shininess: 90, specular: 0x99bbcc,
      }));
      this.water.position.set(7.61, -2.02, 0);
      eg.add(this.water);
      const shaft = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 1.7),
        new THREE.MeshBasicMaterial({ color: 0xaebfd0, transparent: true, opacity: 0.32 })
      );
      shaft.position.set(10.5, 0.3, 0);
      shaft.rotation.y = -Math.PI / 2;
      eg.add(shaft);
      const bl = new THREE.PointLight(0xffd9a0, 4, 12, 1.6);
      bl.position.set(7.6, 0.6, 0);
      eg.add(bl);
      this.lamps.push(bl);
    }
    // WEST — stair hall
    const hg = new THREE.Group();
    hg.position.set(H0[0], 0, H0[1]);
    hg.rotation.y = HA;
    scene.add(hg);
    this.mbox(hg, 10.7, 0.12, 9.1, -3.9, -0.03, -2.05, M.plasterDim); // floor
    // east wall with the corridor opening (z -1.2..1.2, h 3.3)
    this.mbox(hg, 0.3, 8.2, 1.3, 1.1, 4.1, 1.85, M.plaster);
    this.mbox(hg, 0.3, 8.2, 5.4, 1.1, 4.1, -3.9, M.plaster);
    this.mbox(hg, 0.3, 4.9, 2.4, 1.1, 5.75, 0, M.plaster);
    // west wall with the big stained window (hole z -3.2..0.4, y 3.3..7.9)
    this.mbox(hg, 0.3, 3.3, 9.1, -9.1, 1.65, -2.05, M.plaster);
    this.mbox(hg, 0.3, 0.9, 9.1, -9.1, 8.15, -2.05, M.plaster);
    this.mbox(hg, 0.3, 4.6, 3.4, -9.1, 5.6, -4.9, M.plaster);
    this.mbox(hg, 0.3, 4.6, 2.1, -9.1, 5.6, 1.45, M.plaster);
    {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4.6), this.stainedMat(true));
      win.position.set(-8.92, 5.6, -1.4);
      win.rotation.y = Math.PI / 2;
      hg.add(win);
      this.mbox(hg, 0.18, 4.9, 0.22, -8.9, 5.6, -3.32, M.trim);
      this.mbox(hg, 0.18, 4.9, 0.22, -8.9, 5.6, 0.52, M.trim);
      const arch = new THREE.Mesh(new THREE.CircleGeometry(1.92, 22, 0, Math.PI), M.trim);
      arch.position.set(-8.9, 7.9, -1.4);
      arch.rotation.y = Math.PI / 2;
      hg.add(arch);
    }
    // north + south walls; side stained windows on the north wall
    this.mbox(hg, 10.7, 8.2, 0.3, -3.9, 4.1, -6.45, M.plaster);
    this.mbox(hg, 10.7, 8.2, 0.3, -3.9, 4.1, 2.35, M.plaster);
    for (const wx of [-7.4, -4.6]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.6), this.stainedMat(false));
      win.position.set(wx, 5.2, -6.27);
      hg.add(win);
      this.mbox(hg, 1.7, 0.16, 0.1, wx, 7.06, -6.3, M.trim);
      this.mbox(hg, 1.7, 0.16, 0.1, wx, 3.34, -6.3, M.trim);
    }
    // ceiling + dark radial ribs
    this.mbox(hg, 10.7, 0.3, 9.1, -3.9, 8.35, -2.05, M.plaster);
    for (let k = -2; k <= 2; k++)
      this.mbox(hg, 3.6, 0.16, 0.2, -7.4, 8.16, -1.4 + k * 0.4, M.wood, k * 0.3);
    // the wide stone stair + landing (rises westward to the window)
    for (let k = 0; k < 12; k++) {
      const top = 0.242 * (k + 1);
      this.mbox(hg, 0.42, top, 4.4, -1.81 - 0.42 * k, top / 2, -1.4, M.stone);
    }
    this.mbox(hg, 2.35, 2.9, 4.4, -7.78, 1.45, -1.4, M.stone); // landing block
    for (const bz of [-3.62, 0.82]) {
      this.mbox(hg, 5.9, 0.42, 0.2, -4.12, 2.0, bz, M.stone, 0, -0.522);
      this.mbox(hg, 0.34, 1.15, 0.34, -1.55, 0.58, bz, M.stone);
      this.mbox(hg, 0.34, 1.0, 0.34, -6.7, 3.4, bz, M.stone);
    }
    const sl = new THREE.PointLight(0xffe2b0, 5, 18, 1.6);
    sl.position.set(-4.5, 6.8, -1.4);
    hg.add(sl);
    this.lamps.push(sl);
  }

  // ---------- Bima's kos + the twin-domed backdrop ----------
  private buildKos() {
    const scene = this.scene;
    const b = new Batch();
    // front wall (x 55.8..56.05) around window + door openings
    b.add(boxGeo(V(55.8, 0, 19.8), V(56.05, 3.1, 19.95)), M.plaster);
    b.add(boxGeo(V(55.8, 0, 19.95), V(56.05, 1.0, 21.45)), M.plaster);
    b.add(boxGeo(V(55.8, 2.5, 19.95), V(56.05, 3.1, 21.45)), M.plaster);
    b.add(boxGeo(V(55.8, 0, 21.45), V(56.05, 3.1, 21.9)), M.plaster);
    b.add(boxGeo(V(55.8, 2.3, 21.9), V(56.05, 3.1, 23.05)), M.plaster);
    b.add(boxGeo(V(55.8, 0, 23.05), V(56.05, 3.1, 27)), M.plaster);
    b.add(boxGeo(V(63.85, 0, 19.8), V(64.1, 3.1, 27)), M.plaster); // back
    b.add(boxGeo(V(56.05, 0, 19.8), V(63.85, 3.1, 20.05)), M.plaster); // side
    b.add(boxGeo(V(56.05, 0, 26.75), V(63.85, 3.1, 27)), M.plaster); // side
    b.add(boxGeo(V(55.5, 3.1, 19.5), V(64.4, 3.32, 27.3), 0, true), M.roof); // roof
    b.add(boxGeo(V(55.8, -0.05, 19.8), V(64.1, 0.02, 27)), M.plasterDim); // floor
    // backdrop Lawang Sewu silhouette (twin domes) at x ~40
    b.add(boxGeo(V(36, 0, 21), V(44.5, 9, 25.5)), M.plasterDim);
    b.add(boxGeo(V(36.9, 0, 21), V(38.7, 13, 25.5)), M.plasterDim);
    b.add(boxGeo(V(42.3, 0, 21), V(44.1, 13, 25.5)), M.plasterDim);
    b.add(boxGeo(V(39.2, 9, 21), V(41.8, 11.2, 25.5)), M.plasterDim);
    b.build(scene);
    for (const dx of [37.8, 43.2]) {
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(1.3, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.dome);
      dome.scale.y = 1.05;
      dome.position.set(dx, 13, 23.25);
      scene.add(dome);
    }
    const winMat = this.glowMat();
    winMat.side = THREE.DoubleSide;
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), winMat);
    win.position.set(55.93, 1.75, 20.7);
    win.rotation.y = -Math.PI / 2;
    scene.add(win);
    this.makeDoor(scene, 18, 1.05, 2.3, 55.95, 21.95, -Math.PI / 2, 1, true);
    this.doorFrame(scene, 1.05, 2.3, 55.93, 22.48, -Math.PI / 2);
    const kl = new THREE.PointLight(0xffe2b0, 4, 11, 1.6);
    kl.position.set(59.5, 2.3, 23.4);
    scene.add(kl);
    this.lamps.push(kl);
  }

  // ---------- per-frame ----------
  private chalkTexCache = new Map<string, THREE.Texture>();
  update(f: number, cam: THREE.Camera, scene: THREE.Scene) {
    const T = TONE[this.rig];
    if (!scene.background) scene.background = new THREE.Color(T.sky);
    (scene.background as THREE.Color).set(T.sky);
    if (!scene.fog) scene.fog = new THREE.FogExp2(T.sky, T.fog);
    const fog = scene.fog as THREE.FogExp2;
    fog.color.set(T.sky);
    fog.density = T.fog;
    // camera from the planner (fworld pattern)
    const c = this.epCam ?? { pos: [0, 3, 26] as [number, number, number], look: [0, 1.5, 0] as [number, number, number], fov: 50 };
    cam.position.set(...c.pos);
    cam.lookAt(...c.look);
    const pc = cam as THREE.PerspectiveCamera;
    if (typeof pc.fov === "number" && pc.fov !== c.fov) {
      pc.fov = c.fov;
      pc.updateProjectionMatrix();
    }
    this.amb.intensity = T.amb;
    this.sun.intensity = T.sun;
    this.sun.color.set(T.sunCol);
    this.sun.position.set(...T.sunPos);
    for (const l of this.lamps) l.intensity = T.lamp;
    for (const m of this.winGlowMats) m.color.set(T.glow);
    for (const m of this.stainedMats) m.color.setScalar(T.stained);
    (this.stars.material as THREE.PointsMaterial).opacity =
      this.rig === "MALAM" ? 0.85 : 0;
    if (this.water) this.water.position.y = -2.02 + Math.sin(f * 0.03) * 0.015;
    for (const [i, rec] of this.doors)
      rec.grp.rotation.y = rec.base + rec.dir * (this.doorAngle[i] || 0);
    const ins = this.doors.get(14);
    if (ins) ins.grp.visible = this.insertedDoor;
    if (this.insFrame) this.insFrame.visible = this.insertedDoor;
    if (this.insPatch) this.insPatch.visible = !this.insertedDoor;
    for (const [i, rec] of this.doors) {
      if (!rec.chalk) continue;
      const key = this.chalkShow[i] ?? "";
      if (key === rec.chalkKey) continue;
      rec.chalkKey = key;
      if (!key) { rec.chalk.visible = false; continue; }
      let t = this.chalkTexCache.get(key);
      if (!t) { t = chalkTexture(key); this.chalkTexCache.set(key, t); }
      (rec.chalk.material as THREE.MeshBasicMaterial).map = t;
      (rec.chalk.material as THREE.MeshBasicMaterial).needsUpdate = true;
      rec.chalk.visible = true;
    }
    return new THREE.Vector3(...this.focus);
  }
}
