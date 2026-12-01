// Suster Ngesot set world (Ep.10 proof stills): the night corridor of
// Puskesmas Tirtomulyo — one long, quiet corridor built on the Ep.9 template
// systems (layang Batch/lam two-tone materials, TONE rig set per stage, the
// rework post chain in Scenes.tsx). Layout (metres): corridor along Z,
// x -1.6..1.6, z -4..22, ceiling 3.0. West wall doors: Ruang Satu (z 4),
// Ruang Dua (z 10), RUANG TIGA (z 17.5, the hero door). East wall: Apotek
// (z 5.5), Gudang (z 12), Ruang Perawatan (z 18.5). Story dressing: the
// Ruang Tiga call bell with its CUT cable beside the door, the flour patch
// Jaka spreads in front of the door, and the wheelchair chained to the wall
// beside the door, facing it. Lighting is faked the template way: ceiling
// tube cards (some dark), additive light pools under the lit tubes, and a
// per-stage directional key — stage 1's key IS Jaka's flashlight, with a
// visible cone + pool. Night rig uses the lifted rework values so the set
// stays readable on a phone (the Ep.9 v1 darkness lesson).
import * as THREE from "three";
import { Batch, boxGeo, quad, V, lam } from "../layang/build";
import { beam, ctex } from "../layang/paint";
import { TONE, untone } from "../layang/shade";
import { NOINK } from "../layang/ink";

const hh = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------------- canvas textures ----------------
const floorTex = () => ctex("snFloor", 512, 512, (g, r) => {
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
const wallTileTex = () => ctex("snWallTile", 384, 384, (g, r) => {
  g.fillStyle = "#a9c8b2"; g.fillRect(0, 0, 384, 384);
  g.strokeStyle = "#8ba593"; g.lineWidth = 3;
  for (const p of [0, 128, 256, 383]) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 384); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(384, p); g.stroke(); }
  g.fillStyle = "rgba(255,255,255,0.06)";
  for (let i = 0; i < 40; i++) g.fillRect(r() * 384, r() * 384, 30, 8);
});
/** room name board: white board, teal border, bold dark text */
const boardTex = (key: string, text: string, sub = "") => ctex(key, 512, 160, (g) => {
  g.fillStyle = "#eef0ea"; g.fillRect(0, 0, 512, 160);
  g.strokeStyle = "#17635c"; g.lineWidth = 10; g.strokeRect(8, 8, 496, 144);
  g.fillStyle = "#173f3c"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 64px Arial, sans-serif";
  g.fillText(text, 256, sub ? 62 : 80);
  if (sub) { g.font = "bold 34px Arial, sans-serif"; g.fillStyle = "#5a6d68"; g.fillText(sub, 256, 122); }
});
const posterTex = (key: string, head: string, title: string, lines: string[], accent: string) => ctex(key, 384, 512, (g) => {
  g.fillStyle = "#e8e6da"; g.fillRect(0, 0, 384, 512);
  g.fillStyle = accent; g.fillRect(0, 0, 384, 108);
  g.fillStyle = "#ffffff"; g.textAlign = "center"; g.font = "bold 44px Arial, sans-serif";
  g.fillText(head, 192, 68);
  g.fillStyle = "#22332e"; g.font = "bold 40px Arial, sans-serif";
  const words = title.split(" ");
  let y = 168;
  for (let i = 0; i < words.length; i += 2) { g.fillText(words.slice(i, i + 2).join(" "), 192, y); y += 48; }
  g.strokeStyle = "#8b8f83"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(48, y + 6); g.lineTo(336, y + 6); g.stroke();
  g.fillStyle = "#4c5a54"; g.font = "30px Arial, sans-serif"; y += 58;
  for (const ln of lines) { g.fillText(ln, 192, y); y += 42; }
  g.fillStyle = accent; g.globalAlpha = 0.5;
  g.beginPath(); g.arc(192, 452, 26, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 1; g.fillStyle = "#ffffff"; g.font = "bold 34px Arial, sans-serif"; g.fillText("+", 192, 464);
});
const mainSignTex = () => ctex("snMainSign", 1024, 256, (g) => {
  g.fillStyle = "#eef0ea"; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = "#17635c"; g.lineWidth = 12; g.strokeRect(10, 10, 1004, 236);
  g.fillStyle = "#d23b2e"; g.fillRect(52, 68, 120, 120);
  g.fillStyle = "#ffffff"; g.fillRect(97, 88, 30, 80); g.fillRect(72, 113, 80, 30);
  g.fillStyle = "#173f3c"; g.textAlign = "left"; g.font = "bold 84px Arial, sans-serif";
  g.fillText("PUSKESMAS", 210, 118);
  g.font = "bold 72px Arial, sans-serif"; g.fillText("TIRTOMULYO", 210, 205);
});
/** Jaka's flour patch, two states: "fresh" = soft white blotches only (just
 * spread, L10); "marked" = the same blotches crossed by two drag streaks and
 * faint palm prints (the seretan evidence, from L15). */
const flourBlotches = (g: CanvasRenderingContext2D, r: () => number) => {
  g.clearRect(0, 0, 512, 512);
  for (let i = 0; i < 240; i++) {
    const x = 256 + (r() - 0.5) * 400, y = 256 + (r() - 0.5) * 400;
    const d = Math.hypot(x - 256, y - 256) / 260; if (d > 1) continue;
    const rad = 14 + r() * 42;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(238,236,228,${0.20 * (1 - d) + 0.05})`); gr.addColorStop(1, "rgba(238,236,228,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
};
const flourFreshTex = () => ctex("snFlourFresh", 512, 512, (g, r) => { flourBlotches(g, r); });
const flourTex = () => ctex("snFlour", 512, 512, (g, r) => {
  flourBlotches(g, r);
  // two drag lines running along the patch (the seretan evidence)
  for (const dx of [-52, 52]) {
    const gr = g.createLinearGradient(256 + dx, 30, 256 + dx, 482);
    gr.addColorStop(0, "rgba(120,116,106,0)"); gr.addColorStop(0.5, "rgba(120,116,106,0.34)"); gr.addColorStop(1, "rgba(120,116,106,0)");
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(256 + dx, 256, 13, 226, 0, 0, Math.PI * 2); g.fill();
  }
  // faint palm prints beside the drag lines
  g.fillStyle = "rgba(110,106,98,0.30)";
  for (const [px, py] of [[150, 150], [368, 330], [140, 350]] as const) {
    g.beginPath(); g.ellipse(px, py, 15, 19, 0.3, 0, Math.PI * 2); g.fill();
    for (let fi = 0; fi < 4; fi++) { g.beginPath(); g.ellipse(px - 12 + fi * 8, py - 26, 3.6, 8, (fi - 1.5) * 0.22, 0, Math.PI * 2); g.fill(); }
  }
});
/** guard-post schedule board (pos satpam back wall): cream board, teal
 * header, one row per night — Jaka works most of them. */
const jadwalTex = () => ctex("snJadwal", 512, 384, (g) => {
  g.fillStyle = "#eef0ea"; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = "#17635c"; g.lineWidth = 8; g.strokeRect(6, 6, 500, 372);
  g.fillStyle = "#17635c"; g.fillRect(6, 6, 500, 62);
  g.fillStyle = "#ffffff"; g.textAlign = "center"; g.font = "bold 36px Arial, sans-serif";
  g.fillText("JADWAL JAGA MALAM", 256, 50);
  g.font = "bold 30px Arial, sans-serif"; g.fillStyle = "#22332e";
  const rows: [string, string][] = [["SENIN", "JAKA"], ["SELASA", "JAKA"], ["RABU", "BUDI"], ["KAMIS", "JAKA"], ["JUMAT", "JAKA"], ["SABTU", "BUDI"], ["MINGGU", "JAKA"]];
  rows.forEach(([d, n], i) => {
    const y = 108 + i * 38;
    if (i % 2 === 0) { g.fillStyle = "rgba(31,95,91,0.10)"; g.fillRect(14, y - 24, 484, 34); g.fillStyle = "#22332e"; }
    g.textAlign = "left"; g.fillText(d, 34, y);
    g.textAlign = "right"; g.fillText(n, 478, y);
  });
});
/** wall clock face for the pos satpam: hands at 23.57 — midnight is close */
const clockTex = () => ctex("snClock", 256, 256, (g) => {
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
  hand(((11.95 / 12)) * Math.PI * 2, 62, 10, "#22332e");   // hour: almost 12
  hand((57 / 60) * Math.PI * 2, 92, 7, "#22332e");         // minute: 57
  hand((24 / 60) * Math.PI * 2, 100, 3, "#bc3524");        // second hand, red
  g.fillStyle = "#22332e"; g.beginPath(); g.arc(128, 128, 9, 0, Math.PI * 2); g.fill();
});
/** morning parking yard (depan puskesmas): worn asphalt, parking bays
 * painted along the facade side (v near 0), one stop line. */
const asphaltTex = () => ctex("snAsphalt", 1024, 1024, (g, r) => {
  g.fillStyle = "#35383c"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5200; i++) {
    const v = 46 + r() * 26;
    g.fillStyle = `rgba(${v},${v + 2},${v + 5},${0.16 + r() * 0.2})`;
    g.fillRect(r() * 1024, r() * 1024, 3, 3);
  }
  for (let i = 0; i < 14; i++) { // worn patches / repairs
    g.fillStyle = `rgba(20,21,24,${0.05 + r() * 0.07})`;
    g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 90, 26 + r() * 60, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = "rgba(232,230,220,0.75)"; g.lineWidth = 7;
  for (let i = 0; i <= 6; i++) { // bay lines perpendicular to the facade
    const x = 90 + i * 142;      // (canvas y 690..985 lands at v 0.04..0.33,
    g.beginPath(); g.moveTo(x, 690); g.lineTo(x, 985); g.stroke(); // the facade side of the yard quad)
  }
  g.beginPath(); g.moveTo(90, 690); g.lineTo(90 + 6 * 142, 690); g.stroke(); // bay stop line
  g.strokeStyle = "rgba(216,178,60,0.5)"; g.lineWidth = 6; // faded centre line
  g.setLineDash([46, 34]); g.beginPath(); g.moveTo(0, 640); g.lineTo(1024, 640); g.stroke(); g.setLineDash([]);
});
/** radial glow for light pools / flashlight splash (template glow pattern) */
const glowTex = () => ctex("snGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.45, "rgba(255,255,255,0.32)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const coneTex = () => ctex("snCone", 128, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(0.6, "rgba(255,255,255,0.16)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
  const side = g.createLinearGradient(0, 0, 128, 0);
  side.addColorStop(0, "rgba(0,0,0,1)"); side.addColorStop(0.25, "rgba(0,0,0,0)"); side.addColorStop(0.75, "rgba(0,0,0,0)"); side.addColorStop(1, "rgba(0,0,0,1)");
  g.globalCompositeOperation = "destination-out"; g.fillStyle = side; g.fillRect(0, 0, 128, 256);
});

// ---------------- the world ----------------
export class PuskesmasWorld {
  root = new THREE.Group();
  private hemi: THREE.HemisphereLight; private key: THREE.DirectionalLight;
  private fog = new THREE.Fog("#0b111d", 9, 32);
  private cone: THREE.Mesh; private poolDoor: THREE.Mesh; private lampDome: THREE.Mesh;
  private doorGroup = new THREE.Group(); // Ruang Tiga leaf on its hinge (z 17.0 jamb)
  private flourFresh!: THREE.Mesh; private flourMarked!: THREE.Mesh;
  private tubes = new Map<number, THREE.Mesh>();
  private pools = new Map<number, THREE.Mesh>();
  private tubeMats!: { on: THREE.Material; dim: THREE.Material; off: THREE.Material };
  /** episode-settable states (proof frames 3/4 bake their own, see update()) */
  rig: "MALAM" | "SIANG" | "FLASHBACK" = "MALAM";
  doorOpenDeg = 0;
  flourState: "none" | "fresh" | "marked" = "marked";
  // ---- episode mode (Ep.10 eworld): the planner drives camera, cone aim,
  // bell lamp and wheelchair placement per frame; proof frames ignore these.
  epMode = false;
  epCam: { pos: [number, number, number]; look: [number, number, number]; fov: number } | null = null;
  coneOn = false;
  coneFrom: [number, number, number] = [0.95, 1.02, 14.95];
  coneTo: [number, number, number] = [-1.48, 1.02, 17.4];
  lampOn = true;
  chairAt: "door" | "gudang" | "hidden" | "free" = "door";
  /** planner-driven wheelchair placement while chairAt === "free" (Jaka
   *  pushes/positions it); chain stays hidden in that state. */
  chairPos: { x: number; z: number; ry: number } | null = null;
  private chairGroup = new THREE.Group();
  private chainGroup = new THREE.Group();
  private lampMat!: THREE.MeshBasicMaterial;
  private chairHome = { x: -0.98, z: 19.45 };
  focus: [number, number, number] = [-1.5, 1.3, 17.5];
  cInf = 4.5;

  constructor() {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#3d5076", "#14110c", 1.2);
    this.key = new THREE.DirectionalLight("#aebfff", 1.3);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.key, this.key.target);

    // ---- materials ----
    const floorM = lam("snFloor", () => ({ map: floorTex() }));
    const ceilM = lam("snCeil", () => ({ color: "#8f938c" }));
    const wallUpM = lam("snWallUp", () => ({ color: "#cfc4a8" }));
    const wallLoM = lam("snWallLo", () => ({ map: wallTileTex() }));
    const skirtM = lam("snSkirt", () => ({ color: "#3f5c49" }));
    const frameM = lam("snFrame", () => ({ color: "#45423c" }));
    const glassM = lam("snGlass", () => ({ color: "#16222e" }));
    const metalM = lam("snMetal", () => ({ color: "#8f979e" }));
    const darkMetalM = lam("snDarkMetal", () => ({ color: "#33373d" }));
    const cableM = lam("snCable", () => ({ color: "#232327" }));
    const copperM = lam("snCopper", () => ({ color: "#b87333" }));
    const bellM = lam("snBell", () => ({ color: "#7d838a" }));
    const woodM = lam("snWood", () => ({ map: beam() }));
    const vinylM = lam("snVinyl", () => ({ color: "#2c2f36" }));
    const tyreM = lam("snTyre", () => ({ color: "#1b1d20" }));
    const redM = lam("snRed", () => ({ color: "#bc3524" }));

    const b = new Batch();       // shadow-casting set
    const bTop = new Batch();    // ceiling: must NOT cast, or the key light never enters
    // ---- shell ----
    b.add(boxGeo(V(-1.6, -0.1, -4), V(1.6, 0, 22), 1.2), floorM);
    bTop.add(boxGeo(V(-1.75, 3.0, -4.15), V(1.75, 3.16, 22.15), 1, true), ceilM);
    for (const s of [-1, 1]) { // side walls: lower tiled band + upper paint + skirting
      const xo = s * 1.6, xi = s * 1.78;
      const wx0 = Math.min(xo, xi), wx1 = Math.max(xo, xi);
      if (s > 0) { // east wall: split around the POS SATPAM front (z -3.4..-0.6, open y 0..2.3)
        for (const [z0, z1] of [[-4, -3.4], [-0.6, 22]] as const) {
          b.add(boxGeo(V(wx0, 0, z0), V(wx1, 1.14, z1), 0.9), wallLoM);
          b.add(boxGeo(V(wx0, 1.14, z0), V(wx1, 3.0, z1), 1), wallUpM);
          b.add(boxGeo(V(s * 1.585 - 0.015, 0, z0), V(s * 1.585 + 0.015, 0.14, z1), 1), skirtM);
        }
        b.add(boxGeo(V(wx0, 2.3, -3.4), V(wx1, 3.0, -0.6), 1), wallUpM); // header above the pos front
      } else { // west wall: split around the Ruang Tiga doorway (z 16.95..18.05, open y 0..2.2)
        for (const [z0, z1] of [[-4, 16.95], [18.05, 22]] as const) {
          b.add(boxGeo(V(wx0, 0, z0), V(wx1, 1.14, z1), 0.9), wallLoM);
          b.add(boxGeo(V(wx0, 1.14, z0), V(wx1, 3.0, z1), 1), wallUpM);
          b.add(boxGeo(V(s * 1.585 - 0.015, 0, z0), V(s * 1.585 + 0.015, 0.14, z1), 1), skirtM);
        }
        b.add(boxGeo(V(wx0, 2.2, 16.95), V(wx1, 3.0, 18.05), 1), wallUpM); // header above the doorway
        // the room behind the door: a shallow dark interior so the opened leaf
        // reveals a real (empty, unlit) room instead of wall backfaces
        const roomM = lam("snRoom", () => ({ color: "#252a2f" }));
        // NOTE: every room face that meets the corridor wall is buried INSIDE
        // the wall body (x -1.78..-1.6) — a face coplanar with the wall's inner
        // face (x = -1.6) z-fights into a dark band beside the door.
        b.add(boxGeo(V(-2.85, 0, 16.7), V(-2.7, 2.6, 18.3), 1), roomM);        // back wall
        b.add(boxGeo(V(-2.72, 0, 16.7), V(-1.66, 2.6, 16.85), 1), roomM);     // south side
        b.add(boxGeo(V(-2.72, 0, 18.15), V(-1.66, 2.6, 18.3), 1), roomM);     // north side
        b.add(boxGeo(V(-2.72, 2.45, 16.85), V(-1.66, 2.6, 18.15), 1), roomM); // ceiling
        b.add(boxGeo(V(-2.72, -0.03, 16.85), V(-1.66, 0, 18.15), 1), roomM);  // floor
      }
    }
    b.add(boxGeo(V(-1.78, 0, 22), V(1.78, 3.0, 22.18), 1), wallUpM);   // far end wall
    b.add(boxGeo(V(-1.78, 0, -4.18), V(1.78, 3.0, -4), 1), wallUpM);   // near end wall
    // far end: double door (closed) with push bars + dark glass
    b.add(boxGeo(V(-0.85, 0, 21.94), V(0.85, 2.3, 22.02), 1), frameM);
    b.add(boxGeo(V(-0.78, 0.06, 21.9), V(-0.04, 2.22, 21.96), 1), lam("snDoorEnd", () => ({ color: "#2f6b62" })));
    b.add(boxGeo(V(0.04, 0.06, 21.9), V(0.78, 2.22, 21.96), 1), lam("snDoorEnd", () => ({ color: "#2f6b62" })));
    b.add(boxGeo(V(-0.7, 1.5, 21.88), V(-0.12, 2.1, 21.92), 1), glassM);
    b.add(boxGeo(V(0.12, 1.5, 21.88), V(0.7, 2.1, 21.92), 1), glassM);
    b.add(boxGeo(V(-0.72, 1.02, 21.86), V(-0.1, 1.1, 21.9), 1), metalM);
    b.add(boxGeo(V(0.1, 1.02, 21.86), V(0.72, 1.1, 21.9), 1), metalM);

    // ---- doors + boards ----
    const door = (side: -1 | 1, zc: number, w: number, colKey: string, col: string, board: string, sub = "", hero = false) => {
      const slab = lam(colKey, () => ({ color: col }));
      // trim frame: two jambs + header standing proud of the wall; the slab
      // sits recessed behind them (a solid frame block would swallow it)
      const fx0 = side < 0 ? -1.64 : 1.54, fx1 = side < 0 ? -1.54 : 1.64;
      const sx0 = side < 0 ? -1.63 : 1.57, sx1 = side < 0 ? -1.57 : 1.63;
      b.add(boxGeo(V(fx0, 0, zc - w / 2 - 0.09), V(fx1, 2.26, zc - w / 2), 1), frameM);
      b.add(boxGeo(V(fx0, 0, zc + w / 2), V(fx1, 2.26, zc + w / 2 + 0.09), 1), frameM);
      b.add(boxGeo(V(fx0, 2.14, zc - w / 2), V(fx1, 2.26, zc + w / 2), 1), frameM);
      if (!hero) { // the hero leaf is NOT baked here — it hangs on its hinge group (below)
        b.add(boxGeo(V(sx0, 0.04, zc - w / 2), V(sx1, 2.14, zc + w / 2), 1), slab);
        // handle: backplate + lever, on the corridor face
        const hx = side * 1.56, hz = zc + w / 2 - 0.18;
        b.add(boxGeo(V(hx - 0.012, 0.94, hz - 0.03), V(hx + 0.012, 1.18, hz + 0.03), 1), metalM);
        b.add(boxGeo(V(hx, 1.1, hz - 0.16), V(hx - side * 0.03, 1.14, hz + 0.02), 1), metalM);
      }
      // name board above the door
      const bt = boardTex("snB" + board, board, sub);
      const bm = lam("snBM" + board, () => ({ map: bt }));
      const y0 = 2.34, y1 = 2.34 + (hero ? 0.42 : 0.34), hw = (hero ? 1.5 : 1.2) / 2;
      if (side < 0) b.add(quad(V(-1.585, y0, zc + hw), V(-1.585, y0, zc - hw), V(-1.585, y1, zc - hw), V(-1.585, y1, zc + hw)), bm);
      else b.add(quad(V(1.585, y0, zc - hw), V(1.585, y0, zc + hw), V(1.585, y1, zc + hw), V(1.585, y1, zc - hw)), bm);
    };
    door(-1, 4, 0.95, "snDoor1", "#69855c", "RUANG SATU");
    door(-1, 10, 0.95, "snDoor2", "#7a6547", "RUANG DUA");
    door(-1, 17.5, 1.0, "snDoor3", "#3e7a63", "RUANG TIGA", "", true);
    door(1, 5.5, 0.95, "snDoorA", "#8f7c46", "APOTEK");
    door(1, 12, 0.95, "snDoorG", "#676c72", "GUDANG");
    door(1, 18.5, 0.95, "snDoorP", "#5f826d", "RUANG PERAWATAN");

    // ---- Ruang Tiga leaf on its hinge (south jamb, z 17.0; swings INTO the
    // room). Geometry is hinge-local: slab x -0.03..0.03, z 0..1.0 — identical
    // to the old baked slab, so the closed state is unchanged. update() sets
    // doorGroup.rotation.y from doorOpenDeg (L26 needs it open ~30°). ----
    this.doorGroup.position.set(-1.6, 0, 17.0);
    {
      const db = new Batch();
      const leafM = lam("snDoor3", () => ({ color: "#3e7a63" }));
      db.add(boxGeo(V(-0.03, 0.04, 0), V(0.03, 2.14, 1.0), 1), leafM);
      db.add(boxGeo(V(0.028, 0.94, 0.79), V(0.052, 1.18, 0.85), 1), metalM);   // handle backplate
      db.add(boxGeo(V(0.04, 1.1, 0.66), V(0.07, 1.14, 0.84), 1), metalM);     // lever
      db.add(boxGeo(V(0.025, 1.3, 0.41), V(0.034, 1.95, 0.59), 1), glassM);   // window slit
      db.build(this.doorGroup);
      R.add(this.doorGroup);
    }

    // ---- stairs at the south end (L23: Mirah's fall) — five solid steps up
    // the west wall from z -0.9 to a landing at the entrance door, z -3.5..-4.
    // Wall rail on the west wall + post rail on the open side. ----
    {
      const stepM = lam("snFloor", () => ({ map: floorTex() }));
      const railM = woodM;
      const sx0 = -1.58, sx1 = -0.48, rise = 0.17, run = 0.52, zBot = -0.9;
      for (let i = 0; i < 5; i++) {
        const top = rise * (i + 1), zf = zBot - run * i, zb = zBot - run * (i + 1);
        b.add(boxGeo(V(sx0, 0, zb), V(sx1, top, zf), 1.2), stepM);
        b.add(boxGeo(V(sx0, top - 0.035, zf - 0.045), V(sx1, top, zf), 1), skirtM); // nosing strip
      }
      b.add(boxGeo(V(sx0, 0, -4.0), V(sx1, 0.85, -3.5), 1.2), stepM); // landing
      // entrance door on the south end wall, at landing level
      const endSlab = lam("snDoorEnd", () => ({ color: "#2f6b62" }));
      b.add(boxGeo(V(-1.56, 0.85, -4.03), V(-0.5, 2.78, -3.97), 1), frameM);
      b.add(boxGeo(V(-1.5, 0.88, -3.99), V(-0.56, 2.72, -3.95), 1), endSlab);
      b.add(boxGeo(V(-0.66, 1.62, -3.97), V(-0.62, 1.86, -3.93), 1), metalM);
      b.add(boxGeo(V(-0.8, 1.78, -3.97), V(-0.64, 1.82, -3.93), 1), metalM);
      // sloped rails: cylinders along the flight slope (rise 0.85 over run 2.6)
      const slope = Math.atan2(0.85, 2.6), railLen = Math.hypot(0.85, 2.6) + 0.25;
      const railAt = (x: number, yMid: number) => {
        const cyl = new THREE.CylinderGeometry(0.03, 0.03, railLen, 10);
        const m = new THREE.Matrix4().makeRotationX(-(Math.PI / 2 - slope)).setPosition(x, yMid, -2.2);
        b.add(cyl, railM, m);
      };
      railAt(-1.5, 1.32);   // wall-side rail (west wall)
      railAt(-0.5, 1.32);   // open-side rail on posts
      for (const bz3 of [-1.35, -2.2, -3.05]) { // wall brackets reaching up to the sloped rail
        const ry = 0.9 + (-bz3 - 0.9) * 0.327; // rail centre height at this z
        b.add(boxGeo(V(-1.58, ry - 0.09, bz3 - 0.025), V(-1.47, ry + 0.005, bz3 + 0.025), 1), darkMetalM);
      }
      for (let i = 0; i < 5; i++) { // open-side posts on EVERY step (pegangan penuh)
        const top = rise * (i + 1), zc = zBot - run * i - 0.12;
        const post = new THREE.CylinderGeometry(0.024, 0.024, 0.78, 8);
        b.add(post, darkMetalM, new THREE.Matrix4().makeTranslation(-0.5, top + 0.39, zc));
      }
      // newel posts: bottom of the flight + the landing's open corner
      const newelB = new THREE.CylinderGeometry(0.035, 0.035, 1.0, 10);
      b.add(newelB, darkMetalM, new THREE.Matrix4().makeTranslation(-0.5, 0.5, -0.82));
      const newelT = new THREE.CylinderGeometry(0.035, 0.035, 0.82, 10);
      b.add(newelT, darkMetalM, new THREE.Matrix4().makeTranslation(-0.5, 0.85 + 0.41, -3.46));
      b.add(boxGeo(V(-0.545, 1.64, -3.5), V(-0.455, 1.7, -3.42), 1), woodM); // newel cap
      // BORDES (landing) finish: nosing strip on the front edge, a worn mat
      // on the platform, a railing along the landing's open (east) edge and
      // the wall rail continued across the landing at rail height.
      b.add(boxGeo(V(sx0, 0.8, -3.56), V(sx1, 0.855, -3.5), 1), skirtM);        // nosing
      b.add(boxGeo(V(-1.5, 0.85, -3.95), V(-0.56, 0.868, -3.56), 1), vinylM);   // landing mat
      b.add(boxGeo(V(-0.53, 1.56, -4.0), V(-0.47, 1.62, -3.44), 1), woodM);     // landing top rail (east edge)
      b.add(boxGeo(V(-0.52, 1.18, -4.0), V(-0.48, 1.22, -3.44), 1), darkMetalM); // landing mid rail
      for (const lz of [-3.96, -3.52]) {
        const lp = new THREE.CylinderGeometry(0.024, 0.024, 0.73, 8);
        b.add(lp, darkMetalM, new THREE.Matrix4().makeTranslation(-0.5, 0.85 + 0.365, lz));
      }
      b.add(boxGeo(V(-1.58, 1.56, -4.0), V(-1.51, 1.62, -3.44), 1), woodM);     // wall rail across the landing
      // the door at the top of the stairs, finished: push bar, window slit,
      // KELUAR board above it (same board texture as the far-end sign)
      b.add(boxGeo(V(-1.44, 1.68, -3.945), V(-0.62, 1.74, -3.905), 1), metalM); // push bar
      b.add(boxGeo(V(-1.42, 1.6, -3.96), V(-1.38, 1.76, -3.93), 1), darkMetalM);
      b.add(boxGeo(V(-0.68, 1.6, -3.96), V(-0.64, 1.76, -3.93), 1), darkMetalM);
      b.add(boxGeo(V(-1.12, 1.92, -3.955), V(-0.98, 2.5, -3.935), 1), glassM);  // window slit
      const kelM = lam("snKeluarM", () => ({ map: boardTex("snKeluar", "KELUAR") }));
      b.add(quad(V(-1.39, 2.8, -3.94), V(-0.67, 2.8, -3.94), V(-0.67, 2.97, -3.94), V(-1.39, 2.97, -3.94)), kelM);
    }

    // ---- the call bell + CUT cable (west wall, just before Ruang Tiga) ----
    const bz = 16.35, bx = -1.56;
    b.add(boxGeo(V(bx - 0.05, 1.94, bz - 0.11), V(bx + 0.04, 2.2, bz + 0.11), 1, true), bellM); // bell housing
    const dome = new THREE.SphereGeometry(0.075, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    b.add(dome, metalM, new THREE.Matrix4().makeRotationZ(-Math.PI / 2).setPosition(bx + 0.04, 2.07, bz));
    b.add(boxGeo(V(bx - 0.02, 1.86, bz - 0.035), V(bx + 0.03, 1.94, bz + 0.035), 1), redM); // call button block under the bell
    // cable run A: up from the bell, along the wall, then the severed end dangles
    const cableA = new THREE.CatmullRomCurve3([V(bx, 2.2, bz), V(bx, 2.44, bz), V(bx, 2.52, bz + 0.25), V(bx, 2.52, 17.42), V(bx + 0.01, 2.44, 17.56), V(bx + 0.03, 2.24, 17.63), V(bx + 0.035, 2.13, 17.64)]);
    b.add(new THREE.TubeGeometry(cableA, 40, 0.011, 6), cableM);
    const tipA = new THREE.CylinderGeometry(0.013, 0.013, 0.035, 6);
    b.add(tipA, copperM, new THREE.Matrix4().makeRotationX(0.15).setPosition(bx + 0.035, 2.1, 17.64));
    // cable run B: short stub dropping from the ceiling junction box — the other side of the cut
    b.add(boxGeo(V(bx - 0.06, 2.78, 18.22), V(bx + 0.03, 2.94, 18.48), 1, true), bellM); // junction box
    const cableB = new THREE.CatmullRomCurve3([V(bx, 2.8, 18.35), V(bx, 2.6, 18.3), V(bx, 2.52, 18.18), V(bx, 2.52, 18.05)]);
    b.add(new THREE.TubeGeometry(cableB, 16, 0.011, 6), cableM);
    const tipB = new THREE.CylinderGeometry(0.013, 0.013, 0.035, 6);
    b.add(tipB, copperM, new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(bx, 2.52, 18.02));

    // ---- wheelchair, chained beside Ruang Tiga, facing the door ----
    // built in its own batch/group (LOCAL frame: forward = -x toward the
    // door, centre at group origin) so the episode can move it to the Gudang
    // (L10-L25) or hide it; the chain lives in a sibling group that only
    // shows while the chair sits at its home spot beside the door.
    const wx = this.chairHome.x, wz = this.chairHome.z;
    const bc = new Batch(), bk = new Batch();
    const chair = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
      const mt = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);
      bc.add(geo, m, mt);
    };
    // rear wheels: torus tyre + hub disc + spokes, axle along Z
    for (const s of [-1, 1]) {
      chair(new THREE.TorusGeometry(0.29, 0.026, 8, 28), tyreM, 0.14, 0.315, s * 0.285);
      chair(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 12), metalM, 0.14, 0.315, s * 0.285, Math.PI / 2);
      for (let k = 0; k < 3; k++) chair(boxGeo(V(-0.016, -0.26, -0.008), V(0.016, 0.26, 0.008), 1), metalM, 0.14, 0.315, s * 0.285, 0, 0, (k * Math.PI) / 3);
      chair(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 10), darkMetalM, -0.3, 0.075, s * 0.23, Math.PI / 2); // front casters
      const cg = new THREE.SphereGeometry(0.075, 10, 8); chair(cg, tyreM, -0.3, 0.075, s * 0.23);
    }
    chair(boxGeo(V(-0.26, 0.45, -0.25), V(0.24, 0.52, 0.25), 1), vinylM, 0, 0, 0);            // seat
    chair(boxGeo(V(0.19, 0.52, -0.25), V(0.26, 0.98, 0.25), 1), vinylM, 0, 0, 0);            // backrest
    chair(boxGeo(V(0.26, 0.94, -0.05), V(0.36, 1.0, 0.05), 1), darkMetalM, 0, 0, 0);         // push bar
    for (const s of [-1, 1]) {
      chair(boxGeo(V(-0.22, 0.66, s * 0.26), V(0.24, 0.7, s * 0.3), 1), vinylM, 0, 0, 0);   // armrest
      chair(boxGeo(V(0.18, 0.52, s * 0.27), V(0.22, 0.66, s * 0.29), 1), darkMetalM, 0, 0, 0);
      chair(boxGeo(V(-0.44, 0.09, s * 0.13 - 0.07), V(-0.3, 0.12, s * 0.13 + 0.07), 1), darkMetalM, 0, 0, 0); // footrest
      chair(boxGeo(V(-0.3, 0.12, s * 0.15), V(-0.26, 0.45, s * 0.17), 1), darkMetalM, 0, 0, 0);
      chair(boxGeo(V(-0.24, 0.12, s * 0.05), V(0.18, 0.45, s * 0.07), 1), darkMetalM, 0, 0, 0); // frame side bar
    }
    // chain: sagging tube from the chair frame to a wall eye-bolt + padlock
    // + end links (chain group, local coords relative to the chair centre)
    const eye = new THREE.TorusGeometry(0.045, 0.011, 6, 14);
    bk.add(eye, metalM, new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(-1.585 - wx, 0.78, 0.35));
    const chainCurve = new THREE.CatmullRomCurve3([V(-1.55 - wx, 0.78, 0.35), V(-1.38 - wx, 0.6, 0.3), V(-1.24 - wx, 0.55, 0.16), V(0.22, 0.58, 0.05)]);
    bk.add(new THREE.TubeGeometry(chainCurve, 20, 0.012, 6), darkMetalM);
    bk.add(boxGeo(V(-1.56 - wx, 0.68, 0.29), V(-1.5 - wx, 0.78, 0.41), 1), metalM); // padlock body
    for (let k = 0; k < 3; k++) {
      const lk = new THREE.TorusGeometry(0.028, 0.008, 6, 12);
      bk.add(lk, darkMetalM, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, (k * Math.PI) / 3, 0)).setPosition(-1.47 - wx + k * 0.045, 0.63 - k * 0.012, 0.3 - k * 0.03));
    }
    bc.build(this.chairGroup); bk.build(this.chainGroup);
    this.chairGroup.position.set(wx, 0, wz); this.chainGroup.position.set(wx, 0, wz);
    R.add(this.chairGroup, this.chainGroup);

    // ---- waiting benches (east wall) + handrail ----
    for (const bz2 of [8, 14.2]) {
      for (const off of [-0.85, 0, 0.85]) b.add(boxGeo(V(1.06, 0.44, bz2 + off - 0.09), V(1.52, 0.49, bz2 + off + 0.09), 1), woodM);
      for (const off of [-0.8, 0.8]) {
        b.add(boxGeo(V(1.44, 0.78, bz2 + off - 0.07), V(1.54, 0.83, bz2 + off + 0.07), 1), woodM);
        b.add(boxGeo(V(1.48, 0, bz2 + off - 0.05), V(1.54, 0.8, bz2 + off + 0.05), 1), darkMetalM);
        b.add(boxGeo(V(1.1, 0, bz2 + off - 0.05), V(1.16, 0.44, bz2 + off + 0.05), 1), darkMetalM);
      }
    }
    b.add(boxGeo(V(1.52, 0.86, 6.4), V(1.58, 0.92, 20.4), 1), woodM); // wall handrail, east
    for (let rz = 7; rz <= 20; rz += 3.2) b.add(boxGeo(V(1.56, 0.7, rz - 0.03), V(1.6, 0.88, rz + 0.03), 1), darkMetalM);

    // ---- posters ----
    const poster = (side: -1 | 1, zc: number, key: string, tex: THREE.Texture) => {
      const pm = lam(key, () => ({ map: tex }));
      const w = 0.62, y0 = 1.32, y1 = 2.14;
      if (side < 0) b.add(quad(V(-1.588, y0, zc + w / 2), V(-1.588, y0, zc - w / 2), V(-1.588, y1, zc - w / 2), V(-1.588, y1, zc + w / 2)), pm);
      else b.add(quad(V(1.588, y0, zc - w / 2), V(1.588, y0, zc + w / 2), V(1.588, y1, zc + w / 2), V(1.588, y1, zc - w / 2)), pm);
    };
    poster(-1, 7, "snPost1", posterTex("snP1", "GERMAS", "GERAKAN MASYARAKAT HIDUP SEHAT", ["Makan buah & sayur", "Aktivitas fisik 30 menit", "Cek kesehatan rutin"], "#2e7d5b"));
    poster(-1, 13.6, "snPost2", posterTex("snP2", "CUCI TANGAN", "CUCI TANGAN 6 LANGKAH", ["Basahi & sabuni", "Gosok telapak tangan", "Sela jari & punggung", "Bilas air mengalir"], "#2a6db0"));
    poster(1, 9, "snPost3", posterTex("snP3", "IMUNISASI", "JADWAL IMUNISASI ANAK", ["Setiap Selasa & Kamis", "Pukul 08.00 - 11.00", "Bawa buku KIA"], "#b07a2a"));

    // ---- fire extinguisher (east wall, near entrance) ----
    const ext = new THREE.CylinderGeometry(0.075, 0.075, 0.42, 12);
    b.add(ext, redM, new THREE.Matrix4().makeTranslation(1.5, 1.05, 2.2));
    b.add(boxGeo(V(1.46, 1.26, 2.16), V(1.54, 1.34, 2.24), 1), darkMetalM);
    b.add(boxGeo(V(1.56, 0.8, 2.05), V(1.6, 1.32, 2.35), 1), frameM);

    // ---- ceiling tube fixtures: housings in the cast batch, tubes as cards below ----
    for (const fz of [2, 7, 12, 17, 20.8]) {
      b.add(boxGeo(V(-0.16, 2.94, fz - 0.65), V(0.16, 3.0, fz + 0.65), 1, true), frameM);
    }
    // ---- POS SATPAM: a small guard-post room behind the east wall at the
    // corridor's south end (x 1.6..4.35, z -3.65..-0.35). Glass front in
    // the wall opening: glass door (south segment) + counter and a wide
    // pane (north segment). Desk along the glass, chair, schedule board
    // and wall clock on the back wall, thermos + glass + log book. ----
    {
      const glassPosM = lam("snPosGlass", () => ({ color: "#aebfd0", transparent: true, opacity: 0.3, depthWrite: false }));
      const paperM = lam("snPaper", () => ({ color: "#ddd8c8" }));
      for (const [jz0, jz1] of [[-3.42, -3.35], [-2.6, -2.52], [-0.68, -0.6]] as const)
        b.add(boxGeo(V(1.54, 0, jz0), V(1.66, 2.3, jz1), 1), frameM);      // front jambs/mullion
      b.add(boxGeo(V(1.54, 2.24, -3.42), V(1.66, 2.32, -0.6), 1), frameM); // front top rail
      b.add(boxGeo(V(1.585, 0.04, -3.33), V(1.615, 2.1, -2.62), 1), glassPosM); // glass door leaf
      b.add(boxGeo(V(1.545, 0.94, -2.78), V(1.575, 1.18, -2.72), 1), metalM);  // door backplate
      b.add(boxGeo(V(1.53, 1.1, -2.9), V(1.56, 1.14, -2.74), 1), metalM);      // door lever
      b.add(boxGeo(V(1.56, 0, -2.52), V(1.64, 0.8, -0.68), 1), wallLoM);       // counter panel
      b.add(boxGeo(V(1.56, 0.8, -2.52), V(1.64, 0.86, -0.68), 1), frameM);     // counter top edge
      b.add(boxGeo(V(1.59, 0.86, -2.5), V(1.61, 2.08, -0.7), 1), glassPosM);   // the wide pane
      b.add(boxGeo(V(1.55, 0.84, -1.64), V(1.65, 2.1, -1.56), 1), frameM);     // centre mullion
      // room shell
      b.add(boxGeo(V(1.6, -0.1, -3.65), V(4.35, 0, -0.35), 1.2), floorM);
      bTop.add(boxGeo(V(1.78, 3.0, -3.7), V(4.4, 3.16, -0.3), 1, true), ceilM);
      b.add(boxGeo(V(4.3, 0, -3.65), V(4.48, 1.14, -0.35), 0.9), wallLoM);
      b.add(boxGeo(V(4.3, 1.14, -3.65), V(4.48, 3.0, -0.35), 1), wallUpM);
      for (const [wz0, wz1] of [[-3.65, -3.47], [-0.53, -0.35]] as const) {
        b.add(boxGeo(V(1.78, 0, wz0), V(4.48, 1.14, wz1), 0.9), wallLoM);
        b.add(boxGeo(V(1.78, 1.14, wz0), V(4.48, 3.0, wz1), 1), wallUpM);
      }
      // desk along the glass + chair
      b.add(boxGeo(V(1.82, 0.73, -2.45), V(2.62, 0.78, -1.05), 1), woodM);
      b.add(boxGeo(V(2.56, 0.08, -2.45), V(2.62, 0.73, -1.05), 1), woodM);
      for (const [lx, lz] of [[1.86, -2.4], [1.86, -1.1]] as const)
        b.add(boxGeo(V(lx, 0, lz), V(lx + 0.055, 0.73, lz + 0.055), 1), darkMetalM);
      b.add(boxGeo(V(2.78, 0.44, -2.92), V(3.18, 0.49, -2.52), 1), vinylM);   // chair seat
      b.add(boxGeo(V(3.12, 0.49, -2.92), V(3.18, 0.96, -2.52), 1), vinylM);   // chair back
      for (const [lx, lz] of [[2.81, -2.89], [2.81, -2.55], [3.11, -2.89], [3.11, -2.55]] as const)
        b.add(boxGeo(V(lx, 0, lz), V(lx + 0.045, 0.44, lz + 0.045), 1), darkMetalM);
      // thermos + drinking glass + log book on the desk
      const termos = new THREE.CylinderGeometry(0.055, 0.06, 0.23, 14);
      b.add(termos, redM, new THREE.Matrix4().makeTranslation(2.2, 0.895, -1.28));
      const tCap = new THREE.CylinderGeometry(0.038, 0.038, 0.05, 12);
      b.add(tCap, darkMetalM, new THREE.Matrix4().makeTranslation(2.2, 1.03, -1.28));
      const saucer = new THREE.CylinderGeometry(0.056, 0.056, 0.012, 14);
      b.add(saucer, frameM, new THREE.Matrix4().makeTranslation(2.38, 0.786, -1.52));
      const gelas = new THREE.CylinderGeometry(0.034, 0.028, 0.09, 12);
      b.add(gelas, glassM, new THREE.Matrix4().makeTranslation(2.38, 0.837, -1.52));
      const logM = new THREE.Matrix4().makeRotationY(0.3).setPosition(2.17, 0.79, -2.08);
      b.add(boxGeo(V(-0.15, -0.011, -0.11), V(0.15, 0.011, 0.11), 1), paperM, logM);
      // schedule board + wall clock on the back wall
      b.add(boxGeo(V(4.24, 1.42, -2.2), V(4.31, 2.14, -1.3), 1), frameM);
      const jadM = lam("snJadwalM", () => ({ map: jadwalTex() }));
      b.add(quad(V(4.235, 1.46, -2.16), V(4.235, 1.46, -1.34), V(4.235, 2.1, -1.34), V(4.235, 2.1, -2.16)), jadM);
      const rim = new THREE.CylinderGeometry(0.17, 0.17, 0.045, 20);
      b.add(rim, darkMetalM, new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(4.27, 2.32, -2.95));
      const clkM = lam("snClockM", () => ({ map: clockTex() }));
      const face = new THREE.CircleGeometry(0.15, 20);
      b.add(face, clkM, new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(4.245, 2.32, -2.95));
      // ceiling tube housing (the tube card + warm pool are NOINK, below)
      b.add(boxGeo(V(2.79, 2.94, -2.65), V(3.11, 3.0, -1.35), 1, true), frameM);
    }

    // ---- DEPAN PUSKESMAS (morning exterior): a separate yard far east —
    // group at (60,0,30) turned to face +z so the SIANG key lights the
    // facade. Facade + glass entrance under the same main sign, canopy,
    // flag pole with a red-white flag, empty parking yard, hedge + trees.
    // Same Batch/lam system as the interior set. ----
    {
      const concM = lam("snConc", () => ({ color: "#a3a099" }));
      const grassM = lam("snGrass", () => ({ color: "#4c7a30" }));
      const leafM = lam("snLeaf", () => ({ color: "#3c6630" }));
      const trunkM = lam("snTrunk", () => ({ color: "#6b4a33" }));
      const tealM = lam("snTeal", () => ({ color: "#17635c" }));
      const roofM = lam("snRoof", () => ({ color: "#3a3f45" }));
      const flagWM = lam("snFlagW", () => ({ color: "#e8e6da" }));
      const asphM = lam("snAsphaltM", () => ({ map: asphaltTex() }));
      const bf = new Batch();
      const fg = new THREE.Group();
      fg.position.set(60, 0, 30); fg.rotation.y = Math.PI;
      bf.add(boxGeo(V(-11, -0.08, -14.5), V(11, 0.015, 0.9), 1), roofM);
      bf.add(quad(V(-11, 0.02, 0.9), V(11, 0.02, 0.9), V(11, 0.02, -14.5), V(-11, 0.02, -14.5)), asphM);
      bf.add(boxGeo(V(-11, 0, -14.5), V(-8.6, 0.035, 0.9), 1), grassM);
      bf.add(boxGeo(V(8.6, 0, -14.5), V(11, 0.035, 0.9), 1), grassM);
      bf.add(boxGeo(V(-8.5, 0, -1.8), V(8.5, 0.09, 0.05), 1), concM); // sidewalk / entrance platform
      for (const [fx0, fx1] of [[-8, -1.35], [1.35, 8]] as const) {
        bf.add(boxGeo(V(fx0, 0, 0), V(fx1, 1.14, 0.28), 0.9), wallLoM);
        bf.add(boxGeo(V(fx0, 1.14, 0), V(fx1, 3.6, 0.28), 1), wallUpM);
      }
      bf.add(boxGeo(V(-1.35, 2.5, 0), V(1.35, 3.6, 0.28), 1), wallUpM);   // header over the entrance
      bf.add(boxGeo(V(-8, 3.6, -0.04), V(8, 3.86, 0.3), 1), tealM);       // teal identity band
      bf.add(boxGeo(V(-8.2, 3.86, -0.1), V(8.2, 4.02, 0.34), 1), frameM); // parapet cap
      bf.add(boxGeo(V(-8.4, 4.02, -0.5), V(8.4, 4.2, 6.2), 1), roofM);    // roof slab
      // glass entrance: frames, two leaves, push bars
      bf.add(boxGeo(V(-1.35, 0.09, -0.06), V(-1.27, 2.5, 0.04), 1), frameM);
      bf.add(boxGeo(V(1.27, 0.09, -0.06), V(1.35, 2.5, 0.04), 1), frameM);
      bf.add(boxGeo(V(-1.35, 2.42, -0.06), V(1.35, 2.5, 0.04), 1), frameM);
      bf.add(boxGeo(V(-0.045, 0.12, -0.05), V(0.045, 2.42, 0.03), 1), frameM);
      bf.add(boxGeo(V(-1.24, 0.12, -0.045), V(-0.06, 2.4, 0.02), 1), glassM);
      bf.add(boxGeo(V(0.06, 0.12, -0.045), V(1.24, 2.4, 0.02), 1), glassM);
      bf.add(boxGeo(V(-1.18, 1.02, -0.075), V(-0.14, 1.1, -0.05), 1), metalM);
      bf.add(boxGeo(V(0.14, 1.02, -0.075), V(1.18, 1.1, -0.05), 1), metalM);
      // canopy on two columns
      bf.add(boxGeo(V(-2.1, 2.66, -1.85), V(2.1, 2.78, 0.1), 1), frameM);
      for (const cx of [-1.95, 1.95]) {
        const col = new THREE.CylinderGeometry(0.055, 0.055, 2.66, 10);
        bf.add(col, metalM, new THREE.Matrix4().makeTranslation(cx, 1.33, -1.7));
      }
      // main sign above the canopy (same texture as the interior sign)
      bf.add(boxGeo(V(-2.15, 2.86, -0.12), V(2.15, 3.42, 0.0), 1), frameM);
      const sgnM = lam("snSignM", () => ({ map: mainSignTex() }));
      bf.add(quad(V(2.05, 2.9, -0.125), V(-2.05, 2.9, -0.125), V(-2.05, 3.38, -0.125), V(2.05, 3.38, -0.125)), sgnM);
      // windows either side of the entrance
      for (const [wx0, wx1] of [[-6.6, -3.4], [3.4, 6.6]] as const) {
        bf.add(boxGeo(V(wx0, 1.25, -0.05), V(wx1, 2.55, 0.03), 1), frameM);
        bf.add(boxGeo(V(wx0 + 0.07, 1.32, -0.065), V(wx1 - 0.07, 2.48, -0.03), 1), glassM);
        bf.add(boxGeo(V((wx0 + wx1) / 2 - 0.03, 1.32, -0.07), V((wx0 + wx1) / 2 + 0.03, 2.48, -0.045), 1), frameM);
        bf.add(boxGeo(V(wx0 + 0.07, 1.87, -0.07), V(wx1 - 0.07, 1.93, -0.045), 1), frameM);
      }
      // flag pole + red-white flag
      bf.add(boxGeo(V(4.55, 0, -6.75), V(5.05, 0.35, -6.25), 1), concM);
      const pole = new THREE.CylinderGeometry(0.035, 0.035, 5.6, 10);
      bf.add(pole, metalM, new THREE.Matrix4().makeTranslation(4.8, 3.15, -6.5));
      const fin = new THREE.SphereGeometry(0.06, 10, 8);
      bf.add(fin, copperM, new THREE.Matrix4().makeTranslation(4.8, 6.0, -6.5));
      bf.add(boxGeo(V(4.84, 5.28, -6.52), V(5.79, 5.6, -6.48), 1), redM);
      bf.add(boxGeo(V(4.84, 4.96, -6.52), V(5.79, 5.28, -6.48), 1), flagWM);
      // hedge row with a drive gap + two simple trees
      bf.add(boxGeo(V(-11, 0, -13.9), V(-1.2, 0.55, -13.3), 1), leafM);
      bf.add(boxGeo(V(1.2, 0, -13.9), V(11, 0.55, -13.3), 1), leafM);
      for (const [tx, tz] of [[-9.6, -11.5], [9.7, -10.5]] as const) {
        const tr = new THREE.CylinderGeometry(0.09, 0.11, 1.5, 8);
        bf.add(tr, trunkM, new THREE.Matrix4().makeTranslation(tx, 0.75, tz));
        const c1 = new THREE.SphereGeometry(0.95, 12, 10);
        bf.add(c1, leafM, new THREE.Matrix4().makeTranslation(tx, 2.2, tz));
        const c2 = new THREE.SphereGeometry(0.68, 10, 8);
        bf.add(c2, leafM, new THREE.Matrix4().makeTranslation(tx + 0.55, 2.75, tz + 0.2));
      }
      // PARKIR board at the yard edge
      bf.add(boxGeo(V(-3.44, 0, -12.64), V(-3.36, 1.12, -12.56), 1), darkMetalM);
      bf.add(boxGeo(V(-3.86, 1.1, -12.66), V(-2.94, 1.56, -12.54), 1), frameM);
      const prkM = lam("snParkirM", () => ({ map: boardTex("snParkir", "PARKIR") }));
      bf.add(quad(V(-2.99, 1.15, -12.675), V(-3.81, 1.15, -12.675), V(-3.81, 1.51, -12.675), V(-2.99, 1.51, -12.675)), prkM);
      bf.build(fg);
      R.add(fg);
    }

    b.build(R);
    bTop.build(R, false);

    // ---- non-batch dressing (NOINK): tube cards, light pools, signs, flour ----
    const addCard = (mesh: THREE.Mesh) => { mesh.layers.set(NOINK); mesh.frustumCulled = false; R.add(mesh); return mesh; };
    const tubeOn = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 2.0, 2.15), fog: false });
    const tubeDim = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 1.15, 1.3), fog: false });
    const tubeOff = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.22, 0.23, 0.26), fog: false });
    this.tubeMats = { on: tubeOn, dim: tubeDim, off: tubeOff };
    const tubeAt = (z: number, m: THREE.Material) => {
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 1.2), m);
      t.position.set(0, 2.955, z); addCard(t); this.tubes.set(z, t);
    };
    tubeAt(2, tubeOn); tubeAt(7, tubeOff); tubeAt(12, tubeDim); tubeAt(17, tubeOn); tubeAt(20.8, tubeOff);
    const poolM = (a: number) => new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.30 * a, 0.34 * a, 0.44 * a), fog: false });
    const poolAt = (z: number, r: number, a: number) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), poolM(a));
      p.rotation.x = -Math.PI / 2; p.position.set(0, 0.005, z); addCard(p); this.pools.set(z, p);
    };
    // a pool card under EVERY tube; the rig (applyRig) decides which are lit
    poolAt(2, 1.7, 1); poolAt(7, 1.6, 0.9); poolAt(12, 1.5, 0.55); poolAt(17, 1.8, 1); poolAt(20.8, 1.6, 0.9);
    // pos satpam practical: its own tube card + warm floor pool, always on
    // (the guard is on duty) — deliberately NOT in the rig tube/pool maps
    const posTube = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 1.2),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 2.0, 2.15), fog: false }));
    posTube.position.set(2.95, 2.955, -2.0); addCard(posTube);
    const posPool = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.4, 0.34, 0.2), fog: false }));
    posPool.rotation.x = -Math.PI / 2; posPool.position.set(2.7, 0.006, -1.95); addCard(posPool);
    // hanging main sign near the entrance end (two readable faces)
    const signM = lam("snSignM", () => ({ map: mainSignTex() }));
    const signB = new Batch();
    signB.add(boxGeo(V(-0.88, 2.16, 0.6), V(0.88, 2.64, 0.7), 1, true), frameM);
    signB.add(quad(V(-0.84, 2.2, 0.705), V(0.84, 2.2, 0.705), V(0.84, 2.6, 0.705), V(-0.84, 2.6, 0.705)), signM);
    signB.add(quad(V(0.84, 2.2, 0.595), V(-0.84, 2.2, 0.595), V(-0.84, 2.6, 0.595), V(0.84, 2.6, 0.595)), signM);
    signB.add(boxGeo(V(-0.5, 2.64, 0.63), V(-0.47, 3.0, 0.67), 1), darkMetalM);
    signB.add(boxGeo(V(0.47, 2.64, 0.63), V(0.5, 3.0, 0.67), 1), darkMetalM);
    signB.build(R, false);
    // KELUAR sign over the far double door (soft green glow card)
    const keluar = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.2),
      new THREE.MeshBasicMaterial({ map: boardTex("snKeluar", "KELUAR"), transparent: false, fog: false }));
    keluar.position.set(0, 2.52, 21.9); keluar.rotation.y = Math.PI; addCard(keluar);
    const keluarGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.6),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.05, 0.22, 0.1), fog: false }));
    keluarGlow.position.set(0, 2.52, 21.88); keluarGlow.rotation.y = Math.PI; addCard(keluarGlow);
    // call indicator dome above Ruang Tiga (glows red — the bell's lamp;
    // the episode dims it via lampOn, proof frames keep it lit)
    this.lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 0.42, 0.3), fog: false });
    this.lampDome = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), this.lampMat);
    this.lampDome.rotation.z = -Math.PI / 2; this.lampDome.position.set(-1.585, 2.52, 17.5); addCard(this.lampDome);
    // Jaka's flour patch in front of Ruang Tiga (drag lines run along Z) —
    // two swappable states on the same footprint; update() shows one per
    // flourState: "fresh" (L10, untouched) / "marked" (from L15) / "none".
    const flourGeo = new THREE.PlaneGeometry(1.15, 2.5);
    this.flourMarked = new THREE.Mesh(flourGeo,
      lam("snFlourM", () => ({ map: flourTex(), transparent: true, depthWrite: false })));
    this.flourFresh = new THREE.Mesh(flourGeo,
      lam("snFlourFreshM", () => ({ map: flourFreshTex(), transparent: true, depthWrite: false })));
    for (const fl of [this.flourMarked, this.flourFresh]) {
      fl.rotation.x = -Math.PI / 2;
      fl.position.set(-1.02, 0.006, 17.5); fl.layers.set(NOINK); R.add(fl);
    }
    // Jaka's flashlight: cone + door pool, staged in frame 1 only
    this.cone = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 1.02, 4.6, 20, 1, true),
      new THREE.MeshBasicMaterial({ map: coneTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide, color: new THREE.Color(0.20, 0.21, 0.24), fog: false }));
    addCard(this.cone);
    { // initial aim (aimCone() proper runs in update/epUpdate once poolDoor exists)
      const a = V(...this.coneFrom), b = V(...this.coneTo);
      this.cone.position.copy(a.clone().add(b).multiplyScalar(0.5));
      this.cone.quaternion.setFromUnitVectors(V(0, 1, 0), a.clone().sub(b).normalize());
    }
    this.poolDoor = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.4, 0.4, 0.4), fog: false }));
    this.poolDoor.rotation.x = -Math.PI / 2; this.poolDoor.position.set(-1.25, 0.009, 17.4); addCard(this.poolDoor);
    void hh;
  }

  /** aim the flashlight cone + door pool between two points (episode mode
   *  re-aims per stage: L14 sweeps the door, L15 dips to the flour, ...). */
  private aimCone(from: [number, number, number], to: [number, number, number]) {
    const a = V(...from), b = V(...to);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    this.cone.position.copy(mid);
    this.cone.quaternion.setFromUnitVectors(V(0, 1, 0), a.clone().sub(b).normalize());
    this.poolDoor.position.set(to[0] + 0.23, 0.009, to[2]);
  }

  /** Tube / pool / hemisphere states per light rig. MALAM reproduces exactly
   * the approved night set (tubes z 2 & 17 on, z 12 dim, z 7 & 20.8 dark).
   * FLASHBACK keeps the night values but the puskesmas is still alive: tubes
   * z 2, 7, 12, 17 all on. SIANG/PAGI lights every tube evenly and lifts the
   * hemisphere fill; update() adds its bright neutral key + thin far fog. */
  private applyRig(rig: "MALAM" | "SIANG" | "FLASHBACK") {
    const T = this.tubeMats;
    const set = (z: number, m: THREE.Material) => { const t = this.tubes.get(z); if (t) t.material = m; };
    const pool = (z: number, k: number | null) => {
      const p = this.pools.get(z); if (!p) return;
      p.visible = k !== null;
      if (k !== null) (p.material as THREE.MeshBasicMaterial).color.setRGB(0.30 * k, 0.34 * k, 0.44 * k);
    };
    if (rig === "FLASHBACK") {
      set(2, T.on); set(7, T.on); set(12, T.on); set(17, T.on); set(20.8, T.off);
      pool(2, 1); pool(7, 0.9); pool(12, 0.9); pool(17, 1); pool(20.8, null);
      this.hemi.intensity = 1.52; this.hemi.color.set("#3d5076"); this.hemi.groundColor.set("#1a1610");
    } else if (rig === "SIANG") {
      set(2, T.on); set(7, T.on); set(12, T.on); set(17, T.on); set(20.8, T.on);
      pool(2, 0.3); pool(7, 0.3); pool(12, 0.3); pool(17, 0.3); pool(20.8, 0.3);
      this.hemi.intensity = 1.9; this.hemi.color.set("#cfd8e2"); this.hemi.groundColor.set("#5a564a");
    } else { // MALAM
      set(2, T.on); set(7, T.off); set(12, T.dim); set(17, T.on); set(20.8, T.off);
      pool(2, 1); pool(7, null); pool(12, 0.55); pool(17, 1); pool(20.8, null);
      this.hemi.intensity = 1.42; this.hemi.color.set("#3d5076"); this.hemi.groundColor.set("#1a1610");
    }
  }

  /** episode-mode per-frame update: planner camera + rig + state props.
   *  Light values are the proof frames' own (f===1 flashlight key, f===3
   *  flashback key, the SIANG override) re-keyed on rig/cone state. */
  private epUpdate(cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const c = this.epCam ?? { pos: [1.12, 1.62, -2.7] as [number, number, number], look: [-0.3, 1.2, 16.5] as [number, number, number], fov: 44 };
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 200; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    // v3 colour pass (user verdict on v2: the whole episode read PALE /
    // washed): the toon shader's saturation rides UP for episode renders
    // so every material shows its real colour — horror darkness stays in
    // the lighting/shadows of the designed beats, not in global pallor.
    TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.22;
    const rig = this.rig;
    if (rig === "SIANG") {
      this.key.position.set(3.5, 8, 26); this.key.target.position.set(0, 0.5, 9);
      this.key.color.set("#fff1dc"); this.key.intensity = 2.0;
      TONE.uLitCol.value.set(1.12, 1.1, 1.04); TONE.uShadeCol.value.set(0.52, 0.56, 0.62); TONE.uShadeLift.value.set(0.2, 0.2, 0.19);
      TONE.uBounce.value.set(0.04, 0.035, 0.02);
      this.fog.color.set("#9db2c4"); this.fog.near = 18; this.fog.far = 60;
    } else if (this.coneOn) {
      // MALAM-SENTER: the key IS Jaka's flashlight (proof frame 1 values,
      // positioned relative to the current cone aim)
      const [fx, fy, fz] = this.coneFrom, [tx, , tz] = this.coneTo;
      this.key.position.set(fx + 0.65, fy + 1.08, fz - 2.35); this.key.target.position.set(tx - 0.02, 0.9, tz + 0.2);
      this.key.color.set("#d8dcda"); this.key.intensity = 1.5;
      TONE.uLitCol.value.set(0.98, 1.0, 1.06); TONE.uShadeCol.value.set(0.27, 0.32, 0.5); TONE.uShadeLift.value.set(0.08, 0.09, 0.13);
      TONE.uBounce.value.set(0.02, 0.02, 0.03);
      this.fog.color.set("#0a0f18"); this.fog.near = 7; this.fog.far = 26;
    } else {
      this.key.position.set(-5, 7.5, 30); this.key.target.position.set(0, 0.6, 10);
      this.key.color.set(rig === "FLASHBACK" ? "#b8c6ff" : "#aebfff"); this.key.intensity = rig === "FLASHBACK" ? 1.5 : 1.35;
      TONE.uLitCol.value.set(0.88, 0.95, 1.18); TONE.uShadeCol.value.set(0.27, 0.32, 0.5); TONE.uShadeLift.value.set(0.08, 0.09, 0.13);
      TONE.uBounce.value.set(0.03, 0.03, 0.04);
      this.fog.color.set("#0b111d"); this.fog.near = rig === "FLASHBACK" ? 7 : 10; this.fog.far = rig === "FLASHBACK" ? 28 : 34;
    }
    this.applyRig(rig);
    const sc = this.key.shadow.camera;
    sc.left = -17; sc.right = 17; sc.top = 17; sc.bottom = -17; sc.near = 1; sc.far = 70; sc.updateProjectionMatrix();
    this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.03;
    scene.fog = this.fog; scene.background = new THREE.Color(rig === "SIANG" ? "#8fa5b8" : "#05070c");
    // flashlight dressing follows the planner's cone state
    this.cone.visible = this.coneOn; this.poolDoor.visible = this.coneOn;
    if (this.coneOn) this.aimCone(this.coneFrom, this.coneTo);
    // bell indicator lamp
    if (this.lampOn) this.lampMat.color.setRGB(1.7, 0.42, 0.3); else this.lampMat.color.setRGB(0.22, 0.07, 0.06);
    // Ruang Tiga leaf + flour state
    this.doorGroup.rotation.y = -THREE.MathUtils.degToRad(this.doorOpenDeg);
    this.flourFresh.visible = this.flourState === "fresh";
    this.flourMarked.visible = this.flourState === "marked";
    // wheelchair placement
    this.chairGroup.visible = this.chairAt !== "hidden";
    this.chainGroup.visible = this.chairAt === "door";
    if (this.chairAt === "gudang") { this.chairGroup.position.set(1.02, 0, 12.35); this.chairGroup.rotation.y = Math.PI; }
    else if (this.chairAt === "free" && this.chairPos) { this.chairGroup.position.set(this.chairPos.x, 0, this.chairPos.z); this.chairGroup.rotation.y = this.chairPos.ry; }
    else { this.chairGroup.position.set(this.chairHome.x, 0, this.chairHome.z); this.chairGroup.rotation.y = 0; }
    return new THREE.Vector3(...this.focus);
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    if (this.epMode) return this.epUpdate(cam, scene);
    // ---- camera stages (template CAMS pattern: pos / look / fov) ----
    const CAMS: [number[], number[], number][] = [
      [[1.12, 1.62, -2.7], [-0.3, 1.2, 16.5], 44],     // 0: establishing wide down the corridor
      [[0.72, 1.5, 14.15], [-1.5, 1.28, 17.3], 44],  // 1: Ruang Tiga door — bell, cut cable, flour, handle (flashlight POV)
      [[0.42, 1.3, 16.9], [-1.05, 0.72, 19.5], 43],    // 2: the chained wheelchair beside the door
      [[0.7, 1.3, -0.6], [-1.15, 0.75, -3.3], 44],     // 3 (STAGING S12): the south stairs — proof frame, FLASHBACK rig
      [[0.85, 1.45, 14.6], [-1.15, 0.95, 18.2], 44],   // 4 (STAGING S13): Ruang Tiga ritual — proof frame, door open
    ];
    const [pos, look, fov] = CAMS[Math.min(f, CAMS.length - 1)];
    cam.position.set(pos[0], pos[1], pos[2]); cam.up.set(0, 1, 0); cam.lookAt(look[0], look[1], look[2]);
    cam.fov = fov; cam.near = 0.2; cam.far = 200; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    // ---- light rig per stage (values follow the lifted rework night rig) ----
    TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.0;
    if (f === 1) {
      // flashlight key: from just behind the camera toward the door
      this.key.position.set(1.6, 2.1, 12.6); this.key.target.position.set(-1.5, 0.9, 17.6);
      this.key.color.set("#d8dcda"); this.key.intensity = 1.5;
      TONE.uLitCol.value.set(0.98, 1.0, 1.06); TONE.uShadeCol.value.set(0.27, 0.32, 0.5); TONE.uShadeLift.value.set(0.08, 0.09, 0.13);
      TONE.uBounce.value.set(0.02, 0.02, 0.03);
      this.fog.color.set("#0a0f18"); this.fog.near = 7; this.fog.far = 26;
      this.focus = [-1.56, 1.1, 17.5]; this.cInf = 5;
    } else if (f === 2) {
      this.key.position.set(2.5, 5.5, 13.5); this.key.target.position.set(-1.0, 0.5, 19.4);
      this.key.color.set("#aebfff"); this.key.intensity = 1.35;
      TONE.uLitCol.value.set(0.88, 0.95, 1.18); TONE.uShadeCol.value.set(0.27, 0.32, 0.5); TONE.uShadeLift.value.set(0.08, 0.09, 0.13);
      TONE.uBounce.value.set(0.03, 0.03, 0.04);
      this.fog.color.set("#0b111d"); this.fog.near = 8; this.fog.far = 28;
      this.focus = [-0.98, 0.68, 19.45]; this.cInf = 5;
    } else if (f === 3) {
      // stairs proof frame (FLASHBACK rig applied below): the living night —
      // same lifted night values, key swung to the south end
      this.key.position.set(2.5, 5.0, 4.5); this.key.target.position.set(-1.1, 0.5, -3.0);
      this.key.color.set("#b8c6ff"); this.key.intensity = 1.5;
      TONE.uLitCol.value.set(0.92, 0.99, 1.2); TONE.uShadeCol.value.set(0.27, 0.32, 0.5); TONE.uShadeLift.value.set(0.09, 0.1, 0.14);
      TONE.uBounce.value.set(0.03, 0.03, 0.04);
      this.fog.color.set("#0b111d"); this.fog.near = 7; this.fog.far = 28;
      this.focus = [-1.15, 0.75, -3.3]; this.cInf = 5;
    } else if (f === 4) {
      // door-ritual proof frame (MALAM): the open leaf under the plain night key
      this.key.position.set(2.5, 5.5, 13.0); this.key.target.position.set(-1.3, 0.9, 17.8);
      this.key.color.set("#aebfff"); this.key.intensity = 1.35;
      TONE.uLitCol.value.set(0.88, 0.95, 1.18); TONE.uShadeCol.value.set(0.27, 0.32, 0.5); TONE.uShadeLift.value.set(0.08, 0.09, 0.13);
      TONE.uBounce.value.set(0.03, 0.03, 0.04);
      this.fog.color.set("#0b111d"); this.fog.near = 8; this.fog.far = 28;
      this.focus = [-1.5, 1.1, 17.6]; this.cInf = 5;
    } else {
      this.key.position.set(-5, 7.5, 30); this.key.target.position.set(0, 0.6, 10);
      this.key.color.set("#aebfff"); this.key.intensity = 1.35;
      TONE.uLitCol.value.set(0.88, 0.95, 1.18); TONE.uShadeCol.value.set(0.27, 0.32, 0.5); TONE.uShadeLift.value.set(0.08, 0.09, 0.13);
      TONE.uBounce.value.set(0.03, 0.03, 0.04);
      this.fog.color.set("#0b111d"); this.fog.near = 10; this.fog.far = 34;
      this.focus = [-1.5, 1.3, 17.5]; this.cInf = 4.5;
    }
    // ---- light rig (proof frame 3 bakes FLASHBACK; other frames use the field) ----
    const rig = f === 3 ? "FLASHBACK" : this.rig;
    this.applyRig(rig);
    if (rig === "SIANG") { // bright neutral day: flat key, lifted shades, thin far fog
      this.key.position.set(3.5, 8, 26); this.key.target.position.set(0, 0.5, 9);
      this.key.color.set("#fff1dc"); this.key.intensity = 2.0;
      TONE.uLitCol.value.set(1.12, 1.1, 1.04); TONE.uShadeCol.value.set(0.52, 0.56, 0.62); TONE.uShadeLift.value.set(0.2, 0.2, 0.19);
      TONE.uBounce.value.set(0.04, 0.035, 0.02);
      this.fog.color.set("#9db2c4"); this.fog.near = 18; this.fog.far = 60;
    }
    const sc = this.key.shadow.camera;
    sc.left = -17; sc.right = 17; sc.top = 17; sc.bottom = -17; sc.near = 1; sc.far = 70; sc.updateProjectionMatrix();
    this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.03;
    scene.fog = this.fog; scene.background = new THREE.Color(rig === "SIANG" ? "#8fa5b8" : "#05070c");
    // flashlight dressing only in its own stage
    this.cone.visible = f === 1; this.poolDoor.visible = f === 1;
    // Ruang Tiga leaf: proof frame 4 bakes the L26 ritual state (open 30° into
    // the room — negative Y rotation swings the free edge toward -x)
    const deg = f === 4 ? 30 : this.doorOpenDeg;
    this.doorGroup.rotation.y = -THREE.MathUtils.degToRad(deg);
    // flour patch state (fresh / marked / hidden)
    this.flourFresh.visible = this.flourState === "fresh";
    this.flourMarked.visible = this.flourState === "marked";
    return new THREE.Vector3(...this.focus);
  }
}
