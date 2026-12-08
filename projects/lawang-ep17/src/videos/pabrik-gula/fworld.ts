// Pabrik Gula world (Ep.16) — an old colonial SUGAR FACTORY in
// milling season, built on the Ep.14/15 world systems (layang
// Batch/lam two-tone materials, TONE rig, canvas textures). The
// episode runs PAGI → SIANG → SORE → MALAM → TENGAH MALAM → PAGI,
// so the world carries FIVE light rigs switched per shot
// (world.rig). Geography (metres; X east+, Z south+):
//   CANE YARD (z +6..+32, south): packed-earth yard, the cane
//     TRUCK QUEUE along z +15 facing east, the GATE at z +24 east
//     side, the GUARD POST hut at (17..20.5, +19..+22.5).
//   MILLING HALL (x −16..+6, z −16..+2): brick hall, gable roof
//     (slabs WITH bottom faces — the interior ceiling reads as a
//     ceiling, the Ep.14 lesson), high windows on the south wall.
//     Inside: the MILLING LINE along z −6 — the MAIN 3-ROLLER unit
//     at x −6 (rollers r 0.98, length 3.2: MASSIVE beside a man),
//     a second unit at x +1.5 (r 0.78), side GEARS at z −8.6, an
//     inclined CONVEYOR from the east, bagasse piles, cane pile,
//     steam pipes along the ceiling — and the SUPERVISOR PLATFORM
//     along the north wall (deck y 3.05, x −12..−1) with railing
//     (top rail y 3.83) and stairs at its east end: the overseer's
//     place. ALL machinery turns as one line via world.machineSpin
//     (Phase A stills set the angle; Fase C animates it; at L24
//     the whole line is FROZEN — spin simply stops).
//   PANEL ROOM (x +8.5..+13.5, z −12..−6.5): the MAIN ELECTRICAL
//     PANEL on its north wall — cabinet with a dial/switch face,
//     and the SEAL KIT (padlock + signed paper seal) as its own
//     group so staging can show it from L11 on.
//   OFFICE (x +16..+23, z −14..−7.5): desk, chair, filing cabinet,
//     the closed spare ledger on the desk, a wall calendar.
//   CHIMNEY at (−21, −9), h 24 — the factory's landmark.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../layang/build";
import { ctex } from "../layang/paint";
import { TONE } from "../layang/shade";
import { NOINK } from "../layang/ink";

export type FactoryRig = "PAGI" | "SIANG" | "SORE" | "MALAM" | "TENGAH";

// ---------------- canvas textures ----------------
const dirtTex = () => ctex("pgDirt", 1024, 1024, (g, r) => {
  g.fillStyle = "#6e5b40"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) {
    const v = r() * 26 - 12;
    g.fillStyle = `rgba(${118 + v},${100 + v},${70 + v},${0.12 + r() * 0.2})`;
    g.fillRect(r() * 1024, r() * 1024, 3 + r() * 7, 2 + r() * 5);
  }
  for (let i = 0; i < 260; i++) { // tyre-track darker arcs
    g.fillStyle = `rgba(70,56,38,${0.08 + r() * 0.12})`;
    g.fillRect(r() * 1024, r() * 1024, 30 + r() * 60, 5);
  }
});
const concTex = () => ctex("pgConc", 1024, 1024, (g, r) => {
  g.fillStyle = "#8d8578"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 7000; i++) {
    const v = r() * 22 - 11;
    g.fillStyle = `rgba(${140 + v},${132 + v},${116 + v},${0.12 + r() * 0.18})`;
    g.fillRect(r() * 1024, r() * 1024, 3 + r() * 6, 3 + r() * 6);
  }
  g.strokeStyle = "rgba(60,54,46,0.5)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, 1024); g.stroke();
    g.beginPath(); g.moveTo(0, i * 256); g.lineTo(1024, i * 256); g.stroke();
  }
});
const brickTex = () => ctex("pgBrick", 512, 512, (g, r) => {
  g.fillStyle = "#7d4a38"; g.fillRect(0, 0, 512, 512);
  const bh = 32, bw = 84;
  for (let y = 0; y < 512 / bh; y++) {
    for (let x = -1; x < 512 / bw + 1; x++) {
      const off = (y % 2) * bw / 2;
      const v = r() * 22 - 11;
      g.fillStyle = `rgb(${128 + v},${76 + v},${54 + v})`;
      g.fillRect(x * bw + off + 3, y * bh + 3, bw - 6, bh - 6);
    }
  }
  for (let i = 0; i < 1500; i++) { // grime
    g.fillStyle = `rgba(40,26,18,${0.05 + r() * 0.12})`;
    g.fillRect(r() * 512, r() * 512, 4 + r() * 10, 3 + r() * 6);
  }
});
const roofTex = () => ctex("pgRoof", 512, 512, (g, r) => {
  g.fillStyle = "#5d6167"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 2 ? "rgba(30,32,36,0.35)" : "rgba(150,156,164,0.20)";
    g.fillRect(0, i * 32, 512, 16);
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(120,80,50,${0.05 + r() * 0.1})`; // rust freckles
    g.fillRect(r() * 512, r() * 512, 3 + r() * 6, 2 + r() * 4);
  }
});
const rollerTex = () => ctex("pgRoller", 512, 256, (g, r) => {
  g.fillStyle = "#6d7278"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 32; i++) { // the chevron grooves of a mill roller
    g.fillStyle = "rgba(28,30,34,0.55)";
    g.fillRect(i * 16, 0, 5, 256);
    g.fillStyle = "rgba(190,198,208,0.30)";
    g.fillRect(i * 16 + 6, 0, 3, 256);
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(50,44,36,${0.06 + r() * 0.12})`; // cane-juice staining
    g.fillRect(r() * 512, r() * 256, 4 + r() * 9, 3 + r() * 6);
  }
});
const beltTex = () => ctex("pgBelt", 256, 256, (g) => {
  g.fillStyle = "#33302c"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(190,180,160,0.25)";
  for (let i = 0; i < 4; i++) g.fillRect(0, i * 64 + 28, 256, 7);
});
const caneTex = () => ctex("pgCane", 512, 512, (g, r) => {
  g.fillStyle = "#77813c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 300; i++) { // stalk segments across the load
    const y = r() * 512, x = r() * 512, l = 40 + r() * 90;
    g.strokeStyle = `rgba(${120 + r() * 40},${140 + r() * 30},${60 + r() * 20},0.7)`;
    g.lineWidth = 5 + r() * 4;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (r() - 0.5) * 14); g.stroke();
    g.strokeStyle = "rgba(70,84,30,0.8)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x + l * 0.4, y - 6); g.lineTo(x + l * 0.4, y + 6); g.stroke();
  }
});
const panelTex = () => ctex("pgPanel", 1024, 720, (g) => {
  // canvas aspect MATCHES the 2.7×1.9 face plane (1.42) — drawn at
  // 2:1 the dials stretched into eggs (smoke round 1 catch)
  g.fillStyle = "#77808a"; g.fillRect(0, 0, 1024, 720);
  g.strokeStyle = "#3c4249"; g.lineWidth = 10; g.strokeRect(14, 14, 996, 692);
  g.strokeStyle = "rgba(40,44,50,0.6)"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(512, 20); g.lineTo(512, 700); g.stroke(); // the door seam
  const dial = (x: number, y: number) => {
    g.fillStyle = "#e8e4d4"; g.beginPath(); g.arc(x, y, 58, 0, 7); g.fill();
    g.strokeStyle = "#2c2f34"; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 58, 0, 7); g.stroke();
    g.strokeStyle = "#a02c22"; g.lineWidth = 6;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 33, y - 28); g.stroke();
  };
  dial(150, 170); dial(330, 170); dial(680, 170); dial(860, 170);
  for (let i = 0; i < 6; i++) { // switch rows
    const x = 110 + i * 140, y = 400;
    g.fillStyle = "#2c2f34"; g.fillRect(x, y, 60, 120);
    g.fillStyle = "#c8ccd2"; g.fillRect(x + 22, y + 16, 16, 54);
    g.fillStyle = i % 2 ? "#3f9e4d" : "#a02c22";
    g.beginPath(); g.arc(x + 30, y + 158, 14, 0, 7); g.fill();
  }
  g.fillStyle = "#e8e4d4"; g.font = "bold 46px sans-serif"; g.textAlign = "center";
  g.fillText("PANEL UTAMA", 512, 672);
});
const sealTex = () => ctex("pgSeal", 128, 512, (g) => {
  g.fillStyle = "#efe8d6"; g.fillRect(0, 0, 128, 512);
  g.strokeStyle = "#a02c22"; g.lineWidth = 5;
  g.beginPath(); g.arc(64, 90, 40, 0, 7); g.stroke();
  g.fillStyle = "#a02c22"; g.font = "bold 30px sans-serif"; g.textAlign = "center";
  g.fillText("SEGEL", 64, 100);
  g.strokeStyle = "#26355e"; g.lineWidth = 3.5; // Dewi's signature scrawl
  g.beginPath(); g.moveTo(18, 300);
  g.bezierCurveTo(40, 262, 58, 330, 78, 288);
  g.bezierCurveTo(92, 260, 102, 306, 112, 292); g.stroke();
  g.beginPath(); g.moveTo(14, 322); g.lineTo(114, 314); g.stroke();
  g.fillStyle = "#4a4238"; g.font = "22px sans-serif";
  g.fillText("D. Anggraini", 64, 368);
  g.fillText("17.42", 64, 470);
});
const glowTex = () => ctex("pgGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.45, "rgba(255,255,255,0.32)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

// ---------------- the world ----------------
export class FactoryWorld {
  root = new THREE.Group();
  /** the padlock + signed paper seal on the main panel (L11 on) */
  sealKit = new THREE.Group();
  private hemi: THREE.HemisphereLight; private key: THREE.DirectionalLight;
  private stars: THREE.Points;
  private sunGlow: THREE.Mesh;
  private fog = new THREE.Fog("#0a0e18", 16, 130);
  /** interior / practical lights, driven by the rig */
  private lampHall = new THREE.PointLight("#ffc27a", 0, 22, 1.6);
  private lampPost = new THREE.PointLight("#ffb45e", 0, 10, 1.8);
  private lampYard = new THREE.PointLight("#ffb45e", 0, 16, 1.8);
  /** machinery that turns as ONE line: rollers + gears */
  private spinners: { g: THREE.Group; k: number }[] = [];
  private beltMat: THREE.MeshLambertMaterial | null = null;
  /** episode-settable states (driven by eworld16 per frame) */
  rig: FactoryRig = "PAGI";
  /** the hall sliding door: panel group + its east-slide offset (m) */
  hallDoor = new THREE.Group();
  hallDoorX = 0;
  machineSpin = 0;   // absolute angle of the milling line (rad)
  beltOff = 0;       // conveyor belt texture offset
  epCam: { pos: [number, number, number]; look: [number, number, number]; fov: number } | null = null;
  focus: [number, number, number] = [0, 1.2, 10];
  cInf = 4;

  constructor() {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#bcd6f2", "#5a5148", 1.0);
    this.key = new THREE.DirectionalLight("#fff2dd", 2.4);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.key, this.key.target);
    this.lampHall.position.set(-5, 5.4, -6);
    this.lampPost.position.set(18.7, 2.3, 20.7);
    this.lampYard.position.set(18, 4.6, 24);
    R.add(this.lampHall, this.lampPost, this.lampYard);

    // ---- materials ----
    const dirtM = lam("pgDirtM", () => ({ map: dirtTex() }));
    const concM = lam("pgConcM", () => ({ map: concTex() }));
    const brickM = lam("pgBrickM", () => ({ map: brickTex() }));
    const roofM = lam("pgRoofM", () => ({ map: roofTex() }));
    const roofDarkM = lam("pgRoofDarkM", () => ({ color: "#3a3d42" }));
    const steelM = lam("pgSteelM", () => ({ color: "#4c5157" }));
    const steelDarkM = lam("pgSteelDarkM", () => ({ color: "#2e3237" }));
    const woodM = lam("pgWoodM", () => ({ color: "#7a5a38" }));
    const woodDarkM = lam("pgWoodDarkM", () => ({ color: "#54402a" }));
    const creamM = lam("pgCreamM", () => ({ color: "#cfc0a0" }));
    const trunkM = lam("pgTrunkM", () => ({ color: "#4e3a28" }));
    const leafM = lam("pgLeafM", () => ({ color: "#2c5a2a" }));
    const leafDarkM = lam("pgLeafDarkM", () => ({ color: "#22451f" }));
    const bagasseM = lam("pgBagasseM", () => ({ color: "#b39b62" }));
    const winM = lam("pgWinM", () => ({ color: "#2c3844" }));

    const b = new Batch();
    let seed = 41;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

    // ================= ground ======================================
    b.add(boxGeo(V(-48, -0.06, -42), V(48, 0, 46), 4), dirtM);
    b.add(boxGeo(V(-19, -0.02, -19), V(16, 0.015, 6), 4), concM);   // concrete apron at the hall
    b.add(boxGeo(V(7, -0.02, -14), V(25, 0.015, -5), 4), concM);    // apron at panel/office
    b.build(R);

    // ================= MILLING HALL shell ==========================
    // x −16..+6, z −16..+2; walls to y 6.5; gable roof ridge y 9.2
    // along X. Built as separate wall boxes so the SOUTH wall can
    // carry high window insets and the interior stays a real room.
    {
      const W = brickM;
      b.add(boxGeo(V(-16, 0, -16.3), V(6, 6.5, -16), 2.5), W);            // north wall
      // south wall in THREE parts: the sliding-door span (x 1..5.4)
      // is a REAL opening (user defect order, Dec 7: no walking
      // through geometry — Joko enters/leaves through this gap,
      // the door panel itself is this.hallDoor, driven per frame)
      b.add(boxGeo(V(-16, 0, 1.7), V(1, 6.5, 2), 2.5), W);                // south wall, west of the door
      b.add(boxGeo(V(5.4, 0, 1.7), V(6, 6.5, 2), 2.5), W);                // south wall, east of the door
      b.add(boxGeo(V(1, 4.6, 1.7), V(5.4, 6.5, 2), 2.5), W);              // lintel over the door
      b.add(boxGeo(V(-16.3, 0, -16), V(-16, 6.5, 2), 2.5), W);            // west wall
      b.add(boxGeo(V(6, 0, -16), V(6.3, 6.5, 2), 2.5), W);                // east wall
      // high windows on the south wall (dark insets, y 3.6..5.6) —
      // the x=2 inset is GONE: it sat inside the door span and
      // floated in the opening once the doorway became real
      for (const wx of [-13, -8, -3]) {
        b.add(boxGeo(V(wx - 1.1, 3.6, 1.68), V(wx + 1.1, 5.6, 1.74), 1), winM);
        b.add(boxGeo(V(wx - 0.06, 3.6, 1.66), V(wx + 0.06, 5.6, 1.72), 1), steelDarkM);
      }
      // the sliding door's track rail above the opening
      b.add(boxGeo(V(0.6, 4.6, 1.60), V(10.2, 4.75, 1.72), 1), steelM);
      // roof: two slabs WITH BOTTOM FACES (interior ceiling)
      const r1 = new THREE.Matrix4().makeRotationX(0.42).setPosition(-5, 7.9, -12.6);
      b.add(boxGeo(V(-12.2, -0.07, -5.4), V(12.2, 0.07, 5.4), 3, true), roofM, r1);
      const r2 = new THREE.Matrix4().makeRotationX(-0.42).setPosition(-5, 7.9, -1.4);
      b.add(boxGeo(V(-12.2, -0.07, -5.4), V(12.2, 0.07, 5.4), 3, true), roofM, r2);
      // ridge cap + INTERIOR CEILING DECK (smoke round 1 lesson):
      // the two slabs leave a slot at the ridge and open gable
      // corners — stars/sky leaked into interior shots. The cap
      // seals the ridge from outside; the flat dark deck at y 6.3
      // seals the room so an interior NEVER reads as open sky.
      b.add(boxGeo(V(-17.2, 9.94, -7.75), V(7.2, 10.10, -6.25), 3), roofDarkM);
      b.add(boxGeo(V(-16, 6.30, -16), V(6, 6.44, 2), 3, true), roofDarkM);
      // interior trusses (dark beams across, under the ridge)
      for (const tx of [-13, -7, -1, 4]) {
        b.add(boxGeo(V(tx - 0.14, 5.9, -15.6), V(tx + 0.14, 6.2, 1.6), 1), woodDarkM);
        b.add(boxGeo(V(tx - 0.10, 6.2, -7.6), V(tx + 0.10, 8.6, -6.6), 1), woodDarkM);
      }
      // hanging lamp shades over the line (fixtures; light = lampHall)
      for (const lx of [-9, -4, 1]) {
        const cord = new THREE.CylinderGeometry(0.02, 0.02, 0.85, 6);
        b.add(cord, steelDarkM, new THREE.Matrix4().makeTranslation(lx, 5.9, -6));
        const shade = new THREE.CylinderGeometry(0.09, 0.30, 0.22, 12, 1, true);
        b.add(shade, steelM, new THREE.Matrix4().makeTranslation(lx, 5.42, -6));
      }
      b.build(R);
      // THE SLIDING DOOR itself: a ribbed steel panel covering the
      // opening (x 1..5.4, z 1.66); it slides EAST along its track
      // when this.hallDoorX > 0 (driven by story16.doorAt16 via
      // eworld16b). Parked open it covers x 5.4..9.8 of the yard
      // side — outside every walk path.
      {
        const dg = new THREE.Group();
        const panel = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4.6, 0.09),
          new THREE.MeshStandardMaterial({ color: "#33373d", roughness: 0.55, metalness: 0.35 }));
        panel.position.set(3.2, 2.3, 1.64);
        panel.castShadow = true;
        dg.add(panel);
        for (const ry of [0.7, 1.7, 2.7, 3.7]) {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.09, 0.05),
            new THREE.MeshStandardMaterial({ color: "#22252a", roughness: 0.6, metalness: 0.3 }));
          rib.position.set(3.2, ry, 1.58);
          dg.add(rib);
        }
        const slit = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.42, 0.05),
          new THREE.MeshStandardMaterial({ color: "#141a20", roughness: 0.3 }));
        slit.position.set(2.2, 3.6, 1.58);
        dg.add(slit);
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.028, 8, 20),
          new THREE.MeshStandardMaterial({ color: "#8f959c", roughness: 0.35, metalness: 0.6 }));
        wheel.position.set(4.9, 1.5, 1.56);
        dg.add(wheel);
        this.hallDoor = dg;
        R.add(dg);
      }
    }

    // ================= the MILLING LINE (spinners) =================
    {
      const rollerM = new THREE.MeshStandardMaterial({ map: rollerTex(), roughness: 0.45, metalness: 0.35 });
      const frameM = new THREE.MeshStandardMaterial({ color: "#37414a", roughness: 0.6, metalness: 0.3 });
      const gearM = new THREE.MeshStandardMaterial({ color: "#5a5148", roughness: 0.55, metalness: 0.35 });

      const millUnit = (cx: number, r: number, len: number, gearR: number) => {
        const cz = -6;
        // heavy frame: two cheek posts per side + top beam
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.34, r * 2 + 1.1, 0.34), frameM);
          post.position.set(cx + sx * (r + 0.55), (r * 2 + 1.1) / 2, cz + sz * (len / 2 + 0.1));
          post.castShadow = true;
          R.add(post);
        }
        const beam = new THREE.Mesh(new THREE.BoxGeometry(r * 2 + 1.5, 0.3, len + 0.6), frameM);
        beam.position.set(cx, r * 2 + 1.15, cz);
        beam.castShadow = true;
        R.add(beam);
        // the three rollers: top + two bottom, axes along Z
        const mkRoller = (y: number, z: number, k: number) => {
          const g = new THREE.Group();
          g.position.set(cx, y, z);
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 28), rollerM);
          cyl.rotation.x = Math.PI / 2;
          cyl.castShadow = true;
          g.add(cyl);
          const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, len + 1.1, 12), frameM);
          shaft.rotation.x = Math.PI / 2;
          g.add(shaft);
          R.add(g);
          this.spinners.push({ g, k });
        };
        mkRoller(r + 1.02, cz, 1);
        mkRoller(r - 0.02, cz - r * 0.94, -1);
        mkRoller(r - 0.02, cz + r * 0.94, -1);
        // the drive gear on the north side
        const gear = new THREE.Group();
        gear.position.set(cx, r + 0.6, cz - len / 2 - 0.85);
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(gearR, gearR, 0.26, 28), gearM);
        disc.rotation.x = Math.PI / 2;
        disc.castShadow = true;
        gear.add(disc);
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2;
          const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.24, 0.24), gearM);
          tooth.position.set(Math.cos(a) * (gearR + 0.08), Math.sin(a) * (gearR + 0.08), 0);
          tooth.rotation.z = a;
          gear.add(tooth);
        }
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.4, 12), frameM);
        hub.rotation.x = Math.PI / 2;
        gear.add(hub);
        R.add(gear);
        this.spinners.push({ g: gear, k: -0.8 });
      };
      millUnit(-6, 0.98, 3.2, 1.30);   // THE main unit — rollers Ø ~2 m
      millUnit(1.5, 0.78, 2.8, 1.02);  // the second unit

      // the inclined CONVEYOR feeding the second unit from the east
      {
        const belt = beltTex();
        belt.wrapS = belt.wrapT = THREE.RepeatWrapping; belt.repeat.set(3, 1);
        this.beltMat = new THREE.MeshLambertMaterial({ map: belt });
        const conv = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.14, 1.1), this.beltMat);
        conv.position.set(5.2, 2.75, -6);
        conv.rotation.z = -0.30;
        conv.castShadow = true;
        R.add(conv);
        for (const [lx, ly] of [[3.4, 1.55], [7.0, 2.5]] as const) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, ly * 2, 0.16), frameM);
          leg.position.set(lx, ly / 2 + 0.35, -6.5);
          R.add(leg);
          const leg2 = leg.clone(); leg2.position.z = -5.5; R.add(leg2);
        }
        // cane stalks riding the belt (a textured slab)
        const load = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 0.9),
          new THREE.MeshStandardMaterial({ map: caneTex(), roughness: 0.9 }));
        load.position.set(5.35, 3.05, -6);
        load.rotation.z = -0.30;
        R.add(load);
      }
      // bagasse (ampas) piles under the units + a cane pile at the belt
      const pile = (x: number, z: number, r: number, h: number, mat: THREE.Material) => {
        const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), mat);
        m.position.set(x, h / 2 - 0.03, z);
        m.castShadow = true;
        R.add(m);
      };
      const bagM = new THREE.MeshStandardMaterial({ color: "#b39b62", roughness: 1 });
      pile(-6, -2.2, 1.6, 0.85, bagM);
      pile(-8.6, -3.4, 1.1, 0.55, bagM);
      pile(1.5, -2.6, 1.3, 0.65, bagM);
      const canePileM = new THREE.MeshStandardMaterial({ map: caneTex(), roughness: 0.95 });
      pile(8.6, -6, 1.5, 1.1, canePileM);
      // steam pipes along the ceiling + a vertical drop with a valve wheel
      const pipeM = new THREE.MeshStandardMaterial({ color: "#7d7468", roughness: 0.5, metalness: 0.4 });
      for (const pz of [-9.5, -3]) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 20, 10), pipeM);
        pipe.rotation.z = Math.PI / 2;
        pipe.position.set(-5, 5.6, pz);
        R.add(pipe);
      }
      const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.4, 10), pipeM);
      drop.position.set(-10.5, 3.9, -9.5);
      R.add(drop);
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 8, 18),
        new THREE.MeshStandardMaterial({ color: "#a02c22", roughness: 0.5 }));
      wheel.position.set(-10.5, 2.6, -9.28);
      R.add(wheel);
    }

    // ================= SUPERVISOR PLATFORM (north wall) ============
    {
      const frameM = new THREE.MeshStandardMaterial({ color: "#37414a", roughness: 0.6, metalness: 0.3 });
      const deckM = new THREE.MeshStandardMaterial({ color: "#5d4a30", roughness: 0.9 });
      const deck = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.09, 1.5), deckM);
      deck.position.set(-6.5, 3.05, -14.55);
      deck.castShadow = true;
      R.add(deck);
      // support brackets from the wall
      for (let i = 0; i < 5; i++) {
        const br = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), frameM);
        br.position.set(-11.5 + i * 2.6, 2.5, -14.9);
        br.rotation.x = 0.5;
        R.add(br);
      }
      // railing: posts + two rails along the open (south) edge
      for (let i = 0; i <= 8; i++) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.82, 8), frameM);
        post.position.set(-12.1 + i * 1.4, 3.5, -13.85);
        R.add(post);
      }
      for (const ry of [3.45, 3.83]) {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 11.4, 8), frameM);
        rail.rotation.z = Math.PI / 2;
        rail.position.set(-6.5, ry, -13.85);
        R.add(rail);
      }
      // stairs at the east end: 7 steps down to the hall floor
      for (let i = 0; i < 7; i++) {
        const t = i / 6;
        const step = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.07, 1.1), deckM);
        step.position.set(-0.4 + t * 2.4, 3.0 - t * 2.9, -14.55);
        step.castShadow = true;
        R.add(step);
      }
    }

    // ================= PANEL ROOM ==================================
    {
      b.add(boxGeo(V(8.5, 0, -12.2), V(13.5, 3.1, -12), 2.5), brickM);   // north wall
      b.add(boxGeo(V(8.5, 0, -6.7), V(13.5, 3.1, -6.5), 2.5), brickM);    // south wall
      // west wall with a REAL door gap (z −8.68..−7.73, head 2.1):
      // the open door panel below stands in an actual opening —
      // before, this wall was solid and the "door" floated on it
      b.add(boxGeo(V(8.3, 0, -12), V(8.5, 3.1, -8.68), 2.5), brickM);     // west wall, north of the door
      b.add(boxGeo(V(8.3, 0, -7.73), V(8.5, 3.1, -6.5), 2.5), brickM);    // west wall, south of the door
      b.add(boxGeo(V(8.3, 2.1, -8.68), V(8.5, 3.1, -7.73), 2.5), brickM); // west wall, lintel
      b.add(boxGeo(V(13.5, 0, -12), V(13.7, 3.1, -6.5), 2.5), brickM);    // east wall
      b.add(boxGeo(V(8.3, 3.1, -12.2), V(13.7, 3.24, -6.3), 2, true), roofDarkM); // flat roof, bottom face
      b.add(boxGeo(V(8.55, 0.75, -6.62), V(9.9, 2.0, -6.56), 1), winM);   // window south
      // the door (west wall, standing OPEN into the room)
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.1, 0.95),
        new THREE.MeshStandardMaterial({ color: "#4c5157", roughness: 0.6 }));
      door.position.set(8.62, 1.05, -8.2);
      door.rotation.y = -0.9;
      R.add(door);
      // door knob at the free edge (v5 prop sweep: the bare panel
      // had no handle at all). The door is rotated -0.9 about Y, so
      // its free edge sits at centre + 0.4·(sin(-0.9), 0, cos(-0.9))
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8),
        new THREE.MeshStandardMaterial({ color: "#8f959c", roughness: 0.35, metalness: 0.6 }));
      knob.position.set(8.31, 1.05, -7.95);
      R.add(knob);
      b.build(R);
      // THE MAIN PANEL: cabinet + textured face on the north wall
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.0, 0.32),
        new THREE.MeshStandardMaterial({ color: "#5f666e", roughness: 0.55, metalness: 0.3 }));
      cab.position.set(11.0, 1.35, -11.80);
      cab.castShadow = true;
      R.add(cab);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.9),
        new THREE.MeshStandardMaterial({ map: panelTex(), roughness: 0.5 }));
      face.position.set(11.0, 1.35, -11.63);
      R.add(face);
      // a wall clock + a stool + cable tray
      const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 20),
        new THREE.MeshStandardMaterial({ color: "#e8e4d4", roughness: 0.6 }));
      clock.rotation.x = Math.PI / 2;
      clock.position.set(9.3, 2.4, -11.9);
      R.add(clock);
      // clock rim + hands (v5 prop sweep: the bare disc read as a
      // wall plate in the L12 wide — no rim, no hands)
      const clockDark = new THREE.MeshStandardMaterial({ color: "#2c2f34", roughness: 0.5 });
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 24), clockDark);
      rim.position.set(9.3, 2.4, -11.875);
      R.add(rim);
      const hourH = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.095, 0.012), clockDark);
      hourH.geometry.translate(0, 0.038, 0);
      hourH.position.set(9.3, 2.4, -11.868);
      hourH.rotation.z = -0.9;
      R.add(hourH);
      const minH = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.14, 0.012), clockDark);
      minH.geometry.translate(0, 0.058, 0);
      minH.position.set(9.3, 2.4, -11.868);
      minH.rotation.z = 2.2;
      R.add(minH);
      const stool = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.42),
        new THREE.MeshStandardMaterial({ color: "#7a5a38", roughness: 0.9 }));
      stool.position.set(9.2, 0.5, -10.6);
      R.add(stool);
      // stool legs (Dec 7 audit: the bare seat slab read as a
      // floating plank from the L12 camera)
      for (const [lx, lz] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]] as const) {
        const sleg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.46, 0.05),
          new THREE.MeshStandardMaterial({ color: "#54402a", roughness: 0.9 }));
        sleg.position.set(9.2 + lx, 0.23, -10.6 + lz);
        R.add(sleg);
      }
      // THE SEAL KIT: padlock on the panel door hasp + the signed
      // paper seal across the seam (shown from L11 on)
      const brass = new THREE.MeshStandardMaterial({ color: "#8a6f2c", roughness: 0.35, metalness: 0.6 });
      const lockBody = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 0.045), brass);
      lockBody.position.set(11.62, 1.22, -11.58);
      const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.011, 8, 16, Math.PI),
        new THREE.MeshStandardMaterial({ color: "#c8ccd2", roughness: 0.3, metalness: 0.7 }));
      shackle.position.set(11.62, 1.28, -11.58);
      const seal = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.52),
        new THREE.MeshStandardMaterial({ map: sealTex(), roughness: 0.85 }));
      seal.position.set(11.50, 1.18, -11.615);
      this.sealKit.add(lockBody, shackle, seal);
      R.add(this.sealKit);
    }

    // ================= OFFICE ======================================
    {
      b.add(boxGeo(V(16, 0, -14.2), V(23, 3.3, -14), 2.5), creamM);
      b.add(boxGeo(V(16, 0, -7.7), V(23, 3.3, -7.5), 2.5), creamM);
      b.add(boxGeo(V(15.8, 0, -14), V(16, 3.3, -7.5), 2.5), creamM);
      b.add(boxGeo(V(23, 0, -14), V(23.2, 3.3, -7.5), 2.5), creamM);
      b.add(boxGeo(V(15.8, 3.3, -14.2), V(23.2, 3.44, -7.3), 2, true), roofDarkM);
      b.add(boxGeo(V(19.8, 1.1, -7.62), V(22.2, 2.3, -7.56), 1), winM);  // window south
      b.build(R);
      const deskM = new THREE.MeshStandardMaterial({ color: "#6e5136", roughness: 0.85 });
      const desk = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.07, 0.8), deskM);
      desk.position.set(19.6, 0.76, -11);
      desk.castShadow = true;
      R.add(desk);
      for (const [dx, dz] of [[-0.75, -0.3], [0.75, -0.3], [-0.75, 0.3], [0.75, 0.3]] as const) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.74, 0.07), deskM);
        leg.position.set(19.6 + dx, 0.37, -11 + dz);
        R.add(leg);
      }
      // THE OFFICE CHAIR — rebuilt v5 (user catch on preview v4:
      // the old seat+back pair had NO LEGS and read as a solid
      // lectern slab, with Joko standing merged behind it). A real
      // chair now: four legs, a seat, two back posts and a backrest
      // panel between them. It also MOVES to the desk's east end
      // (20.35, -10.15) — clear of Joko's west-end spot (18.7,
      // -10.6) from the O_WIDE camera, and off Dewi's walk-in path.
      {
        const chairG = new THREE.Group();
        chairG.position.set(20.35, 0, -10.15);
        chairG.rotation.y = -0.12;
        const legG = new THREE.BoxGeometry(0.05, 0.46, 0.05);
        for (const [lx, lz] of [[-0.19, -0.17], [0.19, -0.17], [-0.19, 0.17], [0.19, 0.17]] as const) {
          const cl = new THREE.Mesh(legG, deskM);
          cl.position.set(lx, 0.23, lz);
          chairG.add(cl);
        }
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.42), deskM);
        seat.position.set(0, 0.475, 0);
        seat.castShadow = true;
        chairG.add(seat);
        // back posts rise from the rear (south) legs; the backrest
        // panel hangs between them — open air below the panel, so
        // the chair reads as a chair from every side
        for (const lx of [-0.19, 0.19]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.05), deskM);
          post.position.set(lx, 0.76, 0.185);
          chairG.add(post);
        }
        const backPanel = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.30, 0.04), deskM);
        backPanel.position.set(0, 0.90, 0.185);
        backPanel.castShadow = true;
        chairG.add(backPanel);
        const backSlat = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.07, 0.035), deskM);
        backSlat.position.set(0, 0.64, 0.185);
        chairG.add(backSlat);
        R.add(chairG);
      }
      // a drawer unit under the desk's east end (v5 prop sweep:
      // legs + top alone read as a bare table) — two drawer fronts
      // with knobs on its south face
      {
        const unit = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.66), deskM);
        unit.position.set(20.02, 0.475, -11.0);
        R.add(unit);
        const frontM = new THREE.MeshStandardMaterial({ color: "#7d5f3d", roughness: 0.8 });
        const knobM = new THREE.MeshStandardMaterial({ color: "#3a3d42", roughness: 0.4, metalness: 0.5 });
        for (const fy of [0.60, 0.35]) {
          const front = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.19, 0.015), frontM);
          front.position.set(20.02, fy, -10.662);
          R.add(front);
          const knob = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), knobM);
          knob.position.set(20.02, fy, -10.64);
          R.add(knob);
        }
      }
      // the closed spare ledger + papers on the desk
      const ledger = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.34),
        new THREE.MeshStandardMaterial({ color: "#6e2430", roughness: 0.7 }));
      ledger.position.set(19.2, 0.83, -11.1);
      ledger.rotation.y = 0.2;
      R.add(ledger);
      const papers = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.4),
        new THREE.MeshStandardMaterial({ color: "#e8e4d4", roughness: 0.9 }));
      papers.position.set(20.1, 0.81, -10.9);
      papers.rotation.y = -0.15;
      R.add(papers);
      // filing cabinet against the north wall — v5 prop sweep:
      // drawer fronts + handles added (the bare box read as a
      // plain dark slab behind the desk in every office shot)
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.5, 0.45),
        new THREE.MeshStandardMaterial({ color: "#6a7076", roughness: 0.5, metalness: 0.3 }));
      cab.position.set(17.2, 0.75, -13.6);
      R.add(cab);
      {
        const drawerM = new THREE.MeshStandardMaterial({ color: "#7a8087", roughness: 0.45, metalness: 0.3 });
        const handleM = new THREE.MeshStandardMaterial({ color: "#33373c", roughness: 0.4, metalness: 0.5 });
        for (const dy of [0.30, 0.75, 1.20]) {
          const front = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.38, 0.018), drawerM);
          front.position.set(17.2, dy, -13.368);
          R.add(front);
          const handle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.03), handleM);
          handle.position.set(17.2, dy + 0.08, -13.345);
          R.add(handle);
        }
      }
    }

    // ================= GUARD POST + GATE ===========================
    {
      b.add(boxGeo(V(17, 0, 19), V(20.5, 2.9, 19.2), 2), creamM);
      b.add(boxGeo(V(17, 0, 22.3), V(20.5, 2.9, 22.5), 2), creamM);
      b.add(boxGeo(V(16.8, 0, 19), V(17, 2.9, 22.5), 2), creamM);
      b.add(boxGeo(V(20.5, 0, 19), V(20.7, 2.9, 22.5), 2), creamM);
      b.add(boxGeo(V(16.7, 2.9, 18.8), V(20.8, 3.02, 22.7), 2, true), roofDarkM);
      b.add(boxGeo(V(16.72, 1.0, 19.9), V(16.80, 2.1, 21.6), 1), winM); // window west — PROUD of the wall's west face (x 16.8) so it reads from outside (smoke round 6: the old box x 16.98..17.06 sat INSIDE the wall box x 16.8..17.0 — invisible from the yard)
      // gate posts + barrier arm at z +24
      b.add(boxGeo(V(13.8, 0, 23.8), V(14.2, 2.6, 24.2), 1), steelM);
      b.add(boxGeo(V(23.8, 0, 23.8), V(24.2, 2.6, 24.2), 1), steelM);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.12, 0.12),
        new THREE.MeshStandardMaterial({ color: "#c8ccd2", roughness: 0.6 }));
      arm.position.set(19, 1.15, 24);
      R.add(arm);
      // the yard lamp post by the gate — v5 prop sweep: a lamp
      // HEAD added (arm + shade + bulb); the bare pole carried the
      // lampYard light with no visible fixture
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 4.6, 8),
        new THREE.MeshStandardMaterial({ color: "#37414a", roughness: 0.6 }));
      pole.position.set(18, 2.3, 24.6);
      R.add(pole);
      const lampArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.75),
        new THREE.MeshStandardMaterial({ color: "#37414a", roughness: 0.6 }));
      lampArm.position.set(18, 4.58, 24.25);
      R.add(lampArm);
      const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.17, 0.15, 12, 1, true),
        new THREE.MeshStandardMaterial({ color: "#37414a", roughness: 0.55, side: THREE.DoubleSide }));
      lampShade.position.set(18, 4.52, 23.92);
      R.add(lampShade);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8),
        new THREE.MeshStandardMaterial({ color: "#ffe2b0", roughness: 0.35, emissive: "#8a6a30" }));
      bulb.position.set(18, 4.46, 23.92);
      R.add(bulb);
      b.build(R);
      const desk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.07, 0.6),
        new THREE.MeshStandardMaterial({ color: "#6e5136", roughness: 0.85 }));
      desk.position.set(17.6, 0.74, 20.7);
      R.add(desk);
      // guard desk legs (v5 prop sweep: the top slab floated at
      // y 0.74 with nothing under it)
      for (const [dx, dz] of [[-0.46, -0.22], [0.46, -0.22], [-0.46, 0.22], [0.46, 0.22]] as const) {
        const gleg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.71, 0.06),
          new THREE.MeshStandardMaterial({ color: "#6e5136", roughness: 0.85 }));
        gleg.position.set(17.6 + dx, 0.355, 20.7 + dz);
        R.add(gleg);
      }
    }

    // ================= CANE TRUCKS (yard queue) ====================
    {
      const truck = (x: number, z: number, yaw: number, cabCol: string) => {
        // REBUILT Dec 7 (user defect order: the old truck read as
        // stacked boxes). A bonnet truck, readable at a glance:
        // chassis + tank + exhaust stack, hood with grille /
        // bumper / headlights, cab with windshield + side windows
        // + roof + mirrors + steps, wheels with tyres AND hubs,
        // and an open plank bed whose cane load is real stalks
        // (cylinders) under a leafy top layer.
        const T = new THREE.Group();
        const cabM = new THREE.MeshStandardMaterial({ color: cabCol, roughness: 0.5, metalness: 0.2 });
        const bedM = new THREE.MeshStandardMaterial({ color: "#5d4a30", roughness: 0.9 });
        const tyreM = new THREE.MeshStandardMaterial({ color: "#17181a", roughness: 0.95 });
        const hubM = new THREE.MeshStandardMaterial({ color: "#8f959c", roughness: 0.4, metalness: 0.5 });
        const darkM = new THREE.MeshStandardMaterial({ color: "#26292e", roughness: 0.7 });
        const glassM = new THREE.MeshStandardMaterial({ color: "#2c3844", roughness: 0.22, metalness: 0.1 });
        const bx = (w: number, h: number, d: number, m: THREE.Material, px: number, py: number, pz: number, shadow = false) => {
          const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
          q.position.set(px, py, pz); q.castShadow = shadow; T.add(q); return q;
        };
        // ---- chassis + underbody dressing ----
        bx(6.8, 0.28, 1.7, darkM, 0, 0.72, 0);
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.1, 12), hubM);
        tank.rotation.z = Math.PI / 2; tank.position.set(0.4, 0.6, 1.02); T.add(tank);
        const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.3, 8), darkM);
        stack.position.set(2.02, 2.0, -0.98); T.add(stack);
        // ---- cab: hood, grille, bumper, lights ----
        bx(1.05, 0.55, 1.66, cabM, 3.55, 1.28, 0, true);
        bx(0.9, 0.09, 1.5, cabM, 3.5, 1.6, 0);
        bx(0.07, 0.42, 1.2, hubM, 4.1, 1.22, 0);
        bx(0.14, 0.18, 1.84, darkM, 4.12, 0.76, 0);
        for (const hz of [-0.58, 0.58]) {
          const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 10),
            new THREE.MeshStandardMaterial({ color: "#e6e0bc", roughness: 0.3 }));
          lamp.rotation.z = Math.PI / 2; lamp.position.set(4.13, 1.34, hz); T.add(lamp);
        }
        // ---- cab: body, glass, roof, mirrors, steps ----
        bx(1.6, 1.5, 1.9, cabM, 2.55, 1.95, 0, true);
        const shield = bx(0.05, 0.62, 1.56, glassM, 3.37, 2.34, 0);
        shield.rotation.z = -0.1;
        for (const sz of [-0.96, 0.96]) {
          bx(0.9, 0.5, 0.04, glassM, 2.6, 2.36, sz);
          bx(0.5, 0.06, 0.3, darkM, 2.5, 0.6, sz * 1.04);
          const armM = bx(0.04, 0.04, 0.3, darkM, 3.28, 2.32, sz * 1.08);
          armM.rotation.y = 0.2 * Math.sign(sz);
          bx(0.05, 0.24, 0.15, darkM, 3.3, 2.3, sz * 1.24);
        }
        bx(1.78, 0.09, 2.02, cabM, 2.55, 2.75, 0);
        // ---- open plank bed ----
        bx(4.9, 0.14, 2.0, bedM, -0.95, 1.12, 0, true);
        for (const sz of [-0.97, 0.97]) {
          for (const py of [1.45, 1.85, 2.25]) bx(4.9, 0.16, 0.05, bedM, -0.95, py, sz);
          for (let i = 0; i < 5; i++) bx(0.07, 1.3, 0.07, bedM, -3.25 + i * 1.15, 1.78, sz);
        }
        for (const py of [1.45, 1.85, 2.25]) bx(0.05, 0.16, 1.95, bedM, -3.44, py, 0); // tailgate planks
        for (const py of [1.45, 1.85, 2.25]) bx(0.05, 0.16, 1.95, bedM, 1.5, py, 0);    // headboard
        // ---- the cane load: real stalks, leafy top ----
        const stalkCols = ["#7d9046", "#93a856", "#6d8038", "#a8a05e"];
        const stalk = (py: number, pz: number, r: number, ci: number) => {
          const s = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 4.7, 8),
            new THREE.MeshStandardMaterial({ color: stalkCols[ci % stalkCols.length], roughness: 0.9 }));
          s.rotation.z = Math.PI / 2; s.position.set(-0.95, py, pz); s.castShadow = true; T.add(s);
        };
        [-0.7, -0.35, 0, 0.35, 0.7].forEach((pz, i) => stalk(1.52, pz, 0.155, i));
        [-0.52, -0.17, 0.17, 0.52].forEach((pz, i) => stalk(1.82, pz, 0.15, i + 1));
        [-0.34, 0, 0.34].forEach((pz, i) => stalk(2.1, pz, 0.145, i + 2));
        const leafy = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.2, 1.7),
          new THREE.MeshStandardMaterial({ map: caneTex(), roughness: 0.95 }));
        leafy.position.set(-0.95, 2.3, 0); leafy.castShadow = true; T.add(leafy);
        // ---- wheels: tyre + hub + cap ----
        for (const [wx, wz] of [[2.6, -0.95], [2.6, 0.95], [-0.6, -0.95], [-0.6, 0.95], [-2.6, -0.95], [-2.6, 0.95]] as const) {
          const w = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.26, 18), tyreM);
          w.rotation.x = Math.PI / 2; w.position.set(wx, 0.47, wz); w.castShadow = true; T.add(w);
          const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.29, 12), hubM);
          hub.rotation.x = Math.PI / 2; hub.position.set(wx, 0.47, wz); T.add(hub);
        }
        T.position.set(x, 0, z);
        T.rotation.y = yaw;
        R.add(T);
      };
      truck(-8, 15, 0.03, "#7a4a2e");
      truck(0.5, 15.6, -0.02, "#4a6076");
      truck(9.5, 15.1, 0.05, "#6e6a3a");
    }

    // ================= CHIMNEY + dressing ==========================
    {
      const chim = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.55, 24, 18),
        new THREE.MeshStandardMaterial({ map: brickTex(), roughness: 0.9 }));
      chim.position.set(-21, 12, -9);
      chim.castShadow = true;
      R.add(chim);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.8, 18),
        new THREE.MeshStandardMaterial({ color: "#3c4249", roughness: 0.7 }));
      band.position.set(-21, 22.6, -9);
      R.add(band);
      // a long low annex shed to the north
      b.add(boxGeo(V(-14, 0, -28), V(10, 3.4, -24), 2.5), brickM);
      const ar = new THREE.Matrix4().makeRotationX(0.3).setPosition(-2, 4.0, -26);
      b.add(boxGeo(V(-13, -0.06, -2.6), V(13, 0.06, 2.6), 3, true), roofM, ar);
      // trees at the edges
      const tree = (x: number, z: number, s: number) => {
        const tr = new THREE.CylinderGeometry(0.10 * s, 0.15 * s, 2.2 * s, 8);
        b.add(tr, trunkM, new THREE.Matrix4().makeTranslation(x, 1.1 * s, z));
        const flat = new THREE.Matrix4().makeScale(1, 0.78, 1);
        const c1 = new THREE.SphereGeometry(1.5 * s, 12, 10);
        b.add(c1, leafM, flat.clone().setPosition(x, 3.1 * s, z));
        const c2 = new THREE.SphereGeometry(0.95 * s, 10, 8);
        b.add(c2, leafDarkM, flat.clone().setPosition(x + 0.9 * s, 3.7 * s, z + 0.3));
      };
      tree(-30, 8, 1.25); tree(28, -2, 1.1); tree(30, 18, 1.3); tree(-28, -24, 1.15); tree(26, -22, 1.0);
      // grass tufts on the dirt
      for (let i = 0; i < 34; i++) {
        const x = -42 + rnd() * 84, z = -36 + rnd() * 76;
        if (x > -18 && x < 16 && z > -19 && z < 7) continue;   // keep the apron clear
        if (x > -13 && x < 15 && z > 11 && z < 20) continue;   // keep the truck lane clear
        const s = 0.13 + rnd() * 0.2;
        const cone = new THREE.ConeGeometry(s * 0.5, s * 2.1, 5);
        b.add(cone, i % 2 ? leafDarkM : leafM,
          new THREE.Matrix4().makeRotationZ((rnd() - 0.5) * 0.3).setPosition(x, s * 0.95, z));
      }
      b.build(R);
    }

    // ---- NOINK cards: sun glow, stars ------------------------------
    const addCard = (mesh: THREE.Mesh) => { mesh.layers.set(NOINK); mesh.frustumCulled = false; R.add(mesh); return mesh; };
    this.sunGlow = new THREE.Mesh(new THREE.PlaneGeometry(52, 52),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.5, 0.42, 0.3), fog: false, side: THREE.DoubleSide }));
    addCard(this.sunGlow);
    {
      const n = 320, pos = new Float32Array(n * 3);
      let sd = 29;
      const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      for (let i = 0; i < n; i++) {
        const a = rn() * Math.PI * 2, e = 0.15 + rn() * 1.3, rr = 180;
        pos[i * 3] = Math.cos(a) * Math.cos(e) * rr;
        pos[i * 3 + 1] = Math.sin(e) * rr * 0.55;
        pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * rr;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: new THREE.Color(0.55, 0.65, 0.85), size: 0.7, fog: false, transparent: true, opacity: 0.85 }));
      pts.layers.set(NOINK); pts.frustumCulled = false;
      this.stars = pts;
      R.add(pts);
    }
  }

  update(_f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const c = this.epCam ?? { pos: [0, 3, 26] as [number, number, number], look: [0, 1.5, 0] as [number, number, number], fov: 50 };
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    cam.fov = c.fov; cam.near = 0.15; cam.far = 380; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const sc = this.key.shadow.camera;
    sc.left = -55; sc.right = 55; sc.top = 65; sc.bottom = -65; sc.near = 1; sc.far = 220; sc.updateProjectionMatrix();
    this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.03;

    // machinery: one line, one angle (frozen when spin stops)
    this.hallDoor.position.x = this.hallDoorX;
    for (const s of this.spinners) s.g.rotation.z = this.machineSpin * s.k;
    if (this.beltMat) this.beltMat.map!.offset.x = this.beltOff;

    switch (this.rig) {
      case "PAGI": { // bright morning: low warm-east sun, milling season alive
        TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.18;
        this.key.position.set(36, 17, 20); this.key.target.position.set(-4, 0, -4);
        this.key.color.set("#ffe9c4"); this.key.intensity = 2.4;
        this.hemi.intensity = 1.0; this.hemi.color.set("#c3d8ee"); this.hemi.groundColor.set("#5f584c");
        TONE.uLitCol.value.set(1.04, 1.01, 0.96); TONE.uShadeCol.value.set(0.52, 0.56, 0.62); TONE.uShadeLift.value.set(0.19, 0.19, 0.18);
        TONE.uBounce.value.set(0.05, 0.05, 0.04);
        this.fog.color.set("#bccfde"); this.fog.near = 60; this.fog.far = 220;
        scene.background = new THREE.Color("#b4cfe6");
        this.lampHall.intensity = 0; this.lampPost.intensity = 0; this.lampYard.intensity = 0;
        this.stars.visible = false;
        this.sunGlow.visible = false;
        break;
      }
      case "SIANG": { // bright noon: high sun, true colours
        TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.18;
        this.key.position.set(20, 42, 10); this.key.target.position.set(-2, 0, -4);
        this.key.color.set("#fff1da"); this.key.intensity = 2.6;
        this.hemi.intensity = 1.05; this.hemi.color.set("#bcd6f2"); this.hemi.groundColor.set("#6a5f4c");
        TONE.uLitCol.value.set(1.05, 1.02, 0.98); TONE.uShadeCol.value.set(0.55, 0.58, 0.62); TONE.uShadeLift.value.set(0.20, 0.20, 0.19);
        TONE.uBounce.value.set(0.06, 0.05, 0.04);
        this.fog.color.set("#c3d3e2"); this.fog.near = 65; this.fog.far = 240;
        scene.background = new THREE.Color("#a8c8e4");
        this.lampHall.intensity = 0; this.lampPost.intensity = 0; this.lampYard.intensity = 0;
        this.stars.visible = false;
        this.sunGlow.visible = false;
        break;
      }
      case "SORE": { // golden late afternoon: sun low from the west;
        // the hall lamps come on for the shutdown hour
        TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.20;
        this.key.position.set(-34, 13, 14); this.key.target.position.set(-2, 1, -6);
        this.key.color.set("#ffc078"); this.key.intensity = 2.5;
        this.hemi.intensity = 0.95; this.hemi.color.set("#a8b4d4"); this.hemi.groundColor.set("#4c4030");
        TONE.uLitCol.value.set(1.08, 0.94, 0.74); TONE.uShadeCol.value.set(0.44, 0.44, 0.56); TONE.uShadeLift.value.set(0.18, 0.17, 0.18);
        TONE.uBounce.value.set(0.05, 0.04, 0.03);
        this.fog.color.set("#8a7a86"); this.fog.near = 50; this.fog.far = 200;
        scene.background = new THREE.Color("#7d748e");
        this.lampHall.intensity = 14; this.lampPost.intensity = 0; this.lampYard.intensity = 0;
        this.stars.visible = false;
        this.sunGlow.visible = true;
        this.sunGlow.position.set(-88, 10, 30);
        this.sunGlow.lookAt(0, 3, 0);
        (this.sunGlow.material as THREE.MeshBasicMaterial).color.setRGB(0.44, 0.27, 0.11);
        break;
      }
      case "MALAM": { // the night round: cold moon, the guard post
        // and the yard lamp warm; the hall is DARK (its power is
        // sealed away in the panel room)
        TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.20;
        this.key.position.set(24, 32, -18); this.key.target.position.set(-2, 0, -2);
        this.key.color.set("#aebfff"); this.key.intensity = 1.25;
        this.hemi.intensity = 0.95; this.hemi.color.set("#3d5076"); this.hemi.groundColor.set("#181410");
        TONE.uLitCol.value.set(0.88, 0.95, 1.18); TONE.uShadeCol.value.set(0.27, 0.32, 0.5); TONE.uShadeLift.value.set(0.11, 0.12, 0.17);
        TONE.uBounce.value.set(0.03, 0.03, 0.04);
        this.fog.color.set("#0a0e18"); this.fog.near = 20; this.fog.far = 120;
        scene.background = new THREE.Color("#060a14");
        this.lampHall.intensity = 0; this.lampPost.intensity = 5; this.lampYard.intensity = 7;
        this.stars.visible = true;
        this.sunGlow.visible = false;
        break;
      }
      case "TENGAH": { // MIDNIGHT in the sealed hall: the moon is a
        // rumour through the high windows; inside, only Joko's
        // torch (eworld16) and the cold rim on the platform carry
        // the frame. Faces stay readable via fill — never black.
        TONE.uLambert.value = 0.45; TONE.uSideK.value = 0.85; TONE.uTerm.value = 0.3; TONE.uSat.value = 1.22;
        this.key.position.set(26, 34, -22); this.key.target.position.set(-4, 0, -6);
        this.key.color.set("#8fa8d8"); this.key.intensity = 0.55;
        this.hemi.intensity = 0.5; this.hemi.color.set("#2c3c5e"); this.hemi.groundColor.set("#0c0a08");
        TONE.uLitCol.value.set(0.80, 0.88, 1.12); TONE.uShadeCol.value.set(0.22, 0.27, 0.44); TONE.uShadeLift.value.set(0.10, 0.11, 0.16);
        TONE.uBounce.value.set(0.03, 0.03, 0.04);
        this.fog.color.set("#05070d"); this.fog.near = 14; this.fog.far = 95;
        scene.background = new THREE.Color("#04060b");
        this.lampHall.intensity = 0; this.lampPost.intensity = 4; this.lampYard.intensity = 5;
        this.stars.visible = true;
        this.sunGlow.visible = false;
        break;
      }
    }
    scene.fog = this.fog;
    return new THREE.Vector3(...this.focus);
  }
}
