// Bus Hantu set world (Ep.14) — Terminal Banyuwangi (SIANG), the
// roadside halte (SENJA), the ghost bus interior (MALAM), and
// Terminal Purabaya (PAGI), built on the Ep.13 mworld systems
// (layang Batch/lam two-tone materials, TONE rig, canvas textures).
// This episode is NOT all-night (the user's standing rule): the
// world carries FOUR light rigs — SIANG / SENJA / MALAM / PAGI —
// switched per shot by the episode driver (world.rig).
// Geography (metres):
//   TERMINAL (z −64..−32): facade along z −50 facing south, canopy
//   to z −43, loket counter at (−3, −46), benches under the canopy,
//   a colourful REGULAR bus parked west (−9, −45), the board
//   "TERMINAL BANYUWANGI" west, a "PURABAYA" board east (9, −44) —
//   the same set redressed by camera position for the morning
//   arrival (Fase-A scope; the boards anchor which terminal it is).
//   ROADSIDE (z −26..−8): asphalt road along x at z −20..−14, the
//   halte pole at (2.5, −13.2), a big shade tree, grass verges.
//   THE BUS (z +24..+36, its own ground apron): an old faded
//   blue-white bus, NO logo. Floor at y 0.55; cabin x −1.25..+1.25;
//   driver front-left at (−0.62, 26.2) facing −z; five seat rows
//   z 28.2 / 29.4 / 30.6 / 31.8 / 33.0, pairs at x ±0.40 (aisle)
//   and ±0.88 (window); door front-left; rearview mirror over the
//   windshield. The bus cluster casts NO shadows (its own Batch),
//   so the senja key rakes through the window openings into the
//   cabin; cabin dome lights carry the MALAM rig.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../layang/build";
import { ctex } from "../layang/paint";
import { TONE } from "../layang/shade";
import { NOINK } from "../layang/ink";

export type BusRig = "SIANG" | "SENJA" | "MALAM" | "PAGI";

// ---------------- canvas textures ----------------
const concreteTex = () => ctex("bhConcrete", 1024, 1024, (g, r) => {
  g.fillStyle = "#9a958a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 7000; i++) {
    const v = r() * 26 - 13;
    g.fillStyle = `rgba(${128 + v},${124 + v},${114 + v},${0.13 + r() * 0.18})`;
    g.fillRect(r() * 1024, r() * 1024, 3.5, 3.5);
  }
  g.strokeStyle = "rgba(70,66,60,0.5)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, 1024); g.stroke();
    g.beginPath(); g.moveTo(0, i * 256); g.lineTo(1024, i * 256); g.stroke();
  }
});
const asphaltTex = () => ctex("bhAsphalt", 1024, 1024, (g, r) => {
  g.fillStyle = "#3f4145"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 8000; i++) {
    const v = r() * 22 - 11;
    g.fillStyle = `rgba(${86 + v},${88 + v},${92 + v},${0.12 + r() * 0.2})`;
    g.fillRect(r() * 1024, r() * 1024, 2.5, 2.5);
  }
});
const grassTex = () => ctex("bhGrass", 1024, 1024, (g, r) => {
  g.fillStyle = "#2c4023"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 7000; i++) {
    const v = r() * 26 - 10;
    g.fillStyle = `rgba(${70 + v},${104 + v},${50 + v},${0.15 + r() * 0.22})`;
    g.fillRect(r() * 1024, r() * 1024, 2.5, 5 + r() * 7);
  }
});
const glowTex = () => ctex("bhGlow", 256, 256, (g) => {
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
const halteTex = () => ctex("bhHalte", 256, 256, (g) => {
  g.fillStyle = "#274b63"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#f2e9d2"; g.textAlign = "center";
  g.font = "bold 74px sans-serif";
  g.fillText("HALTE", 128, 108);
  g.font = "bold 40px sans-serif"; g.fillStyle = "#c9a86a";
  g.fillText("BUS", 128, 176);
});

// ---------------- the world ----------------
export class BusWorld {
  root = new THREE.Group();
  private hemi: THREE.HemisphereLight; private key: THREE.DirectionalLight;
  private stars: THREE.Points;
  private sunGlow: THREE.Mesh;
  private fog = new THREE.Fog("#0a0e18", 16, 95);
  private domeA = new THREE.PointLight("#ffb45e", 0, 7, 1.8);
  private domeB = new THREE.PointLight("#ffb45e", 0, 7, 1.8);
  /** episode-settable states (driven by eworld14 per frame) */
  rig: BusRig = "SIANG";
  epCam: { pos: [number, number, number]; look: [number, number, number]; fov: number } | null = null;
  focus: [number, number, number] = [0, 1.2, 10];
  cInf = 4;
  /** v3 repair (defect 4): the rearview mirror is a LIVE reflection —
   * the episode passes its WebGLRenderer here and flags the frames
   * where the mirror beat plays; update() then renders the scene once
   * per frame from the camera position mirrored across the mirror
   * plane (z 24.70) into a small render target textured onto the
   * mirror card (horizontally flipped = true mirror handedness, near
   * plane clipped at the mirror plane so the bus front can't leak in).
   * The mirror card sits on the NOINK layer and the virtual camera
   * only enables layer 0, so the mirror never sees itself. */
  gl: THREE.WebGLRenderer | null = null;
  mirrorLive = false;
  /** where the mirror is AIMED (v3): a rearview mirror is angled by
   * its driver — for the L21 beat it is angled at Bagas, exactly as
   * the narration says ("di spion, matanya mengawasi Bagas"). The
   * episode sets this to Bagas's position; the RT camera then frames
   * him in the reflection instead of sampling the whole cabin. */
  mirrorTarget: [number, number, number] | null = null;
  private mirrorMesh: THREE.Mesh | null = null;
  private mirrorMat: THREE.MeshBasicMaterial | null = null;
  private mirrorRT: THREE.WebGLRenderTarget | null = null;
  private mirrorCam = new THREE.PerspectiveCamera(50, 512 / 212, 0.3, 90);

  constructor() {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#bcd6f2", "#5a5148", 1.0);
    this.key = new THREE.DirectionalLight("#fff2dd", 2.4);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.key, this.key.target);
    this.domeA.position.set(0, 2.62, 28.4);
    this.domeB.position.set(0, 2.62, 32.6);
    R.add(this.domeA, this.domeB);

    // ---- materials ----
    const concreteM = lam("bhConcreteM", () => ({ map: concreteTex() }));
    const asphaltM = lam("bhAsphaltM", () => ({ map: asphaltTex() }));
    const grassM = lam("bhGrassM", () => ({ map: grassTex() }));
    const wallM = lam("bhWallM", () => ({ color: "#cfc4ae" }));       // terminal cream
    const wallLowM = lam("bhWallLowM", () => ({ color: "#7fa3c4" })); // terminal blue band
    const roofM = lam("bhRoofM", () => ({ color: "#6e4a38" }));
    const woodM = lam("bhWoodM", () => ({ color: "#7a5a38" }));
    const woodDarkM = lam("bhWoodDarkM", () => ({ color: "#54402a" }));
    const metalM = lam("bhMetalM", () => ({ color: "#5a6068" }));
    const trunkM = lam("bhTrunkM", () => ({ color: "#4e3a28" }));
    const leafM = lam("bhLeafM", () => ({ color: "#2c5a2a" }));
    const leafDarkM = lam("bhLeafDarkM", () => ({ color: "#22451f" }));

    const b = new Batch();
    let seed = 41;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

    // ================= TERMINAL ground ==============================
    b.add(boxGeo(V(-30, -0.04, -64), V(30, 0, -32), 3), concreteM);
    b.add(boxGeo(V(-30, -0.03, -33), V(30, 0.005, -26), 3), asphaltM); // the apron road

    // ================= TERMINAL building (facade z −50) ==============
    {
      // back wall + blue lower band + side returns
      b.add(boxGeo(V(-14, 0, -50.6), V(14, 4.4, -50), 1), wallM);
      b.add(boxGeo(V(-14, 0, -50.05), V(14, 1.1, -49.95), 1), wallLowM);
      b.add(boxGeo(V(-14.4, 0, -50), V(-14, 4.4, -43), 1), wallM);
      b.add(boxGeo(V(14, 0, -50), V(14.4, 4.4, -43), 1), wallM);
      // window/door dark insets on the facade
      for (const wx of [-11, -7.5, 3.5, 7, 10.5]) {
        b.add(boxGeo(V(wx, 1.5, -49.98), V(wx + 2.0, 3.1, -49.9), 1), lam("bhWin" + wx, () => ({ color: "#2c3844" })));
      }
      b.add(boxGeo(V(-1.2, 0, -49.98), V(1.2, 3.0, -49.9), 1), lam("bhDoorM", () => ({ color: "#3a3230" })));
      // canopy: slab on columns, from the facade out to z −43
      b.add(boxGeo(V(-14.4, 3.55, -50.4), V(14.4, 3.75, -42.6), 1), roofM);
      // v3 repair (defect 2): the old x=0 column bisected Bagas in
      // nearly every T_PAIR/T_LOKET shot and the x=6.5 column stood
      // THROUGH his Purabaya post — both shifted off every sightline.
      for (const cx of [-13, -6.5, 3.4, 5.2, 13]) {
        const col = new THREE.CylinderGeometry(0.09, 0.11, 3.55, 10);
        b.add(col, metalM, new THREE.Matrix4().makeTranslation(cx, 1.78, -43.2));
      }
      // benches under the canopy
      for (const bx of [-9, -3.5, 3.5, 9]) {
        b.add(boxGeo(V(bx - 1.1, 0.44, -46.6), V(bx + 1.1, 0.52, -46.1), 1), woodM);
        b.add(boxGeo(V(bx - 1.1, 0.62, -46.75), V(bx + 1.1, 1.0, -46.68), 1), woodM);
        for (const s of [-1, 1]) b.add(boxGeo(V(bx + s * 0.95, 0, -46.55), V(bx + s * 1.02, 0.44, -46.2), 1), woodDarkM);
      }
      // the LOKET (ticket booth) at (−3, −46): counter + window + rooflet
      b.add(boxGeo(V(-4.3, 0, -47.2), V(-1.7, 1.05, -44.9), 1), wallLowM);
      b.add(boxGeo(V(-4.3, 1.05, -47.2), V(-1.7, 1.13, -44.8), 1), woodDarkM);
      b.add(boxGeo(V(-4.3, 1.9, -47.2), V(-1.7, 2.6, -47.0), 1), wallM);
      for (const s of [-1, 1]) b.add(boxGeo(V(-3 + s * 1.22, 1.05, -47.15), V(-3 + s * 1.30, 1.9, -47.05), 1), wallM);
      b.add(boxGeo(V(-4.5, 2.6, -47.4), V(-1.5, 2.72, -44.6), 1), roofM);
      // a small kiosk east (6, −47)
      b.add(boxGeo(V(5.2, 0, -47.8), V(7.4, 2.2, -46.2), 1), woodM);
      b.add(boxGeo(V(5.0, 2.2, -48.0), V(7.6, 2.34, -46.0), 1), roofM);
      for (let i = 0; i < 4; i++) { // kiosk jars
        const jar = new THREE.CylinderGeometry(0.09, 0.10, 0.3, 10);
        b.add(jar, lam("bhJar" + i, () => ({ color: ["#b8542e", "#3e7a8a", "#c9a83c", "#7a9a4a"][i] })),
          new THREE.Matrix4().makeTranslation(5.6 + i * 0.42, 1.55, -46.35));
      }
      // lamp posts (geometry only; the rigs decide if they glow)
      for (const lx of [-11, 11]) {
        const post = new THREE.CylinderGeometry(0.05, 0.07, 4.4, 8);
        b.add(post, metalM, new THREE.Matrix4().makeTranslation(lx, 2.2, -40));
        b.add(boxGeo(V(lx - 0.28, 4.35, -40.15), V(lx + 0.28, 4.5, -39.85), 1), metalM);
      }
      // shade trees at the terminal edges
      const shadeTree = (x: number, z: number, s: number) => {
        const tr = new THREE.CylinderGeometry(0.11 * s, 0.16 * s, 2.3 * s, 8);
        b.add(tr, trunkM, new THREE.Matrix4().makeTranslation(x, 1.15 * s, z));
        const flat = new THREE.Matrix4().makeScale(1, 0.78, 1);
        const c1 = new THREE.SphereGeometry(1.6 * s, 12, 10);
        b.add(c1, leafM, flat.clone().setPosition(x, 3.3 * s, z));
        const c2 = new THREE.SphereGeometry(1.05 * s, 10, 8);
        b.add(c2, leafDarkM, flat.clone().setPosition(x + 1.0 * s, 3.9 * s, z + 0.3));
      };
      shadeTree(-17, -44, 1.15); shadeTree(17.5, -46, 1.05); shadeTree(-18, -34, 0.95);
    }

    // ================= the REGULAR bus (parked west, dressing) =======
    {
      const bx = -9.5, bz = -44.5, yaw = 0.06;
      const mtx = new THREE.Matrix4().makeRotationY(yaw).setPosition(bx, 0, bz);
      const add = (geo: THREE.BufferGeometry, m: THREE.Material, local: THREE.Matrix4) =>
        b.add(geo, m, mtx.clone().multiply(local));
      const cream = lam("bhRegCream", () => ({ color: "#d8cfb8" }));
      const red = lam("bhRegRed", () => ({ color: "#a03a30" }));
      add(boxGeo(V(-1.2, 0.35, -4.6), V(1.2, 1.45, 4.6), 1), red, new THREE.Matrix4());
      add(boxGeo(V(-1.2, 1.45, 4.6 - 9.2), V(1.2, 2.9, 4.6), 1), cream, new THREE.Matrix4());
      add(boxGeo(V(-1.22, 1.62, -4.4), V(1.22, 2.2, 4.4), 1), lam("bhRegGlass", () => ({ color: "#33424e" })), new THREE.Matrix4());
      add(boxGeo(V(-1.25, 2.9, -4.7), V(1.25, 3.05, 4.7), 1), cream, new THREE.Matrix4());
      for (const [wx, wz] of [[-1.15, -3.2], [1.15, -3.2], [-1.15, 3.2], [1.15, 3.2]] as const) {
        const wheel = new THREE.CylinderGeometry(0.44, 0.44, 0.18, 16);
        add(wheel, lam("bhRegWheel", () => ({ color: "#1d1d20" })),
          new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(wx, 0.44, wz));
      }
    }

    // ================= ROADSIDE (z −26..−8) ==========================
    b.add(boxGeo(V(-30, -0.04, -26), V(30, 0, -8), 3), grassM);
    b.add(boxGeo(V(-30, -0.02, -20.5), V(30, 0.012, -13.5), 3), asphaltM);
    // dashed centre line
    for (let i = 0; i < 9; i++) {
      b.add(boxGeo(V(-27 + i * 6.4, 0.013, -17.25), V(-24.6 + i * 6.4, 0.016, -16.75), 1),
        lam("bhDash" + i, () => ({ color: "#c9c2ae" })));
    }
    // halte pole at (2.5, −13.2)
    {
      const post = new THREE.CylinderGeometry(0.045, 0.055, 2.6, 8);
      b.add(post, metalM, new THREE.Matrix4().makeTranslation(2.5, 1.3, -13.2));
      b.add(boxGeo(V(2.08, 2.05, -13.26), V(2.92, 2.62, -13.14), 1), lam("bhHalteM", () => ({ color: "#274b63" })));
      // a waiting bench + a small shelter roof
      b.add(boxGeo(V(0.6, 0.44, -12.7), V(2.6, 0.52, -12.25), 1), woodM);
      for (const s of [-1, 1]) b.add(boxGeo(V(1.6 + s * 0.85, 0, -12.6), V(1.6 + s * 0.92, 0.44, -12.35), 1), woodDarkM);
      b.add(boxGeo(V(0.2, 2.5, -13.1), V(3.2, 2.6, -11.6), 1), roofM);
      for (const s of [-1, 1]) {
        const p = new THREE.CylinderGeometry(0.04, 0.05, 2.5, 8);
        b.add(p, metalM, new THREE.Matrix4().makeTranslation(0.45 + (s + 1) * 1.25, 1.25, -12.9));
      }
    }
    // the big roadside tree + bushes + grass tufts
    {
      const tr = new THREE.CylinderGeometry(0.16, 0.24, 3.0, 9);
      b.add(tr, trunkM, new THREE.Matrix4().makeTranslation(-4.5, 1.5, -11.5));
      const flat = new THREE.Matrix4().makeScale(1, 0.8, 1);
      const c1 = new THREE.SphereGeometry(2.3, 12, 10);
      b.add(c1, leafM, flat.clone().setPosition(-4.5, 4.4, -11.5));
      const c2 = new THREE.SphereGeometry(1.5, 10, 8);
      b.add(c2, leafDarkM, flat.clone().setPosition(-3.2, 5.1, -11.2));
      const c3 = new THREE.SphereGeometry(1.3, 10, 8);
      b.add(c3, leafDarkM, flat.clone().setPosition(-5.9, 4.9, -11.9));
      for (let i = 0; i < 40; i++) {
        const x = -26 + rnd() * 52, z = -25 + rnd() * 16;
        if (z > -21 && z < -13) continue; // keep the road clear
        const s = 0.14 + rnd() * 0.2;
        const cone = new THREE.ConeGeometry(s * 0.5, s * 2.1, 5);
        b.add(cone, i % 2 ? leafDarkM : leafM,
          new THREE.Matrix4().makeRotationZ((rnd() - 0.5) * 0.3).setPosition(x, s * 0.95, z));
      }
    }

    b.build(R);

    // ================= THE BUS (own Batch — casts no shadow) =========
    const bb = new Batch();
    const busWhite = lam("bhBusWhite", () => ({ color: "#b4bab2" }));   // faded dirty white
    const busBlue = lam("bhBusBlue", () => ({ color: "#54748e" }));     // faded blue band
    const busDark = lam("bhBusDark", () => ({ color: "#33383e" }));
    // v3 repair (defect 4): REAL glass — transparent, so the road
    // shows through the windshield and the side windows read as
    // glazed, not open holes / opaque slabs.
    const glassM = lam("bhGlassM", () => ({ color: "#93a9ba", transparent: true, opacity: 0.30, depthWrite: false }));
    const cabinWall = lam("bhCabinWall", () => ({ color: "#8f968c" })); // aged green-grey interior
    const cabinFloor = lam("bhCabinFloor", () => ({ color: "#4c4a44" }));
    const seatM = lam("bhSeatM", () => ({ color: "#5d7a4a" }));          // worn green vinyl
    const seatBackM = lam("bhSeatBackM", () => ({ color: "#4c633c" }));
    const F = 0.55; // cabin floor height
    // ground apron under the bus
    bb.add(boxGeo(V(-7, -0.03, 21), V(7, 0.005, 39), 3), asphaltM);
    bb.add(boxGeo(V(-16, -0.04, 19), V(16, -0.005, 41), 3), grassM);
    // v3 repair (defect 4): the ROAD ahead of the bus (was void — the
    // windshield looked onto nothing). Asphalt strip running north
    // with a dashed centre line, grass verges, two silhouette trees.
    bb.add(boxGeo(V(-16, -0.04, -42), V(16, -0.005, 19.02), 3), grassM);
    bb.add(boxGeo(V(-3.6, -0.01, -42), V(3.6, 0.008, 24.5), 3), asphaltM);
    for (let i = 0; i < 11; i++) {
      bb.add(boxGeo(V(-0.14, 0.009, -38 + i * 6), V(0.14, 0.012, -35.6 + i * 6), 1),
        lam("bhDashN" + i, () => ({ color: "#c9c2ae" })));
    }
    for (const [tx, tz, ts] of [[-4.9, 3.0, 1.1], [5.1, -11.0, 1.25]] as const) {
      const tr = new THREE.CylinderGeometry(0.13 * ts, 0.20 * ts, 2.6 * ts, 8);
      bb.add(tr, trunkM, new THREE.Matrix4().makeTranslation(tx, 1.3 * ts, tz));
      const c1 = new THREE.SphereGeometry(1.9 * ts, 12, 10);
      bb.add(c1, leafDarkM, new THREE.Matrix4().makeScale(1, 0.78, 1).setPosition(tx, 3.7 * ts, tz));
    }
    // ---- shell: front z 24.5, rear z 35.5, sides x ±1.25 ----
    // v3 repair (defect 5): the front-left DOOR is a real opening
    // (z 25.15..26.15, y 0.30..2.18) — the left lower panel, blue band
    // and interior lining are split around it and slim frame posts
    // close the window band at its edges. Bagas boards (L09) and
    // flees (L25b/L26a) THROUGH it now, never through the solid wall.
    const DZ0 = 25.15, DZ1 = 26.15;
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -1.25 : 1.19, x1 = s < 0 ? -1.19 : 1.25;
      const zSpans: [number, number][] = s < 0 ? [[24.5, DZ0], [DZ1, 35.5]] : [[24.5, 35.5]];
      for (const [za, zb] of zSpans) {
        bb.add(boxGeo(V(x0, 0.30, za), V(x1, 1.50, zb), 1), busWhite);          // lower panel
        // the blue band: same box pushed 6 mm OUTWARD so only its outer
        // face shows (no z-fighting, no poke-through into the cabin)
        bb.add(boxGeo(V(s < 0 ? -1.256 : 1.19, 1.02, za), V(s < 0 ? -1.19 : 1.256, 1.50, zb), 1), busBlue);
      }
      bb.add(boxGeo(V(x0, 2.18, 24.5), V(x1, 3.02, 35.5), 1), busWhite);          // upper panel
      // window pillars (openings between them: y 1.50..2.18); on the
      // left the first pillar sits inside the door span — replaced by
      // the two slim door-frame posts.
      for (let i = 0; i < 6; i++) {
        const pz = 25.6 + i * 1.72;
        if (s < 0 && i === 0) continue;
        bb.add(boxGeo(V(x0, 1.50, pz), V(x1, 2.18, pz + 0.30), 1), busWhite);
      }
      if (s < 0) {
        bb.add(boxGeo(V(x0, 1.50, DZ0), V(x1, 2.18, DZ0 + 0.10), 1), busWhite);
        bb.add(boxGeo(V(x0, 1.50, DZ1 - 0.10), V(x1, 2.18, DZ1), 1), busWhite);
      }
      // side window GLASS (v3, defect 4): thin panes inside the band;
      // the left side leaves the doorway unglazed.
      if (s < 0) {
        bb.add(boxGeo(V(-1.245, 1.50, 24.5), V(-1.195, 2.18, DZ0 - 0.02), 1), glassM);
        bb.add(boxGeo(V(-1.245, 1.50, DZ1 + 0.02), V(-1.195, 2.18, 35.5), 1), glassM);
      } else {
        bb.add(boxGeo(V(1.195, 1.50, 24.5), V(1.245, 2.18, 35.5), 1), glassM);
      }
      // wheels
      for (const wz of [26.3, 33.8]) {
        const wheel = new THREE.CylinderGeometry(0.42, 0.42, 0.16, 18);
        bb.add(wheel, busDark, new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(s * 1.18, 0.42, wz));
      }
    }
    // roof + ceiling — v3 repair (defect 3): boxGeo has NO bottom face
    // by default, so the ceiling/roof were invisible from inside and
    // the cabin read as open sky. bottom=true adds the underside.
    bb.add(boxGeo(V(-1.30, 3.02, 24.3), V(1.30, 3.16, 35.7), 1, true), busWhite);
    bb.add(boxGeo(V(-1.19, 2.94, 24.5), V(1.19, 3.02, 35.5), 1, true), cabinWall);
    // front face: dash panel + windshield pillars + top panel + glass
    bb.add(boxGeo(V(-1.25, 0.30, 24.44), V(1.25, 1.42, 24.5), 1), busBlue);
    bb.add(boxGeo(V(-1.25, 2.22, 24.44), V(1.25, 3.02, 24.5), 1), busWhite);
    for (const s of [-1, 0, 1]) bb.add(boxGeo(V(s * 0.62 - 0.07, 1.42, 24.44), V(s * 0.62 + 0.07, 2.22, 24.5), 1), busWhite);
    bb.add(boxGeo(V(-1.19, 1.44, 24.46), V(1.19, 2.20, 24.49), 1), glassM);
    // rear face + rear window
    bb.add(boxGeo(V(-1.25, 0.30, 35.5), V(1.25, 3.02, 35.56), 1), busWhite);
    bb.add(boxGeo(V(-0.7, 1.55, 35.52), V(0.7, 2.25, 35.55), 1), glassM);
    // cabin floor + interior side lining (below the windows)
    bb.add(boxGeo(V(-1.19, F - 0.06, 24.5), V(1.19, F, 35.5), 1), cabinFloor);
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -1.25 : 1.13, x1 = s < 0 ? -1.13 : 1.25;
      const zSpans: [number, number][] = s < 0 ? [[24.5, DZ0], [DZ1, 35.5]] : [[24.5, 35.5]];
      for (const [za, zb] of zSpans) bb.add(boxGeo(V(x0, F, za), V(x1, 1.50, zb), 1), cabinWall);
    }
    // dashboard + the REARVIEW MIRROR (the L21 beat lives here)
    bb.add(boxGeo(V(-1.19, 1.02, 24.5), V(1.19, 1.42, 25.15), 1), busDark);
    bb.add(boxGeo(V(-0.26, 2.06, 24.62), V(0.26, 2.30, 24.68), 1), busDark);       // mirror housing
    // door (front-left): v3 — two REAL steps descending OUTWARD from
    // the doorway + a threshold plate at cabin-floor height (the old
    // slabs sat flat against the solid wall and read as fins).
    bb.add(boxGeo(V(-1.58, 0.20, 25.25), V(-1.24, 0.36, 26.05), 1), busDark);      // step A (top 0.36)
    bb.add(boxGeo(V(-1.88, 0.00, 25.25), V(-1.52, 0.14, 26.05), 1), busDark);      // step B (top 0.14)
    bb.add(boxGeo(V(-1.26, 0.50, 25.25), V(-1.02, 0.55, 26.05), 1), cabinFloor);   // threshold
    // ---- seats: driver + 5 rows of pairs ------------------------------
    const seatAt = (x: number, z: number) => {
      // cushion top at F+0.51 = 1.06: a seated actor (group at floor
      // F, waist 0.565) rests its torso base (local −0.05 → 1.065)
      // exactly on it, ankles landing on the cabin floor.
      bb.add(boxGeo(V(x - 0.24, F, z - 0.22), V(x + 0.24, F + 0.30, z + 0.22), 1), busDark);       // pedestal
      bb.add(boxGeo(V(x - 0.25, F + 0.30, z - 0.24), V(x + 0.25, F + 0.51, z + 0.24), 1), seatM);  // cushion (top y = 1.06)
      bb.add(boxGeo(V(x - 0.25, F + 0.30, z + 0.20), V(x + 0.25, F + 1.24, z + 0.30), 1), seatBackM); // backrest (behind, +z)
    };
    seatAt(-0.62, 26.3); // the driver's seat
    for (const rz of [28.2, 29.4, 30.6, 31.8, 33.0]) {
      seatAt(-0.88, rz); seatAt(-0.40, rz); seatAt(0.40, rz); seatAt(0.88, rz);
    }
    // luggage rack + hanging straps along the ceiling
    // (racks get bottom faces too — v3 defect 3: their undersides
    // were invisible, leaving floating rails under the "sky")
    for (const s of [-1, 1]) bb.add(boxGeo(V(s * 1.02 - 0.16, 2.52, 25.2), V(s * 1.02 + 0.16, 2.58, 35.2), 1, true), busDark);
    // v3 repair (defect 2): the straps hung at x=0, dead on the aisle
    // sightline — a giant dark ring filled the centre of L19/L20/L22
    // shots. They now alternate x ±0.52, off the camera axis.
    for (let i = 0; i < 5; i++) {
      const sx = i % 2 ? 0.52 : -0.52;
      const strap = new THREE.CylinderGeometry(0.016, 0.016, 0.30, 6);
      bb.add(strap, busDark, new THREE.Matrix4().makeTranslation(sx, 2.72, 27.6 + i * 1.7));
      const grip = new THREE.TorusGeometry(0.045, 0.011, 6, 14);
      bb.add(grip, busDark, new THREE.Matrix4().makeTranslation(sx, 2.53, 27.6 + i * 1.7));
    }
    // a few bags on the rack (era luggage silhouettes)
    for (const [bx, bz, col] of [[-1.0, 29.0, "#7a4a30"], [1.02, 31.4, "#4a5a6e"], [-1.0, 33.6, "#6e5136"]] as const) {
      bb.add(boxGeo(V(bx - 0.26, 2.58, bz - 0.20), V(bx + 0.26, 2.86, bz + 0.20), 1), lam("bhBag" + bz, () => ({ color: col })));
    }
    bb.build(R);
    R.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = false; } });
    // NOTE: the traverse above also clears the main Batch's shadows —
    // restore them: only the bus cluster should be shadowless. The bus
    // meshes are the LAST children added; re-enable cast on all but
    // the bus group children count is fragile — instead the bus was
    // built into R directly, so we mark by geometry position: meshes
    // whose world centre sits inside the bus box keep castShadow off.
    R.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const c = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3());
      const inBus = Math.abs(c.x) < 2.2 && c.z > 20 && c.z < 38 && c.y < 3.4;
      m.castShadow = !inBus;
    });

    // ---- NOINK cards: boards, sun glow, stars -------------------------
    const addCard = (mesh: THREE.Mesh) => { mesh.layers.set(NOINK); mesh.frustumCulled = false; R.add(mesh); return mesh; };
    const bwi = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.9),
      new THREE.MeshBasicMaterial({ map: boardTex("bhBoardBWI", "TERMINAL", "BANYUWANGI"), fog: false }));
    bwi.position.set(-7.5, 3.6, -49.9); addCard(bwi);
    const sbyPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.0, 8), std2("#5a6068"));
    sbyPost.position.set(11.15, 1.5, -44.3); R.add(sbyPost); // v3: behind the board's right edge (was mid-word at x 9)
    const sby = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15),
      new THREE.MeshBasicMaterial({ map: boardTex("bhBoardSBY", "TERMINAL", "PURABAYA"), fog: false }));
    sby.position.set(9, 3.1, -44); addCard(sby);
    const halte = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8),
      new THREE.MeshBasicMaterial({ map: halteTex(), fog: false }));
    halte.position.set(2.5, 2.33, -13.13); halte.rotation.y = Math.PI; addCard(halte); // faces the road
    // the mirror glass: v3 repair (defect 4) — a LIVE reflection card
    // (render-target feed, see the class fields). Until the episode
    // enables the feed it shows a dim blue-grey. NOTE it must face
    // +z, toward the cabin: v2's card faced −z and was culled — what
    // read as "the mirror" in v2 was the housing's dark back face.
    this.mirrorMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.16, 0.20, 0.25), fog: false });
    const mirror = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.19), this.mirrorMat);
    mirror.position.set(0, 2.18, 24.695); addCard(mirror);
    this.mirrorMesh = mirror;
    // v3 repair (defect 5): the OPEN door leaf, swung forward on its
    // hinge at the doorway's front edge, resting angled against the
    // front-left corner — the doorway reads as a door, not a hole.
    {
      const leafG = new THREE.Group();
      leafG.position.set(-1.27, 0, 25.17); leafG.rotation.y = -2.78;
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.84, 0.92), busWhite);
      leaf.position.set(0, 1.24, 0.46); leaf.castShadow = false;
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.55, 0.60), glassM);
      pane.position.set(0, 1.74, 0.46); pane.castShadow = false;
      leafG.add(leaf, pane);
      R.add(leafG);
    }
    // sun/moon glow card (repositioned per rig in update)
    this.sunGlow = new THREE.Mesh(new THREE.PlaneGeometry(60, 60),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.5, 0.42, 0.3), fog: false, side: THREE.DoubleSide }));
    addCard(this.sunGlow);
    // stars (MALAM only — toggled in update)
    {
      const n = 320, pos = new Float32Array(n * 3);
      let sd = 7;
      const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      for (let i = 0; i < n; i++) {
        const a = rn() * Math.PI * 2, e = 0.15 + rn() * 1.3, rr = 160;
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
    const c = this.epCam ?? { pos: [0, 2.0, -40] as [number, number, number], look: [0, 1.4, -48] as [number, number, number], fov: 50 };
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    cam.fov = c.fov; cam.near = 0.15; cam.far = 340; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const sc = this.key.shadow.camera;
    sc.left = -45; sc.right = 45; sc.top = 55; sc.bottom = -55; sc.near = 1; sc.far = 190; sc.updateProjectionMatrix();
    this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.03;

    switch (this.rig) {
      case "SIANG": { // bright midday: high warm sun, blue sky, true colours
        TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.18;
        this.key.position.set(26, 38, -30); this.key.target.position.set(0, 0, -20);
        this.key.color.set("#fff1da"); this.key.intensity = 2.6;
        this.hemi.intensity = 1.05; this.hemi.color.set("#bcd6f2"); this.hemi.groundColor.set("#6a5f4c");
        TONE.uLitCol.value.set(1.05, 1.02, 0.98); TONE.uShadeCol.value.set(0.55, 0.58, 0.62); TONE.uShadeLift.value.set(0.20, 0.20, 0.19);
        TONE.uBounce.value.set(0.06, 0.05, 0.04);
        this.fog.color.set("#c3d3e2"); this.fog.near = 55; this.fog.far = 190;
        scene.background = new THREE.Color("#a8c8e4");
        this.domeA.intensity = 0; this.domeB.intensity = 0;
        this.stars.visible = false;
        this.sunGlow.visible = false;
        break;
      }
      case "SENJA": { // low orange sun from the west, long shadows, violet shade
        TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.22;
        this.key.position.set(-34, 9, -18); this.key.target.position.set(0, 0.8, -8);
        this.key.color.set("#ff9448"); this.key.intensity = 2.3;
        this.hemi.intensity = 0.62; this.hemi.color.set("#7a6a9a"); this.hemi.groundColor.set("#3a2c20");
        TONE.uLitCol.value.set(1.10, 0.88, 0.66); TONE.uShadeCol.value.set(0.36, 0.34, 0.50); TONE.uShadeLift.value.set(0.13, 0.12, 0.16);
        TONE.uBounce.value.set(0.04, 0.03, 0.03);
        this.fog.color.set("#4a3644"); this.fog.near = 30; this.fog.far = 150;
        scene.background = new THREE.Color("#2e2438");
        this.domeA.intensity = 0.8; this.domeB.intensity = 0.8;
        this.stars.visible = false;
        this.sunGlow.visible = true;
        this.sunGlow.position.set(-70, 10, -20);
        (this.sunGlow.material as THREE.MeshBasicMaterial).color.setRGB(0.55, 0.30, 0.12);
        break;
      }
      case "MALAM": { // the cabin at night: dim amber domes inside the
        // bus, cold moon outside; faces stay readable (the Ep.13 rule)
        TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.22;
        this.key.position.set(20, 28, -34); this.key.target.position.set(0, 0.5, 10);
        this.key.color.set("#aebfff"); this.key.intensity = 1.35;
        this.hemi.intensity = 1.15; this.hemi.color.set("#3d5076"); this.hemi.groundColor.set("#1a1610");
        TONE.uLitCol.value.set(0.88, 0.95, 1.18); TONE.uShadeCol.value.set(0.27, 0.32, 0.5); TONE.uShadeLift.value.set(0.11, 0.12, 0.17);
        TONE.uBounce.value.set(0.03, 0.03, 0.04);
        this.fog.color.set("#0a0e18"); this.fog.near = 16; this.fog.far = 95;
        scene.background = new THREE.Color("#060a14");
        this.domeA.intensity = 1.7; this.domeB.intensity = 1.7;
        this.stars.visible = true;
        this.sunGlow.visible = false;
        break;
      }
      case "PAGI": { // bright cool morning: low east sun, pale blue sky
        TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.18;
        this.key.position.set(34, 17, -26); this.key.target.position.set(0, 0.6, -30);
        this.key.color.set("#ffe9c4"); this.key.intensity = 2.35;
        this.hemi.intensity = 1.0; this.hemi.color.set("#c3d8ee"); this.hemi.groundColor.set("#5f584c");
        TONE.uLitCol.value.set(1.04, 1.01, 0.96); TONE.uShadeCol.value.set(0.52, 0.56, 0.62); TONE.uShadeLift.value.set(0.19, 0.19, 0.18);
        TONE.uBounce.value.set(0.05, 0.05, 0.04);
        this.fog.color.set("#bccfde"); this.fog.near = 50; this.fog.far = 180;
        scene.background = new THREE.Color("#b4cfe6");
        this.domeA.intensity = 0; this.domeB.intensity = 0;
        this.stars.visible = false;
        this.sunGlow.visible = false;
        break;
      }
    }
    scene.fog = this.fog;
    // v3 repair (defect 4): the live mirror feed — one extra low-res
    // render of the scene from the mirrored camera, only on the
    // frames eworld14 flags (the L21 mirror beat).
    if (this.gl && this.mirrorLive && this.mirrorMat) {
      if (!this.mirrorRT) {
        this.mirrorRT = new THREE.WebGLRenderTarget(512, 212);
        this.mirrorRT.texture.wrapS = THREE.RepeatWrapping;
        this.mirrorRT.texture.repeat.x = -1; // true mirror handedness
        this.mirrorMat.map = this.mirrorRT.texture;
        this.mirrorMat.color.setRGB(0.62, 0.68, 0.78); // night-dimmed glass
        this.mirrorMat.needsUpdate = true;
      }
      const M = 24.70;
      const vc = this.mirrorCam;
      vc.position.set(cam.position.x, cam.position.y, 2 * M - cam.position.z);
      vc.up.set(0, 1, 0);
      if (this.mirrorTarget) {
        // the mirror is angled at Bagas: frame him in the reflection.
        // The virtual eye rides 0.55 m high (the mirror's own mount
        // height, not the camera's) so it sees him OVER the seat
        // backs — from deck level only his head would peek out.
        vc.position.y = cam.position.y + 0.55;
        vc.lookAt(...this.mirrorTarget);
        vc.fov = 22;
      } else {
        const dir = new THREE.Vector3(); cam.getWorldDirection(dir);
        const lookPt = cam.position.clone().add(dir);
        vc.lookAt(lookPt.x, lookPt.y, 2 * M - lookPt.z);
        vc.fov = cam.fov;
      }
      vc.aspect = 512 / 212;
      vc.near = Math.max(0.3, (M - vc.position.z) * 0.97); vc.far = 90;
      vc.updateProjectionMatrix();
      const prev = this.gl.getRenderTarget();
      this.gl.setRenderTarget(this.mirrorRT);
      this.gl.render(scene, vc);
      this.gl.setRenderTarget(prev);
    }
    return new THREE.Vector3(...this.focus);
  }
}

/** small helper so the Purabaya post can be a plain standard material. */
const std2 = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
