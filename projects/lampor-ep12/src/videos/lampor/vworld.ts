// Desa Kalitengah set world (Ep.12) — a village street on Merapi's
// southern slope, built on the Ep.10/Ep.11 world systems (layang
// Batch/lam two-tone materials, TONE rig per stage, canvas textures,
// flashlight cone + pools, episode-driven camera). Geography (metres,
// z grows NORTH — the lampor's road from the South Sea side to Merapi):
//   The dirt ROAD runs x −3.6..3.6, z −64 (south end) .. +46 (north
//   end, fields beyond). HOUSES flank it on both sides (fronts at
//   |x| ≈ 7.4): west z −38, −24, −8, +8, +24; east z −30, −14, +18,
//   +34 — and PAK DANU's house east at z +4, the one with the faded
//   GREEN door, a porch and a bench (the procession's stop, L18).
//   POS RONDA (the night-watch post) west at (−6.2, −20): a raised
//   wooden bale, floor top y 0.55, bench top y 0.95, kentongan hung at
//   its front beam, Sastro's damar lamp inside. Galih's courier
//   MOTORBIKE is parked east of it at (3.6, −22.5).
//   Staging zones (STAGING.md): A wide desa (L01–02) · B pos ronda
//   (L03–05, L22, L27–30) · C jalan memandang selatan (L06–08) ·
//   D titik tunggu Galih (L09–12) · E arah datang rombongan (L13–16) ·
//   F depan rumah Pak Danu (L17–21, L31) · G tepi jalan tiarap
//   (L23–26) · H tanah tempat jatuh (L33).
//   Every house window is a state card (winLit[]): at 23.00 the whole
//   village kills its lights ONE BY ONE (L10) — the set obeys.
//   MERAPI itself is a silhouette card far north (z +100) under a
//   star field — the night sky is deep blue, never pitch black.
import * as THREE from "three";
import { Batch, boxGeo, tri, V, lam } from "../layang/build";
import { ctex } from "../layang/paint";
import { TONE } from "../layang/shade";
import { NOINK } from "../layang/ink";

// ---------------- canvas textures ----------------
const dirtTex = () => ctex("lpDirt", 1024, 1024, (g, r) => {
  g.fillStyle = "#4a3826"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 6000; i++) {
    const v = r() * 30 - 15;
    g.fillStyle = `rgba(${96 + v},${76 + v},${54 + v},${0.14 + r() * 0.2})`;
    g.fillRect(r() * 1024, r() * 1024, 3.5, 3.5);
  }
  // two darker wheel ruts running the road's length (v direction)
  for (const x of [300, 700]) {
    const gr = g.createLinearGradient(x - 60, 0, x + 60, 0);
    gr.addColorStop(0, "rgba(40,30,20,0)"); gr.addColorStop(0.5, "rgba(40,30,20,0.35)"); gr.addColorStop(1, "rgba(40,30,20,0)");
    g.fillStyle = gr; g.fillRect(x - 60, 0, 120, 1024);
  }
  for (let i = 0; i < 60; i++) { // scattered stones
    g.fillStyle = `rgba(150,140,125,${0.25 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 3 + r() * 5, 2 + r() * 4, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
const grassTex = () => ctex("lpGrass", 1024, 1024, (g, r) => {
  g.fillStyle = "#26381e"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5200; i++) {
    const v = r() * 22 - 8;
    g.fillStyle = `rgba(${58 + v},${92 + v},${40 + v},${0.15 + r() * 0.22})`;
    g.fillRect(r() * 1024, r() * 1024, 2.5, 5 + r() * 6);
  }
  for (let i = 0; i < 26; i++) { // bare-earth patches in the yards
    g.fillStyle = `rgba(94,74,52,${0.10 + r() * 0.14})`;
    g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 30 + r() * 80, 20 + r() * 50, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
const glowTex = () => ctex("lpGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.45, "rgba(255,255,255,0.32)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const coneTex = () => ctex("lpCone", 128, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(0.6, "rgba(255,255,255,0.16)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
  const side = g.createLinearGradient(0, 0, 128, 0);
  side.addColorStop(0, "rgba(0,0,0,1)"); side.addColorStop(0.25, "rgba(0,0,0,0)"); side.addColorStop(0.75, "rgba(0,0,0,0)"); side.addColorStop(1, "rgba(0,0,0,1)");
  g.globalCompositeOperation = "destination-out"; g.fillStyle = side; g.fillRect(0, 0, 128, 256);
});
/** Merapi's silhouette: a broad cone with the crater notch, drawn once */
const merapiTex = () => ctex("lpMerapi", 1024, 256, (g) => {
  g.clearRect(0, 0, 1024, 256);
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.moveTo(0, 256);
  g.lineTo(330, 118); g.lineTo(452, 44); g.lineTo(492, 30); g.lineTo(516, 40);
  g.lineTo(540, 30); g.lineTo(578, 48); g.lineTo(700, 122); g.lineTo(1024, 256);
  g.closePath(); g.fill();
});

// ---------------- the world ----------------
export class VillageWorld {
  root = new THREE.Group();
  private hemi: THREE.HemisphereLight; private key: THREE.DirectionalLight;
  private moon: THREE.Mesh; private moonGlow: THREE.Mesh;
  private stars: THREE.Points;
  private fog = new THREE.Fog("#0a101d", 14, 78);
  private cone: THREE.Mesh; private poolDoor: THREE.Mesh;
  private posLamp = new THREE.PointLight("#ffb45e", 2.6, 5.5, 1.8);
  private winCards: THREE.Mesh[] = [];
  private winPools: THREE.Mesh[] = [];
  /** episode-settable states (driven by eworld12 per frame) */
  rig: "MALAM" | "PAGI" = "MALAM";
  epCam: { pos: [number, number, number]; look: [number, number, number]; fov: number } | null = null;
  coneOn = false;
  coneFrom: [number, number, number] = [0, 1.2, -10];
  coneTo: [number, number, number] = [0, 1.2, -9];
  conePoolY = 0;
  /** one entry per registered window (creation order = STAGING list);
   *  true = the lamp inside is still burning. */
  winLit: boolean[] = [];
  focus: [number, number, number] = [0, 1.2, -10];
  cInf = 4.5;

  constructor() {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#3d5076", "#14110c", 1.3);
    this.key = new THREE.DirectionalLight("#aebfff", 1.35);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.key, this.key.target);
    this.posLamp.position.set(-6.2, 1.5, -20);
    R.add(this.posLamp);

    // ---- materials ----
    const dirtM = lam("lpDirtM", () => ({ map: dirtTex() }));
    const grassM = lam("lpGrassM", () => ({ map: grassTex() }));
    const concM = lam("lpConcM", () => ({ color: "#5d564c" })); // v2 (QC-v1 #8): darkened — the bale step read as a flat white box in the L22a/L32b foreground; concM is used only by the step (line 248)
    const woodM = lam("lpWoodM", () => ({ color: "#7a5a38" }));
    const woodDarkM = lam("lpWoodDarkM", () => ({ color: "#54402a" }));
    const bambooM = lam("lpBambooM", () => ({ color: "#a8895a" }));
    const trunkM = lam("lpTrunkM", () => ({ color: "#5e4630" }));
    const leafM = lam("lpLeafM", () => ({ color: "#3c6630" }));
    const leafDarkM = lam("lpLeafDarkM", () => ({ color: "#24401e" }));
    const glassM = lam("lpGlassM", () => ({ color: "#141e28" }));
    const frameM = lam("lpFrameM", () => ({ color: "#4a4238" }));
    const metalM = lam("lpMetalM", () => ({ color: "#3c4148" }));

    const b = new Batch();
    const bTop = new Batch();

    // ================= GROUND =================
    b.add(boxGeo(V(-46, -0.08, -72), V(46, 0, 62), 3), grassM);                    // village ground
    b.add(boxGeo(V(-3.6, 0, -64), V(3.6, 0.025, 46), 3), dirtM);                   // the road
    b.add(boxGeo(V(-3.6, 0, 46), V(3.6, 0.02, 62), 3), lam("lpFieldM", () => ({ color: "#22331c" }))); // north end: dark fields (flat — the lam shader has no fog, a textured green would glow at 45 m)
    // yard aprons (bare earth in front of each house row)
    b.add(boxGeo(V(-13.5, 0, -46), V(-3.6, 0.012, 32), 3), lam("lpYardM", () => ({ color: "#3d2f21" })));
    b.add(boxGeo(V(3.6, 0, -38), V(13.5, 0.012, 42), 3), lam("lpYardM", () => ({ color: "#3d2f21" })));

    // ================= HOUSES =================
    // a house: main box + gable roof (ridge along z) + door + windows on
    // the road-facing wall. Windows register glow cards (lit states).
    const winGlassM = glassM;
    const house = (cx: number, cz: number, side: -1 | 1, wZ: number, depthX: number,
      wallCol: string, roofCol: string, doorCol: string, nWin: number, porch = false) => {
      const wallM = lam("lpWall" + wallCol, () => ({ color: wallCol }));
      const roofM = lam("lpRoof" + roofCol, () => ({ color: roofCol }));
      const doorM = lam("lpDoor" + doorCol, () => ({ color: doorCol }));
      const x0 = cx - depthX / 2, x1 = cx + depthX / 2, z0 = cz - wZ / 2, z1 = cz + wZ / 2;
      const fx = side < 0 ? x1 : x0;                       // road-facing wall plane
      const out = side;                                    // outward normal (toward road) = -side in x? west house front at x1 faces +x
      const dir = side < 0 ? 1 : -1;                       // direction toward the road
      b.add(boxGeo(V(x0, 0, z0), V(x1, 2.9, z1), 1), wallM);
      // gable roof: two slabs sloping in x + triangle gables at the z ends
      const peakY = 4.35, half = depthX / 2 + 0.45;
      const slopeLen = Math.hypot(half, peakY - 2.9) + 0.1;
      const ang = Math.atan2(peakY - 2.9, half);
      for (const s of [-1, 1]) {
        const slab = boxGeo(V(-slopeLen / 2, -0.05, -(wZ / 2 + 0.4)), V(slopeLen / 2, 0.05, wZ / 2 + 0.4), 1);
        const m = new THREE.Matrix4().makeRotationZ(-s * ang)
          .setPosition(cx + s * half / 2, (2.9 + peakY) / 2 + 0.03, cz);
        bTop.add(slab, roofM, m);
        const gx = cx + s * half * 0 + 0; // gable triangles sit at the z ends, spanning x
        void gx;
      }
      // gable triangles: wound so each end faces OUTWARD (south −z, north +z)
      b.add(tri(V(x0 - 0.02, 2.9, z0), V(cx, peakY, z0), V(x1 + 0.02, 2.9, z0)), wallM);
      b.add(tri(V(x1 + 0.02, 2.9, z1), V(cx, peakY, z1), V(x0 - 0.02, 2.9, z1)), wallM);
      // door on the road-facing wall (offset toward the south end)
      const dz = cz - wZ * 0.22;
      const dx0 = fx + dir * 0.0, dx1 = fx + dir * 0.06;
      b.add(boxGeo(V(Math.min(dx0, dx1) - 0.05, 0, dz - 0.52), V(Math.max(dx0, dx1) + 0.05, 2.2, dz + 0.52), 1), frameM);
      b.add(boxGeo(V(Math.min(dx0, dx1), 0.02, dz - 0.46), V(Math.max(dx0, dx1), 2.14, dz + 0.46), 1), doorM);
      void out;
      // windows on the road-facing wall: frame + dark glass; the LIT
      // card is registered separately (NOINK, below the batch build)
      const wzs = nWin === 1 ? [cz + wZ * 0.18] : [cz - wZ * 0.05, cz + wZ * 0.30];
      for (const wz of wzs) {
        b.add(boxGeo(V(Math.min(fx, fx + dir * 0.05), 1.05, wz - 0.45), V(Math.max(fx, fx + dir * 0.05), 2.25, wz + 0.45), 1), frameM);
        b.add(boxGeo(V(Math.min(fx, fx + dir * 0.055), 1.12, wz - 0.38), V(Math.max(fx, fx + dir * 0.055), 2.18, wz + 0.38), 1), winGlassM);
        this.registerWindow(fx + dir * 0.075, wz, dir);
      }
      if (porch) { // Pak Danu: two posts + a small sloped roof + bench
        const px = fx + dir * 1.15;
        for (const pz of [dz - 0.85, dz + 0.85]) {
          const post = new THREE.CylinderGeometry(0.045, 0.05, 2.3, 8);
          b.add(post, woodDarkM, new THREE.Matrix4().makeTranslation(px, 1.15, pz));
        }
        const proof = boxGeo(V(-0.75, -0.04, -1.05), V(0.75, 0.04, 1.05), 1);
        const pm = new THREE.Matrix4().makeRotationZ(-dir * 0.16)
          .setPosition((fx + px) / 2, 2.42, dz);
        bTop.add(proof, roofM, pm);
        b.add(boxGeo(V(Math.min(fx, px), 0.42, dz + 0.95), V(Math.max(fx, px), 0.5, dz + 1.75), 1), woodM); // bench seat
        for (const bz of [dz + 1.05, dz + 1.65]) b.add(boxGeo(V(Math.min(fx + dir * 0.15, px - dir * 0.15), 0, bz), V(Math.max(fx + dir * 0.15, px - dir * 0.15), 0.42, bz + 0.07), 1), woodDarkM);
      }
    };
    // west row (fronts face +x/east), east row (fronts face −x/west)
    house(-9.6, -38, -1, 6.4, 4.6, "#cfc4a5", "#3a3f45", "#6e5136", 2);
    house(-9.6, -24, -1, 5.8, 4.4, "#9fb4bd", "#8a4a38", "#54402a", 1);
    house(-9.6, -8, -1, 6.8, 4.8, "#d8d4c8", "#5e4632", "#3e5c49", 2);
    house(-9.6, 8, -1, 6.0, 4.5, "#c4a09a", "#3a3f45", "#6e5136", 2);
    house(-9.6, 24, -1, 6.4, 4.6, "#d3bd8a", "#8a4a38", "#54402a", 1);
    house(9.6, -30, 1, 6.2, 4.6, "#d8d4c8", "#5e4632", "#6e5136", 2);
    house(9.6, -14, 1, 5.8, 4.4, "#cfc4a5", "#3a3f45", "#3e5c49", 1);
    house(9.6, 4, 1, 7.0, 5.0, "#c9b896", "#54402a", "#55856a", 2, true);   // PAK DANU — green door + porch
    house(9.6, 18, 1, 6.0, 4.5, "#9fb4bd", "#8a4a38", "#6e5136", 2);
    house(9.6, 34, 1, 6.4, 4.6, "#c4a09a", "#5e4632", "#54402a", 1);

    // bamboo fences along a few yards
    const fence = (x: number, z0: number, z1: number) => {
      for (let z = z0; z <= z1; z += 0.55) {
        const p = new THREE.CylinderGeometry(0.022, 0.022, 1.05, 6);
        b.add(p, bambooM, new THREE.Matrix4().makeTranslation(x, 0.52, z));
      }
      for (const ry of [0.35, 0.8]) {
        const rail = new THREE.CylinderGeometry(0.018, 0.018, z1 - z0, 6);
        b.add(rail, bambooM, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, ry, (z0 + z1) / 2));
      }
    };
    fence(-6.9, -44, -33); fence(-6.9, -13, -3); fence(6.9, -36, -25); fence(6.9, 12, 23); fence(-6.9, 19, 29);

    // ================= POS RONDA (−6.2, −20) =================
    {
      const px = -6.2, pz = -20;
      for (const [ox, oz] of [[-1.6, -1.2], [1.6, -1.2], [-1.6, 1.2], [1.6, 1.2]] as const) {
        const post = new THREE.CylinderGeometry(0.06, 0.07, 0.55, 8);
        b.add(post, woodDarkM, new THREE.Matrix4().makeTranslation(px + ox, 0.275, pz + oz));
      }
      b.add(boxGeo(V(px - 1.8, 0.5, pz - 1.4), V(px + 1.8, 0.55, pz + 1.4), 1), woodM);            // bale floor (top 0.55)
      b.add(boxGeo(V(px - 1.8, 0.55, pz + 0.55), V(px + 1.8, 0.95, pz + 1.4), 1), woodM);          // bench/bale tidur (top 0.95)
      b.add(boxGeo(V(px - 1.8, 0.55, pz - 1.4), V(px - 1.62, 2.2, pz + 1.4), 1), woodM);           // west half-wall
      b.add(boxGeo(V(px - 1.8, 0.55, pz + 1.22), V(px + 1.8, 2.2, pz + 1.4), 1), woodM);           // north half-wall
      b.add(boxGeo(V(px - 1.8, 1.95, pz - 1.4), V(px + 1.8, 2.5, pz - 1.22), 1), woodM);          // south roof beam (high: sight lines pass under)
      const proof = boxGeo(V(-2.1, -0.05, -1.7), V(2.1, 0.05, 1.7), 1);
      bTop.add(proof, lam("lpRoofPos", () => ({ color: "#4c4238" })),
        new THREE.Matrix4().makeRotationZ(0.07).setPosition(px, 2.62, pz));
      for (const [ox, oz] of [[1.6, -1.2], [1.6, 1.2]] as const) {                                // front posts to the roof
        const post = new THREE.CylinderGeometry(0.055, 0.06, 2.05, 8);
        b.add(post, woodDarkM, new THREE.Matrix4().makeTranslation(px + ox, 1.55, pz + oz));
      }
      // kentongan: a hollow log hung at the front-right post, slit facing out
      const kent = new THREE.CylinderGeometry(0.085, 0.095, 0.72, 10);
      b.add(kent, woodDarkM, new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(px + 1.45, 1.78, pz + 1.05));
      b.add(boxGeo(V(px + 1.30, 1.72, pz + 0.99), V(px + 1.60, 1.78, pz + 1.11), 1), lam("lpDarkM", () => ({ color: "#17110a" })));
      // a low step up to the bale, road side
      b.add(boxGeo(V(px + 1.8, 0, pz - 0.3), V(px + 2.25, 0.27, pz + 0.3), 1), concM);
    }

    // ================= Galih's courier MOTORBIKE (3.6, −22.5) =================
    {
      const mx = 3.6, mz = -22.5;
      const tyre = lam("lpTyreM", () => ({ color: "#17181c" }));
      for (const wz of [mz - 0.62, mz + 0.62]) {
        const wheel = new THREE.TorusGeometry(0.25, 0.05, 8, 18);
        b.add(wheel, tyre, new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(mx, 0.27, wz));
        const hub = new THREE.CylinderGeometry(0.05, 0.05, 0.07, 8);
        b.add(hub, metalM, new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(mx, 0.27, wz));
      }
      b.add(boxGeo(V(mx - 0.09, 0.30, mz - 0.28), V(mx + 0.09, 0.52, mz + 0.30), 1), lam("lpBikeM", () => ({ color: "#37424c" }))); // body
      b.add(boxGeo(V(mx - 0.10, 0.52, mz - 0.34), V(mx + 0.10, 0.60, mz + 0.05), 1), lam("lpSeatM", () => ({ color: "#1c1d20" }))); // seat
      const fork = new THREE.CylinderGeometry(0.022, 0.022, 0.62, 8);
      b.add(fork, metalM, new THREE.Matrix4().makeRotationX(0.35).setPosition(mx, 0.55, mz + 0.60));
      b.add(boxGeo(V(mx - 0.20, 0.82, mz + 0.52), V(mx + 0.20, 0.86, mz + 0.58), 1), metalM);      // handlebar
      // the courier delivery box on the rear rack — Galih's orange
      b.add(boxGeo(V(mx - 0.24, 0.60, mz - 0.78), V(mx + 0.24, 1.06, mz - 0.30), 1), lam("lpBoxM", () => ({ color: "#d8542e" })));
    }

    // ================= power poles + dead street lamps =================
    for (const pz of [-44, -20, 4, 28]) {
      const pole = new THREE.CylinderGeometry(0.07, 0.09, 6.6, 8);
      b.add(pole, woodDarkM, new THREE.Matrix4().makeTranslation(5.4, 3.3, pz));
      b.add(boxGeo(V(4.55, 5.9, pz - 0.05), V(6.25, 6.0, pz + 0.05), 1), woodDarkM);
      if (pz === -20 || pz === 4) { // a lamp arm reaching over the road (dark tonight)
        b.add(boxGeo(V(3.9, 6.05, pz - 0.04), V(5.4, 6.15, pz + 0.04), 1), metalM);
        b.add(boxGeo(V(3.72, 5.92, pz - 0.11), V(4.05, 6.06, pz + 0.11), 1), metalM);
      }
    }

    // ================= trees =================
    const banana = (x: number, z: number, s: number) => {
      const tr = new THREE.CylinderGeometry(0.07 * s, 0.10 * s, 2.3 * s, 8);
      b.add(tr, lam("lpBananaTrunkM", () => ({ color: "#7a8a4c" })), new THREE.Matrix4().makeTranslation(x, 1.15 * s, z));
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + x;
        // leaf fans OUT from the crown: droop in the leaf's own frame
        // FIRST (Rx), then spin around the trunk (Ry) — Ry·Rx order.
        const leaf = boxGeo(V(-0.17 * s, 0, -0.08 * s), V(0.17 * s, 0.02, 1.0 * s), 1);
        const m = new THREE.Matrix4().makeRotationY(a)
          .multiply(new THREE.Matrix4().makeRotationX(0.55 + (i % 3) * 0.17))
          .setPosition(x, 2.35 * s, z);
        b.add(leaf, leafM, m);
      }
    };
    banana(-7.6, -33, 1); banana(7.8, -24, 1.1); banana(-8.4, 10.5, 0.95); banana(7.6, 26, 1.05); banana(-7.4, 30, 1);
    const shadeTree = (x: number, z: number, s: number) => {
      const tr = new THREE.CylinderGeometry(0.11 * s, 0.15 * s, 2.2 * s, 8);
      b.add(tr, trunkM, new THREE.Matrix4().makeTranslation(x, 1.1 * s, z));
      const flat = new THREE.Matrix4().makeScale(1, 0.78, 1);
      const c1 = new THREE.SphereGeometry(1.5 * s, 12, 10);
      b.add(c1, leafDarkM, flat.clone().setPosition(x, 3.1 * s, z));
      const c2 = new THREE.SphereGeometry(1.0 * s, 10, 8);
      b.add(c2, leafDarkM, flat.clone().setPosition(x + 0.9 * s, 3.7 * s, z + 0.3));
      const c3 = new THREE.SphereGeometry(0.85 * s, 10, 8);
      b.add(c3, leafDarkM, flat.clone().setPosition(x - 0.95 * s, 3.55 * s, z - 0.25));
    };
    shadeTree(-11.5, -15.5, 1.15);   // the big tree shading the pos ronda
    shadeTree(8.8, -6, 1); shadeTree(-8.8, -46, 1.05); shadeTree(9.0, 44, 1.1);

    b.build(R);
    bTop.build(R, false);

    // ---- NOINK dressing: cone + its pool (Galih's phone torch) ----
    const addCard = (mesh: THREE.Mesh) => { mesh.layers.set(NOINK); mesh.frustumCulled = false; R.add(mesh); return mesh; };
    this.cone = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 1.02, 4.6, 20, 1, true),
      new THREE.MeshBasicMaterial({ map: coneTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide, color: new THREE.Color(0.20, 0.21, 0.24), fog: false }));
    addCard(this.cone);
    this.poolDoor = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.4, 0.4, 0.4), fog: false }));
    this.poolDoor.rotation.x = -Math.PI / 2; addCard(this.poolDoor);
    // Sastro's damar lamp glow inside the pos ronda (always on at night)
    const posGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.40, 0.28, 0.13), fog: false }));
    posGlow.position.set(-6.2, 1.45, -20.4); posGlow.rotation.y = Math.PI / 2 + 0.3; addCard(posGlow);
    // MERAPI silhouette + a nearer ridge, far north (fog:false cards)
    const mer = new THREE.Mesh(new THREE.PlaneGeometry(210, 52),
      new THREE.MeshBasicMaterial({ map: merapiTex(), transparent: true, color: new THREE.Color(0.05, 0.07, 0.13), fog: false, depthWrite: false, side: THREE.DoubleSide }));
    mer.position.set(0, 17, 105); addCard(mer);
    const ridge = new THREE.Mesh(new THREE.PlaneGeometry(230, 10),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.02, 0.03, 0.06), fog: false, side: THREE.DoubleSide }));
    ridge.position.set(-10, 3, 88); addCard(ridge);
    // the moon: glow + core, high in the north-east sky — stored as fields
    // so update() can hide them under the PAGI rig (QC-v1 #5)
    this.moonGlow = new THREE.Mesh(new THREE.PlaneGeometry(15, 15),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.30, 0.34, 0.42), fog: false, side: THREE.DoubleSide }));
    this.moonGlow.position.set(36, 33, 95); addCard(this.moonGlow);
    this.moon = new THREE.Mesh(new THREE.CircleGeometry(1.7, 24),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.35, 1.38, 1.45), fog: false, side: THREE.DoubleSide }));
    this.moon.position.set(36, 33, 95); addCard(this.moon);
    // stars: a quiet dome of points (the sky is deep blue, not black)
    {
      const n = 340, pos = new Float32Array(n * 3);
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < n; i++) {
        const a = rnd() * Math.PI * 2, e = 0.18 + rnd() * 1.25, rr = 130;
        pos[i * 3] = Math.cos(a) * Math.cos(e) * rr;
        pos[i * 3 + 1] = Math.sin(e) * rr * 0.55;
        pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * rr;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: new THREE.Color(0.55, 0.65, 0.85), size: 0.55, fog: false, transparent: true, opacity: 0.75 }));
      pts.layers.set(NOINK); pts.frustumCulled = false;
      this.stars = pts;
      R.add(pts);
    }
  }

  /** register one house window: a warm lit card on the wall + its spill
   *  pool on the yard in front. Order of registration = STAGING list. */
  private registerWindow(wx: number, wz: number, dir: 1 | -1) {
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.70, 0.98),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.55, 1.12, 0.52), fog: false }));
    card.position.set(wx, 1.65, wz);
    card.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    card.layers.set(NOINK); card.frustumCulled = false;
    this.root.add(card);
    this.winCards.push(card);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.7),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.30, 0.21, 0.09), fog: false }));
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(wx + dir * 1.15, 0.035, wz);
    pool.layers.set(NOINK); pool.frustumCulled = false;
    this.root.add(pool);
    this.winPools.push(pool);
    this.winLit.push(true);
  }

  /** aim the phone-torch cone + splash pool between two points (the
   *  Ep.11 fix: the shaft is SCALED to the real throw so the beam ENDS
   *  at the target and never slices through a body). */
  private aimCone(from: [number, number, number], to: [number, number, number]) {
    const a = V(...from), b = V(...to);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    this.cone.position.copy(mid);
    this.cone.quaternion.setFromUnitVectors(V(0, 1, 0), a.clone().sub(b).normalize());
    this.cone.scale.set(1, Math.max(0.04, a.distanceTo(b) / 4.6), 1);
    this.poolDoor.position.set(to[0], this.conePoolY + 0.009, to[2]);
  }

  update(_f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const c = this.epCam ?? { pos: [3.2, 2.0, -34] as [number, number, number], look: [0, 1.6, 0] as [number, number, number], fov: 50 };
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 260; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    // colour rule: saturation UP in the toon shader, colours stay true
    TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.22;
    if (this.rig === "PAGI") {
      this.key.position.set(20, 28, -24); this.key.target.position.set(0, 0.4, 6);
      this.key.color.set("#fff1dc"); this.key.intensity = 2.0;
      this.hemi.intensity = 1.9; this.hemi.color.set("#cfd8e2"); this.hemi.groundColor.set("#5a564a");
      TONE.uLitCol.value.set(1.12, 1.1, 1.04); TONE.uShadeCol.value.set(0.52, 0.56, 0.62); TONE.uShadeLift.value.set(0.2, 0.2, 0.19);
      TONE.uBounce.value.set(0.04, 0.035, 0.02);
      this.fog.color.set("#9db2c4"); this.fog.near = 26; this.fog.far = 110;
      this.posLamp.intensity = 0;
      scene.background = new THREE.Color("#8fa5b8");
    } else {
      // MALAM: moon key from the south-east; the street reads end to end
      this.key.position.set(18, 26, -30); this.key.target.position.set(0, 0.5, 2);
      this.key.color.set("#aebfff"); this.key.intensity = 1.4;
      this.hemi.intensity = 1.38; this.hemi.color.set("#3d5076"); this.hemi.groundColor.set("#1a1610");
      TONE.uLitCol.value.set(0.88, 0.95, 1.18); TONE.uShadeCol.value.set(0.27, 0.32, 0.5); TONE.uShadeLift.value.set(0.08, 0.09, 0.13);
      TONE.uBounce.value.set(0.03, 0.03, 0.04);
      this.fog.color.set("#0a101d"); this.fog.near = 14; this.fog.far = 82;
      this.posLamp.intensity = 2.6;
      scene.background = new THREE.Color("#060a14");
    }
    scene.fog = this.fog;
    const sc = this.key.shadow.camera;
    sc.left = -34; sc.right = 34; sc.top = 40; sc.bottom = -40; sc.near = 1; sc.far = 120; sc.updateProjectionMatrix();
    this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.03;
    // the moon (and its glow) belong to the night sky only — under PAGI
    // the morning frame showed a moon in a daylight sky (QC-v1 #5)
    this.moon.visible = this.rig === "MALAM";
    this.moonGlow.visible = this.rig === "MALAM";
    // stars too (same gate as the moon — QC-v2 note: faint stars showed
    // in the PAGI sky, same defect class as the moon in QC-v1 #5)
    this.stars.visible = this.rig === "MALAM";
    // window states: lit cards + pools only where the lamp still burns
    // (in PAGI every card is off — daylight does the work)
    for (let i = 0; i < this.winCards.length; i++) {
      const on = this.rig === "MALAM" && !!this.winLit[i];
      this.winCards[i].visible = on;
      this.winPools[i].visible = on;
    }
    // phone-torch dressing
    this.cone.visible = this.coneOn; this.poolDoor.visible = this.coneOn;
    if (this.coneOn) this.aimCone(this.coneFrom, this.coneTo);
    return new THREE.Vector3(...this.focus);
  }
}
