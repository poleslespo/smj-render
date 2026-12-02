// Sekolah Wijaya set world (Ep.11) — built on the Ep.10 pworld.ts
// systems (layang Batch/lam two-tone materials, TONE rig per stage,
// canvas board/sign textures, flashlight cone + pools, episode-driven
// camera). Geography (metres, z grows north, yard at the south):
//   YARD y=0: paving x -14..14, z -36..-8.6; gate at z -36; pos penjaga
//   hut at (7.5,-32.5); flag pole (5.5,-20); trees + yard lamps.
//   BUILDING on a podium (floor FY=0.86, the colonial raised floor):
//   entrance steps z -14.1..-9.6 (5 steps, the route's "tangga"),
//   terrace z -9.6..-8.2, facade at z -8.2, CORRIDOR x -2.05..2.05,
//   z -8.2..26, ceiling 4.05. West doors: KELAS VII (z -3), KELAS VIII
//   (z 3), KELAS IX (z 9.5 — the kelas lama, full interior behind it:
//   blackboard with the old-spelling date, desks, stacked chairs).
//   East doors: RUANG GURU (z -2), PERPUSTAKAAN (z 6), LAB IPA (z 14).
//   AULA beyond z 26: hall x -6.6..6.6, z 26..39.6, stage at z 35.2+
//   (top 1.46, head hidden UNDER it), curtain, its own blackboard,
//   chair stacks, double doors on hinges (aulaDoorDeg).
// Hendrik's route (locked): gate -> yard -> entrance steps -> terrace
// -> corridor -> stops at every classroom door -> aula door.
import * as THREE from "three";
import { Batch, boxGeo, quad, V, lam } from "../layang/build";
import { beam, ctex } from "../layang/paint";
import { TONE } from "../layang/shade";
import { NOINK } from "../layang/ink";

export const FY = 0.86; // building floor height (podium top + tile)

// ---------------- canvas textures ----------------
const floorTex = () => ctex("kbFloor", 512, 512, (g, r) => {
  g.fillStyle = "#a3a89e"; g.fillRect(0, 0, 512, 512);
  for (let ty = 0; ty < 2; ty++) for (let tx = 0; tx < 2; tx++) {
    const v = (r() - 0.5) * 10;
    g.fillStyle = `rgba(${120 + v},${128 + v},${118 + v},0.25)`;
    g.fillRect(tx * 256 + 3, ty * 256 + 3, 250, 250);
  }
  g.strokeStyle = "#6d7368"; g.lineWidth = 5;
  for (const p of [0, 256, 511]) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 512); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(512, p); g.stroke(); }
  g.fillStyle = "rgba(70,74,66,0.10)";
  for (let i = 0; i < 260; i++) g.fillRect(r() * 512, r() * 512, 2.5, 2.5);
});
const wallTileTex = () => ctex("kbWallTile", 384, 384, (g, r) => {
  g.fillStyle = "#b7c9a8"; g.fillRect(0, 0, 384, 384);
  g.strokeStyle = "#93a983"; g.lineWidth = 3;
  for (const p of [0, 128, 256, 383]) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 384); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(384, p); g.stroke(); }
  g.fillStyle = "rgba(255,255,255,0.06)";
  for (let i = 0; i < 40; i++) g.fillRect(r() * 384, r() * 384, 30, 8);
});
const pavingTex = () => ctex("kbPaving", 1024, 1024, (g, r) => {
  g.fillStyle = "#3c3f43"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5200; i++) {
    const v = 52 + r() * 26;
    g.fillStyle = `rgba(${v},${v + 2},${v + 5},${0.16 + r() * 0.2})`;
    g.fillRect(r() * 1024, r() * 1024, 3, 3);
  }
  g.strokeStyle = "rgba(20,20,22,0.5)"; g.lineWidth = 4;
  for (const p of [0, 256, 512, 768, 1023]) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 1024); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(1024, p); g.stroke(); }
  for (let i = 0; i < 12; i++) {
    g.fillStyle = `rgba(18,19,21,${0.05 + r() * 0.07})`;
    g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 90, 26 + r() * 60, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
/** room name board: white board, teal border, bold dark text (pworld pattern) */
const boardTex = (key: string, text: string, sub = "") => ctex(key, 512, 160, (g) => {
  g.fillStyle = "#eef0ea"; g.fillRect(0, 0, 512, 160);
  g.strokeStyle = "#17635c"; g.lineWidth = 10; g.strokeRect(8, 8, 496, 144);
  g.fillStyle = "#173f3c"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 64px Arial, sans-serif";
  g.fillText(text, 256, sub ? 62 : 80);
  if (sub) { g.font = "bold 34px Arial, sans-serif"; g.fillStyle = "#5a6d68"; g.fillText(sub, 256, 122); }
});
const mainSignTex = () => ctex("kbMainSign", 1024, 192, (g) => {
  g.fillStyle = "#eef0ea"; g.fillRect(0, 0, 1024, 192);
  g.strokeStyle = "#17635c"; g.lineWidth = 12; g.strokeRect(10, 10, 1004, 172);
  g.fillStyle = "#173f3c"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 96px Arial, sans-serif";
  g.fillText("SEKOLAH WIJAYA", 512, 100);
});
/** the blackboard: dark green board, chalk writing in the OLD spelling
 *  (ejaan lama) — the planted clue: today's date, written by no one.
 *  "DJOEM'AT / 2 DESEMBER 2026" with chalk smudges of older erasures. */
const chalkTex = () => ctex("kbChalk", 1024, 512, (g, r) => {
  g.fillStyle = "#26382d"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 900; i++) { // chalk dust grain
    g.fillStyle = `rgba(230,238,230,${0.02 + r() * 0.04})`;
    g.fillRect(r() * 1024, r() * 512, 2.5, 2.5);
  }
  g.strokeStyle = "rgba(235,240,235,0.10)"; g.lineWidth = 16; // old erasure smudges
  for (let i = 0; i < 7; i++) {
    const y = 60 + r() * 380;
    g.beginPath(); g.moveTo(80 + r() * 200, y); g.lineTo(500 + r() * 400, y + (r() - 0.5) * 30); g.stroke();
  }
  g.fillStyle = "rgba(242,246,242,0.94)"; g.textAlign = "center";
  g.shadowColor = "rgba(242,246,242,0.5)"; g.shadowBlur = 3;
  g.font = "bold 118px 'Comic Sans MS', 'Segoe Print', cursive";
  g.fillText("DJOEM'AT", 512, 218);
  g.font = "bold 72px 'Comic Sans MS', 'Segoe Print', cursive";
  g.fillText("2 DESEMBER 2026", 512, 348);
  g.shadowBlur = 0;
  g.fillStyle = "rgba(242,246,242,0.75)"; // a chalk underline flourish
  g.fillRect(300, 392, 424, 5);
});
/** wall clock: hands at 22.55 — five minutes before the hour of the steps */
const clockTex = () => ctex("kbClock", 256, 256, (g) => {
  g.fillStyle = "#f2f0e8"; g.beginPath(); g.arc(128, 128, 126, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#2c2f36"; g.lineWidth = 5;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, r0 = i % 3 === 0 ? 100 : 110;
    g.beginPath(); g.moveTo(128 + Math.sin(a) * r0, 128 - Math.cos(a) * r0);
    g.lineTo(128 + Math.sin(a) * 118, 128 - Math.cos(a) * 118); g.stroke();
  }
  const hand = (ang: number, len: number, w: number, col: string) => {
    g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(128, 128);
    g.lineTo(128 + Math.sin(ang) * len, 128 - Math.cos(ang) * len); g.stroke();
  };
  hand(((10.92 / 12)) * Math.PI * 2, 62, 10, "#22332e");
  hand((55 / 60) * Math.PI * 2, 92, 7, "#22332e");
  g.fillStyle = "#22332e"; g.beginPath(); g.arc(128, 128, 9, 0, Math.PI * 2); g.fill();
});
/** school wood: mid-brown planks (the beam() photo texture reads neon
 *  orange under the bright PAGI rig — furniture/stage/chairs use this) */
const woodTex = () => ctex("kbWood", 512, 512, (g, r) => {
  g.fillStyle = "#8a6844"; g.fillRect(0, 0, 512, 512);
  for (let p = 0; p < 4; p++) {
    const v = (r() - 0.5) * 14;
    g.fillStyle = `rgba(${138 + v},${104 + v},${66 + v},0.55)`;
    g.fillRect(0, p * 128 + 2, 512, 124);
    g.strokeStyle = "rgba(70,50,28,0.6)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, p * 128); g.lineTo(512, p * 128); g.stroke();
    g.strokeStyle = "rgba(96,70,40,0.35)"; g.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const y = p * 128 + 14 + r() * 100;
      g.beginPath(); g.moveTo(0, y);
      g.bezierCurveTo(150, y + (r() - 0.5) * 7, 340, y + (r() - 0.5) * 7, 512, y);
      g.stroke();
    }
  }
});
const glowTex = () => ctex("kbGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.45, "rgba(255,255,255,0.32)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const coneTex = () => ctex("kbCone", 128, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(0.6, "rgba(255,255,255,0.16)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
  const side = g.createLinearGradient(0, 0, 128, 0);
  side.addColorStop(0, "rgba(0,0,0,1)"); side.addColorStop(0.25, "rgba(0,0,0,0)"); side.addColorStop(0.75, "rgba(0,0,0,0)"); side.addColorStop(1, "rgba(0,0,0,1)");
  g.globalCompositeOperation = "destination-out"; g.fillStyle = side; g.fillRect(0, 0, 128, 256);
});

// ---------------- the world ----------------
export class SchoolWorld {
  root = new THREE.Group();
  private hemi: THREE.HemisphereLight; private key: THREE.DirectionalLight;
  private fog = new THREE.Fog("#0b111d", 12, 55);
  private cone: THREE.Mesh; private poolDoor: THREE.Mesh; private lanternPool: THREE.Mesh;
  private aulaLeafL = new THREE.Group(); private aulaLeafR = new THREE.Group();
  private entranceLight: THREE.PointLight;
  private tubes = new Map<string, THREE.Mesh>();
  private pools = new Map<string, THREE.Mesh>();
  private tubeMats!: { on: THREE.Material; dim: THREE.Material; off: THREE.Material };
  private chairsBlock = new THREE.Group(); private chairsNeat = new THREE.Group();
  /** episode-settable states (driven by eworld11 per frame) */
  rig: "MALAM" | "PAGI" = "MALAM";
  epCam: { pos: [number, number, number]; look: [number, number, number]; fov: number } | null = null;
  coneOn = false;
  coneFrom: [number, number, number] = [0, 1.2, -16];
  coneTo: [number, number, number] = [0, 1.2, -15];
  /** ground height under the cone's target for the splash pool (FY on
   *  the podium, 0 in the yard) — set per shot by the episode world. */
  conePoolY = FY;
  aulaDoorDeg = 0;
  chairsState: "block" | "neat" | "none" = "neat";
  /** warm pool card under Hendrik's lantern (the lam set cannot see his
   *  PointLight — the pool fakes its spill on the floor, pworld pattern) */
  lanternAt: { x: number; z: number; y: number; k: number } | null = null;
  focus: [number, number, number] = [0, 1.2, -10];
  cInf = 4.5;

  constructor() {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#3d5076", "#14110c", 1.3);
    this.key = new THREE.DirectionalLight("#aebfff", 1.35);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.key, this.key.target);
    this.entranceLight = new THREE.PointLight("#ffc182", 6, 13, 1.8);
    this.entranceLight.position.set(0, 3.3, -9.9);
    R.add(this.entranceLight);

    // ---- materials ----
    const floorM = lam("kbFloorM", () => ({ map: floorTex() }));
    const ceilM = lam("kbCeilM", () => ({ color: "#8f938c" }));
    const wallUpM = lam("kbWallUpM", () => ({ color: "#d3c9ac" }));
    const wallLoM = lam("kbWallLoM", () => ({ map: wallTileTex() }));
    const skirtM = lam("kbSkirtM", () => ({ color: "#3f5c49" }));
    const frameM = lam("kbFrameM", () => ({ color: "#45423c" }));
    const glassM = lam("kbGlassM", () => ({ color: "#16222e" }));
    const metalM = lam("kbMetalM", () => ({ color: "#8f979e" }));
    const darkMetalM = lam("kbDarkMetalM", () => ({ color: "#33373d" }));
    const woodM = lam("kbWoodM", () => ({ map: woodTex() }));
    const concM = lam("kbConcM", () => ({ color: "#9b968c" }));
    const grassM = lam("kbGrassM", () => ({ color: "#4c7a30" }));
    const leafM = lam("kbLeafM", () => ({ color: "#3c6630" }));
    const trunkM = lam("kbTrunkM", () => ({ color: "#6b4a33" }));
    const tealM = lam("kbTealM", () => ({ color: "#17635c" }));
    const roofM = lam("kbRoofM", () => ({ color: "#3a3f45" }));
    const curtainM = lam("kbCurtainM", () => ({ color: "#7c2430" }));
    const curtainShM = lam("kbCurtainShM", () => ({ color: "#5e1a24" }));
    const boardM = lam("kbBoardM", () => ({ map: chalkTex() }));

    const b = new Batch();       // shadow-casting set
    const bTop = new Batch();    // ceilings/roofs: must NOT cast

    // ================= YARD (y=0) =================
    b.add(boxGeo(V(-24, -0.1, -42), V(24, 0.0, -5), 1.2), grassM);                    // grass base
    b.add(boxGeo(V(-14, 0.0, -36.5), V(14, 0.03, -8.4), 1), lam("kbPavingM", () => ({ map: pavingTex() }))); // paving
    // gate: two pillars + caps + iron leaves + fence hedges to the sides
    for (const s of [-1, 1]) {
      b.add(boxGeo(V(s * 1.9 - 0.28, 0, -36.4), V(s * 1.9 + 0.28, 2.5, -35.9), 1), concM);
      b.add(boxGeo(V(s * 1.9 - 0.36, 2.5, -36.48), V(s * 1.9 + 0.36, 2.66, -35.82), 1), frameM);
      // gate leaf: frame + vertical bars (closed)
      const gx0 = Math.min(0.06 * s, 1.62 * s), gx1 = Math.max(0.06 * s, 1.62 * s);
      b.add(boxGeo(V(gx0, 0.25, -36.18), V(gx1, 0.33, -36.12), 1), darkMetalM);
      b.add(boxGeo(V(gx0, 1.85, -36.18), V(gx1, 1.93, -36.12), 1), darkMetalM);
      for (let i = 0; i <= 4; i++) {
        const bx = s * (0.22 + i * 0.35);
        b.add(boxGeo(V(bx - 0.018, 0.3, -36.18), V(bx + 0.018, 1.88, -36.12), 1), darkMetalM);
      }
      b.add(boxGeo(V(Math.min(s * 2.2, s * 14), 0, -36.35), V(Math.max(s * 2.2, s * 14), 0.55, -35.75), 1), leafM); // fence hedge
    }
    // flag pole + red-white flag (pworld exterior pattern)
    b.add(boxGeo(V(5.25, 0, -20.25), V(5.75, 0.35, -19.75), 1), concM);
    const pole = new THREE.CylinderGeometry(0.035, 0.035, 5.6, 10);
    b.add(pole, metalM, new THREE.Matrix4().makeTranslation(5.5, 3.15, -20));
    const fin = new THREE.SphereGeometry(0.06, 10, 8);
    b.add(fin, lam("kbCopperM", () => ({ color: "#b87333" })), new THREE.Matrix4().makeTranslation(5.5, 6.0, -20));
    b.add(boxGeo(V(5.54, 5.28, -20.02), V(6.49, 5.6, -19.98), 1), lam("kbFlagRM", () => ({ color: "#bc3524" })));
    b.add(boxGeo(V(5.54, 4.96, -20.02), V(6.49, 5.28, -19.98), 1), lam("kbFlagWM", () => ({ color: "#e8e6da" })));
    // trees (trunk + two canopy spheres, pworld pattern)
    for (const [tx, tz] of [[-9.5, -26], [10.5, -27], [-11.5, -15], [12, -17]] as const) {
      const tr = new THREE.CylinderGeometry(0.09, 0.12, 1.6, 8);
      b.add(tr, trunkM, new THREE.Matrix4().makeTranslation(tx, 0.8, tz));
      const c1 = new THREE.SphereGeometry(1.05, 12, 10);
      b.add(c1, leafM, new THREE.Matrix4().makeTranslation(tx, 2.45, tz));
      const c2 = new THREE.SphereGeometry(0.72, 10, 8);
      b.add(c2, leafM, new THREE.Matrix4().makeTranslation(tx + 0.6, 3.0, tz + 0.2));
    }
    // yard lamp posts (heads are NOINK glow cards below; posts are set)
    for (const [lx, lz] of [[-6, -24], [6, -24]] as const) {
      const lp = new THREE.CylinderGeometry(0.045, 0.055, 3.2, 8);
      b.add(lp, darkMetalM, new THREE.Matrix4().makeTranslation(lx, 1.6, lz));
      b.add(boxGeo(V(lx - 0.14, 3.16, lz - 0.14), V(lx + 0.14, 3.3, lz + 0.14), 1), frameM);
    }
    // hedges along the facade front (gap at the entrance steps)
    b.add(boxGeo(V(-13, 0, -10.3), V(-2.3, 0.55, -9.7), 1), leafM);
    b.add(boxGeo(V(2.3, 0, -10.3), V(13, 0.55, -9.7), 1), leafM);

    // ================= PODIUM + ENTRANCE STEPS =================
    b.add(boxGeo(V(-13.4, 0, -9.6), V(13.4, 0.85, 40.2), 1), concM);                 // podium body
    b.add(boxGeo(V(-13.4, 0.85, -9.6), V(13.4, FY, 40.2), 1), floorM);               // floor tile skin
    // entrance steps: 5 solid steps, yard (z -14.1) up to the terrace (z -9.6)
    for (let m = 1; m <= 5; m++) {
      const top = 0.17 * m, zBack = -9.6 - 0.9 * (5 - m), zFront = zBack - 0.9;
      b.add(boxGeo(V(-1.7, 0, zFront), V(1.7, top, zBack), 1.2), floorM);
      b.add(boxGeo(V(-1.7, top - 0.035, zFront - 0.045), V(1.7, top, zFront), 1), skirtM); // nosing
      for (const s of [-1, 1]) b.add(boxGeo(V(s * 1.7, 0, zFront), V(s * 2.05, top, zBack), 1), concM); // cheeks
    }
    // sloped stair rails on posts (pworld stairs pattern). The rail
    // RISES toward the door (+z): RotationX(+(PI/2 - slope)) tips the
    // cylinder's top end north-and-up, parallel to the treads and
    // meeting every post top. (v3 verdict fix: the old NEGATIVE angle
    // ran the rail backwards — high over the yard, diving to ankle
    // height at the terrace, slicing diagonally through climbers.)
    {
      const slope = Math.atan2(0.85, 4.5), railLen = Math.hypot(0.85, 4.5) + 0.3;
      for (const s of [-1, 1]) {
        const cyl = new THREE.CylinderGeometry(0.028, 0.028, railLen, 10);
        const mtx = new THREE.Matrix4().makeRotationX(Math.PI / 2 - slope).setPosition(s * 1.62, 1.32, -11.85);
        b.add(cyl, woodM, mtx);
        for (let i = 0; i < 5; i++) {
          const top = 0.17 * (i + 1), zc = -14.1 + 0.9 * i + 0.45;
          const post = new THREE.CylinderGeometry(0.022, 0.022, 0.8, 8);
          b.add(post, darkMetalM, new THREE.Matrix4().makeTranslation(s * 1.62, top + 0.4, zc));
        }
      }
    }

    // ================= FACADE (z -8.2) + PORTICO =================
    for (const [fx0, fx1] of [[-13, -0.95], [0.95, 13]] as const) {
      b.add(boxGeo(V(fx0, 0.85, -8.2), V(fx1, 1.99, -8.0), 0.9), wallLoM);
      b.add(boxGeo(V(fx0, 1.99, -8.2), V(fx1, 4.05, -8.0), 1), wallUpM);
    }
    b.add(boxGeo(V(-0.95, 3.1, -8.2), V(0.95, 4.05, -8.0), 1), wallUpM);              // header over entrance
    b.add(boxGeo(V(-13, 4.05, -8.24), V(13, 4.3, -7.96), 1), tealM);                 // identity band
    // entrance double doors (closed): teal leaves + glass panes + push bars
    for (const s of [-1, 1]) {
      b.add(boxGeo(V(Math.min(0, s * 0.9), 0.88, -8.14), V(Math.max(0, s * 0.9), 3.06, -8.06), 1), lam("kbDoorEntM", () => ({ color: "#2f6b62" })));
      b.add(boxGeo(V(Math.min(s * 0.14, s * 0.76), 1.62, -8.17), V(Math.max(s * 0.14, s * 0.76), 2.62, -8.13), 1), glassM);
      b.add(boxGeo(V(Math.min(s * 0.12, s * 0.78), 1.72, -8.19), V(Math.max(s * 0.12, s * 0.78), 1.8, -8.15), 1), metalM);
    }
    b.add(boxGeo(V(-0.98, 0.85, -8.24), V(-0.9, 3.1, -7.96), 1), frameM);
    b.add(boxGeo(V(0.9, 0.85, -8.24), V(0.98, 3.1, -7.96), 1), frameM);
    // facade windows: frame + dark glass + mullions
    for (const wx of [-10.7, -7.3, -3.9, 3.9, 7.3, 10.7]) {
      b.add(boxGeo(V(wx - 0.98, 1.9, -8.22), V(wx + 0.98, 3.4, -8.02), 1), frameM);
      b.add(boxGeo(V(wx - 0.9, 1.98, -8.2), V(wx + 0.9, 3.32, -8.06), 1), glassM);
      b.add(boxGeo(V(wx - 0.035, 1.98, -8.22), V(wx + 0.035, 3.32, -8.08), 1), frameM);
      b.add(boxGeo(V(wx - 0.9, 2.6, -8.22), V(wx + 0.9, 2.67, -8.08), 1), frameM);
    }
    // portico: roof slab over the terrace on two columns
    bTop.add(boxGeo(V(-3.2, 3.5, -9.85), V(3.2, 3.62, -7.95), 1, true), frameM);
    for (const cx of [-2.9, 2.9]) {
      const col = new THREE.CylinderGeometry(0.07, 0.07, 2.65, 10);
      b.add(col, concM, new THREE.Matrix4().makeTranslation(cx, 0.85 + 1.325, -9.35));
    }
    // main sign above the portico (board texture added as NOINK below + frame here)
    // the board stands PROUD of the facade on its mount: flush against
    // the wall, the roof slab's shadow cut a grey band across the
    // lettering's tops (seen in the S1 still) — out at z -8.8 the board
    // sits on the light side of the slab and reads whole.
    b.add(boxGeo(V(-2.5, 3.7, -8.87), V(2.5, 4.32, -8.75), 1), frameM);

    // ================= CORRIDOR (floor FY, ceiling 4.05) =================
    bTop.add(boxGeo(V(-8.75, 4.05, -8.35), V(2.4, 4.2, 26.35), 1, true), ceilM);      // corridor+kelas ceiling
    // west wall: split around the three classroom doorways (z -3, 3, 9.5)
    const westSegs: [number, number][] = [[-8.2, -3.55], [-2.45, 2.45], [3.55, 8.9], [10.1, 26]];
    for (const [z0, z1] of westSegs) {
      b.add(boxGeo(V(-2.25, 0.85, z0), V(-2.05, 1.99, z1), 0.9), wallLoM);
      b.add(boxGeo(V(-2.25, 1.99, z0), V(-2.05, 4.05, z1), 1), wallUpM);
      b.add(boxGeo(V(-2.065, 0.85, z0), V(-2.035, 0.99, z1), 1), skirtM);
    }
    for (const dz of [-3, 3, 9.5]) // headers above the west doorways
      b.add(boxGeo(V(-2.25, 3.0, dz - 0.55), V(-2.05, 4.05, dz + 0.55), 1), wallUpM);
    // east wall: solid, with closed door slabs + high windows
    b.add(boxGeo(V(2.05, 0.85, -8.2), V(2.25, 1.99, 26), 0.9), wallLoM);
    b.add(boxGeo(V(2.05, 1.99, -8.2), V(2.25, 4.05, 26), 1), wallUpM);
    b.add(boxGeo(V(2.035, 0.85, -8.2), V(2.065, 0.99, 26), 1), skirtM);
    for (const wz of [0.5, 8.5, 16.5]) { // clerestory windows, east wall
      b.add(boxGeo(V(2.03, 2.72, wz - 0.85), V(2.27, 3.52, wz + 0.85), 1), frameM);
      b.add(boxGeo(V(2.05, 2.8, wz - 0.77), V(2.25, 3.44, wz + 0.77), 1), glassM);
    }
    // north end wall with the AULA doorway (x +-0.95, open y FY..3.05)
    for (const [nx0, nx1] of [[-2.25, -0.95], [0.95, 2.25]] as const) {
      b.add(boxGeo(V(nx0, 0.85, 26), V(nx1, 1.99, 26.2), 0.9), wallLoM);
      b.add(boxGeo(V(nx0, 1.99, 26), V(nx1, 4.05, 26.2), 1), wallUpM);
    }
    b.add(boxGeo(V(-0.95, 3.05, 26), V(0.95, 4.05, 26.2), 1), wallUpM);
    // corridor doors (pworld door pattern: jambs + slab + handle + board)
    const door = (side: -1 | 1, zc: number, colKey: string, col: string, board: string, hero = false) => {
      const slab = lam(colKey, () => ({ color: col }));
      const fx0 = side < 0 ? -2.09 : 1.99, fx1 = side < 0 ? -1.99 : 2.09;
      const sx0 = side < 0 ? -2.07 : 2.03, sx1 = side < 0 ? -2.03 : 2.07;
      b.add(boxGeo(V(fx0, FY, zc - 0.59), V(fx1, 3.05, zc - 0.5), 1), frameM);
      b.add(boxGeo(V(fx0, FY, zc + 0.5), V(fx1, 3.05, zc + 0.59), 1), frameM);
      b.add(boxGeo(V(fx0, 2.93, zc - 0.5), V(fx1, 3.05, zc + 0.5), 1), frameM);
      if (!hero) {
        b.add(boxGeo(V(sx0, FY + 0.03, zc - 0.5), V(sx1, 2.93, zc + 0.5), 1), slab);
        const hx = side * 2.0, hz = zc + 0.32;
        b.add(boxGeo(V(hx - 0.012, 1.8, hz - 0.03), V(hx + 0.012, 2.04, hz + 0.03), 1), metalM);
        b.add(boxGeo(V(hx, 1.96, hz - 0.16), V(hx - side * 0.03, 2.0, hz + 0.02), 1), metalM);
      }
      const bt = boardTex("kbB" + board, board);
      const bm = lam("kbBM" + board, () => ({ map: bt }));
      const y0 = 3.13, y1 = 3.47, hw = 0.6;
      if (side < 0) b.add(quad(V(-2.035, y0, zc + hw), V(-2.035, y0, zc - hw), V(-2.035, y1, zc - hw), V(-2.035, y1, zc + hw)), bm);
      else b.add(quad(V(2.035, y0, zc - hw), V(2.035, y0, zc + hw), V(2.035, y1, zc + hw), V(2.035, y1, zc - hw)), bm);
    };
    door(-1, -3, "kbDoorK7", "#69855c", "KELAS VII");
    door(-1, 3, "kbDoorK8", "#7a6547", "KELAS VIII");
    door(-1, 9.5, "kbDoorK9", "#3e7a63", "KELAS IX", true);   // hero: opens into the kelas lama
    door(1, -2, "kbDoorRG", "#8f7c46", "RUANG GURU");
    door(1, 6, "kbDoorPerp", "#676c72", "PERPUSTAKAAN");
    door(1, 14, "kbDoorLab", "#5f826d", "LAB IPA");
    // KELAS IX leaf: a real slab inside the doorway (closed in the stills)
    b.add(boxGeo(V(-2.07, FY + 0.03, 8.98), V(-2.03, 2.93, 10.02), 1), lam("kbDoorK9", () => ({ color: "#3e7a63" })));
    b.add(boxGeo(V(-2.09, 1.8, 9.68), V(-2.0, 2.04, 9.74), 1), metalM);
    // AULA board above the north doorway + the corridor clock beside it
    {
      const bm = lam("kbBMAula", () => ({ map: boardTex("kbBAula", "AULA") }));
      b.add(quad(V(0.75, 3.13, 25.985), V(-0.75, 3.13, 25.985), V(-0.75, 3.47, 25.985), V(0.75, 3.47, 25.985)), bm);
      const rim = new THREE.CylinderGeometry(0.17, 0.17, 0.045, 20);
      b.add(rim, darkMetalM, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(1.55, 3.3, 25.97));
      const clkM = lam("kbClockM", () => ({ map: clockTex() }));
      const face = new THREE.CircleGeometry(0.15, 20);
      b.add(face, clkM, new THREE.Matrix4().makeRotationY(Math.PI).setPosition(1.55, 3.3, 25.945));
    }
    // corridor ceiling tube housings (tube cards below)
    for (const fz of [-4, 3, 10, 17, 23]) b.add(boxGeo(V(-0.16, 3.99, fz - 0.65), V(0.16, 4.05, fz + 0.65), 1, true), frameM);

    // ================= KELAS IX — the kelas lama interior =================
    // room x -8.6..-2.25, z 5.5..13.5 (east wall = corridor wall above)
    b.add(boxGeo(V(-8.75, 0.85, 5.35), V(-8.55, 1.99, 13.65), 0.9), wallLoM);          // west wall
    b.add(boxGeo(V(-8.75, 1.99, 5.35), V(-8.55, 4.05, 13.65), 1), wallUpM);
    for (const [rz0, rz1] of [[5.35, 5.55], [13.45, 13.65]] as const) {              // south/north walls
      b.add(boxGeo(V(-8.75, 0.85, rz0), V(-2.1, 1.99, rz1), 0.9), wallLoM);
      b.add(boxGeo(V(-8.75, 1.99, rz0), V(-2.1, 4.05, rz1), 1), wallUpM);
    }
    for (const wx of [-6.9, -4.2]) { // south-wall windows: frame + dark glass
      b.add(boxGeo(V(wx - 0.7, 2.2, 5.3), V(wx + 0.7, 3.3, 5.6), 1), frameM);
      b.add(boxGeo(V(wx - 0.62, 2.28, 5.36), V(wx + 0.62, 3.22, 5.54), 1), glassM);
    }
    // blackboard on the west wall: frame + the chalk texture (the clue)
    b.add(boxGeo(V(-8.58, 1.42, 6.6), V(-8.5, 3.06, 12.4), 1), woodM);
    b.add(quad(V(-8.49, 1.5, 12.3), V(-8.49, 1.5, 6.7), V(-8.49, 2.98, 6.7), V(-8.49, 2.98, 12.3)), boardM);
    b.add(boxGeo(V(-8.52, 1.4, 6.6), V(-8.44, 1.46, 12.4), 1), woodM);               // chalk tray
    // teacher's desk + chair at the west end
    b.add(boxGeo(V(-7.9, FY, 8.6), V(-6.9, FY + 0.06, 10.4), 1), woodM);
    for (const [lx, lz] of [[-7.85, 8.65], [-7.85, 10.35], [-6.95, 8.65], [-6.95, 10.35]] as const)
      b.add(boxGeo(V(lx, FY, lz), V(lx + 0.05, FY + 0.72, lz + 0.05), 1), darkMetalM);
    b.add(boxGeo(V(-7.9, FY + 0.72, 8.6), V(-6.9, FY + 0.78, 10.4), 1), woodM);
    // student desks: 2 columns x 3 rows facing the board (west)
    for (const dx of [-5.9, -4.3]) for (const dz of [7.0, 9.5, 12.0]) {
      b.add(boxGeo(V(dx, FY + 0.68, dz - 0.3), V(dx + 1.1, FY + 0.74, dz + 0.3), 1), woodM);   // desk top
      for (const [lx, lz] of [[dx + 0.04, dz - 0.24], [dx + 0.04, dz + 0.2], [dx + 1.02, dz - 0.24], [dx + 1.02, dz + 0.2]] as const)
        b.add(boxGeo(V(lx, FY, lz), V(lx + 0.045, FY + 0.68, lz + 0.045), 1), darkMetalM);
      b.add(boxGeo(V(dx + 0.28, FY + 0.42, dz - 0.17), V(dx + 0.82, FY + 0.47, dz + 0.17), 1), woodM); // bench seat
    }

    // ================= AULA (z 26.2..39.6, ceiling 5.6) =================
    bTop.add(boxGeo(V(-6.85, 5.6, 26), V(6.85, 5.78, 39.85), 1, true), ceilM);
    for (const s of [-1, 1]) { // side walls + tall windows
      const wx0 = s < 0 ? -6.85 : 6.6, wx1 = s < 0 ? -6.6 : 6.85;
      b.add(boxGeo(V(wx0, 0.85, 26), V(wx1, 1.99, 39.6), 0.9), wallLoM);
      b.add(boxGeo(V(wx0, 1.99, 26), V(wx1, 5.6, 39.6), 1), wallUpM);
      for (const wz of [29.5, 34]) {
        const gx0 = s < 0 ? -6.87 : 6.58, gx1 = s < 0 ? -6.58 : 6.87;
        b.add(boxGeo(V(gx0, 3.2, wz - 0.8), V(gx1, 4.8, wz + 0.8), 1), frameM);
        b.add(boxGeo(V(Math.min(gx0, gx1) + 0.04, 3.28, wz - 0.72), V(Math.max(gx0, gx1) - 0.04, 4.72, wz + 0.72), 1), glassM);
      }
    }
    b.add(boxGeo(V(-6.85, 0.85, 39.6), V(6.85, 1.99, 39.85), 0.9), wallLoM);          // back wall
    b.add(boxGeo(V(-6.85, 1.99, 39.6), V(6.85, 5.6, 39.85), 1), wallUpM);
    b.add(boxGeo(V(-2.25, 4.05, 26), V(-0.95, 5.6, 26.2), 1), wallUpM);              // above corridor ceiling line
    b.add(boxGeo(V(0.95, 4.05, 26), V(2.25, 5.6, 26.2), 1), wallUpM);
    b.add(boxGeo(V(-0.95, 4.05, 26), V(0.95, 5.6, 26.2), 1), wallUpM);
    // stage: platform (top 1.46) + front face + side steps (the head is UNDER it)
    b.add(boxGeo(V(-5.6, 0.85, 35.2), V(5.6, 1.46, 39.6), 1), woodM);
    b.add(boxGeo(V(-5.6, 1.4, 35.2), V(5.6, 1.46, 35.28), 1), skirtM);
    for (const s of [-1, 1]) for (let st = 0; st < 3; st++) {
      const top = 0.86 + 0.2 * (st + 1);
      b.add(boxGeo(V(Math.min(s * 5.6, s * 6.35), 0.85, 35.2 + st * 0.42), V(Math.max(s * 5.6, s * 6.35), top, 35.2 + (st + 1) * 0.42), 1), woodM);
    }
    // curtain: a solid dark backing + pleated boxes across the back wall
    // + valance (the backing keeps the pleat gaps reading as folds)
    b.add(boxGeo(V(-5.7, 1.46, 39.48), V(5.7, 5.2, 39.62), 1), curtainShM);
    for (let i = 0; i < 14; i++) {
      const cx = -5.45 + i * 0.84;
      b.add(boxGeo(V(cx, 1.46, 39.28), V(cx + 0.66, 5.15, 39.52), 1), i % 2 ? curtainM : curtainShM);
    }
    b.add(boxGeo(V(-5.7, 5.05, 39.2), V(5.7, 5.5, 39.55), 1), curtainShM);
    // the aula blackboard on the EAST wall (L33: the writing moves here)
    b.add(boxGeo(V(6.5, 1.62, 28.8), V(6.58, 3.26, 32.6), 1), woodM);
    b.add(quad(V(6.49, 1.7, 28.9), V(6.49, 1.7, 32.5), V(6.49, 3.18, 32.5), V(6.49, 3.18, 28.9)), boardM);
    // aula door leaves on hinges (swing INTO the aula; update() rotates)
    {
      const leafM = lam("kbDoorAulaM", () => ({ color: "#3e7a63" }));
      const mkLeaf = (grp: THREE.Group, hingeX: number, dir: 1 | -1) => {
        const lb = new Batch();
        const ox = (a: number, c: number) => [Math.min(a, c), Math.max(a, c)] as const;
        const [lx0, lx1] = ox(0, dir * 0.92), [gx0, gx1] = ox(dir * 0.1, dir * 0.82), [hx0, hx1] = ox(dir * 0.72, dir * 0.88);
        lb.add(boxGeo(V(lx0, FY + 0.03, -0.03), V(lx1, 3.0, 0.03), 1), leafM);
        lb.add(boxGeo(V(gx0, 1.7, -0.055), V(gx1, 2.5, -0.035), 1), glassM);
        lb.add(boxGeo(V(hx0, 1.86, -0.06), V(hx1, 1.94, -0.04), 1), metalM);
        lb.build(grp);
        grp.position.set(hingeX, 0, 26.16);
        R.add(grp);
      };
      mkLeaf(this.aulaLeafL, -0.95, 1);
      mkLeaf(this.aulaLeafR, 0.95, -1);
      b.add(boxGeo(V(-1.0, FY, 26.02), V(-0.92, 3.08, 26.3), 1), frameM);
      b.add(boxGeo(V(0.92, FY, 26.02), V(1.0, 3.08, 26.3), 1), frameM);
    }
    // roof slabs (bTop: no shadow casting)
    bTop.add(boxGeo(V(-13.6, 4.3, -8.6), V(13.6, 4.5, 26.6), 1, true), roofM);
    bTop.add(boxGeo(V(-7.05, 5.78, 25.8), V(7.05, 5.98, 40.05), 1, true), roofM);

    b.build(R);
    bTop.build(R, false);

    // ================= stackable school chairs =================
    // one chair: wooden seat + back, steel tube legs (batch + matrix)
    const chairInto = (bb: Batch, x: number, y: number, z: number, ry: number, rx = 0) => {
      const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0)).setPosition(x, y, z);
      bb.add(boxGeo(V(-0.21, 0.45, -0.20), V(0.21, 0.49, 0.20), 1), woodM, m);
      bb.add(boxGeo(V(-0.20, 0.72, -0.215), V(0.20, 1.02, -0.185), 1), woodM, m);
      bb.add(boxGeo(V(-0.20, 0.49, -0.20), V(0.20, 0.53, -0.16), 1), woodM, m);
      for (const [lx, lz] of [[-0.18, -0.16], [0.18, -0.16], [-0.18, 0.16], [0.18, 0.16]] as const) {
        const leg = new THREE.CylinderGeometry(0.016, 0.016, 0.47, 8);
        const lm = new THREE.Matrix4().makeTranslation(lx, 0.235, lz).premultiply(m);
        bb.add(leg, metalM, lm);
      }
    };
    { // BLOCK state (L09-L10): two stacks + tipped chairs barring the corridor at z ~12
      const bb = new Batch();
      for (let i = 0; i < 4; i++) chairInto(bb, -0.75, FY + i * 0.27, 12.1, 0.06 * (i % 2 ? 1 : -1));
      for (let i = 0; i < 3; i++) chairInto(bb, 0.15, FY + i * 0.27, 12.6, Math.PI + 0.05 * i);
      chairInto(bb, 0.85, FY, 11.7, 0.7, 0);                       // dragged sideways
      chairInto(bb, 0.55, FY + 0.02, 13.1, -0.5, Math.PI / 2.15); // tipped over
      bb.build(this.chairsBlock);
      this.chairsBlock.position.set(0, 0, 0);
      R.add(this.chairsBlock);
    }
    { // NEAT state (L11): one tidy stack against the east wall + one chair beside it
      const bb = new Batch();
      for (let i = 0; i < 6; i++) chairInto(bb, 1.5, FY + i * 0.27, 12.4, Math.PI / 2 + 0.02 * (i % 2 ? 1 : -1));
      chairInto(bb, 1.45, FY, 10.9, Math.PI / 2);
      bb.build(this.chairsNeat);
      R.add(this.chairsNeat);
    }
    { // classroom corner stack + aula wall stacks (static dressing)
      const bb = new Batch();
      for (let i = 0; i < 5; i++) chairInto(bb, -7.9, FY + i * 0.27, 12.9, 0.04 * i);
      for (let i = 0; i < 6; i++) chairInto(bb, -6.0, FY + i * 0.27, 28.2, Math.PI / 2);
      for (let i = 0; i < 5; i++) chairInto(bb, -6.0, FY + i * 0.27, 30.4, Math.PI / 2 + 0.03);
      bb.build(R);
    }

    // ================= POS PENJAGA hut (7.5,-32.5) =================
    {
      const pb = new Batch();
      const pg = new THREE.Group();
      pg.position.set(7.5, 0, -32.5); pg.rotation.y = -0.35;
      pb.add(boxGeo(V(-1.15, 0, -1.05), V(1.15, 0.12, 1.05), 1), concM);
      pb.add(boxGeo(V(-1.15, 0.12, 0.85), V(1.15, 2.3, 1.05), 1), wallUpM);            // back wall
      for (const s of [-1, 1]) pb.add(boxGeo(V(s * 1.15 - 0.1, 0.12, -1.05), V(s * 1.15 + 0.1, 2.3, 1.05), 1), wallUpM);
      pb.add(boxGeo(V(-1.15, 0.12, -1.05), V(-0.45, 1.05, -0.9), 1), wallUpM);        // front-left of window
      pb.add(boxGeo(V(0.45, 0.12, -1.05), V(1.15, 1.05, -0.9), 1), wallUpM);          // front-right
      pb.add(boxGeo(V(-1.15, 1.75, -1.05), V(1.15, 2.3, -0.9), 1), wallUpM);          // front header
      pb.add(boxGeo(V(-0.45, 1.05, -1.0), V(0.45, 1.75, -0.94), 1), glassM);          // window
      const roof = new THREE.CylinderGeometry(0.02, 1.85, 0.55, 4);
      pb.add(roof, roofM, new THREE.Matrix4().makeRotationY(Math.PI / 4).setPosition(0, 2.58, 0));
      pb.build(pg);
      R.add(pg);
    }

    // ---- NOINK dressing: tubes, pools, signs, cone ----
    const addCard = (mesh: THREE.Mesh) => { mesh.layers.set(NOINK); mesh.frustumCulled = false; R.add(mesh); return mesh; };
    const tubeOn = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 2.0, 2.15), fog: false });
    const tubeDim = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 1.15, 1.3), fog: false });
    const tubeOff = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.22, 0.23, 0.26), fog: false });
    this.tubeMats = { on: tubeOn, dim: tubeDim, off: tubeOff };
    const tubeAt = (key: string, x: number, y: number, z: number, m: THREE.Material) => {
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 1.2), m);
      t.position.set(x, y, z); addCard(t); this.tubes.set(key, t);
    };
    tubeAt("c-4", 0, 4.0, -4, tubeOn); tubeAt("c3", 0, 4.0, 3, tubeOff); tubeAt("c10", 0, 4.0, 10, tubeDim);
    tubeAt("c17", 0, 4.0, 17, tubeOn); tubeAt("c23", 0, 4.0, 23, tubeDim);
    tubeAt("kelas", -5.3, 4.0, 9.5, tubeOff);
    const poolM = (a: number) => new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.30 * a, 0.34 * a, 0.44 * a), fog: false });
    const poolAt = (key: string, x: number, y: number, z: number, r: number, a: number) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), poolM(a));
      p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); addCard(p); this.pools.set(key, p);
    };
    poolAt("c-4", 0, FY + 0.006, -4, 1.7, 1); poolAt("c3", 0, FY + 0.006, 3, 1.6, 0.9);
    poolAt("c10", 0, FY + 0.006, 10, 1.5, 0.55); poolAt("c17", 0, FY + 0.006, 17, 1.8, 1);
    poolAt("c23", 0, FY + 0.006, 23, 1.6, 0.9); poolAt("kelas", -5.3, FY + 0.006, 9.5, 2.2, 0.8);
    // aula hanging lamps: shade cards + warm pools
    for (const az of [30, 36]) {
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22, 0.16, 12, 1, true),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.42, 0.3), fog: false, side: THREE.DoubleSide }));
      shade.position.set(0, 4.55, az); addCard(shade);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.45, 0.9), fog: false }));
      bulb.position.set(0, 4.44, az); addCard(bulb);
      const p = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2),
        new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.34, 0.26, 0.14), fog: false }));
      p.rotation.x = -Math.PI / 2; p.position.set(0, FY + 0.006, az); addCard(p);
      this.pools.set("aula" + az, p);
    }
    // yard lamp glows + pools + gate pillar glows + entrance pool
    for (const [lx, lz] of [[-6, -24], [6, -24]] as const) {
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.6, 1.05), fog: false }));
      gl.position.set(lx, 3.22, lz); addCard(gl);
      const p = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4),
        new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.30, 0.24, 0.13), fog: false }));
      p.rotation.x = -Math.PI / 2; p.position.set(lx, 0.012, lz); addCard(p);
      this.pools.set("yard" + lx, p);
    }
    for (const s of [-1, 1]) {
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.45, 1.0), fog: false }));
      gl.position.set(s * 1.9, 2.74, -36.15); addCard(gl);
    }
    const entPool = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.6),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.36, 0.28, 0.15), fog: false }));
    entPool.rotation.x = -Math.PI / 2; entPool.position.set(0, FY + 0.006, -8.9); addCard(entPool);
    this.pools.set("entrance", entPool);
    // pos penjaga warm window glow (the guard is on duty)
    const posGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.3),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.42, 0.32, 0.16), fog: false }));
    posGlow.position.set(6.85, 1.45, -33.2); posGlow.rotation.y = Math.PI + 0.35; addCard(posGlow);
    // main sign face (two sides of the facade board)
    const sgnM = lam("kbSignM", () => ({ map: mainSignTex() }));
    const signB = new Batch();
    signB.add(quad(V(2.42, 3.76, -8.885), V(-2.42, 3.76, -8.885), V(-2.42, 4.26, -8.885), V(2.42, 4.26, -8.885)), sgnM);
    signB.build(R, false);
    // Satria's flashlight cone + splash pool (pworld pattern)
    this.cone = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 1.02, 4.6, 20, 1, true),
      new THREE.MeshBasicMaterial({ map: coneTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide, color: new THREE.Color(0.20, 0.21, 0.24), fog: false }));
    addCard(this.cone);
    this.poolDoor = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.4, 0.4, 0.4), fog: false }));
    this.poolDoor.rotation.x = -Math.PI / 2; addCard(this.poolDoor);
    // Hendrik's lantern spill pool (positioned per frame by eworld11)
    this.lanternPool = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.45, 0.32, 0.14), fog: false }));
    this.lanternPool.rotation.x = -Math.PI / 2; addCard(this.lanternPool);
  }

  /** aim the flashlight cone + splash pool between two points. The
   *  cone geometry is a fixed 4.6 m shaft, so it is SCALED to the real
   *  from->to throw: unscaled it overshot metres past the target and
   *  its additive wall sliced through whatever stood there (the L24
   *  still showed its bands as light leaking through Hendrik's chest).
   *  The beam now ENDS at the target — light lands on surfaces from
   *  outside, never inside a body. */
  private aimCone(from: [number, number, number], to: [number, number, number]) {
    const a = V(...from), b = V(...to);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    this.cone.position.copy(mid);
    this.cone.quaternion.setFromUnitVectors(V(0, 1, 0), a.clone().sub(b).normalize());
    this.cone.scale.set(1, Math.max(0.04, a.distanceTo(b) / 4.6), 1);
    this.poolDoor.position.set(to[0], this.conePoolY + 0.009, to[2]);
  }

  /** Tube / pool states per rig (pworld applyRig pattern). */
  private applyRig(rig: "MALAM" | "PAGI") {
    const T = this.tubeMats;
    const set = (k: string, m: THREE.Material) => { const t = this.tubes.get(k); if (t) t.material = m; };
    const pool = (k: string, k2: number | null) => {
      const p = this.pools.get(k); if (!p) return;
      p.visible = k2 !== null;
      if (k2 !== null && k.startsWith("c")) (p.material as THREE.MeshBasicMaterial).color.setRGB(0.30 * k2, 0.34 * k2, 0.44 * k2);
    };
    if (rig === "PAGI") {
      for (const k of ["c-4", "c3", "c10", "c17", "c23", "kelas"]) set(k, T.on);
      for (const k of ["c-4", "c3", "c10", "c17", "c23", "kelas"]) pool(k, 0.3);
      this.hemi.intensity = 1.9; this.hemi.color.set("#cfd8e2"); this.hemi.groundColor.set("#5a564a");
      this.entranceLight.intensity = 0;
    } else { // MALAM
      set("c-4", T.on); set("c3", T.off); set("c10", T.dim); set("c17", T.on); set("c23", T.dim); set("kelas", T.off);
      pool("c-4", 1); pool("c3", null); pool("c10", 0.55); pool("c17", 1); pool("c23", 0.7); pool("kelas", null);
      this.hemi.intensity = 1.38; this.hemi.color.set("#3d5076"); this.hemi.groundColor.set("#1a1610");
      this.entranceLight.intensity = 6;
    }
  }

  update(_f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const c = this.epCam ?? { pos: [3.2, 1.8, -33] as [number, number, number], look: [0, 1.2, -8] as [number, number, number], fov: 48 };
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 220; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    // v3 colour rule (Ep.10 verdict): saturation UP in the toon shader so
    // every material shows its real colour; darkness lives in the light.
    TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.22;
    const rig = this.rig;
    if (rig === "PAGI") {
      this.key.position.set(18, 26, -20); this.key.target.position.set(0, 0.5, 6);
      this.key.color.set("#fff1dc"); this.key.intensity = 2.0;
      TONE.uLitCol.value.set(1.12, 1.1, 1.04); TONE.uShadeCol.value.set(0.52, 0.56, 0.62); TONE.uShadeLift.value.set(0.2, 0.2, 0.19);
      TONE.uBounce.value.set(0.04, 0.035, 0.02);
      this.fog.color.set("#9db2c4"); this.fog.near = 22; this.fog.far = 80;
    } else if (this.coneOn) {
      // MALAM-SENTER: the key IS Satria's flashlight (pworld ep pattern)
      const [fx, fy, fz] = this.coneFrom, [tx, , tz] = this.coneTo;
      this.key.position.set(fx + 0.65, fy + 1.08, fz - 2.35); this.key.target.position.set(tx - 0.02, 0.9, tz + 0.2);
      this.key.color.set("#d8dcda"); this.key.intensity = 1.5;
      TONE.uLitCol.value.set(0.98, 1.0, 1.06); TONE.uShadeCol.value.set(0.27, 0.32, 0.5); TONE.uShadeLift.value.set(0.08, 0.09, 0.13);
      TONE.uBounce.value.set(0.02, 0.02, 0.03);
      this.fog.color.set("#0a0f18"); this.fog.near = 8; this.fog.far = 34;
    } else {
      // MALAM: moon key from the south-east — the facade and yard read
      this.key.position.set(16, 24, -28); this.key.target.position.set(0, 0.6, 4);
      this.key.color.set("#aebfff"); this.key.intensity = 1.35;
      TONE.uLitCol.value.set(0.88, 0.95, 1.18); TONE.uShadeCol.value.set(0.27, 0.32, 0.5); TONE.uShadeLift.value.set(0.08, 0.09, 0.13);
      TONE.uBounce.value.set(0.03, 0.03, 0.04);
      this.fog.color.set("#0b111d"); this.fog.near = 12; this.fog.far = 58;
    }
    this.applyRig(rig);
    const sc = this.key.shadow.camera;
    sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 110; sc.updateProjectionMatrix();
    this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.03;
    scene.fog = this.fog; scene.background = new THREE.Color(rig === "PAGI" ? "#8fa5b8" : "#05070c");
    // flashlight dressing
    this.cone.visible = this.coneOn; this.poolDoor.visible = this.coneOn;
    if (this.coneOn) this.aimCone(this.coneFrom, this.coneTo);
    // lantern spill pool under Hendrik
    if (this.lanternAt) {
      this.lanternPool.visible = true;
      this.lanternPool.position.set(this.lanternAt.x, this.lanternAt.y + 0.009, this.lanternAt.z);
      (this.lanternPool.material as THREE.MeshBasicMaterial).color.setRGB(0.45 * this.lanternAt.k, 0.32 * this.lanternAt.k, 0.14 * this.lanternAt.k);
    } else this.lanternPool.visible = false;
    // aula leaves swing INTO the hall (left leaf -deg, right leaf +deg)
    const rad = THREE.MathUtils.degToRad(this.aulaDoorDeg);
    this.aulaLeafL.rotation.y = -rad;
    this.aulaLeafR.rotation.y = rad;
    // corridor chair states
    this.chairsBlock.visible = this.chairsState === "block";
    this.chairsNeat.visible = this.chairsState === "neat";
    return new THREE.Vector3(...this.focus);
  }
}
