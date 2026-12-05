// Gunung Lawu set world (Ep.13) — basecamp Candi Cetho, the night
// trail, and the wide Pos Lima savanna, built on the Ep.12 vworld
// systems (layang Batch/lam two-tone materials, TONE rig, canvas
// textures, torch cone + pool, episode-driven camera). Geography
// (metres, z grows NORTH — up the mountain):
//   BASECAMP clearing around z −30..−14: Pak Wiryo's WARUNG west at
//   (−5.2, −22) facing east over its counter; the GAPURA (candi bentar
//   split gate — Candi Cetho's read at a glance) at (0.8, −15.5); the
//   POS board at (3.4, −16.8); two tents east.
//   The TRAIL climbs from the gate (z −15) in three dirt segments to
//   the savanna edge (z +8), pines and rocks along it.
//   The SAVANNA (Pos Lima) opens z +8..+84, x −48..+48 — a WIDE grass
//   sea (the episode's wide-view rule): scattered rocks, grass tufts,
//   the POS 5 marker at (2.8, +13), the trio's market point around
//   (0.5, +22). Lawu's own peak silhouette closes the north (z +135).
//   The market itself is NEVER built — canon: it is invisible; only
//   sound and traces. No stalls, no lamps, nothing stands in the
//   savanna but the marker, the rocks and the grass.
//   Night only: moon key from the south-east, deep-blue sky (never
//   pitch black), thin mountain fog.
import * as THREE from "three";
import { Batch, boxGeo, tri, V, lam } from "../layang/build";
import { ctex } from "../layang/paint";
import { TONE } from "../layang/shade";
import { NOINK } from "../layang/ink";

// ---------------- canvas textures ----------------
const dirtTex = () => ctex("psDirt", 1024, 1024, (g, r) => {
  g.fillStyle = "#46351f"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 6000; i++) {
    const v = r() * 30 - 15;
    g.fillStyle = `rgba(${96 + v},${76 + v},${54 + v},${0.14 + r() * 0.2})`;
    g.fillRect(r() * 1024, r() * 1024, 3.5, 3.5);
  }
  for (let i = 0; i < 90; i++) { // scattered stones on the paths
    g.fillStyle = `rgba(150,140,125,${0.25 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 3 + r() * 5, 2 + r() * 4, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
const grassTex = () => ctex("psGrass", 1024, 1024, (g, r) => {
  g.fillStyle = "#26351d"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 7000; i++) {
    const v = r() * 26 - 10;
    g.fillStyle = `rgba(${62 + v},${94 + v},${44 + v},${0.15 + r() * 0.22})`;
    g.fillRect(r() * 1024, r() * 1024, 2.5, 5 + r() * 7);
  }
  for (let i = 0; i < 20; i++) { // dry yellowed patches (alpine savanna)
    g.fillStyle = `rgba(140,124,70,${0.08 + r() * 0.12})`;
    g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 90, 26 + r() * 60, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
const glowTex = () => ctex("psGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.45, "rgba(255,255,255,0.32)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const coneTex = () => ctex("psCone", 128, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(0.6, "rgba(255,255,255,0.16)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
  const side = g.createLinearGradient(0, 0, 128, 0);
  side.addColorStop(0, "rgba(0,0,0,1)"); side.addColorStop(0.25, "rgba(0,0,0,0)"); side.addColorStop(0.75, "rgba(0,0,0,0)"); side.addColorStop(1, "rgba(0,0,0,1)");
  g.globalCompositeOperation = "destination-out"; g.fillStyle = side; g.fillRect(0, 0, 128, 256);
});
/** Lawu's silhouette: a very broad cone with a shallow crater dip. */
const peakTex = () => ctex("psPeak", 1024, 256, (g) => {
  g.clearRect(0, 0, 1024, 256);
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.moveTo(0, 256);
  g.lineTo(300, 132); g.lineTo(430, 62); g.lineTo(478, 40); g.lineTo(505, 52);
  g.lineTo(528, 40); g.lineTo(590, 66); g.lineTo(730, 138); g.lineTo(1024, 256);
  g.closePath(); g.fill();
});
/** the basecamp board: painted wood, cream letters. */
const boardTex = () => ctex("psBoard", 512, 256, (g) => {
  g.fillStyle = "#3d2f1e"; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "#c9b896"; g.lineWidth = 6; g.strokeRect(10, 10, 492, 236);
  g.fillStyle = "#e8dcbc"; g.textAlign = "center";
  g.font = "bold 64px sans-serif";
  g.fillText("BASECAMP", 256, 96);
  g.fillText("CANDI CETHO", 256, 168);
  g.font = "bold 34px sans-serif"; g.fillStyle = "#c9a86a";
  g.fillText("POS PENDAKIAN", 256, 222);
});
/** the Pos 5 marker board: small, weathered. */
const pos5Tex = () => ctex("psPos5", 256, 128, (g) => {
  g.fillStyle = "#4a3a26"; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = "#d8cba6"; g.lineWidth = 4; g.strokeRect(6, 6, 244, 116);
  g.fillStyle = "#e8dcbc"; g.textAlign = "center";
  g.font = "bold 56px sans-serif";
  g.fillText("POS 5", 128, 84);
});

// ---------------- the world ----------------
export class MountainWorld {
  root = new THREE.Group();
  private hemi: THREE.HemisphereLight; private key: THREE.DirectionalLight;
  private moon: THREE.Mesh; private moonGlow: THREE.Mesh;
  private stars: THREE.Points;
  private fog = new THREE.Fog("#0a0e18", 16, 95);
  private cone: THREE.Mesh; private poolDoor: THREE.Mesh;
  private warungLamp = new THREE.PointLight("#ffb45e", 2.8, 6.5, 1.8);
  /** episode-settable states (driven by eworld13 per frame) */
  rig: "MALAM" = "MALAM";
  epCam: { pos: [number, number, number]; look: [number, number, number]; fov: number } | null = null;
  coneOn = false;
  coneFrom: [number, number, number] = [0, 1.4, 0];
  coneTo: [number, number, number] = [0, 1.2, 4];
  conePoolY = 0;
  focus: [number, number, number] = [0, 1.2, 10];
  cInf = 4;

  constructor() {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#3d5076", "#14110c", 1.62);
    this.key = new THREE.DirectionalLight("#aebfff", 1.62);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.key, this.key.target);
    this.warungLamp.position.set(-4.35, 1.82, -22.15);
    R.add(this.warungLamp);

    // ---- materials ----
    const dirtM = lam("psDirtM", () => ({ map: dirtTex() }));
    const grassM = lam("psGrassM", () => ({ map: grassTex() }));
    const darkGrassM = lam("psDarkGrassM", () => ({ color: "#1d2b18" }));
    const woodM = lam("psWoodM", () => ({ color: "#7a5a38" }));
    const woodDarkM = lam("psWoodDarkM", () => ({ color: "#54402a" }));
    const stoneM = lam("psStoneM", () => ({ color: "#6e6a60" }));
    const stoneDarkM = lam("psStoneDarkM", () => ({ color: "#4c463e" }));
    const trunkM = lam("psTrunkM", () => ({ color: "#4e3a28" }));
    const pineM = lam("psPineM", () => ({ color: "#2c4a2a" }));
    const pineDarkM = lam("psPineDarkM", () => ({ color: "#1f3620" }));
    const leafM = lam("psLeafM", () => ({ color: "#22401c" }));

    const b = new Batch();
    const bTop = new Batch();

    // deterministic scatter (same layout every render)
    let seed = 13;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

    // ================= GROUND =================
    b.add(boxGeo(V(-60, -0.08, -40), V(60, 0, 96), 3), darkGrassM);                 // mountain base
    b.add(boxGeo(V(-48, 0, 8), V(48, 0.025, 84), 3), grassM);                       // THE SAVANNA
    b.add(boxGeo(V(-13, 0, -31), V(13, 0.02, -13), 3), dirtM);                      // basecamp clearing
    // the trail: three dirt segments, a gentle S from the gate to the savanna
    const trailSeg = (x0: number, z0: number, x1: number, z1: number) => {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const g = boxGeo(V(-1.1, 0, -len / 2), V(1.1, 0.03, len / 2), 3);
      const m = new THREE.Matrix4().makeRotationY(Math.atan2(x1 - x0, z1 - z0))
        .setPosition((x0 + x1) / 2, 0, (z0 + z1) / 2);
      b.add(g, dirtM, m);
    };
    trailSeg(0.8, -15, 0.2, -6);
    trailSeg(0.2, -6, -0.6, 2);
    trailSeg(-0.6, 2, 0.4, 9);

    // ================= WARUNG (−5.2, −22) — front faces EAST (+x) ====
    {
      const wx = -5.2, wz = -22;
      // floor + back wall + side wall (west)
      b.add(boxGeo(V(wx - 1.9, 0, wz - 1.5), V(wx + 1.9, 0.06, wz + 1.5), 1), woodDarkM);
      b.add(boxGeo(V(wx - 1.9, 0, wz - 1.5), V(wx - 1.72, 2.3, wz + 1.5), 1), woodM);
      b.add(boxGeo(V(wx - 1.9, 0, wz + 1.32), V(wx + 1.9, 2.3, wz + 1.5), 1), woodM);
      // 4 posts + sloped roof
      for (const [ox, oz] of [[-1.75, -1.35], [1.75, -1.35], [-1.75, 1.35], [1.75, 1.35]] as const) {
        const post = new THREE.CylinderGeometry(0.05, 0.06, 2.3, 8);
        b.add(post, woodDarkM, new THREE.Matrix4().makeTranslation(wx + ox, 1.15, wz + oz));
      }
      const roof = boxGeo(V(-2.2, -0.05, -1.8), V(2.2, 0.05, 1.8), 1);
      bTop.add(roof, lam("psRoofW", () => ({ color: "#4c4238" })),
        new THREE.Matrix4().makeRotationZ(0.06).setPosition(wx, 2.48, wz));
      // the COUNTER (front, east side): a solid plank front + top slab —
      // Wiryo stands behind it (x < counter), customers in front (x > it)
      b.add(boxGeo(V(wx + 1.05, 0.06, wz - 1.35), V(wx + 1.28, 1.02, wz + 1.35), 1), woodM);
      b.add(boxGeo(V(wx + 0.95, 1.02, wz - 1.45), V(wx + 1.42, 1.09, wz + 1.45), 1), woodDarkM);
      // back shelf with jars + bottles (warung read at a glance)
      b.add(boxGeo(V(wx - 1.68, 1.25, wz - 1.3), V(wx - 1.5, 1.32, wz + 1.3), 1), woodDarkM);
      const jarCols = ["#b8542e", "#3e7a8a", "#c9a83c", "#7a9a4a", "#a03a4a", "#5a7ab0"];
      for (let i = 0; i < 6; i++) {
        const jar = new THREE.CylinderGeometry(0.09, 0.10, 0.30, 10);
        b.add(jar, lam("psJar" + i, () => ({ color: jarCols[i] })),
          new THREE.Matrix4().makeTranslation(wx - 1.59, 1.47, wz - 1.05 + i * 0.42));
      }
      for (let i = 0; i < 4; i++) { // bottled drinks on the counter end
        const bot = new THREE.CylinderGeometry(0.045, 0.05, 0.24, 8);
        b.add(bot, lam("psBot" + i, () => ({ color: jarCols[(i + 2) % 6] })),
          new THREE.Matrix4().makeTranslation(wx + 1.19, 1.21, wz + 0.75 + i * 0.17));
      }
      // a bench beside the warung + a stack of crates
      b.add(boxGeo(V(wx + 0.2, 0.42, wz + 1.9), V(wx + 1.7, 0.5, wz + 2.25), 1), woodM);
      for (const bz of [wz + 1.98, wz + 2.17]) b.add(boxGeo(V(wx + 0.35, 0, bz), V(wx + 0.42, 0.42, bz + 0.05), 1), woodDarkM);
      b.add(boxGeo(V(wx - 1.5, 0, wz + 1.85), V(wx - 0.9, 0.55, wz + 2.45), 1), woodM);
      b.add(boxGeo(V(wx - 1.42, 0.55, wz + 1.93), V(wx - 0.98, 0.95, wz + 2.37), 1), woodDarkM);
    }

    // ================= GAPURA — candi bentar split gate (0.8, −15.5) =
    // two mirrored stepped towers of stacked stone slabs, a clean gap
    // between them: Candi Cetho read at a glance.
    {
      const gx = 0.8, gz = -15.5;
      for (const s of [-1, 1]) {
        const steps = 6, baseW = 1.15, baseD = 1.7, stepH = 0.52;
        for (let i = 0; i < steps; i++) {
          const w = baseW * (1 - i * 0.11), d = baseD * (1 - i * 0.07);
          const cx = gx + s * (0.85 + baseW / 2 - i * 0.055);
          b.add(boxGeo(V(cx - w / 2, i * stepH, gz - d / 2), V(cx + w / 2, (i + 1) * stepH, gz + d / 2), 1),
            i % 2 ? stoneDarkM : stoneM);
        }
        // the split face: a slanted inner wall (the bentar cut)
        const cut = boxGeo(V(-0.06, 0, -baseD / 2), V(0.06, steps * stepH * 0.92, baseD / 2), 1);
        b.add(cut, stoneDarkM, new THREE.Matrix4().makeRotationZ(s * 0.10)
          .setPosition(gx + s * 0.82, steps * stepH * 0.40, gz));
      }
      // the threshold step between the towers
      b.add(boxGeo(V(gx - 0.85, 0, gz - 0.9), V(gx + 0.85, 0.09, gz + 0.9), 1), stoneDarkM);
    }

    // ================= POS board (3.4, −16.8) ========================
    {
      const px = 3.4, pz = -16.8;
      for (const s of [-1, 1]) {
        const post = new THREE.CylinderGeometry(0.045, 0.055, 2.1, 8);
        b.add(post, woodDarkM, new THREE.Matrix4().makeTranslation(px + s * 0.75, 1.05, pz));
      }
      b.add(boxGeo(V(px - 0.95, 1.35, pz - 0.04), V(px + 0.95, 2.05, pz + 0.04), 1), woodDarkM);
    }

    // ================= tents (east side of the clearing) ============
    const tent = (x: number, z: number, yaw: number, col: string) => {
      const m = lam("psTent" + col, () => ({ color: col }));
      const g = new THREE.Group();
      void g;
      const slabGeo = boxGeo(V(-1.05, 0, -0.75), V(0.02, 0.03, 0.75), 1);
      const mtx = new THREE.Matrix4();
      b.add(slabGeo, m, mtx.clone().makeRotationY(yaw)
        .multiply(new THREE.Matrix4().makeRotationZ(0.72)).setPosition(x, 0.62, z));
      b.add(slabGeo, m, mtx.clone().makeRotationY(yaw)
        .multiply(new THREE.Matrix4().makeRotationZ(-0.72 + Math.PI)).setPosition(x, 0.62, z));
      b.add(tri(V(x - Math.cos(yaw) * 0.78, 0, z + Math.sin(yaw) * 0.78),
        V(x + Math.sin(yaw) * 0.0 + Math.cos(yaw) * 0.0, 1.18, z), V(x + Math.cos(yaw) * 0.78, 0, z - Math.sin(yaw) * 0.78)), m);
    };
    tent(6.2, -24.5, 0.5, "#c96a2e");
    tent(8.6, -20.5, -0.35, "#2e6a8a");

    // ================= POS 5 marker (2.8, +13) =======================
    {
      const px = 2.8, pz = 13;
      const post = new THREE.CylinderGeometry(0.05, 0.06, 1.25, 8);
      b.add(post, woodDarkM, new THREE.Matrix4().makeTranslation(px, 0.62, pz));
      b.add(boxGeo(V(px - 0.42, 0.92, pz - 0.035), V(px + 0.42, 1.28, pz + 0.035), 1), woodM);
      // flat stones at its base
      b.add(boxGeo(V(px - 0.7, 0, pz + 0.5), V(px + 0.9, 0.09, pz + 1.1), 1), stoneDarkM);
    }

    // ================= rocks (savanna + trail) =======================
    const rockAt = (x: number, z: number, s: number) => {
      const rock = new THREE.DodecahedronGeometry(s, 0);
      const m = new THREE.Matrix4().makeRotationY(rnd() * 3)
        .multiply(new THREE.Matrix4().makeScale(1, 0.62 + rnd() * 0.3, 0.8 + rnd() * 0.4))
        .setPosition(x, s * 0.30, z);
      b.add(rock, rnd() > 0.5 ? stoneM : stoneDarkM, m);
    };
    rockAt(-3.4, 16, 0.55); rockAt(5.2, 19, 0.4); rockAt(-6.5, 24, 0.8); rockAt(3.8, 27, 0.5);
    rockAt(-2.2, 31, 0.35); rockAt(8.5, 33, 0.65); rockAt(-9.5, 38, 0.9); rockAt(6.8, 44, 0.55);
    rockAt(-5.5, 52, 0.7); rockAt(12, 58, 1.0); rockAt(-14, 63, 0.8); rockAt(2.2, -3, 0.4);
    rockAt(-2.8, -10, 0.5); rockAt(3.1, 5, 0.35); rockAt(-4.2, 11, 0.45);

    // ================= grass tufts (savanna + trail edges) ===========
    for (let i = 0; i < 170; i++) {
      const x = -44 + rnd() * 88, z = 9 + rnd() * 70;
      if (Math.hypot(x - 0.5, z - 22) < 3.2) continue;      // keep the market point clear
      if (Math.abs(x - 0.2) < 1.6 && z < 10) continue;       // keep the trail clear
      const s = 0.16 + rnd() * 0.22;
      for (let k = 0; k < 3; k++) {
        const cone = new THREE.ConeGeometry(s * 0.5, s * 2.1, 5);
        const m = new THREE.Matrix4().makeRotationZ((rnd() - 0.5) * 0.35)
          .setPosition(x + (rnd() - 0.5) * 0.22, s * 0.95, z + (rnd() - 0.5) * 0.22);
        b.add(cone, k % 2 ? pineDarkM : pineM, m);
      }
    }

    // ================= trees =========================================
    const pine = (x: number, z: number, s: number) => {
      const tr = new THREE.CylinderGeometry(0.07 * s, 0.11 * s, 1.9 * s, 7);
      b.add(tr, trunkM, new THREE.Matrix4().makeTranslation(x, 0.95 * s, z));
      for (let i = 0; i < 3; i++) {
        const r = (1.25 - i * 0.32) * s, y = (1.8 + i * 0.85) * s;
        const cone = new THREE.ConeGeometry(r, 1.5 * s, 9);
        b.add(cone, i % 2 ? pineDarkM : pineM, new THREE.Matrix4().makeTranslation(x, y, z));
      }
    };
    // trail pines
    pine(-3.2, -11, 1.1); pine(3.4, -8, 0.95); pine(-3.8, -3, 1.2); pine(3.0, 1, 1.0);
    pine(-3.4, 6, 1.05); pine(4.2, 9, 0.9); pine(-5.5, 14, 1.15); pine(6.0, 16, 1.0);
    // basecamp shade trees
    const shadeTree = (x: number, z: number, s: number) => {
      const tr = new THREE.CylinderGeometry(0.11 * s, 0.16 * s, 2.3 * s, 8);
      b.add(tr, trunkM, new THREE.Matrix4().makeTranslation(x, 1.15 * s, z));
      const flat = new THREE.Matrix4().makeScale(1, 0.78, 1);
      const c1 = new THREE.SphereGeometry(1.6 * s, 12, 10);
      b.add(c1, leafM, flat.clone().setPosition(x, 3.3 * s, z));
      const c2 = new THREE.SphereGeometry(1.05 * s, 10, 8);
      b.add(c2, leafM, flat.clone().setPosition(x + 1.0 * s, 3.9 * s, z + 0.3));
      const c3 = new THREE.SphereGeometry(0.9 * s, 10, 8);
      b.add(c3, pineDarkM, flat.clone().setPosition(x - 1.0 * s, 3.7 * s, z - 0.25));
    };
    shadeTree(-10.5, -26, 1.2); shadeTree(11, -27, 1.1); shadeTree(-11, -17, 1.0); shadeTree(12, -14, 1.15);
    // lone savanna trees (far edges only — the middle stays open sky)
    shadeTree(-26, 30, 1.3); shadeTree(30, 42, 1.25); pine(-20, 55, 1.3); pine(22, 66, 1.2);

    b.build(R);
    bTop.build(R, false);

    // ---- textured boards (NOINK planes over the batch planks) -------
    const addCard = (mesh: THREE.Mesh) => { mesh.layers.set(NOINK); mesh.frustumCulled = false; R.add(mesh); return mesh; };
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 0.92),
      new THREE.MeshBasicMaterial({ map: boardTex(), fog: false }));
    board.position.set(3.4, 1.70, -16.76); addCard(board);
    const pos5 = new THREE.Mesh(new THREE.PlaneGeometry(0.80, 0.40),
      new THREE.MeshBasicMaterial({ map: pos5Tex(), fog: false }));
    pos5.position.set(2.8, 1.10, 12.96); pos5.rotation.y = Math.PI; addCard(pos5);
    // the warung's hanging lamp glow (warm heart of the basecamp)
    const wGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.42, 0.29, 0.13), fog: false }));
    wGlow.position.set(-4.3, 1.85, -22.15); wGlow.rotation.y = Math.PI / 2; addCard(wGlow);
    // Lawu peak + a nearer ridge, far north (fog:false cards)
    const peak = new THREE.Mesh(new THREE.PlaneGeometry(260, 65),
      new THREE.MeshBasicMaterial({ map: peakTex(), transparent: true, color: new THREE.Color(0.05, 0.07, 0.13), fog: false, depthWrite: false, side: THREE.DoubleSide }));
    peak.position.set(0, 21, 135); addCard(peak);
    const ridge = new THREE.Mesh(new THREE.PlaneGeometry(280, 11),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.02, 0.03, 0.06), fog: false, side: THREE.DoubleSide }));
    ridge.position.set(-8, 3.5, 108); addCard(ridge);
    // the moon: glow + core, high in the south-east sky
    this.moonGlow = new THREE.Mesh(new THREE.PlaneGeometry(15, 15),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.30, 0.34, 0.42), fog: false, side: THREE.DoubleSide }));
    this.moonGlow.position.set(38, 34, -60); addCard(this.moonGlow);
    this.moon = new THREE.Mesh(new THREE.CircleGeometry(1.7, 24),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.35, 1.38, 1.45), fog: false, side: THREE.DoubleSide }));
    this.moon.position.set(38, 34, -60); addCard(this.moon);
    // stars: a quiet dome of points (the sky is deep blue, not black)
    {
      const n = 380, pos = new Float32Array(n * 3);
      let sd = 7;
      const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      for (let i = 0; i < n; i++) {
        const a = rn() * Math.PI * 2, e = 0.15 + rn() * 1.3, rr = 150;
        pos[i * 3] = Math.cos(a) * Math.cos(e) * rr;
        pos[i * 3 + 1] = Math.sin(e) * rr * 0.55;
        pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * rr;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: new THREE.Color(0.55, 0.65, 0.85), size: 0.6, fog: false, transparent: true, opacity: 0.8 }));
      pts.layers.set(NOINK); pts.frustumCulled = false;
      this.stars = pts;
      R.add(pts);
    }
    // ---- NOINK dressing: torch cone + its pool (headlamp / phone) ---
    this.cone = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 1.02, 4.6, 20, 1, true),
      new THREE.MeshBasicMaterial({ map: coneTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide, color: new THREE.Color(0.20, 0.21, 0.24), fog: false }));
    addCard(this.cone);
    this.poolDoor = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.4, 0.4, 0.4), fog: false }));
    this.poolDoor.rotation.x = -Math.PI / 2; addCard(this.poolDoor);
  }

  /** aim the torch cone + splash pool between two points (the beam is
   *  SCALED to the real throw so it ENDS at the target — Ep.11 fix). */
  private aimCone(from: [number, number, number], to: [number, number, number]) {
    const a = V(...from), b = V(...to);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    this.cone.position.copy(mid);
    this.cone.quaternion.setFromUnitVectors(V(0, 1, 0), a.clone().sub(b).normalize());
    this.cone.scale.set(1, Math.max(0.04, a.distanceTo(b) / 4.6), 1);
    this.poolDoor.position.set(to[0], this.conePoolY + 0.009, to[2]);
  }

  update(_f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const c = this.epCam ?? { pos: [2.5, 2.2, -26] as [number, number, number], look: [0, 1.4, -10] as [number, number, number], fov: 50 };
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 300; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    // colour rule: saturation UP in the toon shader, colours stay true
    TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.22;
    // MALAM: moon key from the south-east; the savanna reads end to end
    this.key.position.set(20, 28, -34); this.key.target.position.set(0, 0.5, 10);
    this.key.color.set("#aebfff"); this.key.intensity = 1.62;
    this.hemi.intensity = 1.62; this.hemi.color.set("#3d5076"); this.hemi.groundColor.set("#1a1610");
    TONE.uLitCol.value.set(0.88, 0.95, 1.18); TONE.uShadeCol.value.set(0.27, 0.32, 0.5); TONE.uShadeLift.value.set(0.11, 0.12, 0.17);
    TONE.uBounce.value.set(0.03, 0.03, 0.04);
    this.fog.color.set("#0a0e18"); this.fog.near = 16; this.fog.far = 95;
    this.warungLamp.intensity = 2.8;
    scene.background = new THREE.Color("#060a14");
    scene.fog = this.fog;
    const sc = this.key.shadow.camera;
    sc.left = -42; sc.right = 42; sc.top = 50; sc.bottom = -50; sc.near = 1; sc.far = 150; sc.updateProjectionMatrix();
    this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.03;
    // torch dressing
    this.cone.visible = this.coneOn; this.poolDoor.visible = this.coneOn;
    if (this.coneOn) this.aimCone(this.coneFrom, this.coneTo);
    return new THREE.Vector3(...this.focus);
  }
}
