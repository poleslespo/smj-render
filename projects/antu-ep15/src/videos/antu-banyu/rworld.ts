// Sungai Musi riverbank world (Ep.15) — the morning FISH MARKET,
// two STILT HOUSES with wooden stairs down to the water, a small
// JETTY, and the open RIVER with Rizal's perahu mid-stream, built on
// the Ep.14 bworld systems (layang Batch/lam two-tone materials,
// TONE rig, canvas textures). This episode is NOT all-night (the
// user's standing rule) and its peak is at MAGRIB, so the world
// carries FIVE light rigs — PAGI / SIANG / SORE / MAGRIB / MALAM —
// switched per shot by the episode driver (world.rig).
// Geography (metres; the river runs along X, water to the SOUTH):
//   WATER: y 0 plane, z +6..+95. The far bank is a tree line at
//   z +88; a distant road bridge (an Ampera homage, kept anonymous
//   and far) crosses at x −52.
//   BANK: z −48..+6 — mud strip at the waterline (z +2..+6).
//   MARKET (x −24..−6, z −36..−25): three stalls facing the river,
//   fish crates, baskets, a hanging scale; board "PASAR IKAN".
//   RIZAL'S STILT HOUSE (−15, −12): floor y 2.0 on stilts, wooden
//   stairs descending SOUTH to the bank (z −8 → −1); SLIME on the
//   steps (L07's clue, glossy blobs — a set dressing, always there).
//   RONI'S STILT HOUSE (17, −10): smaller twin, stairs south.
//   JETTY (x 5.1..6.9): planks y 0.55 running z −1..+17 over the
//   water, mooring posts; two small moored perahu alongside.
//   HERO BOAT mid-river at (2.5, 30), group y 0.06: a low wooden
//   perahu (own group, so Fase C can bob it); floor top y 0.12
//   world, bench top y 0.685 world — tuned to the seated actor
//   (Rizal's group rides at y 0.12: feet on the floor, seat surface
//   = group y + 0.51 ≈ the bench). Under it, the SWIRL DISC: the
//   surface stays calm while the water beneath turns (L14's clue).
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../layang/build";
import { ctex } from "../layang/paint";
import { TONE } from "../layang/shade";
import { NOINK } from "../layang/ink";

export type RiverRig = "PAGI" | "SIANG" | "SORE" | "MAGRIB" | "MALAM";

// ---------------- canvas textures ----------------
const bankTex = () => ctex("abBank", 1024, 1024, (g, r) => {
  g.fillStyle = "#5d6b35"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 8000; i++) {
    const v = r() * 26 - 10;
    g.fillStyle = `rgba(${96 + v},${110 + v},${58 + v},${0.14 + r() * 0.2})`;
    g.fillRect(r() * 1024, r() * 1024, 2.5, 5 + r() * 7);
  }
  for (let i = 0; i < 900; i++) { // worn earth patches
    const v = r() * 16 - 8;
    g.fillStyle = `rgba(${122 + v},${102 + v},${70 + v},${0.10 + r() * 0.16})`;
    g.fillRect(r() * 1024, r() * 1024, 6 + r() * 14, 4 + r() * 8);
  }
});
const mudTex = () => ctex("abMud", 1024, 256, (g, r) => {
  g.fillStyle = "#4c3d2a"; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 2600; i++) {
    const v = r() * 20 - 10;
    g.fillStyle = `rgba(${92 + v},${76 + v},${52 + v},${0.15 + r() * 0.2})`;
    g.fillRect(r() * 1024, r() * 256, 4 + r() * 8, 3 + r() * 5);
  }
});
const waterTex = () => ctex("abWater", 1024, 1024, (g, r) => {
  g.fillStyle = "#3d4c33"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5200; i++) {
    const v = r() * 22 - 11;
    g.fillStyle = `rgba(${74 + v},${92 + v},${58 + v},${0.10 + r() * 0.16})`;
    g.fillRect(r() * 1024, r() * 1024, 8 + r() * 22, 2 + r() * 3);
  }
  for (let i = 0; i < 260; i++) { // drifting flecks / foam specks
    g.fillStyle = `rgba(168,178,140,${0.10 + r() * 0.2})`;
    g.fillRect(r() * 1024, r() * 1024, 3 + r() * 6, 1.6);
  }
});
const plankTex = () => ctex("abPlank", 512, 512, (g, r) => {
  g.fillStyle = "#7a5c38"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? "rgba(60,42,22,0.35)" : "rgba(140,110,70,0.25)";
    g.fillRect(0, i * 64, 512, 30);
    g.fillStyle = "rgba(40,28,14,0.6)"; g.fillRect(0, i * 64, 512, 3);
  }
  for (let i = 0; i < 1500; i++) {
    const v = r() * 18 - 9;
    g.fillStyle = `rgba(${120 + v},${94 + v},${58 + v},${0.12 + r() * 0.15})`;
    g.fillRect(r() * 512, r() * 512, 6 + r() * 16, 2);
  }
});
const glowTex = () => ctex("abGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.45, "rgba(255,255,255,0.32)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const boardTex = (key: string, line1: string, line2: string) => ctex(key, 1024, 256, (g) => {
  g.fillStyle = "#274b63"; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = "#e8dcbc"; g.lineWidth = 7; g.strokeRect(12, 12, 1000, 232);
  g.fillStyle = "#f2e9d2"; g.textAlign = "center";
  g.font = "bold 92px sans-serif";
  g.fillText(line1, 512, 118);
  g.font = "bold 64px sans-serif"; g.fillStyle = "#c9a86a";
  g.fillText(line2, 512, 208);
});

// ---------------- the world ----------------
export class RiverWorld {
  root = new THREE.Group();
  boat = new THREE.Group();
  private hemi: THREE.HemisphereLight; private key: THREE.DirectionalLight;
  private stars: THREE.Points;
  private sunGlow: THREE.Mesh;
  private fog = new THREE.Fog("#0a0e18", 16, 110);
  /** a warm lamp over the jetty + one in each house window (MALAM) */
  private lampJetty = new THREE.PointLight("#ffb45e", 0, 9, 1.8);
  private lampHouse = new THREE.PointLight("#ffb45e", 0, 8, 1.8);
  /** episode-settable states (driven by eworld15 per frame) */
  rig: RiverRig = "PAGI";
  epCam: { pos: [number, number, number]; look: [number, number, number]; fov: number } | null = null;
  focus: [number, number, number] = [0, 1.2, 10];
  cInf = 4;
  /** v4: ambient river drift clock (seconds, driven by eworld15) —
   *  the water texture crawls very slowly so the river is alive in
   *  every held shot (user review, defect 6). A texture offset
   *  only: the surface stays glassy-calm as the story demands. */
  driftT = 0;
  private waterMat: THREE.MeshStandardMaterial | null = null;

  constructor() {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#bcd6f2", "#5a5148", 1.0);
    this.key = new THREE.DirectionalLight("#fff2dd", 2.4);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.key, this.key.target);
    this.lampJetty.position.set(6, 2.6, 8);
    this.lampHouse.position.set(-15, 2.4, -11);
    R.add(this.lampJetty, this.lampHouse);

    // ---- materials ----
    const bankM = lam("abBankM", () => ({ map: bankTex() }));
    const mudM = lam("abMudM", () => ({ map: mudTex() }));
    const plankM = lam("abPlankM", () => ({ map: plankTex() }));
    const woodM = lam("abWoodM", () => ({ color: "#7a5a38" }));
    const woodDarkM = lam("abWoodDarkM", () => ({ color: "#54402a" }));
    const wallM = lam("abHouseWall", () => ({ color: "#a8895c" }));  // woven-wood tan
    const wall2M = lam("abHouseWall2", () => ({ color: "#8f9a6a" })); // Roni's greenish walls
    const roofM = lam("abRoofM", () => ({ color: "#6e4a38" }));
    const trunkM = lam("abTrunkM", () => ({ color: "#4e3a28" }));
    const leafM = lam("abLeafM", () => ({ color: "#2c5a2a" }));
    const leafDarkM = lam("abLeafDarkM", () => ({ color: "#22451f" }));
    const farLeafM = lam("abFarLeafM", () => ({ color: "#1d3a24" }));

    const b = new Batch();
    let seed = 97;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

    // ================= ground + water ================================
    b.add(boxGeo(V(-75, -0.05, -48), V(75, 0, 2), 3), bankM);
    b.add(boxGeo(V(-75, -0.04, 2), V(75, 0.005, 6.5), 3), mudM);   // the wet mud strip
    b.add(boxGeo(V(-75, -0.06, 84), V(75, 0.4, 95), 3), farLeafM); // far bank strip
    b.build(R);

    // the river itself: ONE standard-material plane (wet sheen) —
    // opaque, so anything sunk below y 0 is hidden from above.
    {
      const wt = waterTex();
      wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(6, 4);
      this.waterMat = new THREE.MeshStandardMaterial({ map: wt, roughness: 0.30, metalness: 0.05 });
      const water = new THREE.Mesh(new THREE.PlaneGeometry(150, 90), this.waterMat);
      water.rotation.x = -Math.PI / 2;
      water.position.set(0, 0, 51);
      water.receiveShadow = true;
      R.add(water);
      // the SWIRL DISC under the hero boat: a dark, slowly-turning
      // patch (Fase C rotates it; the surface above stays calm)
      const swirl = new THREE.Mesh(new THREE.CircleGeometry(3.1, 28),
        new THREE.MeshStandardMaterial({ color: "#2c3a26", roughness: 0.18, transparent: true, opacity: 0.55 }));
      swirl.rotation.x = -Math.PI / 2;
      swirl.position.set(2.7, 0.015, 31.2);
      swirl.name = "swirl";
      R.add(swirl);
      // still ripple rings around the boat (they FREEZE at L24)
      for (const [rx, rz, rr] of [[2.5, 30, 2.2], [2.5, 30, 3.4], [6, 12, 1.1]] as const) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.016, 6, 40),
          new THREE.MeshStandardMaterial({ color: "#8a9a72", roughness: 0.25, transparent: true, opacity: 0.5 }));
        ring.rotation.x = Math.PI / 2;
        ring.position.set(rx, 0.02, rz);
        R.add(ring);
      }
    }

    // ================= the MARKET (x −24..−6, z −36..−25) ============
    {
      const stall = (x: number, z: number, awn: string) => {
        // 4 posts + slanted awning + counter + crates of fish.
        // v4 REWORK (user review — "banyak kayu yang ga nyambung
        // dengan atap"): the frame must CONNECT. The old posts were
        // all 2.3 m: the slanted awning left the back posts 0.4 m
        // SHORT of the slab and the front posts poking THROUGH it.
        // Now each post's height follows the awning slope so its
        // top MEETS the underside, purlins run under the slab along
        // X over the post tops, and sloped side beams tie the post
        // tops together along Z.
        const topAt = (pz: number) => 2.45 - Math.sin(0.28) * pz - 0.02;
        for (const [px, pz] of [[-1.5, -1.0], [1.5, -1.0], [-1.5, 1.0], [1.5, 1.0]] as const) {
          const h = topAt(pz);
          const post = new THREE.CylinderGeometry(0.05, 0.06, h, 8);
          b.add(post, woodDarkM, new THREE.Matrix4().makeTranslation(x + px, h / 2, z + pz));
        }
        for (const pz of [-1.0, 1.0]) { // purlins under the awning, along X
          b.add(boxGeo(V(x - 1.62, topAt(pz) - 0.075, z + pz - 0.05), V(x + 1.62, topAt(pz) + 0.005, z + pz + 0.05), 1), woodDarkM);
        }
        for (const px of [-1.5, 1.5]) { // sloped side beams along Z
          const bm = new THREE.Matrix4().makeRotationX(0.28).setPosition(x + px, 2.39, z);
          b.add(boxGeo(V(-0.05, -0.045, -1.12), V(0.05, 0.045, 1.12), 1), woodDarkM, bm);
        }
        const awnM = new THREE.Matrix4().makeRotationX(0.28).setPosition(x, 2.45, z);
        b.add(boxGeo(V(-1.9, -0.04, -1.5), V(1.9, 0.04, 1.5), 1), lam("abAwn" + x, () => ({ color: awn })), awnM);
        b.add(boxGeo(V(x - 1.6, 0.45, z + 0.55), V(x + 1.6, 0.95, z + 1.05), 1), woodM);      // counter
        b.add(boxGeo(V(x - 1.6, 0, z + 0.6), V(x + 1.6, 0.45, z + 1.0), 1), woodDarkM);
        for (let i = 0; i < 3; i++) { // fish crates on the counter
          b.add(boxGeo(V(x - 1.3 + i * 1.0, 0.95, z + 0.62), V(x - 0.5 + i * 1.0, 1.12, z + 0.98), 1), woodDarkM);
          for (let j = 0; j < 3; j++) { // silver fish in the crate
            const fish = new THREE.SphereGeometry(0.09, 10, 8);
            const fm = new THREE.Matrix4().makeScale(0.45, 0.4, 1.5)
              .setPosition(x - 1.12 + i * 1.0 + j * 0.17, 1.13, z + 0.80);
            b.add(fish, lam("abFish" + i + j, () => ({ color: "#9fb4bc" })), fm);
          }
        }
        // woven baskets on the ground in front
        for (let i = 0; i < 2; i++) {
          const bk = new THREE.CylinderGeometry(0.26, 0.20, 0.34, 12);
          b.add(bk, lam("abBasket" + x + i, () => ({ color: "#8a6f42" })),
            new THREE.Matrix4().makeTranslation(x - 0.9 + i * 1.7, 0.17, z + 1.9));
        }
      };
      stall(-19.5, -30.5, "#a03a30");
      stall(-14.0, -31.0, "#2e6f79");
      stall(-8.5, -30.5, "#c9a83c");
      // the hanging scale at the middle stall (L04's prop, set version)
      // v4: the beam is shorter and BRACED back to its post — the old
      // 1 m cantilever read as a block floating in mid-air.
      const hookPost = new THREE.CylinderGeometry(0.04, 0.05, 2.2, 8);
      b.add(hookPost, woodDarkM, new THREE.Matrix4().makeTranslation(-12.2, 1.1, -29.6));
      b.add(boxGeo(V(-12.2, 2.12, -29.6), V(-11.55, 2.2, -29.5), 1), woodDarkM);
      const brace = new THREE.CylinderGeometry(0.025, 0.025, 0.85, 6);
      b.add(brace, woodDarkM, new THREE.Matrix4().makeRotationZ(-0.83).setPosition(-11.9, 1.87, -29.55));
    }

    // ================= STILT HOUSES ===================================
    const stiltHouse = (x: number, z: number, w: number, d: number, wallMat: THREE.Material, big: boolean) => {
      const F = 2.0; // floor height
      for (const [px, pz] of [[-w / 2 + 0.3, -d / 2 + 0.3], [w / 2 - 0.3, -d / 2 + 0.3], [-w / 2 + 0.3, d / 2 - 0.3], [w / 2 - 0.3, d / 2 - 0.3], [0, 0]] as const) {
        const st = new THREE.CylinderGeometry(0.09, 0.11, F, 8);
        b.add(st, woodDarkM, new THREE.Matrix4().makeTranslation(x + px, F / 2, z + pz));
      }
      b.add(boxGeo(V(x - w / 2, F, z - d / 2), V(x + w / 2, F + 0.12, z + d / 2), 1), plankM); // floor
      b.add(boxGeo(V(x - w / 2, F + 0.12, z - d / 2), V(x + w / 2, F + 1.55, z - d / 2 + 0.08), 1), wallMat); // back wall
      b.add(boxGeo(V(x - w / 2, F + 0.12, z + d / 2 - 0.08), V(x + w / 2, F + 1.55, z + d / 2), 1), wallMat); // front wall
      b.add(boxGeo(V(x - w / 2, F + 0.12, z - d / 2), V(x - w / 2 + 0.08, F + 1.55, z + d / 2), 1), wallMat);
      b.add(boxGeo(V(x + w / 2 - 0.08, F + 0.12, z - d / 2), V(x + w / 2, F + 1.55, z + d / 2), 1), wallMat);
      // door + window dark insets on the front (south) wall
      b.add(boxGeo(V(x - 0.45, F + 0.12, z + d / 2 - 0.02), V(x + 0.45, F + 1.35, z + d / 2 + 0.02), 1), woodDarkM);
      b.add(boxGeo(V(x + w / 2 - 1.3, F + 0.6, z + d / 2 - 0.02), V(x + w / 2 - 0.5, F + 1.3, z + d / 2 + 0.02), 1),
        lam("abWin" + x, () => ({ color: "#2c3844" })));
      // roof: v4 — a true GABLE. The old pair of slabs sloped AWAY
      // from each other (a butterfly valley): a slot of open sky
      // over the middle of the house, and the back slab read as a
      // pale panel floating in the sky from the yard cameras. Now
      // the ridge runs along X at the house centre, both slabs
      // slope DOWN to the wall tops, a ridge cap closes the peak,
      // top plates run along the wall tops, and stepped gable
      // panels close both ends (each step's top stays under the
      // slab line at its own depth).
      const eaveY = F + 1.62, slabL = 2.9;
      const ridgeY = eaveY + slabL * Math.sin(0.5);
      for (const sgn of [-1, 1]) {
        const rm = new THREE.Matrix4().makeRotationX(sgn * 0.5)
          .setPosition(x, (eaveY + ridgeY) / 2, z + sgn * (slabL / 2) * Math.cos(0.5));
        b.add(boxGeo(V(-w / 2 - 0.4, -0.06, -slabL / 2), V(w / 2 + 0.4, 0.06, slabL / 2), 1), roofM, rm);
      }
      b.add(boxGeo(V(x - w / 2 - 0.42, ridgeY - 0.03, z - 0.13), V(x + w / 2 + 0.42, ridgeY + 0.05, z + 0.13), 1), woodDarkM);
      b.add(boxGeo(V(x - w / 2, F + 1.53, z - d / 2 - 0.02), V(x + w / 2, F + 1.68, z - d / 2 + 0.10), 1), woodDarkM);
      b.add(boxGeo(V(x - w / 2, F + 1.53, z + d / 2 - 0.10), V(x + w / 2, F + 1.68, z + d / 2 + 0.02), 1), woodDarkM);
      for (const sx of [-1, 1]) {
        const gx = sx < 0 ? x - w / 2 : x + w / 2 - 0.09;
        b.add(boxGeo(V(gx, F + 1.55, z - d / 2 + 0.12), V(gx + 0.09, F + 1.85, z + d / 2 - 0.12), 1), wallMat);
        b.add(boxGeo(V(gx, F + 1.85, z - 1.0), V(gx + 0.09, F + 2.38, z + 1.0), 1), wallMat);
        b.add(boxGeo(V(gx, F + 2.38, z - 0.45), V(gx + 0.09, F + 2.68, z + 0.45), 1), wallMat);
      }
      // THE STAIRS: wooden steps descending SOUTH from the door to
      // the bank — the slime lives on these (see below).
      // v4 REBUILD (user review — "tangganya juga ga nyambung"):
      // the old steps were separate planks with AIR GAPS between
      // them (0.48 deep on a 0.567 pitch), no stringers, posts
      // poking through at random heights, a rail ending in mid-air,
      // and a 0.4 m void between the door and the first step. Now:
      // a LANDING board bridges floor → first step, the steps
      // OVERLAP on two STRINGERS running unbroken from the landing
      // to the ground, and the rail posts land exactly on the rail.
      const steps = big ? 7 : 6;
      const topY = F + 0.08, botY = 0.16, zTop = z + d / 2 + 0.28, run = 3.3;
      const sAng = Math.atan2(topY - botY, run);
      b.add(boxGeo(V(x - 0.55, topY - 0.08, z + d / 2 - 0.06), V(x + 0.55, topY + 0.02, zTop + 0.34), 1), plankM);
      for (let i = 0; i < steps; i++) {
        const t = i / (steps - 1);
        const sy = topY - t * (topY - botY);
        const sz = zTop + t * run;
        const dep = run / (steps - 1) + 0.10;
        b.add(boxGeo(V(x - 0.55, sy - 0.09, sz - dep / 2), V(x + 0.55, sy, sz + dep / 2), 1), plankM);
        if (i % 2 === 0 || i === steps - 1) { // rail posts, footed ON the steps
          const post = new THREE.CylinderGeometry(0.04, 0.05, 0.85, 8);
          b.add(post, woodDarkM, new THREE.Matrix4().makeTranslation(x + 0.62, sy + 0.40, sz));
        }
      }
      for (const sx of [-0.50, 0.50]) { // stringers under the steps
        const sm = new THREE.Matrix4().makeRotationX(sAng)
          .setPosition(x + sx, (topY + botY) / 2, zTop + run / 2);
        b.add(boxGeo(V(-0.035, -0.36, -run / 2 - 0.30), V(0.035, -0.10, run / 2 + 0.30), 1), woodDarkM, sm);
      }
      // the handrail: parallel to the slope, its ends landing on
      // the top and bottom posts
      const railLen = Math.hypot(run, topY - botY) + 0.30;
      const rail = new THREE.CylinderGeometry(0.03, 0.03, railLen, 8);
      const railM = new THREE.Matrix4().makeRotationX(Math.atan2(run, -(topY - botY)))
        .setPosition(x + 0.62, (topY + botY) / 2 + 0.85, zTop + run / 2);
      b.add(rail, woodDarkM, railM);
      return { stairX: x, stairTopZ: zTop, steps };
    };
    stiltHouse(-15, -12, 5.4, 4.2, wallM, true);   // Rizal & Sari
    stiltHouse(17, -10, 4.4, 3.6, wall2M, false); // Pak Roni

    // ================= the JETTY (x 5.1..6.9, z −1..+17) ==============
    {
      b.add(boxGeo(V(5.1, 0.42, -1), V(6.9, 0.55, 17), 1), plankM); // deck
      for (let i = 0; i < 6; i++) {
        for (const px of [5.3, 6.7]) {
          const post = new THREE.CylinderGeometry(0.07, 0.09, 1.6, 8);
          b.add(post, woodDarkM, new THREE.Matrix4().makeTranslation(px, -0.2, -0.5 + i * 3.4));
        }
      }
      // mooring post + rope coil at the far end
      const mp = new THREE.CylinderGeometry(0.06, 0.07, 1.1, 8);
      b.add(mp, woodDarkM, new THREE.Matrix4().makeTranslation(6.6, 1.0, 16.2));
      const coil = new THREE.TorusGeometry(0.16, 0.045, 8, 18);
      b.add(coil, lam("abRope", () => ({ color: "#8a6f42" })),
        new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(5.6, 0.60, 15.6));
      // two small moored perahu alongside (dressing hulls)
      const moored = (x: number, z: number, yaw: number, col: string) => {
        const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
        const add = (geo: THREE.BufferGeometry, mat: THREE.Material, local: THREE.Matrix4) =>
          b.add(geo, mat, m.clone().multiply(local));
        add(boxGeo(V(-1.9, 0.02, -0.42), V(1.9, 0.10, 0.42), 1), lam("abMoored" + x, () => ({ color: col })), new THREE.Matrix4());
        add(boxGeo(V(-1.9, 0.10, -0.48), V(1.9, 0.42, -0.40), 1), lam("abMoored" + x, () => ({ color: col })), new THREE.Matrix4());
        add(boxGeo(V(-1.9, 0.10, 0.40), V(1.9, 0.42, 0.48), 1), lam("abMoored" + x, () => ({ color: col })), new THREE.Matrix4());
        add(boxGeo(V(-0.4, 0.10, -0.4), V(0.4, 0.20, 0.4), 1), woodM, new THREE.Matrix4());
      };
      moored(3.4, 12.5, 0.15, "#6e5136");
      moored(9.2, 21, -0.3, "#54748e");
    }

    // ================= bank dressing: trees, bushes, houses ==========
    {
      const tree = (x: number, z: number, s: number) => {
        const tr = new THREE.CylinderGeometry(0.10 * s, 0.15 * s, 2.2 * s, 8);
        b.add(tr, trunkM, new THREE.Matrix4().makeTranslation(x, 1.1 * s, z));
        const flat = new THREE.Matrix4().makeScale(1, 0.78, 1);
        const c1 = new THREE.SphereGeometry(1.5 * s, 12, 10);
        b.add(c1, leafM, flat.clone().setPosition(x, 3.1 * s, z));
        const c2 = new THREE.SphereGeometry(0.95 * s, 10, 8);
        b.add(c2, leafDarkM, flat.clone().setPosition(x + 0.9 * s, 3.7 * s, z + 0.3));
      };
      tree(-26, -20, 1.2); tree(-4, -22, 1.0); tree(11, -20, 1.15); tree(24, -18, 1.05);
      tree(-24, -40, 1.3); tree(2, -42, 1.1); tree(26, -38, 1.25); tree(-30, -8, 0.95);
      // background houses along the north bank (v4: gable roofs —
      // the old slabs sloped apart leaving an open slot over the
      // middle, same butterfly bug as the hero houses)
      for (const [hx, hz, hw] of [[-24, -42, 5], [-6, -43, 6], [8, -42, 5], [22, -41, 6]] as const) {
        b.add(boxGeo(V(hx - hw / 2, 0, hz - 2), V(hx + hw / 2, 2.4, hz + 2), 1), wallM);
        const rr = new THREE.Matrix4().makeRotationX(-0.5).setPosition(hx, 2.95, hz - 1.0);
        b.add(boxGeo(V(-hw / 2 - 0.3, -0.05, -1.6), V(hw / 2 + 0.3, 0.05, 1.1), 1), roofM, rr);
        const rr2 = new THREE.Matrix4().makeRotationX(0.5).setPosition(hx, 2.95, hz + 1.0);
        b.add(boxGeo(V(-hw / 2 - 0.3, -0.05, -1.1), V(hw / 2 + 0.3, 0.05, 1.6), 1), roofM, rr2);
      }
      // grass tufts on the bank
      for (let i = 0; i < 46; i++) {
        const x = -40 + rnd() * 80, z = -24 + rnd() * 26;
        if (x > -25 && x < -5 && z > -37 && z < -24) continue; // keep the market clear
        const s = 0.13 + rnd() * 0.2;
        const cone = new THREE.ConeGeometry(s * 0.5, s * 2.1, 5);
        b.add(cone, i % 2 ? leafDarkM : leafM,
          new THREE.Matrix4().makeRotationZ((rnd() - 0.5) * 0.3).setPosition(x, s * 0.95, z));
      }
      // far-bank tree line
      for (let i = 0; i < 16; i++) {
        const x = -70 + i * 9 + rnd() * 3;
        const c = new THREE.SphereGeometry(3.2 + rnd() * 1.6, 10, 8);
        b.add(c, farLeafM, new THREE.Matrix4().makeScale(1, 0.8, 1).setPosition(x, 3.4, 88 + rnd() * 3));
      }
    }
    b.build(R);

    // ================= the distant BRIDGE (x −52) =====================
    {
      const bridge = new THREE.Group();
      const conc = new THREE.MeshStandardMaterial({ color: "#525c66", roughness: 0.9 });
      const deck = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 78), conc);
      deck.position.set(0, 7.4, 0);
      bridge.add(deck);
      for (const tz of [-16, 16]) {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(1.2, 12, 1.2), conc);
        tower.position.set(0, 6, tz);
        bridge.add(tower);
      }
      // FAR EAST (x +85, behind every boat/market camera): at x −52
      // AND at x −78 its towers sat exactly on the jumpscare
      // camera's westward sightline and read as a glowing CROSS
      // against the magrib glow (Fase A smoke check, two rounds).
      // West of the set is the sunset — nothing tall may stand there.
      bridge.position.set(85, 0, 48);
      R.add(bridge);
    }

    // ================= the HERO BOAT (own group) ======================
    {
      const wood = new THREE.MeshStandardMaterial({ color: "#6e5136", roughness: 0.9 });
      const woodD = new THREE.MeshStandardMaterial({ color: "#4f3a24", roughness: 0.95 });
      const B = this.boat;
      // v4: bottom + floor narrowed — their edges sat proud of the
      // flared hull line and read as stray rectangles at the
      // waterline (audit find)
      const bottom = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 0.86), woodD);
      bottom.position.set(0, -0.06, 0); bottom.castShadow = true;
      B.add(bottom);
      // freeboard tuned to the SEATED actor (the Ep.14 rule —
      // geometry fits the actor, not the reverse): floor top y 0.06
      // local (0.12 world), bench top y 0.625 local = actor group
      // y (0.12) + 0.51 seat height; gunwale rim just above the bench.
      for (const s of [-1, 1]) { // side planks, flaring outward
        const side = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.68, 0.05), wood);
        side.position.set(0, 0.32, s * 0.50);
        side.rotation.x = s * 0.22;
        side.castShadow = true;
        B.add(side);
        const rim = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.05, 0.09), woodD);
        rim.position.set(0, 0.68, s * 0.57);
        B.add(rim);
      }
      for (const s of [-1, 1]) { // bow/stern caps
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.9), wood);
        cap.position.set(s * 2.18, 0.30, 0);
        cap.rotation.z = -s * 0.30;
        cap.castShadow = true;
        B.add(cap);
      }
      const floor = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.04, 0.80), woodD);
      floor.position.set(0, 0.04, 0);
      B.add(floor);
      for (const bx of [-1.1, 0.75]) { // cross benches (top y 0.625 local)
        const bench = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.92), wood);
        bench.position.set(bx, 0.60, 0);
        bench.castShadow = true;
        B.add(bench);
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.52, 0.72), woodD);
        leg.position.set(bx, 0.32, 0);
        B.add(leg);
      }
      const paddle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.5, 8), woodD);
      paddle.rotation.z = 1.25; paddle.rotation.x = 0.2;
      paddle.position.set(-1.7, 0.35, -0.3);
      B.add(paddle);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.14), woodD);
      blade.rotation.z = 1.25;
      blade.position.set(-2.32, 0.62, -0.42);
      B.add(blade);
      B.position.set(2.5, 0.06, 30);
      B.rotation.y = -0.10;
      R.add(B);
    }

    // ================= SLIME dressing (glossy, always present) =======
    {
      const slimeM = new THREE.MeshStandardMaterial({ color: "#77813c", roughness: 0.10, metalness: 0.05 });
      const blob = (x: number, y: number, z: number, s: number) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(s, 12, 8), slimeM);
        m.scale.set(1.3, 0.32, 1);
        m.position.set(x, y, z);
        R.add(m);
      };
      // on Rizal's house stairs — v4: ON the rebuilt steps (centres
      // z −9.62…−6.32, tops 2.08…0.16); the old blobs floated in
      // mid-air beside the old stair line
      blob(-15.15, 1.125, -7.97, 0.16); blob(-14.85, 1.125, -7.90, 0.11);
      blob(-15.05, 0.805, -7.42, 0.13);
      // on Roni's stairs (centres z −7.92…−4.62, tops 2.08…0.16)
      blob(17.1, 0.933, -5.94, 0.13); blob(16.9, 0.165, -4.62, 0.10);
      // on the jetty planks (key-3's verification point)
      blob(6.25, 0.565, 11.5, 0.15); blob(6.05, 0.565, 11.75, 0.09); blob(6.45, 0.565, 11.3, 0.08);
    }

    // ---- NOINK cards: market board, sun glow, stars ------------------
    const addCard = (mesh: THREE.Mesh) => { mesh.layers.set(NOINK); mesh.frustumCulled = false; R.add(mesh); return mesh; };
    const board = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.6),
      new THREE.MeshBasicMaterial({ map: boardTex("abBoardPasar", "PASAR IKAN", "SUNGAI MUSI"), fog: false }));
    board.position.set(-14, 3.3, -34.6);
    addCard(board);
    for (const px of [-16.8, -11.2]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.0, 8), std2("#54402a"));
      post.position.set(px, 1.5, -34.6);
      R.add(post);
    }
    this.sunGlow = new THREE.Mesh(new THREE.PlaneGeometry(46, 46),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.5, 0.42, 0.3), fog: false, side: THREE.DoubleSide }));
    addCard(this.sunGlow);
    {
      const n = 320, pos = new Float32Array(n * 3);
      let sd = 13;
      const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      for (let i = 0; i < n; i++) {
        const a = rn() * Math.PI * 2, e = 0.15 + rn() * 1.3, rr = 170;
        pos[i * 3] = Math.cos(a) * Math.cos(e) * rr;
        pos[i * 3 + 1] = Math.sin(e) * rr * 0.55;
        pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * rr;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: new THREE.Color(0.55, 0.65, 0.85), size: 0.65, fog: false, transparent: true, opacity: 0.85 }));
      pts.layers.set(NOINK); pts.frustumCulled = false;
      this.stars = pts;
      R.add(pts);
    }
  }

  update(_f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    // v4: the slow river drift (see driftT) — a barely-there crawl
    // of the ripple texture; keeps water shots from reading frozen
    if (this.waterMat?.map) {
      this.waterMat.map.offset.set(this.driftT * 0.0008, this.driftT * 0.0005);
    }
    const c = this.epCam ?? { pos: [0, 2.2, -20] as [number, number, number], look: [0, 1.3, -30] as [number, number, number], fov: 50 };
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    cam.fov = c.fov; cam.near = 0.15; cam.far = 360; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const sc = this.key.shadow.camera;
    sc.left = -50; sc.right = 50; sc.top = 60; sc.bottom = -60; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
    this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.03;

    switch (this.rig) {
      case "PAGI": { // bright morning: low warm-east sun, pale blue sky
        TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.18;
        this.key.position.set(34, 16, -18); this.key.target.position.set(0, 0, 4);
        this.key.color.set("#ffe9c4"); this.key.intensity = 2.4;
        this.hemi.intensity = 1.0; this.hemi.color.set("#c3d8ee"); this.hemi.groundColor.set("#5f584c");
        TONE.uLitCol.value.set(1.04, 1.01, 0.96); TONE.uShadeCol.value.set(0.52, 0.56, 0.62); TONE.uShadeLift.value.set(0.19, 0.19, 0.18);
        TONE.uBounce.value.set(0.05, 0.05, 0.04);
        this.fog.color.set("#bccfde"); this.fog.near = 55; this.fog.far = 200;
        scene.background = new THREE.Color("#b4cfe6");
        this.lampJetty.intensity = 0; this.lampHouse.intensity = 0;
        this.stars.visible = false;
        this.sunGlow.visible = false;
        break;
      }
      case "SIANG": { // bright noon: high sun, true colours
        TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.18;
        this.key.position.set(18, 40, -14); this.key.target.position.set(0, 0, 0);
        this.key.color.set("#fff1da"); this.key.intensity = 2.6;
        this.hemi.intensity = 1.05; this.hemi.color.set("#bcd6f2"); this.hemi.groundColor.set("#6a5f4c");
        TONE.uLitCol.value.set(1.05, 1.02, 0.98); TONE.uShadeCol.value.set(0.55, 0.58, 0.62); TONE.uShadeLift.value.set(0.20, 0.20, 0.19);
        TONE.uBounce.value.set(0.06, 0.05, 0.04);
        this.fog.color.set("#c3d3e2"); this.fog.near = 60; this.fog.far = 220;
        scene.background = new THREE.Color("#a8c8e4");
        this.lampJetty.intensity = 0; this.lampHouse.intensity = 0;
        this.stars.visible = false;
        this.sunGlow.visible = false;
        break;
      }
      case "SORE": { // warm afternoon: sun lower from the west, long light on the water
        TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.20;
        this.key.position.set(-30, 14, -6); this.key.target.position.set(2, 0.5, 24);
        this.key.color.set("#ffc078"); this.key.intensity = 2.6;
        this.hemi.intensity = 1.0; this.hemi.color.set("#a8b4d4"); this.hemi.groundColor.set("#4c4030");
        TONE.uLitCol.value.set(1.08, 0.94, 0.74); TONE.uShadeCol.value.set(0.44, 0.44, 0.56); TONE.uShadeLift.value.set(0.18, 0.17, 0.18);
        TONE.uBounce.value.set(0.05, 0.04, 0.03);
        this.fog.color.set("#8a7a86"); this.fog.near = 45; this.fog.far = 180;
        scene.background = new THREE.Color("#7d748e");
        this.lampJetty.intensity = 0; this.lampHouse.intensity = 0;
        this.stars.visible = false;
        this.sunGlow.visible = true;
        this.sunGlow.position.set(-85, 9, 44);
        this.sunGlow.lookAt(0, 2, 10);
        (this.sunGlow.material as THREE.MeshBasicMaterial).color.setRGB(0.44, 0.27, 0.11);
        break;
      }
      case "MAGRIB": { // the peak: orange sky fading, sun at the
        // horizon in the west, the river gone amber-violet; faces
        // stay READABLE (fill in eworld15 carries the close-ups)
        TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.24;
        this.key.position.set(-36, 5, 2); this.key.target.position.set(2, 0.6, 28);
        this.key.color.set("#ff7a30"); this.key.intensity = 2.2;
        this.hemi.intensity = 0.78; this.hemi.color.set("#7a5a78"); this.hemi.groundColor.set("#2e2018");
        TONE.uLitCol.value.set(1.12, 0.82, 0.58); TONE.uShadeCol.value.set(0.34, 0.30, 0.48); TONE.uShadeLift.value.set(0.16, 0.15, 0.18);
        TONE.uBounce.value.set(0.04, 0.03, 0.03);
        this.fog.color.set("#4a3040"); this.fog.near = 26; this.fog.far = 135;
        scene.background = new THREE.Color("#38283e");
        this.lampJetty.intensity = 2.2; this.lampHouse.intensity = 1.6;
        this.stars.visible = false;
        this.sunGlow.visible = true;
        this.sunGlow.position.set(-88, 4, 40);
        this.sunGlow.lookAt(0, 2, 10);
        (this.sunGlow.material as THREE.MeshBasicMaterial).color.setRGB(0.55, 0.27, 0.10);
        break;
      }
      case "MALAM": { // the row home: cold moon, jetty + house lamps warm
        TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.20;
        this.key.position.set(22, 30, -20); this.key.target.position.set(0, 0.4, 10);
        this.key.color.set("#aebfff"); this.key.intensity = 1.3;
        this.hemi.intensity = 1.05; this.hemi.color.set("#3d5076"); this.hemi.groundColor.set("#181410");
        TONE.uLitCol.value.set(0.88, 0.95, 1.18); TONE.uShadeCol.value.set(0.27, 0.32, 0.5); TONE.uShadeLift.value.set(0.11, 0.12, 0.17);
        TONE.uBounce.value.set(0.03, 0.03, 0.04);
        this.fog.color.set("#0a0e18"); this.fog.near = 18; this.fog.far = 110;
        scene.background = new THREE.Color("#060a14");
        this.lampJetty.intensity = 3.2; this.lampHouse.intensity = 2.4;
        this.stars.visible = true;
        this.sunGlow.visible = false;
        break;
      }
    }
    scene.fog = this.fog;
    return new THREE.Vector3(...this.focus);
  }
}

/** small helper so posts can be plain standard materials. */
const std2 = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
